/**
 * Pure TypeScript PDF fixture builder for unit and E2E tests (no extra library).
 * Supports multi-page ASCII PDFs using standard Type1 Helvetica and Unicode/Arabic
 * PDFs using a Type1 Helvetica font paired with a /ToUnicode CMap stream so PDF.js
 * and unpdf extract the exact Unicode text page by page.
 */

function escapePdfAsciiString(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function isPureAscii(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code > 0x7e) {
      return false;
    }
  }
  return true;
}

const RTL_CHAR_REGEX = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LTR_RUN_REGEX = /[A-Za-z0-9]+(?:[-/:_.][A-Za-z0-9]+)*|[\u0660-\u0669]+/g;

function reverseString(text: string): string {
  return Array.from(text).reverse().join('');
}

function isRtlDominantLine(line: string): boolean {
  if (line.length === 0) {
    return false;
  }
  let rtlCount = 0;
  for (const ch of line) {
    if (RTL_CHAR_REGEX.test(ch)) {
      rtlCount += 1;
    }
  }
  // Matches PDF.js bidi() RTL base-level heuristic (numBidi / strLength >= 0.3).
  return rtlCount > 0 && rtlCount / line.length >= 0.3;
}

/**
 * PDF content streams paint glyphs left-to-right in visual order, and PDF.js
 * runs its bidi algorithm on extracted Tj runs to recover logical Unicode order.
 * Convert RTL-dominant logical lines into visual left-to-right order while
 * keeping embedded LTR tokens (such as model codes or multi-digit numbers) LTR.
 */
function toPdfVisualLine(line: string): string {
  if (!isRtlDominantLine(line)) {
    return line;
  }

  const segments: string[] = [];
  let cursor = 0;

  for (const match of line.matchAll(LTR_RUN_REGEX)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      segments.push(reverseString(line.slice(cursor, start)));
    }
    segments.push(match[0]);
    cursor = start + match[0].length;
  }

  if (cursor < line.length) {
    segments.push(reverseString(line.slice(cursor)));
  }

  return segments.reverse().join('');
}

function wrapLines(pageText: string, maxCharsPerLine = 82): string[] {
  const result: string[] = [];
  const rawLines = pageText.replace(/\r\n/g, '\n').split('\n');

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (line.length === 0) {
      result.push('');
      continue;
    }
    if (line.length <= maxCharsPerLine) {
      result.push(line);
      continue;
    }
    const words = line.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (current.length === 0) {
        current = word;
      } else if (current.length + 1 + word.length <= maxCharsPerLine) {
        current = `${current} ${word}`;
      } else {
        result.push(current);
        current = word;
      }
    }
    if (current.length > 0) {
      result.push(current);
    }
  }

  return result;
}

function buildToUnicodeCmap(charToCode: ReadonlyMap<string, number>): string {
  const entries = Array.from(charToCode.entries()).sort((a, b) => a[1] - b[1]);
  const blocks: string[] = [];

  // PDF spec allows at most 100 mappings per beginbfchar block.
  for (let i = 0; i < entries.length; i += 100) {
    const slice = entries.slice(i, i + 100);
    const lines = slice.map(([ch, code]) => {
      const hexCode = code.toString(16).toUpperCase().padStart(2, '0');
      const hexUnicode = ch
        .charCodeAt(0)
        .toString(16)
        .toUpperCase()
        .padStart(4, '0');
      return `<${hexCode}> <${hexUnicode}>`;
    });
    blocks.push(`${slice.length} beginbfchar\n${lines.join('\n')}\nendbfchar`);
  }

  return [
    '/CIDInit /ProcSet findresource begin',
    '12 dict begin',
    'begincmap',
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
    '/CMapName /Adobe-Identity-UCS def',
    '/CMapType 2 def',
    '1 begincodespacerange',
    '<00> <FF>',
    'endcodespacerange',
    ...blocks,
    'endcmap',
    'CMapName currentdict /CMap defineresource pop',
    'end',
    'end',
  ].join('\n');
}

