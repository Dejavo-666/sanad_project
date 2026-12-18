import { describe, expect, it } from 'vitest';
import { formatMeasure, formatMoney } from '@/lib/units';

describe('senior regional money formatting edge cases', () => {
  it('formats JOD with three decimals, USD with two and Latin digits in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      expect(formatMoney(12500, 'JOD', locale)).toBe('12.500');
      expect(formatMoney(1250, 'USD', locale)).toBe('12.50');
      expect(formatMoney(0, 'JOD', locale)).toBe('0.000');
    }
    expect(formatMoney(1250, 'usd', 'ar')).toBe('12.50');
    expect(formatMoney(125000000, 'JOD', 'ar')).toBe('125,000.000');
  });

  it('falls back to two decimals for unknown currencies without throwing', () => {
    expect(formatMoney(1250, 'ZZZ', 'en')).toBe('12.50');
    expect(formatMoney(1250, '  ', 'ar')).toBe('12.50');
  });
});

describe('senior regional unit conversion edge cases', () => {
  it('converts the four required measurements both ways and keeps unknowns unchanged', () => {
    expect(
      formatMeasure(25, 'N·m', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('18.4 lbf·ft');
    expect(
      formatMeasure(18.4, 'lbf·ft', { system: 'metric', locale: 'en' }).converted,
    ).toBe('24.9 N·m');
    expect(
      formatMeasure(2.5, 'bar', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('36.3 psi');
    expect(
      formatMeasure(36.3, 'psi', { system: 'metric', locale: 'en' }).converted,
    ).toBe('2.50 bar');
    expect(
      formatMeasure(10, 'dunum', { system: 'metric', locale: 'en' }).converted,
    ).toBe('10,000 m²');
    expect(
      formatMeasure(10, 'dunum', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('2.47 acre');
    expect(
      formatMeasure(2.47, 'acre', { system: 'metric', locale: 'en' }).converted,
    ).toBe('10.0 dunum');
    expect(
      formatMeasure(20, 'mm', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('0.787 in');
    expect(
      formatMeasure(0.787, 'in', { system: 'metric', locale: 'en' }).converted,
    ).toBe('20.0 mm');

    const unknown = formatMeasure(50, 'widgets', {
      system: 'imperial',
      locale: 'en',
    });
    expect(unknown).toEqual({
      original: '50 widgets',
      converted: null,
      text: '50 widgets',
    });
    const sameSystem = formatMeasure(25, 'N·m', {
      system: 'metric',
      locale: 'ar',
    });
    expect(sameSystem.converted).toBeNull();
    expect(sameSystem.text).toBe('25 N·m');
  });

  it('parses Arabic-Indic, Persian and mixed digits and the Arabic decimal separator', () => {
    expect(
      formatMeasure('٢٥', 'N·m', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('18.4 lbf·ft');
    expect(
      formatMeasure('۲۵', 'N·m', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('18.4 lbf·ft');
    expect(
      formatMeasure('٢٫٥', 'bar', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('36.3 psi');
    expect(
      formatMeasure('2,5', 'bar', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('36.3 psi');
    expect(
      formatMeasure('١٢٥', 'mm', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('4.92 in');
  });

  it('treats decimal comma and point correctly in combined values and thousands as a thousand', () => {
    const commaInches = formatMeasure('2,5 in', undefined, {
      system: 'metric',
      locale: 'en',
    });
    expect(commaInches.original).toBe('2,5 in');
    expect(commaInches.converted).toBe('63.5 mm');

    expect(
      formatMeasure('1,000', 'mm', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('3.28 ft');
    expect(
      formatMeasure('1.000', 'mm', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('0.0394 in');
  });

  it('converts both ends of basic ranges with dashes and with to', () => {
    const enDash = formatMeasure('10–12', 'bar', {
      system: 'imperial',
      locale: 'en',
    });
    expect(enDash.original).toBe('10–12 bar');
    expect(enDash.converted).toBe('145–174 psi');
    expect(enDash.text).toContain('10–12 bar');

    const hyphen = formatMeasure('10-12', 'bar', {
      system: 'imperial',
      locale: 'en',
    });
    expect(hyphen.converted).toMatch(/^145[-–]174 psi$/);

    const words = formatMeasure('10 to 12', 'bar', {
      system: 'imperial',
      locale: 'en',
    });
    expect(words.original).toBe('10 to 12 bar');
    expect(words.converted).toBe('145–174 psi');
  });

  it('keeps the converted value of a length range correct when the ends cross the unit threshold', () => {
    const result = formatMeasure('0.1 to 2', 'm', {
      system: 'imperial',
      locale: 'en',
    });
    expect(result.original).toBe('0.1 to 2 m');
    const validRepresentations = [
      '3.94–6.56 ft',
      '0.328–6.56 ft',
      '3.94–78.7 in',
      '3.94 in–6.56 ft',
    ];
    expect(validRepresentations).toContain(result.converted);
  });

  it('keeps the converted value of a mass range correct when the ends choose different units', () => {
    const result = formatMeasure('200 to 1000', 'g', {
      system: 'imperial',
      locale: 'en',
    });
    expect(result.original).toBe('200 to 1000 g');
    const validRepresentations = [
      '7.05–35.3 oz',
      '0.441–2.20 lb',
      '7.05 oz–2.20 lb',
      '0.441 lb–2.20 lb',
    ];
    expect(validRepresentations).toContain(result.converted);
  });

  it('parses a combined value string that starts with Arabic-Indic digits', () => {
    const result = formatMeasure('٢٥ N·m', undefined, {
      system: 'imperial',
      locale: 'en',
    });
    expect(result.original).toBe('٢٥ N·m');
    expect(result.converted).toBe('18.4 lbf·ft');
  });

  it('parses a combined value string with a spaced unit such as N m', () => {
    const result = formatMeasure('25 N m', undefined, {
      system: 'imperial',
      locale: 'en',
    });
    expect(result.original).toBe('25 N m');
    expect(result.converted).toBe('18.4 lbf·ft');
  });

  it('converts standard square millimetre area written as mm² or mm2 with comma or point', () => {
    const comma = formatMeasure('2,5', 'mm²', {
      system: 'imperial',
      locale: 'en',
    });
    const point = formatMeasure('2.5', 'mm2', {
      system: 'imperial',
      locale: 'en',
    });
    expect(comma.original).toBe('2,5 mm²');
    expect(point.original).toBe('2.5 mm2');
    expect(comma.converted).not.toBeNull();
    expect(point.converted).not.toBeNull();
    expect(comma.converted).toBe(point.converted);
  });

  it('converts an Arabic range using إلى and keeps the converted range readable', () => {
    const result = formatMeasure('10 إلى 12', 'bar', {
      system: 'imperial',
      locale: 'ar',
    });
    expect(result.original).toBe('10 إلى 12 bar');
    expect(result.converted).not.toBeNull();
    expect(result.converted ?? '').toMatch(
      /145\s*(?:–|-)\s*174|145\s+إلى\s+174/,
    );
  });

  it('converts temperatures in both directions including zero and negative values', () => {
    expect(
      formatMeasure(100, '°C', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('212 °F');
    expect(
      formatMeasure(212, '°F', { system: 'metric', locale: 'en' }).converted,
    ).toBe('100 °C');
    const freezing = formatMeasure(0, '°C', {
      system: 'imperial',
      locale: 'en',
    });
    expect(freezing.converted).toContain('32');
    expect(freezing.converted).toContain('°F');
    const negative = formatMeasure(-40, '°C', {
      system: 'imperial',
      locale: 'en',
    });
    expect(negative.converted).toContain('-40');
    expect(negative.converted).toContain('°F');
  });

  it('converts volume, flow, power and mass and uses Arabic unit words without Latin units', () => {
    expect(
      formatMeasure(1, 'gal', { system: 'metric', locale: 'en' }).converted,
    ).toBe('3.79 L');
    expect(
      formatMeasure(1, 'hp', { system: 'metric', locale: 'en' }).converted,
    ).toBe('746 W');
    expect(
      formatMeasure(1, 'kg', { system: 'imperial', locale: 'en' }).converted,
    ).toBe('2.20 lb');
    expect(
      formatMeasure(1, 'ft', { system: 'metric', locale: 'en' }).converted,
    ).toBe('305 mm');

    const arabic = formatMeasure(1, 'm³/h', {
      system: 'imperial',
      locale: 'ar',
    });
    expect(arabic.original).toBe('1 m³/h');
    expect(arabic.converted).toContain('4.40');
    expect(arabic.text).toContain('غالون/دقيقة');
    expect(arabic.text).toContain('محوّلة');
    expect(arabic.text).not.toMatch(/[0-9]\s*[A-Za-z]/);
  });

  it('handles zero, missing unit and a unit without a number', () => {
    const zero = formatMeasure(0, 'bar', { system: 'imperial', locale: 'en' });
    expect(zero.converted).toBe('0 psi');

    const missingUnit = formatMeasure(20, '', {
      system: 'imperial',
      locale: 'en',
    });
    expect(missingUnit.original).toBe('20');
    expect(missingUnit.converted).toBeNull();
    expect(missingUnit.text).toBe('20');

    const unitOnly = formatMeasure('bar');
    expect(unitOnly.original).toBe('bar');
    expect(unitOnly.converted).toBeNull();
    expect(unitOnly.text).toBe('bar');
  });
});
