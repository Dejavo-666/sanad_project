import { describe, expect, it } from 'vitest';
import type {
  ConfirmedProduct,
  IdentificationAttribute,
} from '@/modules/identification/types';
import {
  annotateManualSearchAnswer,
  assessManualFit,
  buildManualSearchQueries,
  classifyManualLink,
  documentMatchesConfirmedProduct,
  documentModelList,
  sanitizeStoredAnswer,
  type ManualSearchAnswer,
  type ManufacturerDomainEntry,
} from '@/modules/manual-search/types';
import {
  buildManualSearchSystemPrompt,
  buildManualSearchUserPrompt,
} from '@/modules/manual-search/prompts';
import { UNTRUSTED_CONTENT_RULE } from '@/server/ai/prompts';

function attr(
  value: Pick<IdentificationAttribute, 'key' | 'label' | 'value'>,
): IdentificationAttribute {
  return {
    confidence: 99,
    basis: 'read_from_label',
    evidence: '',
    ...value,
  };
}

function product(overrides: Partial<ConfirmedProduct> = {}): ConfirmedProduct {
  return {
    itemType: 'Washing machine',
    manufacturer: 'Bosch',
    model: 'WAN28281GB',
    engineCode: null,
    attributes: [],
    doubt: false,
    searchTerms: ['Washing machine', 'Bosch', 'WAN28281GB'],
    ...overrides,
  };
}

const DOMAINS: readonly ManufacturerDomainEntry[] = [
  { domain: 'bosch-home.com', manufacturer: 'Bosch Home Appliances' },
];

describe('manual search query building edge cases', () => {
  it('never includes a VIN written with hyphens or spaces in search terms', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: null,
        searchTerms: ['1HGCM826-33A004352', '1HGCM826 33A004352'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('1HGCM826');
    expect(joined).not.toContain('33A004352');
  });

  it('never includes a personal name from search terms when falling back to them', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: 'Washing machine',
        searchTerms: ['Layla Ahmed', 'Bosch WAN28281GB'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Layla');
  });

  it('never includes an Arabic neighbourhood address from search terms', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: 'Washing machine',
        searchTerms: ['حي الرابية', 'Bosch WAN28281GB'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('حي الرابية');
  });

  it('removes serials, emails and English addresses from query fields', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch admin@example.com',
        model: 'WAN28281GB 44 Main Street',
        itemType: 'Washing machine',
        attributes: [
          attr({
            key: 'serial',
            label: 'Serial number',
            value: '**********7788',
          }),
        ],
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('@');
    expect(joined).not.toContain('example.com');
    expect(joined).not.toContain('Main');
    expect(joined).not.toContain('Street');
    expect(joined).not.toContain('7788');
    expect(queries.length).toBeGreaterThan(0);
  });

  it('builds at most three queries from manufacturer, model and kind of manual', () => {
    const queries = buildManualSearchQueries(product());

    expect(queries).toEqual([
      'Bosch WAN28281GB Washing machine service manual',
      'Bosch WAN28281GB Washing machine installation manual',
      'Bosch WAN28281GB Washing machine parts catalogue service bulletin',
    ]);
  });

  it('returns no queries when every product detail is empty', () => {
    const queries = buildManualSearchQueries(
      product({
        itemType: '   ',
        manufacturer: '  ',
        model: '\t',
        engineCode: null,
        attributes: [],
        searchTerms: ['', '   '],
      }),
    );

    expect(queries).toEqual([]);
  });

  it('includes the shared untrusted-content rule and required guidance in the prompt', () => {
    const system = buildManualSearchSystemPrompt();
    expect(system).toContain(UNTRUSTED_CONTENT_RULE);
    for (const phrase of [
      'service manual',
      'installation manual',
      'parts catalogue',
      'bulletin',
      'official',
      'related models',
    ]) {
      expect(system.toLowerCase()).toContain(phrase);
    }

    const prompt = buildManualSearchUserPrompt([
      'Bosch WAN28281GB service manual',
      'Bosch WAN28281GB installation manual',
      'Bosch WAN28281GB parts catalogue',
      'Bosch WAN28281GB extra query',
    ]);
    expect(prompt).toContain('1. Bosch WAN28281GB service manual');
    expect(prompt).toContain('2. Bosch WAN28281GB installation manual');
    expect(prompt).toContain('3. Bosch WAN28281GB parts catalogue');
    expect(prompt).not.toContain('Bosch WAN28281GB extra query');
  });
});