export function buildTextPdf(pages: readonly string[]): Buffer {
  const pageList = pages.length > 0 ? pages : [''];
  const needsUnicode = pageList.some((p) => !isPureAscii(p));

  const charToCode = new Map<string, number>();
  if (needsUnicode) {
    charToCode.set(' ', 0x20);
    let nextCode = 0x21;
    for (const pageText of pageList) {
      for (const ch of pageText) {
        if (ch === '\n' || ch === '\r' || ch === '\t') {
          continue;
        }
        if (!charToCode.has(ch)) {
          if (nextCode > 0xfe) {
            throw new Error(
              'buildTextPdf supports up to 223 unique characters in a Unicode fixture PDF.',
            );
          }
          charToCode.set(ch, nextCode);
          nextCode += 1;
        }
      }
    }
  }

  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  // Reserve slots 1 (Catalog) and 2 (Pages) so we know their numbers up front.
  const catalogNum = addObj('');
  const pagesNum = addObj('');

  let fontNum: number;
  if (needsUnicode) {
    const cmapBody = buildToUnicodeCmap(charToCode);
    const cmapLen = Buffer.byteLength(cmapBody, 'latin1');
    const cmapNum = addObj(
      `<< /Length ${cmapLen} >>\nstream\n${cmapBody}\nendstream`,
    );
    const widths: number[] = [];
    for (let code = 32; code <= 254; code += 1) {
      widths.push(code === 32 ? 278 : 500);
    }
    fontNum = addObj(
      `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar 254 /Widths [${widths.join(' ')}] /ToUnicode ${cmapNum} 0 R >>`,
    );
  } else {
    fontNum = addObj(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    );
  }

  const pageObjNums: number[] = [];

  for (const pageText of pageList) {
    const lines = wrapLines(pageText);
    const streamCommands: string[] = [];

    if (pageText.trim().length > 0) {
      streamCommands.push('BT');
      streamCommands.push('/F1 11 Tf');
      streamCommands.push('48 740 Td');
      streamCommands.push('15 TL');

      for (const line of lines) {
        if (line.length === 0) {
          streamCommands.push('T*');
          continue;
        }
        if (needsUnicode) {
          const visualLine = toPdfVisualLine(line);
          let hex = '';
          for (const ch of visualLine) {
            const code = charToCode.get(ch) ?? 0x20;
            hex += code.toString(16).toUpperCase().padStart(2, '0');
          }
          streamCommands.push(`<${hex}> Tj T*`);
        } else {
          streamCommands.push(`(${escapePdfAsciiString(line)}) Tj T*`);
        }
      }

      streamCommands.push('ET');
    }

    const contentBody = streamCommands.join('\n');
    const contentLen = Buffer.byteLength(contentBody, 'latin1');
    const contentNum = addObj(
      `<< /Length ${contentLen} >>\nstream\n${contentBody}\nendstream`,
    );

    const pageNum = addObj(
      `<< /Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontNum} 0 R >> >> /Contents ${contentNum} 0 R >>`,
    );
    pageObjNums.push(pageNum);
  }

  objects[catalogNum - 1] = `<< /Type /Catalog /Pages ${pagesNum} 0 R >>`;
  objects[pagesNum - 1] =
    `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

  const header = '%PDF-1.4\n';
  const parts: string[] = [header];
  const offsets: number[] = [];
  let cursor = Buffer.byteLength(header, 'latin1');

  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(cursor);
    const chunk = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    parts.push(chunk);
    cursor += Buffer.byteLength(chunk, 'latin1');
  }

  const xrefOffset = cursor;
  parts.push(`xref\n0 ${objects.length + 1}\n`);
  parts.push('0000000000 65535 f \n');
  for (const offset of offsets) {
    parts.push(`${String(offset).padStart(10, '0')} 00000 n \n`);
  }
  parts.push(
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogNum} 0 R >>\n`,
  );
  parts.push(`startxref\n${xrefOffset}\n%%EOF\n`);

  return Buffer.from(parts.join(''), 'latin1');
}

