// Pure number and text normalisation used by fact verification; intentionally omits 'server-only'.

const ARABIC_DIACRITICS_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;

export function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0660 && code <= 0x0669) {
      out += String(code - 0x0660);
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      out += String(code - 0x06f0);
    } else if (code === 0x066b) {
      out += '.';
    } else if (code === 0x066c) {
      out += ',';
    } else {
      out += ch;
    }
  }
  return out;
}

// NFKC splits the double prime (U+2033) into two single primes, so inch and
// quotation marks are mapped to the straight double quote before NFKC runs.
function mapDoubleQuoteMarks(input: string): string {
  return input.replace(/[\u201c\u201d\u201e\u201f\u2033\u3003]/g, '"');
}

export function normalizeForComparison(input: string): string {
  if (!input) {
    return '';
  }
  let text = normalizeDigits(mapDoubleQuoteMarks(input).normalize('NFKC'));
  text = text
    .replace(/\u00ad/g, '')
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064a')
    // Join words hyphenated across a line break: "tight-\\nening" -> "tightening".
    .replace(/([\p{L}])[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212]\s*\r?\n\s*([\p{L}])/gu, '$1$2')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    // Curly quotes and primes equal their straight forms.
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    // Different multiplication signs are treated as the same character.
    .replace(/[\u00d7\u2715\u2716\u2a2f\u00b7\u22c5\u2219]/g, 'x')
    // Decimal comma and decimal point are made equal.
    .replace(/(?<=\d),(?=\d)/g, '.')
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return text;
}

export const normalizeTextForVerification = normalizeForComparison;

export function normalizeFactValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const raw = String(value).normalize('NFKC');
  return normalizeDigits(raw)
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, '')
    .trim();
}

function closeNumbers(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return false;
  }
  if (a === b) {
    return true;
  }
  const scale = Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= 1e-9 * scale;
}

function numericCandidatesForToken(token: string): number[] {
  const candidates: number[] = [];
  const normalized = token.replace(/,/g, '.');
  const direct = Number(normalized);
  if (Number.isFinite(direct)) {
    candidates.push(direct);
  }
  if (/^-?\d{1,3}(?:\.\d{3})+$/.test(normalized)) {
    const thousands = Number(normalized.replace(/\./g, ''));
    if (Number.isFinite(thousands) && !candidates.some((value) => closeNumbers(value, thousands))) {
      candidates.push(thousands);
    }
  }
  return candidates;
}

export function extractNumericTokens(text: string): string[] {
  const normalized = normalizeForComparison(text);
  const results: string[] = [];
  const pattern = /-?\d+(?:[.,]\d+)*/g;
  for (const match of normalized.matchAll(pattern)) {
    let token = match[0];
    if (token.startsWith('-')) {
      const before = normalized.slice(0, match.index ?? 0);
      // A dash right after a number is a range separator, not a minus sign.
      if (/\d\s*$/.test(before)) {
        token = token.slice(1);
      }
    }
    results.push(token.replace(/,/g, '.'));
  }
  return results;
}

export function valueOccursInQuote(value: unknown, quote: string): boolean {
  const valueRaw = normalizeFactValue(value);
  if (!valueRaw || !quote.trim()) {
    return false;
  }
  const valueNormalized = valueRaw.replace(/,/g, '.');
  const valueNumber = /^-?\d+(?:\.\d+)?$/.test(valueNormalized)
    ? Number(valueNormalized)
    : Number.NaN;

  if (Number.isFinite(valueNumber)) {
    const tokens = extractNumericTokens(quote);
    return tokens.some((token) =>
      numericCandidatesForToken(token).some((candidate) =>
        closeNumbers(candidate, valueNumber),
      ),
    );
  }

  const normalizedQuote = normalizeForComparison(quote);
  const needle = normalizeForComparison(valueRaw);
  if (!needle) {
    return false;
  }
  let from = 0;
  while (from <= normalizedQuote.length - needle.length) {
    const found = normalizedQuote.indexOf(needle, from);
    if (found < 0) {
      return false;
    }
    const before = found > 0 ? normalizedQuote[found - 1] ?? '' : '';
    const after =
      found + needle.length < normalizedQuote.length
        ? normalizedQuote[found + needle.length] ?? ''
        : '';
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) {
      return true;
    }
    from = found + 1;
  }
  return false;
}

export function quoteOccursInText(quote: string, pageText: string): boolean {
  const normalizedQuote = normalizeForComparison(quote);
  const normalizedPage = normalizeForComparison(pageText);
  if (!normalizedQuote || !normalizedPage) {
    return false;
  }
  return normalizedPage.includes(normalizedQuote);
}