describe('manual fit assessment edge cases', () => {
  it('normalises Arabic-Indic digits, Persian digits, case and separators in models', () => {
    expect(assessManualFit({ model: 'WAN28281GB' }, ['wan-28٢٨١gb'])).toBe(
      'exact',
    );
    expect(assessManualFit({ model: 'WAN۲۸۲۸۱GB' }, ['wan 28281 gb'])).toBe(
      'exact',
    );
  });

  it('normalises full-width model characters and decimal separators', () => {
    expect(
      assessManualFit({ model: 'WAN28281GB' }, ['ＷＡＮ２８２８１ＧＢ']),
    ).toBe('exact');
    expect(assessManualFit({ model: '2,5' }, ['2.5'])).toBe('exact');
  });

  it('does not treat a short model number as matching inside a longer one', () => {
    expect(assessManualFit({ model: '25' }, ['125'])).toBe('different');
    expect(assessManualFit({ model: '25' }, ['250'])).toBe('different');
    expect(assessManualFit({ model: '25' }, ['25.4'])).toBe('different');
  });

  it('recognises exact matches and same-family variants across a model list', () => {
    expect(assessManualFit({ model: 'WAN28281GB' }, ['SMH-9999'])).toBe(
      'different',
    );
    expect(assessManualFit({ model: 'WAN28281GB' }, ['WAN28281GB/08'])).toBe(
      'same_family',
    );
    expect(assessManualFit({ model: 'WAN28281GB/08' }, ['wan28281gb'])).toBe(
      'same_family',
    );
    expect(
      assessManualFit({ model: 'WAN28281GB' }, ['SMH-9999', 'wan 28281 gb']),
    ).toBe('exact');
  });

  it('returns unknown when the product or document has no usable model', () => {
    expect(assessManualFit({ model: null }, ['WAN28281GB'])).toBe('unknown');
    expect(assessManualFit({ model: '   ' }, ['WAN28281GB'])).toBe('unknown');
    expect(assessManualFit({ model: 'WAN28281GB' }, ['', '  '])).toBe(
      'unknown',
    );
    expect(assessManualFit(null, ['WAN28281GB'])).toBe('unknown');
  });

  it('merges models and suggested models, trimming and deduplicating case-insensitively', () => {
    expect(
      documentModelList({
        models: [' WAN28281GB ', 'SMH-9999', 'wan28281gb', ''],
        suggestedMeta: { models: ['ZX-1', 'smh-9999'] },
      }),
    ).toEqual(['WAN28281GB', 'SMH-9999', 'ZX-1']);
    expect(documentModelList({})).toEqual([]);
  });
});