export function buildTwelvePageManualPdf(): Buffer {
  const pages: string[] = [
    '1. Overview and Safety\n\nBosch Front-Load Washing Machine Service Manual for models WAE24460GC/08 and WAU28T90.\nAlways disconnect mains electricity and shut off the cold water supply tap before opening any service panel.',
    '2. Installation Requirements\n\nPlace the appliance on a level solid floor. Adjust the four leveling feet with a 17 mm open-end wrench until the cabinet does not rock diagonally.',
    '3. Water Supply Connection\n\nAttach the cold water inlet hose hand-tight to a 3/4 inch threaded supply valve. Verify the mesh strainer inside the inlet coupling is clean and seated flat.',
    '4. Electrical Ratings\n\nOperating supply is 220 to 240 V AC at 50 Hz with a maximum connected load of 2300 W. Use a grounded 16 A circuit breaker.',
    '5. Control Panel Programs\n\nSelect Cotton, Synthetics, Quick 15, or Spin and Drain using the rotary dial. The digital display shows remaining time and active diagnostic codes.',
    '6. Routine Care and Descaling\n\nWipe the door bellows rubber seal dry after washing to prevent mould. Clean the detergent drawer monthly under warm running water.',
    '7. Drain Pump and Error E18\n\nError code E18 indicates the water did not drain within the allowed time on model WAE24460GC/08. Place a shallow tray under the lower right flap, pull out the emergency drain hose, and unscrew the pump filter cap counterclockwise to clear coins or lint from the impeller.',
    '8. Heating Element Inspection\n\nRemove the rear service cover to reach the heater terminals. Check continuity across the outer heating element terminals with the power cord unplugged.',
    '9. Drum Bearing and Belt Drive\n\nInspect the ribbed drive belt for cracks or glazing. Spin the rear pulley by hand and listen for rumbling noise that indicates worn drum bearings.',
    '10. Door Lock Assembly\n\nIf the door fails to latch and code E16 appears, inspect the strike hook alignment and measure the door interlock switch contacts.',
    '11. Replacement Parts Table\n\nFilter Cap O-Ring | Part 00611322 | EPDM 54 mm\nDrain Pump Assembly | Part 00145787 | 230 V 30 W\nHose Spring Clamp | Part 00172272 | 28-34 mm Stainless',
    '12. Warranty and Disposal\n\nKeep the silver rating plate inside the door frame intact for parts ordering. Dispose of electrical appliances at an approved recycling centre.',
  ];

  return buildTextPdf(pages);
}

export function buildArabicManualPdf(): Buffer {
  const pages: string[] = [
    '1. دليل صيانة مضخة المياه الزراعية\n\nهذا الدليل يغطي تركيب وصيانة مضخة المياه الطاردة المركزية طراز AR-900X للاستخدام الزراعي والمنزلي.',
    '2. فحص الصمام وضغط التشغيل\n\nقبل تشغيل المضخة يجب ملء غرفة السحب بالماء بالكامل وتفريغ الهواء من برغي التنسيم العلوي. اضبط مفتاح الضغط عند ٣ بار وتأكد من عدم وجود تسريب في مانع التسرب الميكانيكي.',
    '3. تنظيف فلتر الشفط\n\nعند ضعف تدفق المياه افصل الكهرباء أولاً ثم فك مصفاة السحب السفلية واغسل الشبكة المعدنية لإزالة الرمل والأوراق العالقة.',
  ];

  return buildTextPdf(pages);
}

export function buildScannedPdf(pageCount: number): Buffer {
  const pages = Array.from({ length: pageCount }, () => '');
  return buildTextPdf(pages);
}

export function buildBrokenPdf(): Buffer {
  return Buffer.from('%PDF-1.4\ncorrupted-xref-and-stream-data\n%%EOF\n', 'utf8');
}
