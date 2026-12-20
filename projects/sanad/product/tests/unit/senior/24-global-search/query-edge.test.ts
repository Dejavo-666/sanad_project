import { describe, expect, it } from 'vitest';
import {
  parseSearchHistoryRaw,
  SEARCH_HISTORY_KEY,
  SEARCH_HISTORY_LIMIT,
} from '@/modules/search/history';
import {
  cleanQueryText,
  compactCodeKey,
  extractModelCodes,
  extractSizes,
  parseQuery,
  type QueryContext,
} from '@/modules/search/query';

const CONTEXT: QueryContext = {
  manufacturers: ['Bosch Home Appliances', 'Whirlpool', 'LG Electronics'],
  categories: [
    {
      slug: 'plumbing',
      name: { en: 'Plumbing', ar: 'السباكة' },
      description: { en: 'Plumbing work', ar: 'أعمال السباكة' },
    },
    {
      slug: 'appliances',
      name: { en: 'Home Appliances', ar: 'الأجهزة المنزلية' },
      description: { en: 'Appliances', ar: 'الأجهزة' },
    },
  ],
  localTerms: [
    { key: 'tap', en: 'tap', ar: 'صنبور', local: ['حنفية'] },
  ],
};

describe('senior search query edges', () => {
  it('recognises Persian digits, bidi marks, full-width spaces and compact keys in model codes', () => {
    expect(extractModelCodes('غسالة WAN\u06F2\u06F8\u06F2\u06F8\u06F1GB')).toEqual([
      'WAN28281GB',
    ]);
    expect(extractModelCodes('WAN\u202B28281\u202CGB')).toEqual(['WAN28281GB']);
    expect(extractModelCodes('WAN\u300028281\u3000GB')).toEqual(['WAN28281GB']);
    expect(compactCodeKey('WAN-28281.GB/08')).toBe('WAN28281GB08');
  });

  it('does not treat short fault codes or pipe classes as model codes', () => {
    expect(extractModelCodes('E18 error on the display')).toEqual([]);
    expect(extractModelCodes('DN50 drain pipe')).toEqual([]);
    expect(extractModelCodes('PN10 rated pipe')).toEqual([]);
  });

  it.each([
    ['3/4 inch', 'fraction'],
    ['M10×1.25', 'thread'],
    ['20 mm', 'dimension'],
    ['٢٠ مم', 'dimension'],
    ['½', 'fraction'],
    ['10 to 12 bar', 'range'],
    ['max. 16 A', 'dimension'],
    ['≤ 16A', 'dimension'],
    ['0 mm', 'dimension'],
    ['-5°C', 'dimension'],
    ['999999999999 mm', 'dimension'],
  ])('extracts %s as one size token', (input, kind) => {
    const sizes = extractSizes(input);
    expect(sizes).toHaveLength(1);
    expect(sizes[0]?.kind).toBe(kind);
  });

  it('treats decimal comma and decimal point sizes in the same way', () => {
    const comma = extractSizes('2,5 mm²');
    const point = extractSizes('2.5 mm2');
    expect(comma).toHaveLength(1);
    expect(point).toHaveLength(1);
    expect(comma[0]?.kind).toBe('dimension');
    expect(point[0]?.kind).toBe('dimension');
  });

  it('handles the Arabic decimal separator in a size value', () => {
    const sizes = extractSizes('٢٫٥ مم');
    expect(sizes).toHaveLength(1);
    expect(sizes[0]?.raw).toMatch(/2[.,٫]5\s*مم/);
  });

  it('recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius', () => {
    for (const input of ['0.23 kV', '10 Ω', '4.7 µF', '4.7 uF', '20 º C']) {
      const sizes = extractSizes(input);
      expect(sizes, input).toHaveLength(1);
      expect(sizes[0]?.kind, input).toBe('dimension');
    }
  });

  it('keeps the minus sign on a temperature written with a Unicode minus', () => {
    const sizes = extractSizes('store at \u22125°C');
    expect(sizes).toHaveLength(1);
    expect(sizes[0]?.raw).toMatch(/^[-−–]5/);
  });

  it('does not treat a spaced minus sign as a range separator', () => {
    const sizes = extractSizes('10 -12 bar');
    expect(sizes.some((item) => item.kind === 'range')).toBe(false);
    const negative = sizes.find((item) => item.kind === 'dimension');
    expect(negative?.raw).toContain('-12');
  });

  it('keeps the nominal value when a size has a tolerance', () => {
    const sizes = extractSizes('12 ±0.5 Nm');
    expect(sizes).toHaveLength(1);
    expect(sizes[0]?.raw).toContain('12');
    expect(sizes[0]?.raw).toContain('0.5');
  });

  it('normalises Arabic diacritics, tatweel and alef forms', () => {
    expect(parseQuery('الغَــسّالة', CONTEXT).normalized).toBe('الغساله');
    expect(parseQuery('أإآ', CONTEXT).normalized).toBe('ااا');
  });

  it('strips invisible characters and caps very long input at 200 characters', () => {
    expect(cleanQueryText('  WAN\u200B28281\u200F GB\t ')).toBe('WAN28281 GB');
    expect(cleanQueryText('x'.repeat(100_000))).toHaveLength(200);
    expect(parseQuery('😀'.repeat(1000), CONTEXT).words).toEqual([]);
  });

  it('does not keep fragments of contracted helper words as search words', () => {
    const washed = parseQuery("my washer won't drain", CONTEXT);
    expect(washed.words).not.toContain('won');
    expect(washed.words).toContain('washer');
    expect(washed.words).toContain('drain');

    const pump = parseQuery("the pump doesn't start", CONTEXT);
    expect(pump.words).not.toContain('doesn');
    expect(pump.words).toContain('pump');
    expect(pump.words).toContain('start');
  });

  it('removes an Arabic filler word with an attached conjunction', () => {
    const parsed = parseQuery('وكيف أنظف فلتر الغسالة', CONTEXT);
    expect(parsed.words).not.toContain('وكيف');
    expect(parsed.words).not.toContain('كيف');
    expect(parsed.words).toContain('الغساله');
  });

  it('does not recognise field or tool names inside longer words', () => {
    expect(parseQuery('plumbingx job', CONTEXT).categories).toEqual([]);
    expect(parseQuery('hammered the nail', CONTEXT).tools).not.toContain(
      'hammer',
    );
  });

  it('recognises an attached Arabic tool prefix and a regional local term', () => {
    expect(parseQuery('بالمفك', CONTEXT).tools).toContain('screwdriver');
    const local = parseQuery('الحنفية بتنقّط', CONTEXT);
    expect(local.localTerms).toContain('tap');
    expect(local.words).toContain('tap');
    expect(local.words).toContain('صنبور');
  });

  it('keeps ten distinct entries in the browser search history format', () => {
    expect(SEARCH_HISTORY_KEY).toBe('sanad.search.history');
    expect(SEARCH_HISTORY_LIMIT).toBe(10);
    expect(parseSearchHistoryRaw(null)).toEqual([]);
    expect(
      parseSearchHistoryRaw(
        JSON.stringify(['  E18  ', 'E18', 'tap', 42, '', 'tap']),
      ),
    ).toEqual(['E18', 'tap']);
    const many = Array.from({ length: 12 }, (_, index) => `query ${index}`);
    expect(parseSearchHistoryRaw(JSON.stringify(many))).toHaveLength(10);
  });
});
