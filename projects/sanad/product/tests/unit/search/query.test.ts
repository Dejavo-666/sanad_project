import { describe, expect, it } from 'vitest';
import {
  cleanQueryText,
  compactCodeKey,
  extractModelCodes,
  extractSizes,
  parseQuery,
  type QueryContext,
} from '@/modules/search/query';
import { buildWordVariants } from '@/modules/search/word-variants';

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
    { key: 'stop_valve', en: 'stop valve', ar: 'صمام', local: ['محبس'] },
  ],
};

describe('search query parsing', () => {
  it.each([
    'WAN28281GB',
    'wan 28281 gb',
    'WAN-28281-GB',
    'wan28281gb washing machine',
    'غسالة WAN28281GB',
    'ＷＡＮ２８２８１ＧＢ',
    'WAN\u200B28281GB',
    'WAN٢٨٢٨١GB',
    'bosch WAN 28281 gb E18',
    'wan 28281 gb not draining',
    'my WAN 28281 GB washer says E18',
  ])('recognises %s as the same model code', (input) => {
    expect(extractModelCodes(input)).toContain('WAN28281GB');
    expect(parseQuery(input, CONTEXT).codes).toContain('WAN28281GB');
  });

  it.each([
    '2024',
    'M8',
    '20mm',
    '1/2',
    'page 12',
    'step 3',
    'Bosch',
    'PN10',
    'part 44',
  ])('does not make a model code from %s', (input) => {
    expect(extractModelCodes(input)).toEqual([]);
  });

  it('handles part numbers with dots and slashes on the compact key', () => {
    expect(extractModelCodes('WAE24460GC/08')).toEqual(['WAE24460GC08']);
    expect(compactCodeKey('WAE-24460.GC/08')).toBe('WAE24460GC08');
  });

  it.each([
    ['1/2', 'fraction'],
    ['3/4 inch', 'fraction'],
    ['M8', 'thread'],
    ['M10x1.25', 'thread'],
    ['20mm', 'dimension'],
    ['20 mm', 'dimension'],
    ['٢٠ مم', 'dimension'],
    ['½', 'fraction'],
    ['10–12 bar', 'range'],
    ['PN10', 'pipe_class'],
    ['10 N m', 'dimension'],
    ['10 N·m', 'dimension'],
    ['20 مئوية', 'dimension'],
  ])('extracts %s as one size token', (input, kind) => {
    const sizes = extractSizes(input);
    expect(sizes).toHaveLength(1);
    expect(sizes[0]?.kind).toBe(kind);
  });

  it('treats a negative temperature as a value, not a range', () => {
    const sizes = extractSizes('store at -5°C');
    expect(sizes.some((item) => item.kind === 'dimension')).toBe(true);
    expect(sizes.some((item) => item.kind === 'range')).toBe(false);
  });

  it('recognises known manufacturers as whole words only', () => {
    expect(parseQuery('my bosch washer', CONTEXT).manufacturers).toEqual([
      'Bosch Home Appliances',
    ]);
    expect(parseQuery('a boschx gadget', CONTEXT).manufacturers).toEqual([]);
    expect(parseQuery('home appliances', CONTEXT).manufacturers).toEqual([]);
  });

  it('keeps the model code intact when short words follow it in a question', () => {
    const parsed = parseQuery('wan 28281 gb not draining', CONTEXT);
    expect(parsed.codes).toEqual(['WAN28281GB']);
    expect(parsed.words).toContain('not');
    expect(parsed.words).toContain('draining');
  });

  it('recognises categories and tools in English and Arabic', () => {
    expect(parseQuery('plumbing job', CONTEXT).categories).toContain('plumbing');
    expect(parseQuery('السباكة', CONTEXT).categories).toContain('plumbing');
    expect(parseQuery('screwdriver', CONTEXT).tools).toContain('screwdriver');
    expect(parseQuery('مفك', CONTEXT).tools).toContain('screwdriver');
  });

  it('adds English and Arabic words for a regional local term', () => {
    const parsed = parseQuery('الحنفية بتنقّط', CONTEXT);
    expect(parsed.localTerms).toContain('tap');
    expect(parsed.words).toContain('tap');
    expect(parsed.words).toContain('صنبور');
    expect(extractModelCodes('الحنفية بتنقط')).toEqual([]);
  });

  it('removes filler words in both languages', () => {
    const en = parseQuery('how do I find the my washer E18', CONTEXT);
    expect(en.words).not.toContain('how');
    expect(en.words).not.toContain('the');
    expect(en.words).not.toContain('my');
    expect(en.words).toContain('washer');
    expect(en.words).toContain('e18');

    const ar = parseQuery('كيف أعرف عندي في غسالتي', CONTEXT);
    expect(ar.words).not.toContain('كيف');
    expect(ar.words).not.toContain('عندي');
    expect(ar.words).not.toContain('في');
  });

  it('normalises hidden characters, full-width text and 500+ char input', () => {
    expect(cleanQueryText(`  WAN\u200B28281GB  `)).toBe('WAN28281GB');
    expect(cleanQueryText('x'.repeat(600)).length).toBe(200);
    expect(parseQuery('   ', CONTEXT).words).toEqual([]);
    expect(parseQuery('the my in', CONTEXT).words).toEqual([]);
  });

  it('survives SQL and tsquery punctuation without throwing', () => {
    for (const input of [
      "' OR 1=1 --",
      '&|!():*<>\\',
      'صيانة & (مضخة) | "فلتر"',
      '😀🚀',
    ]) {
      const parsed = parseQuery(input, CONTEXT);
      expect(parsed.normalized).toBeTypeOf('string');
    }
  });

  it('builds Arabic prefix, plural and pronoun variants', () => {
    const variants = buildWordVariants('حنفية');
    expect(variants).toContain('حنفيه');
    expect(variants).toContain('الحنفيه');
    expect(variants).toContain('بالحنفيه');
    expect(variants).toContain('حنفيات');
    const pronounVariants = buildWordVariants('فراملها');
    expect(pronounVariants).toContain('فرامل');
  });
});
