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

describe('manual search query safety patterns', () => {
  it.each([
    'WAN28281GB 44 Main St',
    'WAN28281GB 12 Oak Drive',
    'WAN28281GB P.O. Box 1234',
    'عمارة النور 12',
    'الحي الشرقي 12',
    'ص.ب 1234',
    'حي الرابية 12',
    'حيّ الرابية 12',
    '+962 79 123 4567',
  ])('drops the address or phone number in model %j', (model) => {
    const queries = buildManualSearchQueries(product({ model }));
    expect(queries).toHaveLength(3);
    for (const query of queries) {
      expect(query.startsWith('Bosch Washing machine ')).toBe(true);
    }
  });

  it('keeps item types and model codes that only look like address words', () => {
    const hardDrive = buildManualSearchQueries(
      product({ manufacturer: 'Seagate', model: null, itemType: 'Hard drive' }),
    ).join('\n');
    expect(hardDrive).toContain('Hard drive');

    const gearBox = buildManualSearchQueries(
      product({ manufacturer: 'ZF', model: null, itemType: 'Gear box' }),
    ).join('\n');
    expect(gearBox).toContain('Gear box');

    const tv = buildManualSearchQueries(
      product({ manufacturer: 'Sony', model: 'KD-55X85J', itemType: 'Television' }),
    ).join('\n');
    expect(tv).toContain('KD-55X85J');
  });

  it('does not treat model codes and sizes as phone numbers', () => {
    for (const model of ['WAN28281GB', '60 x 85 cm', 'M8 x 1.25']) {
      const joined = buildManualSearchQueries(product({ model })).join('\n');
      expect(joined).toContain(`Bosch ${model} Washing machine`);
    }
  });

  it('never sends a phone number from search terms', () => {
    expect(
      buildManualSearchQueries(
        product({
          manufacturer: null,
          model: null,
          itemType: '',
          searchTerms: ['+962 79 123 4567'],
        }),
      ),
    ).toEqual([]);
  });

  it('does not match Arabic product words as addresses', () => {
    const joined = buildManualSearchQueries(
      product({ manufacturer: 'بوش', model: 'WAN28281GB', itemType: 'غسالة صحون' }),
    ).join('\n');
    expect(joined).toContain('بوش WAN28281GB غسالة صحون');
  });
});

describe('manual search fallback search terms', () => {
  it('keeps only the model code from a name joined to it with punctuation', () => {
    const joined = buildManualSearchQueries(
      product({ manufacturer: null, model: null, searchTerms: ['Layla-Ali-WAN2828'] }),
    ).join('\n');
    expect(joined).toContain('WAN2828');
    expect(joined).not.toContain('Layla');
    expect(joined).not.toContain('Ali');
  });

  it.each([
    'OMAR WAN2828',
    'LAYLA ALI WAN2828',
    'Mr JOHN SMITH WAN2828',
    'Layla Ali WAN2828',
    'Layla-Ali-WAN2828',
  ])('sends only the model code from fallback term %j', (term) => {
    const queries = buildManualSearchQueries(
      product({ manufacturer: null, model: null, searchTerms: [term] }),
    );
    expect(queries.length).toBeGreaterThan(0);
    const joined = queries.join('\n');
    expect(joined).toContain('WAN2828');
    for (const name of ['OMAR', 'LAYLA', 'ALI', 'Ali', 'JOHN', 'SMITH', 'Mr', 'Layla']) {
      expect(joined).not.toContain(name);
    }
    for (const query of queries) {
      expect(query.startsWith('WAN2828 Washing machine')).toBe(true);
    }
  });

  it('keeps hyphenated model codes unchanged', () => {
    for (const code of ['WAN-2828', 'KD-55X85J']) {
      const joined = buildManualSearchQueries(
        product({ manufacturer: null, model: null, searchTerms: [code] }),
      ).join('\n');
      expect(joined).toContain(code);
    }
  });
});

