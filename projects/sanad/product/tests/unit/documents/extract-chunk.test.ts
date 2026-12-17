import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import {
  clearScripts,
  createAi,
  registerScript,
  setScriptFailure,
} from '@/server/ai';
import { chunkPages } from '@/modules/documents/chunk';
import {
  extractHtmlDocument,
  extractPdfPages,
  MAX_OCR_PAGES,
  OCR_BATCH_SIZE,
} from '@/modules/documents/extract';
import {
  isHostUnderDomain,
  matchManufacturerDomain,
  quote,
} from '@/modules/documents/types';
import {
  buildArabicManualPdf,
  buildBrokenPdf,
  buildScannedPdf,
  buildTwelvePageManualPdf,
} from '../../fixtures/pdf';

describe('document extraction, chunking, quoting, and manufacturer domain matching', () => {
  afterEach(() => {
    clearScripts();
  });

  it('extracts all 12 pages from the test PDF with accurate page numbers', async () => {
    const pdf = buildTwelvePageManualPdf();
    const result = await extractPdfPages(pdf, { userId: 'u-1' });

    expect(result.totalPages).toBe(12);
    expect(result.pages).toHaveLength(12);
    expect(result.unreadablePages).toEqual([]);
    expect(result.pages[0]?.page).toBe(1);
    expect(result.pages[0]?.text).toContain('WAE24460GC/08');
    expect(result.pages[6]?.page).toBe(7);
    expect(result.pages[6]?.text).toContain('E18');
    expect(result.pages[6]?.text).toContain('impeller');
    expect(result.pages[10]?.page).toBe(11);
    expect(result.pages[10]?.text).toContain('00611322');
  });

  it('extracts Arabic text accurately from the Arabic fixture PDF', async () => {
    const pdf = buildArabicManualPdf();
    const result = await extractPdfPages(pdf, { userId: 'u-1' });

    expect(result.totalPages).toBe(3);
    expect(result.pages[0]?.text).toContain('AR-900X');
    expect(result.pages[1]?.text).toContain('مفتاح الضغط');
    expect(result.pages[2]?.text).toContain('فلتر الشفط');
  });

  it('rejects a broken PDF with a clear pdf_corrupt error', async () => {
    await expect(
      extractPdfPages(buildBrokenPdf(), { userId: 'u-1' }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'pdf_corrupt' },
    });
  });

  it('sends scanned pages (<40 chars) in batches of 5 up to 60 pages and reports overflow pages', async () => {
    const db = await createTestDb();
    await db.insert(schema.user).values({
      id: 'u-1',
      name: 'OCR Tester',
      email: 'ocr@example.com',
    });
    const ai = createAi({
      db,
      env: {
        APP_URL: 'http://localhost:3000',
        DATA_DIR: '.data',
        AI_PROVIDER: 'scripted',
        ALLOW_TEST_AI: true,
        RELAX_AUTH_LIMITS: false,
        AI_DAILY_BUDGET_USD: 1,
        AI_MODEL_MAIN: 'gemini-4-hydrogen',
        AI_MODEL_LITE: 'gemini-3.5-flash-lite',
        AI_MODEL_EMBED: 'gemini-embedding-2',
        AI_MODEL_IMAGE: 'gemini-3.1-flash-lite-image',
        AI_MODEL_SPEECH: 'gemini-3.8-flash-lite-tts',
      },
    });

    const seenBatches: number[][] = [];
    registerScript('documents.ocr', (input) => {
      const promptPart = input.parts?.find((p) => p.kind === 'text');
      const promptText = promptPart?.kind === 'text' ? promptPart.text : '';
      const listMatch = /in order:\s*([0-9,\s]+)\./.exec(promptText);
      const uniqueBatch = (listMatch?.[1] ?? '')
        .split(',')
        .map((s) => Number.parseInt(s.trim(), 10))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 65);
      seenBatches.push(uniqueBatch);
      return {
        pages: uniqueBatch.map((page) => ({
          page,
          text: `Transcribed OCR text for scanned manual page ${page} with pump pressure instructions.`,
        })),
      };
    });

    const scanned65 = buildScannedPdf(65);
    const result = await extractPdfPages(scanned65, { userId: 'u-1', ai });

    expect(OCR_BATCH_SIZE).toBe(5);
    expect(result.totalPages).toBe(65);
    expect(seenBatches.length).toBe(MAX_OCR_PAGES / OCR_BATCH_SIZE); // 12 batches of 5
    expect(seenBatches.every((batch) => batch.length === 5)).toBe(true);
    expect(result.pages[0]?.text).toContain('Transcribed OCR text for scanned manual page 1');
    expect(result.pages[59]?.text).toContain('Transcribed OCR text for scanned manual page 60');
    expect(result.unreadablePages).toEqual([61, 62, 63, 64, 65]);

    setScriptFailure('documents.ocr', null);
  });

  it('extracts HTML dropping script/style/nav/header/footer while keeping headings, tables, and lists as 1 page', () => {
    const html = Buffer.from(
      `<!doctype html>
      <html>
        <head>
          <title>Pump Maintenance Guide</title>
          <style>.hidden { display: none; }</style>
        </head>
        <body>
          <header>Site Header Brand</header>
          <nav>Home | Products | Login</nav>
          <main>
            <h1>Drain Pump Inspection</h1>
            <p>Unplug the appliance before inspecting the drain pump housing.</p>
            <h2>Parts Table</h2>
            <table>
              <tr><th>Part</th><th>Code</th><th>Spec</th></tr>
              <tr><td>O-Ring</td><td>00611322</td><td>54 mm EPDM</td></tr>
              <tr><td>Clamp</td><td>00172272</td><td>28-34 mm</td></tr>
            </table>
            <h2>Steps</h2>
            <ol>
              <li>Place a shallow tray under the flap.</li>
              <li>Unscrew the cap slowly.</li>
            </ol>
          </main>
          <script>alert('should be dropped');</script>
          <footer>Copyright 2026 Example Corp</footer>
        </body>
      </html>`,
      'utf8',
    );

    const extracted = extractHtmlDocument(html);
    expect(extracted.totalPages).toBe(1);
    expect(extracted.titleFromContent).toBe('Pump Maintenance Guide');
    const text = extracted.pages[0]?.text ?? '';
    expect(text).not.toContain('Site Header Brand');
    expect(text).not.toContain('Home | Products | Login');
    expect(text).not.toContain('should be dropped');
    expect(text).not.toContain('display: none');
    expect(text).not.toContain('Copyright 2026');
    expect(text).toContain('# Drain Pump Inspection');
    expect(text).toContain('O-Ring | 00611322 | 54 mm EPDM');
    expect(text).toContain('1. Place a shallow tray under the flap.');
  });

  it('chunks with ~1200 target, max 2 pages per chunk, section headings, and intact table rows', () => {
    const pages = [
      {
        page: 1,
        text: '# Specifications\n\n' + 'Alpha paragraph sentence about motor clearance. '.repeat(22),
      },
      {
        page: 2,
        text:
          'Beta continuation paragraph about belt tension. '.repeat(20) +
          '\n\nRow A | 001 | 25 Nm | Steel\nRow B | 002 | 40 Nm | Brass\nRow C | 003 | 55 Nm | Alloy',
      },
      {
        page: 3,
        text: '# Troubleshooting\n\n' + 'Gamma fault inspection paragraph. '.repeat(18),
      },
    ];

    const chunks = chunkPages(pages);
    expect(chunks.length).toBeGreaterThanOrEqual(3);

    for (const chunk of chunks) {
      expect(chunk.pageTo - chunk.pageFrom).toBeLessThanOrEqual(1);
      expect(chunk.pageFrom).toBeGreaterThanOrEqual(1);
      expect(chunk.pageTo).toBeLessThanOrEqual(3);
    }

    expect(chunks[0]?.section).toBe('Specifications');
    const troubleshootingChunk = chunks.find((c) =>
      c.text.includes('Gamma fault inspection'),
    );
    expect(troubleshootingChunk?.section).toBe('Troubleshooting');
    expect(troubleshootingChunk?.pageFrom).toBe(3);

    // Every table row stays intact inside whichever chunk contains it.
    const allChunkText = chunks.map((c) => c.text).join('\n');
    expect(allChunkText).toContain('Row A | 001 | 25 Nm | Steel');
    expect(allChunkText).toContain('Row B | 002 | 40 Nm | Brass');
    expect(allChunkText).toContain('Row C | 003 | 55 Nm | Alloy');
  });

  it('quotes text cleanly to at most 400 characters at a word boundary', () => {
    const short = 'Tighten the clamp gently.';
    expect(quote(short)).toBe(short);

    const long =
      'Disconnect power before removing the lower access cover and cleaning the drain pump filter housing. '.repeat(
        10,
      );
    const quoted = quote(long);
    expect(quoted.length).toBeLessThanOrEqual(400);
    expect(quoted.endsWith('…')).toBe(true);
    // Should not end with a truncated mid-word fragment from "housing".
    expect(quoted).not.toMatch(/\s[a-z]{1,2}…$/);
  });

  it('matches manufacturer domains strictly without suffix/prefix spoofing', () => {
    const domains = [
      { domain: 'bosch-home.com', manufacturer: 'Bosch Home Appliances' },
      { domain: 'grundfos.com', manufacturer: 'Grundfos' },
    ];

    expect(isHostUnderDomain('www.bosch-home.com', 'bosch-home.com')).toBe(true);
    expect(isHostUnderDomain('bosch-home.com', 'bosch-home.com')).toBe(true);
    expect(isHostUnderDomain('docs.eu.bosch-home.com', 'bosch-home.com')).toBe(true);

    expect(isHostUnderDomain('notbosch-home.com', 'bosch-home.com')).toBe(false);
    expect(isHostUnderDomain('bosch-home.com.example.org', 'bosch-home.com')).toBe(false);

    expect(matchManufacturerDomain('www.bosch-home.com', domains)).toEqual({
      domain: 'bosch-home.com',
      manufacturer: 'Bosch Home Appliances',
    });
    expect(matchManufacturerDomain('notbosch-home.com', domains)).toBeNull();
    expect(
      matchManufacturerDomain('bosch-home.com.example.org', domains),
    ).toBeNull();
  });
});
