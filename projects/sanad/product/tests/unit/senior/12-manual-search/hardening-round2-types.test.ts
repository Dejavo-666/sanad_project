import { describe, expect, it } from 'vitest';
import type { ConfirmedProduct } from '@/modules/identification/types';
import {
  buildManualSearchQueries,
  documentMatchesConfirmedProduct,
} from '@/modules/manual-search/types';

function product(overrides: Partial<ConfirmedProduct> = {}): ConfirmedProduct {
  return {
    itemType: 'Washing machine',
    manufacturer: 'Bosch',
    model: 'WAN28281GB',
    engineCode: null,
    attributes: [],
    doubt: false,
    searchTerms: [],
    ...overrides,
  };
}

describe('manual search round 2 query and matching hardening', () => {
  it('removes an English street address whose suffix abbreviation has no period', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'WAN28281GB 44 Main St',
        itemType: 'Washing machine',
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Main');
    expect(joined).not.toMatch(/\bSt\b/);
  });

  it('removes an English street address whose suffix is Drive', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'WAN28281GB 12 Oak Drive',
        itemType: 'Washing machine',
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Oak');
    expect(joined).not.toContain('Drive');
  });

  it('removes a postal box address', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'WAN28281GB P.O. Box 1234',
        itemType: 'Washing machine',
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Box');
    expect(joined).not.toContain('1234');
  });

  it('removes an Arabic building address written with عمارة', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'عمارة النور 12',
        itemType: 'Washing machine',
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('عمارة');
    expect(joined).not.toContain('النور');
  });

  it('removes an Arabic neighbourhood address written with the definite article', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'الحي الشرقي 12',
        itemType: 'Washing machine',
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('الشرقي');
  });

  it('never includes a personal name joined to a model code with punctuation in one search term', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: 'Washing machine',
        searchTerms: ['Layla-Ali-WAN2828'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Layla');
    expect(joined).not.toContain('Ali');
  });

  it('never includes a phone number from search terms', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: '',
        searchTerms: ['+962 79 123 4567'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('962');
    expect(joined).not.toContain('4567');
  });

  it('matches an Arabic manufacturer when the document writes alef without hamza', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'إل جي', model: null },
        { publisher: 'ال جي', title: null, models: [] },
      ),
    ).toBe(true);
  });

  it('matches an Arabic manufacturer when the document writes alef maqsura instead of yaa', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'هيتاشي', model: null },
        { publisher: 'هيتاشى', title: null, models: [] },
      ),
    ).toBe(true);
  });

  it('matches an Arabic manufacturer when the document writes haa instead of taa marbuta', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'مؤسسة النور', model: null },
        { publisher: 'مؤسسه النور', title: null, models: [] },
      ),
    ).toBe(true);
  });

  it('matches an Arabic manufacturer written with a zero-width space inside the name', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'بوش', model: null },
        { publisher: 'بو\u200bش', title: null, models: [] },
      ),
    ).toBe(true);
  });
});