describe('manual search final edge cases', () => {
  const fallback = (searchTerms: string[]) =>
    buildManualSearchQueries(
      product({ manufacturer: null, model: null, searchTerms }),
    );

  it.each([
    ['ALI-WAN2828', 'WAN2828', ['ALI']],
    ['JOHN_WAN2828', 'WAN2828', ['JOHN']],
    ['WAN2828/OMAR', 'WAN2828', ['OMAR']],
    ['OMAR-WAN2828-ALI', 'WAN2828', ['OMAR', 'ALI']],
    ['KD-55X85J-OMAR', 'KD-55X85J', ['OMAR']],
  ])(
    'sends only the model code from %j, a capital name joined inside one word',
    (term, code, names) => {
      const queries = fallback([term]);
      expect(queries.length).toBeGreaterThan(0);
      for (const query of queries) {
        expect(query.startsWith(`${code} Washing machine `)).toBe(true);
        for (const name of names) {
          expect(query).not.toContain(name);
        }
      }
    },
  );

  it.each(['KD-55X85J', 'WAN-2828', 'M8', 'KDL-40W600B', 'WAN28281GB/EU'])(
    'keeps the real model code %j unchanged',
    (code) => {
      const queries = fallback([code]);
      expect(queries.length).toBeGreaterThan(0);
      for (const query of queries) {
        expect(query.startsWith(`${code} Washing machine `)).toBe(true);
      }
    },
  );

  it('chooses a code written with Arabic or Persian digits as the model', () => {
    for (const term of ['٢٨٢٨WAN', '۲۸۲۸WAN']) {
      const queries = fallback([term]);
      expect(queries.length).toBeGreaterThan(0);
      for (const query of queries) {
        expect(query.startsWith('2828WAN Washing machine ')).toBe(true);
      }
    }
  });

  it('keeps a product model made of capital letters and spaced digit groups', () => {
    for (const model of ['HW 12 345 678', 'WAN 28 281 GB']) {
      const queries = buildManualSearchQueries(product({ model }));
      expect(queries).toHaveLength(3);
      for (const query of queries) {
        expect(query.startsWith(`Bosch ${model} Washing machine `)).toBe(true);
      }
    }
  });

  it.each([
    '+962 79 123 4567',
    '079 123 4567',
    '0791 234 567',
    'Tel 79 123 4567',
    'TEL 79 123 4567',
    'Omar 79 123 4567',
    'LAYLA 79 123 4567',
    'هاتف 79 123 4567',
    '2020-01-15',
    '12 345 678',
  ])('still drops the phone-like model value %j', (model) => {
    const queries = buildManualSearchQueries(product({ model }));
    expect(queries).toHaveLength(3);
    for (const query of queries) {
      expect(query.startsWith('Bosch Washing machine ')).toBe(true);
    }
  });

  it.each([
    'SN 12 345 678',
    'VIN 12 345 678',
    'NO 79 123 4567',
    'PH 79 123 4567',
    'OMAR 79 123 4567',
    'ALI 79 123 4567',
    'ALI 555 123 4567',
  ])(
    'drops the labelled serial or name with phone number %j as a model',
    (model) => {
      const queries = buildManualSearchQueries(product({ model }));
      expect(queries).toHaveLength(3);
      for (const query of queries) {
        expect(query.startsWith('Bosch Washing machine ')).toBe(true);
      }
    },
  );

  it('never sends a name with a phone number as the engine code', () => {
    const queries = buildManualSearchQueries(
      product({
        manufacturer: null,
        model: null,
        searchTerms: [],
        engineCode: 'ALI 79 123 4567',
      }),
    );
    for (const query of queries) {
      expect(query).not.toContain('79 123');
    }
  });

  it('never lets a phone number through as a fallback search term', () => {
    expect(
      buildManualSearchQueries(
        product({
          manufacturer: null,
          model: null,
          itemType: '',
          searchTerms: ['HW 12 345 678'],
        }),
      ),
    ).toEqual([]);
  });

  it.each([
    ['brand Bosch', 'Bosch'],
    ['Brand: Bosch', 'Bosch'],
    ['manufacturer Bosch', 'Bosch'],
    ['Manufacturer - Bosch', 'Bosch'],
  ])('sends the labelled term %j without the label word', (term, brand) => {
    const queries = fallback([term, 'WAN28281GB']);
    expect(queries.length).toBeGreaterThan(0);
    for (const query of queries) {
      expect(query.startsWith(`${brand} WAN28281GB Washing machine `)).toBe(
        true,
      );
      expect(query.toLowerCase()).not.toContain('brand');
      expect(query.toLowerCase()).not.toContain('manufacturer');
    }
  });

  it('drops a label word with nothing after it', () => {
    const queries = fallback(['brand', 'WAN28281GB']);
    for (const query of queries) {
      expect(query.startsWith('WAN28281GB Washing machine ')).toBe(true);
    }
  });
});

describe('manual search Arabic manufacturer matching', () => {
  it.each([
    ['إل جي', 'ال جي'],
    ['هيتاشي', 'هيتاشى'],
    ['مؤسسة النور', 'مؤسسه النور'],
    ['بوش', 'بو​ش'],
  ])('matches manufacturer %j with publisher %j', (manufacturer, publisher) => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer, model: null },
        { publisher, title: null, models: [] },
      ),
    ).toBe(true);
  });

  it('still rejects a different manufacturer', () => {
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'بوش', model: null },
        { publisher: 'سامسونج', title: null, models: [] },
      ),
    ).toBe(false);
  });
});
