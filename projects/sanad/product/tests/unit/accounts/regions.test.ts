import { describe, expect, it } from 'vitest';
import {
  COUNTRIES,
  CURRENCIES,
  getCountryByCode,
  getCurrencyByCode,
} from '@/modules/accounts/types';

describe('regional countries and currencies data', () => {
  it('lists Jordan first and contains ISO countries in English and Arabic with valid currencies and units', () => {
    expect(COUNTRIES.length).toBeGreaterThanOrEqual(240);
    expect(COUNTRIES[0]?.code).toBe('JO');
    expect(COUNTRIES[0]?.name.en).toBe('Jordan');
    expect(COUNTRIES[0]?.name.ar).toBe('الأردن');
    expect(COUNTRIES[0]?.defaultCurrency).toBe('JOD');
    expect(COUNTRIES[0]?.defaultUnits).toBe('metric');

    const seenCodes = new Set<string>();
    for (const country of COUNTRIES) {
      expect(country.code).toMatch(/^[A-Z]{2}$/);
      expect(seenCodes.has(country.code), `Duplicate country ${country.code}`).toBe(false);
      seenCodes.add(country.code);

      expect(country.name.en.trim().length).toBeGreaterThan(0);
      expect(country.name.ar.trim().length).toBeGreaterThan(0);
      expect(['metric', 'imperial']).toContain(country.defaultUnits);
      expect(
        getCurrencyByCode(country.defaultCurrency),
        `Missing currency ${country.defaultCurrency} referenced by ${country.code}`,
      ).toBeDefined();
    }

    expect(getCountryByCode('US')?.defaultUnits).toBe('imperial');
    expect(getCountryByCode('US')?.defaultCurrency).toBe('USD');
  });

  it('defines unique currencies and sets 3 minor units for JOD, KWD, BHD, OMR, and TND', () => {
    expect(CURRENCIES.length).toBeGreaterThan(100);

    const seenCodes = new Set<string>();
    for (const currency of CURRENCIES) {
      expect(currency.code).toMatch(/^[A-Z]{3}$/);
      expect(seenCodes.has(currency.code), `Duplicate currency ${currency.code}`).toBe(false);
      seenCodes.add(currency.code);

      expect(currency.symbol.trim().length).toBeGreaterThan(0);
      expect([0, 2, 3]).toContain(currency.minorUnits);
      expect(currency.name.en.trim().length).toBeGreaterThan(0);
      expect(currency.name.ar.trim().length).toBeGreaterThan(0);
    }

    for (const code of ['JOD', 'KWD', 'BHD', 'OMR', 'TND'] as const) {
      const currency = getCurrencyByCode(code);
      expect(currency, `Currency ${code} should exist`).toBeDefined();
      expect(currency?.minorUnits).toBe(3);
    }

    expect(getCurrencyByCode('USD')?.minorUnits).toBe(2);
    expect(getCurrencyByCode('JPY')?.minorUnits).toBe(0);
  });
});