describe('manual search link classification and answer sanitising', () => {
  it('marks official links only for hosts under manufacturer domains', () => {
    const official = classifyManualLink(
      'https://www.bosch-home.com/manuals/WAN28281GB.pdf',
      DOMAINS,
    );
    expect(official).toMatchObject({
      isOfficial: true,
      note: 'official_site',
      isPdf: true,
      isSafeHttp: true,
    });

    const lookalike = classifyManualLink(
      'https://bosch-home.com.evil.example/manual.pdf',
      DOMAINS,
    );
    expect(lookalike.isOfficial).toBe(false);
    expect(lookalike.note).toBe('not_confirmed_official');

    const prefixLookalike = classifyManualLink(
      'https://evilbosch-home.com/manual.pdf',
      DOMAINS,
    );
    expect(prefixLookalike.isOfficial).toBe(false);

    const credentialUrl = classifyManualLink(
      'https://www.bosch-home.com@evil.example/manual.pdf',
      DOMAINS,
    );
    expect(credentialUrl).toMatchObject({
      isSafeHttp: false,
      isOfficial: false,
    });
  });

  it('marks Google redirects as source known after opening and detects PDF targets', () => {
    const redirect = classifyManualLink(
      'https://www.google.com/url?q=https%3A%2F%2Fwww.bosch-home.com%2Fmanuals%2Fa.pdf&sa=U',
      DOMAINS,
    );
    expect(redirect).toMatchObject({
      isGoogleRedirect: true,
      isOfficial: false,
      isPdf: true,
      note: 'source_known_after_opening',
      isSafeHttp: true,
    });

    const vertex = classifyManualLink(
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc',
      DOMAINS,
    );
    expect(vertex.isGoogleRedirect).toBe(true);
    expect(vertex.note).toBe('source_known_after_opening');
    expect(vertex.isPdf).toBe(false);

    const lookalike = classifyManualLink(
      'https://google.com.evil.example/url?q=https://www.bosch-home.com/a.pdf',
      DOMAINS,
    );
    expect(lookalike.isGoogleRedirect).toBe(false);
    expect(lookalike.isOfficial).toBe(false);
  });

  it('keeps the answer text and suggestion HTML unchanged while dropping malformed entries', () => {
    const longText = `${'نص طويل '.repeat(15_000)}<script>alert("x")</script>`;
    const answer = sanitizeStoredAnswer({
      text: longText,
      citations: [
        {
          url: 'https://www.bosch-home.com/manual.pdf',
          title: 'Bosch manual',
          start: 1,
          end: 2,
          extra: 'ignored',
        },
        { url: 123 },
        null,
        { title: 'missing url' },
      ],
      suggestionsHtml: [
        '<div onclick="x()">Suggestion</div>',
        42,
        null,
        '<p>Second</p>',
      ],
      queries: ['q1', 7],
      extra: 'ignored',
    });

    expect(answer.text).toBe(longText);
    expect(answer.citations).toEqual([
      {
        url: 'https://www.bosch-home.com/manual.pdf',
        title: 'Bosch manual',
        start: 1,
        end: 2,
      },
    ]);
    expect(answer.suggestionsHtml).toEqual([
      '<div onclick="x()">Suggestion</div>',
      '<p>Second</p>',
    ]);
    expect(answer.queries).toEqual(['q1']);
  });

  it('handles null, arrays and wrong field types without throwing', () => {
    expect(sanitizeStoredAnswer(null)).toEqual({
      text: '',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    });
    expect(sanitizeStoredAnswer([])).toEqual({
      text: '',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    });
    expect(
      sanitizeStoredAnswer({
        text: 12,
        citations: 'none',
        suggestionsHtml: {},
        queries: null,
      }),
    ).toEqual({
      text: '',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    });
  });

  it('annotates links in order and flags nothing official when no official or redirect link exists', () => {
    const answer = (citations: ManualSearchAnswer['citations']) => ({
      text: 'answer',
      citations,
      suggestionsHtml: [],
      queries: [],
    });

    const empty = annotateManualSearchAnswer(answer([]), DOMAINS);
    expect(empty.nothingOfficial).toBe(true);
    expect(empty.hasOfficialLink).toBe(false);

    const unconfirmed = annotateManualSearchAnswer(
      answer([
        {
          url: 'https://example.com/manual.pdf',
          title: 'Other site',
          start: 0,
          end: 1,
        },
      ]),
      DOMAINS,
    );
    expect(unconfirmed.nothingOfficial).toBe(true);
    expect(unconfirmed.links[0]).toMatchObject({
      index: 0,
      note: 'not_confirmed_official',
      isOfficial: false,
      isPdf: true,
    });

    const official = annotateManualSearchAnswer(
      answer([
        {
          url: 'https://example.com/a.pdf',
          title: 'First',
          start: 0,
          end: 1,
        },
        {
          url: 'https://www.bosch-home.com/manuals/a.pdf',
          title: 'Second',
          start: 2,
          end: 3,
        },
      ]),
      DOMAINS,
    );
    expect(official.nothingOfficial).toBe(false);
    expect(official.hasOfficialLink).toBe(true);
    expect(official.links.map((link) => link.index)).toEqual([0, 1]);

    const redirect = annotateManualSearchAnswer(
      answer([
        {
          url: 'https://www.google.com/url?q=https://example.com/a.pdf',
          title: 'Redirect',
          start: 0,
          end: 1,
        },
      ]),
      DOMAINS,
    );
    expect(redirect.nothingOfficial).toBe(false);
    expect(redirect.hasRedirectLink).toBe(true);
    expect(redirect.hasOfficialLink).toBe(false);
  });
});

describe('own-document product matching edge cases', () => {
  it('matches documents by model family and rejects unrelated documents', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: 'WAN28281GB' },
        { models: ['WAN28281GB/08'] },
      ),
    ).toBe(true);
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: 'WAN28281GB' },
        { models: ['SMH-9999'] },
      ),
    ).toBe(false);
    expect(
      documentMatchesConfirmedProduct(null, { models: ['WAN28281GB'] }),
    ).toBe(false);
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: null },
        { publisher: 'Bosch Home Appliances', models: [] },
      ),
    ).toBe(true);
  });

  it('does not match a manufacturer name only as a substring of another word', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: null },
        { publisher: 'Boschma Tools', title: 'Generic guide', models: [] },
      ),
    ).toBe(false);
  });

  it('does not match a document whose listed models are a different model even when the publisher matches', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: 'WAN28281GB' },
        {
          publisher: 'Bosch',
          title: 'Bosch service manual',
          models: ['SMH-9999'],
        },
      ),
    ).toBe(false);
  });
});
