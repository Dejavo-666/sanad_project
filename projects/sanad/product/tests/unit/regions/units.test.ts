import { describe, expect, it } from 'vitest';
import { formatMeasure, formatMoney } from '@/lib/units';

describe('regional money and units', () => {
  it('shows JOD with three decimals and USD with two in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      expect(formatMoney(12500, 'JOD', locale)).toBe('12.500');
      expect(formatMoney(1250, 'USD', locale)).toBe('12.50');
    }
  });

  it('converts the required measurements both ways with three significant figures', () => {
    const torqueOut = formatMeasure(25, 'N·m', {
      system: 'imperial',
      locale: 'en',
    });
    expect(torqueOut.original).toBe('25 N·m');
    expect(torqueOut.converted).toBe('18.4 lbf·ft');
    expect(torqueOut.text).toContain('25 N·m');
    expect(torqueOut.text).toContain('18.4 lbf·ft');
    expect(torqueOut.text).toContain('converted');

    const torqueBack = formatMeasure(18.4, 'lbf·ft', {
      system: 'metric',
      locale: 'en',
    });
    expect(torqueBack.converted).toContain('24.9');
    expect(torqueBack.converted).toContain('N·m');

    const pressureOut = formatMeasure(2.5, 'bar', {
      system: 'imperial',
      locale: 'en',
    });
    expect(pressureOut.converted).toBe('36.3 psi');
    const pressureBack = formatMeasure(36.3, 'psi', {
      system: 'metric',
      locale: 'en',
    });
    expect(pressureBack.converted).toBe('2.50 bar');

    const dunumMetric = formatMeasure(10, 'dunum', {
      system: 'metric',
      locale: 'en',
    });
    expect(dunumMetric.converted).toBe('10,000 m²');
    const dunumImperial = formatMeasure(10, 'dunum', {
      system: 'imperial',
      locale: 'en',
    });
    expect(dunumImperial.converted).toBe('2.47 acre');
    const acreMetric = formatMeasure(2.47, 'acre', {
      system: 'metric',
      locale: 'en',
    });
    expect(acreMetric.original).toBe('2.47 acre');
    expect(acreMetric.converted).toBe('10.0 dunum');

    const dunumArabicImperial = formatMeasure(10, 'dunum', {
      system: 'imperial',
      locale: 'ar',
    });
    expect(dunumArabicImperial.text).toContain('إيكر');
    expect(dunumArabicImperial.text).not.toContain('فدان');
    const feddan = formatMeasure(5, 'فدان', { system: 'metric', locale: 'ar' });
    expect(feddan.converted).toBeNull();

    const mmOut = formatMeasure(20, 'mm', {
      system: 'imperial',
      locale: 'en',
    });
    expect(mmOut.converted).toBe('0.787 in');
    const inchBack = formatMeasure(0.787, 'in', {
      system: 'metric',
      locale: 'en',
    });
    expect(inchBack.converted).toBe('20.0 mm');
  });

  it('handles unknown units, Arabic-Indic digits, ranges and Arabic unit words', () => {
    const unknown = formatMeasure(50, 'widgets', {
      system: 'imperial',
      locale: 'en',
    });
    expect(unknown.converted).toBeNull();
    expect(unknown.original).toBe('50 widgets');
    expect(unknown.text).toBe('50 widgets');

    const arabicDigits = formatMeasure('٢٥', 'N·m', {
      system: 'imperial',
      locale: 'en',
    });
    expect(arabicDigits.original).toBe('٢٥ N·m');
    expect(arabicDigits.converted).toBe('18.4 lbf·ft');

    const range = formatMeasure('10–12', 'bar', {
      system: 'imperial',
      locale: 'en',
    });
    expect(range.converted).toContain('145');
    expect(range.converted).toContain('174');
    expect(range.converted).toContain('psi');
    expect(range.text).toContain('10–12 bar');

    const arabic = formatMeasure(2.5, 'bar', {
      system: 'imperial',
      locale: 'ar',
    });
    expect(arabic.original).toBe('2.5 bar');
    expect(arabic.text).toContain('بار');
    expect(arabic.text).toContain('رطل/بوصة مربعة');
    expect(arabic.text).toContain('محوّلة');
    expect(arabic.text).not.toMatch(/[0-9]\s*(bar|psi)/);
    expect(arabic.text).toContain('36.3');

    const sameSystem = formatMeasure(20, 'mm', {
      system: 'metric',
      locale: 'en',
    });
    expect(sameSystem.converted).toBeNull();
    expect(sameSystem.text).toBe('20 mm');

    const temperature = formatMeasure(100, '°C', {
      system: 'imperial',
      locale: 'en',
    });
    expect(temperature.converted).toBe('212 °F');
    const temperatureBack = formatMeasure(212, '°F', {
      system: 'metric',
      locale: 'en',
    });
    expect(temperatureBack.converted).toBe('100 °C');
  });
});