function escapeRegExpChar(ch: string): string {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function canonicalizeUnitLookalikes(input: string): string {
  return input
    .replace(/[º°]/g, '°')
    .replace(/[µμ](?=[FfHhMmSsAaVv])/g, 'u');
}

function normalizeUnitText(input: string): string {
  if (!input) {
    return '';
  }
  let text = normalizeDigits(
    mapDoubleQuoteMarks(canonicalizeUnitLookalikes(input)).normalize('NFKC'),
  );
  text = text
    .replace(/\u00ad/g, '')
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064a')
    .replace(/([\p{L}])[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212]\s*\r?\n\s*([\p{L}])/gu, '$1$2')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    .replace(/[\u00d7\u2715\u2716\u2a2f\u00b7\u22c5\u2219]/g, 'x')
    .replace(/(?<=\d),(?=\d)/g, '.')
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return canonicalizeUnitLookalikes(text);
}

function unitCharacters(unit: string): string[] {
  const normalized = canonicalizeUnitLookalikes(
    normalizeDigits(
      canonicalizeUnitLookalikes(unit).normalize('NFKC'),
    ).replace(ARABIC_DIACRITICS_RE, ''),
  ).replace(/[\s.,\u00b7*\u00d7\/\\_\-\u2010-\u2015\u2212]+/g, '');
  return Array.from(normalized).filter((ch) => /[\p{L}\p{N}°%µμΩ²³]/u.test(ch));
}

function isAmbiguousWordUnit(chars: readonly string[]): boolean {
  const key = chars.join('').toLowerCase();
  return key === 'a' || key === 'in' || key === 'at' || key === 'm';
}

export function unitOccursInText(unit: string, text: string): boolean {
  const unitTrimmed = unit.trim();
  if (!unitTrimmed) {
    return true;
  }
  const chars = unitCharacters(unitTrimmed);
  if (chars.length === 0) {
    return false;
  }
  const normalizedText = normalizeUnitText(text);
  if (!normalizedText) {
    return false;
  }
  const body = chars.map((ch) => escapeRegExpChar(ch)).join('[\\s.,\u00b7*/_\\-x]*');
  const lettersOnly = chars.every((ch) => /\p{L}/u.test(ch));
  if (lettersOnly) {
    const ambiguous = isAmbiguousWordUnit(chars);
    if (ambiguous && chars.join('').toLowerCase() === 'in' && /\d\s*["″]/u.test(normalizedText)) {
      return true;
    }
    const oneLetter = chars.length === 1;
    const flags = oneLetter ? 'gu' : 'giu';
    const pattern = new RegExp(`(?<![\\p{L}])${body}(?![\\p{L}\\p{N}])`, flags);
    for (const match of normalizedText.matchAll(pattern)) {
      if (!ambiguous) {
        return true;
      }
      const index = match.index ?? 0;
      const before = normalizedText.slice(0, index).trimEnd();
      const after = normalizedText.slice(index + match[0].length).trimStart();
      const precededByNumber = /\d(?:[.,]\d+)?$/.test(before);
      const insideParentheses = /[(\[]$/.test(before) && /^[)\]]/.test(after);
      if (precededByNumber || insideParentheses) {
        return true;
      }
    }
    return false;
  }
  const pattern = new RegExp(
    `(?<![\\p{L}])${body}(?![\\p{L}\\p{N}])`,
    'iu',
  );
  return pattern.test(normalizedText);
}

function hasSentenceEnd(line: string): boolean {
  return /[.!?؟۔](\s|$)/u.test(line.trim());
}

function tableCells(line: string): string[] | null {
  if (!/\t|\|| {2,}/.test(line)) {
    return null;
  }
  const cells = line
    .split(/\t+|\s*\|\s*| {2,}/)
    .map((cell) => cell.trim())
    .filter((cell) => cell.length > 0);
  return cells.length >= 2 ? cells : null;
}

function hasSameColumnLayout(quoteLine: string, headingLine: string): boolean {
  const quoteCells = tableCells(quoteLine);
  const headingCells = tableCells(headingLine);
  return Boolean(
    quoteCells &&
      headingCells &&
      quoteCells.length === headingCells.length &&
      quoteCells.length >= 2,
  );
}

function isExplicitHeadingLine(line: string): boolean {
  const normalized = normalizeForComparison(line);
  if (!normalized || normalized.length > 220) {
    return false;
  }
  if (hasSentenceEnd(line)) {
    return false;
  }
  if (
    /^(?:table|tab|figure|fig|chart|diagram|section|appendix|schedule|heading|specification|specifications|جدول|شكل|رسم|قسم|ملحق|مواصفات)(?![\p{L}\p{N}])/u.test(
      normalized,
    )
  ) {
    return true;
  }
  if (/:\s*$/.test(normalized)) {
    return true;
  }
  return /\([^)]{1,24}\)\s*$/.test(normalized);
}

export function unitOccursInHeadingLine(
  unit: string,
  pageText: string,
  quote: string,
): boolean {
  const unitTrimmed = unit.trim();
  if (!unitTrimmed) {
    return true;
  }
  const lines = pageText.split(/\r?\n/);
  if (lines.length === 0) {
    return false;
  }
  const normalizedLines = lines.map((line) => normalizeForComparison(line));
  const joined = normalizedLines.join(' ');
  const normalizedQuote = normalizeForComparison(quote);
  const startIndex = normalizedQuote ? joined.indexOf(normalizedQuote) : -1;

  let lineIndex = -1;
  if (startIndex >= 0) {
    let offset = 0;
    for (let i = 0; i < normalizedLines.length; i += 1) {
      const length = normalizedLines[i]?.length ?? 0;
      if (startIndex <= offset + length) {
        lineIndex = i;
        break;
      }
      offset += length + 1;
    }
  }

  if (lineIndex < 0) {
    return lines.some(
      (line) =>
        unitOccursInText(unitTrimmed, line) &&
        normalizeForComparison(line).includes(normalizedQuote),
    );
  }

  const quoteLine = lines[lineIndex] ?? '';
  if (unitOccursInText(unitTrimmed, quoteLine)) {
    return true;
  }

  let nonEmptySeen = 0;
  for (let i = lineIndex - 1; i >= 0 && nonEmptySeen < 10; i -= 1) {
    const line = lines[i] ?? '';
    // A blank line separates tables/blocks; headings above it do not count.
    // The normalised line is used so a line holding only zero-width or
    // non-breaking spaces also counts as blank.
    if (!(normalizedLines[i] ?? '')) {
      break;
    }
    nonEmptySeen += 1;
    if (!unitOccursInText(unitTrimmed, line)) {
      continue;
    }
    if (hasSentenceEnd(line)) {
      continue;
    }
    if (hasSameColumnLayout(quoteLine, line)) {
      return true;
    }
    if (nonEmptySeen === 1 && isExplicitHeadingLine(line)) {
      return true;
    }
  }
  return false;
}

export function normalizeModelKey(value: string): string {
  return normalizeDigits(value.normalize('NFKC'))
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '');
}

