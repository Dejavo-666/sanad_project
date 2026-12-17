import { describe, expect, it } from 'vitest';
import {
  convert,
  normalizeDigits,
  normalizeUnit,
  sameValue,
} from '@/modules/claims/units';

describe('claims units', () => {
  it('normalizes Arabic-Indic and Extended Arabic-Indic digits and decimal separators', () => {
    expect(normalizeDigits('٢٥٫٥')).toBe('25.5');
    expect(normalizeDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
    expect(normalizeDigits('٠.٧ مم')).toBe('0.7 مم');
  });

  it('normalizes English and Arabic unit aliases to canonical units', () => {
    expect(normalizeUnit('N·m')).toBe('Nm');
    expect(normalizeUnit('نيوتن متر')).toBe('Nm');
    expect(normalizeUnit('lb-ft')).toBe('ft-lb');
    expect(normalizeUnit('بار')).toBe('bar');
    expect(normalizeUnit('فولت')).toBe('V');
    expect(normalizeUnit('أمبير')).toBe('A');
    expect(normalizeUnit('واط')).toBe('W');
    expect(normalizeUnit('مم²')).toBe('mm²');
    expect(normalizeUnit('ملم')).toBe('mm');
    expect(normalizeUnit('درجة مئوية')).toBe('°C');
    expect(normalizeUnit('درجة')).toBe('°C');
    expect(normalizeUnit('°')).toBe('°C');
    expect(normalizeUnit('C')).toBe('°C');
    expect(normalizeUnit('F')).toBe('°F');
    expect(normalizeUnit('فهرنهايت')).toBe('°F');
    expect(normalizeUnit('غرام لكل دونم')).toBe('g/dunum');
    expect(normalizeUnit('unknown-unit')).toBeNull();
  });

  it('converts between compatible units accurately', () => {
    expect(convert(25, 'Nm', 'ft-lb')).toBeCloseTo(18.439, 2);
    expect(convert(2, 'bar', 'psi')).toBeCloseTo(29.0075, 2);
    expect(convert(200, 'kPa', 'bar')).toBeCloseTo(2, 5);
    expect(convert(0.5, 'in', 'mm')).toBeCloseTo(12.7, 4);
    expect(convert(1.5, 'L', 'mL')).toBeCloseTo(1500, 4);
    expect(convert(1, 'kg/dunum', 'kg/ha')).toBeCloseTo(10, 4);
    expect(convert(100, '°C', '°F')).toBeCloseTo(212, 4);
    expect(convert(32, '°F', '°C')).toBeCloseTo(0, 4);
    expect(convert(14, 'AWG', 'mm²')).toBeCloseTo(2.08, 1);
  });

  it('returns null when converting incompatible or nominal units', () => {
    expect(convert(25, 'Nm', 'bar')).toBeNull();
    expect(convert(230, 'V', 'A')).toBeNull();
    expect(convert(25, 'DN', 'mm')).toBeNull();
    expect(convert(10, 'M', 'mm')).toBeNull();
  });

  it('compares values with 1% tolerance after unit conversion', () => {
    expect(
      sameValue({ value: 25, unit: 'Nm' }, { value: 18.44, unit: 'ft-lb' }),
    ).toBe(true);
    expect(
      sameValue({ value: 25, unit: 'نيوتن متر' }, { value: 18.4, unit: 'ft-lb' }),
    ).toBe(true);
    // 18 ft-lb is ~24.40 Nm (~2.4% away from 25 Nm), outside 1% tolerance.
    expect(
      sameValue({ value: 25, unit: 'Nm' }, { value: 18, unit: 'ft-lb' }),
    ).toBe(false);

    expect(
      sameValue({ value: 2, unit: 'bar' }, { value: 29, unit: 'psi' }),
    ).toBe(true);
    expect(
      sameValue({ value: 100, unit: '°C' }, { value: 212, unit: '°F' }),
    ).toBe(true);
    expect(
      sameValue({ value: 0, unit: '°C' }, { value: 32, unit: '°F' }),
    ).toBe(true);
    expect(
      sameValue({ value: 180, unit: 'درجة' }, { value: 356, unit: '°F' }),
    ).toBe(true);
    expect(
      sameValue({ value: 350, unit: 'C' }, { value: 662, unit: 'F' }),
    ).toBe(true);
    expect(
      sameValue({ value: 2, unit: 'kg/dunum' }, { value: 20, unit: 'kg/ha' }),
    ).toBe(true);
    expect(
      sameValue({ value: 25, unit: 'DN' }, { value: 25, unit: 'DN' }),
    ).toBe(true);
    expect(
      sameValue({ value: 25, unit: 'DN' }, { value: 32, unit: 'DN' }),
    ).toBe(false);
  });
});
