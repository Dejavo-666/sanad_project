import { describe, expect, it } from 'vitest';
import type {
  ConfirmedProduct,
  IdentificationAttribute,
} from '@/modules/identification/types';
import {
  buildManualSearchQueries,
  documentMatchesConfirmedProduct,
} from '@/modules/manual-search/types';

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

describe('manual search query and own-document hardening', () => {
  it('never includes a full-width VIN written in the model field', () => {
    const queries = buildManualSearchQueries(
      product({
        itemType: 'Car',
        manufacturer: 'Bosch',
        model: '１ＨＧＣＭ８２６３３Ａ００４３５２',
        attributes: [],
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('１ＨＧＣＭ８２６３３Ａ００４３５２');
    expect(joined).not.toContain('1HGCM82633A004352');
  });

  it('never includes a personal name stored together with a model code in one search term', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: 'Washing machine',
        attributes: [],
        searchTerms: ['Layla Ali WAN2828'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Layla');
    expect(joined).not.toContain('Ali');
  });

  it('never includes an Arabic neighbourhood address written with a shadda', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        itemType: '',
        attributes: [],
        searchTerms: ['حيّ الرابية 12'],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('الرابية');
  });

  it('removes an English street address whose suffix is abbreviated with a period', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'WAN28281GB 44 Main St.',
        itemType: 'Washing machine',
        attributes: [],
        searchTerms: [],
      }),
    );
    const joined = queries.join('\n');

    expect(joined).not.toContain('Main');
    expect(joined).not.toContain('St.');
  });

  it('keeps a model that ends in the same digits as the visible tail of a masked serial', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: 'Bosch',
        model: 'WAN-2828',
        itemType: 'Washing machine',
        attributes: [
          attr({
            key: 'serial',
            label: 'Serial number',
            value: '************2828',
          }),
        ],
        searchTerms: [],
      }),
    );

    expect(queries.join('\n')).toContain('WAN-2828');
  });

  it('matches an Arabic manufacturer written with tatweel in the document publisher', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'بوش', model: null },
        { publisher: 'بـوش', title: null, models: [] },
      ),
    ).toBe(true);
  });

  it('matches an Arabic manufacturer written with harakat in the document title', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'بوش', model: null },
        { publisher: null, title: 'دليل بُوش', models: [] },
      ),
    ).toBe(true);
  });
});