export function modelsFit(a: string, b: string): boolean {
  const left = normalizeModelKey(a);
  const right = normalizeModelKey(b);
  if (!left || !right) {
    return false;
  }
  if (left === right) {
    return true;
  }
  const shorter = left.length <= right.length ? left : right;
  const longer = left.length <= right.length ? right : left;
  return shorter.length >= 4 && longer.startsWith(shorter);
}

export function extractNamedModelTokens(text: string): string[] {
  if (!text) {
    return [];
  }
  const results: string[] = [];
  const seen = new Set<string>();
  const push = (raw: string) => {
    const token = raw.replace(/^[("'«]+|[)"'».,;:]+$/g, '');
    if (token.length < 3) {
      return;
    }
    const key = normalizeModelKey(token);
    if (!key || seen.has(key)) {
      return;
    }
    seen.add(key);
    results.push(token);
  };

  const explicitPattern =
    /(?:model|model\s*(?:no\.?|number|#)|موديل|الموديل|طراز|الطراز|رقم\s*الطراز|رقم\s*الموديل)\s*[:#\-–—]?\s*([A-Za-z0-9][A-Za-z0-9._\/-]{1,40})/giu;
  for (const match of text.matchAll(explicitPattern)) {
    if (match[1]) {
      push(match[1]);
    }
  }

  const codePattern = /(?:^|[^\p{L}\p{N}])([A-Za-z][A-Za-z0-9._\/-]{3,40})(?=$|[^\p{L}\p{N}])/gu;
  for (const match of text.matchAll(codePattern)) {
    const token = match[1] ?? '';
    if (!/\d/.test(token) || !/[A-Za-z]/.test(token)) {
      continue;
    }
    if (/^M\d/i.test(token) || /^R\d{2,4}[a-z]?$/i.test(token) || /^DN\d+/i.test(token) || /^PN\d+/i.test(token) || /^IP\d+/i.test(token)) {
      continue;
    }
    push(token);
  }
  return results;
}

export function extractModelsFromUnknown(value: unknown): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const visited = new Set<unknown>();
  const push = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      return;
    }
    const key = normalizeModelKey(cleaned);
    if (!key || seen.has(key)) {
      return;
    }
    // Keep explicit model fields and model-like codes; ignore long prose.
    if (cleaned.length <= 80) {
      seen.add(key);
      found.push(cleaned);
    }
  };
  const walk = (node: unknown, depth: number) => {
    if (node === null || node === undefined || depth > 6) {
      return;
    }
    if (typeof node === 'string') {
      const trimmed = node.trim();
      if (!trimmed) {
        return;
      }
      for (const token of extractNamedModelTokens(trimmed)) {
        push(token);
      }
      const compact = trimmed.replace(/\s+/g, '');
      if (compact.length >= 3 && compact.length <= 80 && /^[A-Za-z0-9._\/-]+$/.test(trimmed)) {
        push(trimmed);
      }
      return;
    }
    if (typeof node !== 'object') {
      return;
    }
    if (visited.has(node)) {
      return;
    }
    visited.add(node);
    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item, depth + 1);
      }
      return;
    }
    const record = node as Record<string, unknown>;
    const modelKeys = ['model', 'models', 'modelNumber', 'model_number', 'productModel', 'product_model', 'sku', 'code'];
    for (const key of modelKeys) {
      if (key in record) {
        walk(record[key], depth + 1);
      }
    }
    for (const key of ['name', 'title', 'product', 'result', 'identified', 'confirmed', 'identification']) {
      if (key in record) {
        walk(record[key], depth + 1);
      }
    }
  };
  walk(value, 0);
  return found;
}
