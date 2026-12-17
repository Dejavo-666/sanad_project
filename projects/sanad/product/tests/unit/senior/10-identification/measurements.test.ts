import { describe, expect, it } from 'vitest';
import {
  getMeasurementHowTo,
  measurementsToAttributes,
  normalizeMeasurementUnit,
  parseMeasurementNumber,
} from '@/modules/identification/normalize';

describe('measurement number parsing edge cases', () => {
  it('parses Arabic-Indic and Persian digits mixed with Latin digits', () => {
    expect(parseMeasurementNumber('٣٢')).toBe(32);
    expect(parseMeasurementNumber('۱۲3')).toBe(123);
    expect(parseMeasurementNumber('٤٥٦')).toBe(456);
  });

  it('parses the Arabic decimal separator and decimal comma and point', () => {
    expect(parseMeasurementNumber('۱۲٫۵')).toBe(12.5);
    expect(parseMeasurementNumber('٣٫٢٥')).toBe(3.25);
    expect(parseMeasurementNumber('3,5')).toBe(3.5);
    expect(parseMeasurementNumber('2.5')).toBe(2.5);
    expect(parseMeasurementNumber('0,5')).toBe(0.5);
    expect(parseMeasurementNumber('0.5')).toBe(0.5);
  });

  it('parses fractions and mixed numbers including negative signs and en dashes', () => {
    expect(parseMeasurementNumber('3/4')).toBe(0.75);
    expect(parseMeasurementNumber('1 1/2')).toBe(1.5);
    expect(parseMeasurementNumber('2-1/2')).toBe(2.5);
    expect(parseMeasurementNumber('١ ١/٢')).toBe(1.5);
    expect(parseMeasurementNumber('-2 1/2')).toBe(-2.5);
    expect(parseMeasurementNumber('–1/2')).toBe(-0.5);
  });

  it('parses a number followed by a unit text', () => {
    expect(parseMeasurementNumber('2,5 mm²')).toBe(2.5);
    expect(parseMeasurementNumber('2.5 mm2')).toBe(2.5);
    expect(parseMeasurementNumber('0.23 kV')).toBe(0.23);
    expect(parseMeasurementNumber('12 mm')).toBe(12);
  });

  it('returns null for empty, non-numeric, zero-denominator and non-finite input', () => {
    expect(parseMeasurementNumber('')).toBeNull();
    expect(parseMeasurementNumber('   ')).toBeNull();
    expect(parseMeasurementNumber('not a number')).toBeNull();
    expect(parseMeasurementNumber('1/0')).toBeNull();
    expect(parseMeasurementNumber('9'.repeat(400))).toBeNull();
    expect(parseMeasurementNumber(Number.NaN)).toBeNull();
    expect(parseMeasurementNumber(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('handles zero and negative values', () => {
    expect(parseMeasurementNumber('0')).toBe(0);
    expect(parseMeasurementNumber('0,0')).toBe(0);
    expect(parseMeasurementNumber('-5')).toBe(-5);
    expect(parseMeasurementNumber('−12,5')).toBe(-12.5);
    expect(parseMeasurementNumber(0)).toBe(0);
    expect(parseMeasurementNumber(-3.5)).toBe(-3.5);
  });
});

describe('measurement unit normalization edge cases', () => {
  it('normalizes common length, flow, pressure, electrical and Arabic unit aliases', () => {
    expect(normalizeMeasurementUnit('millimeters')).toBe('mm');
    expect(normalizeMeasurementUnit('ملم')).toBe('mm');
    expect(normalizeMeasurementUnit('مم')).toBe('mm');
    expect(normalizeMeasurementUnit('مليمتر')).toBe('mm');
    expect(normalizeMeasurementUnit('لتر/دقيقة')).toBe('L/min');
    expect(normalizeMeasurementUnit('L/min')).toBe('L/min');
    expect(normalizeMeasurementUnit('lpm')).toBe('L/min');
    expect(normalizeMeasurementUnit('m3/h')).toBe('m³/h');
    expect(normalizeMeasurementUnit('kPa')).toBe('kPa');
    expect(normalizeMeasurementUnit('ohms')).toBe('Ω');
    expect(normalizeMeasurementUnit('أوم')).toBe('Ω');
    expect(normalizeMeasurementUnit('°C')).toBe('°C');
  });

  it('normalizes microfarad written as uF the same as µF', () => {
    expect(normalizeMeasurementUnit('uF')).toBe('µF');
    expect(normalizeMeasurementUnit('µF')).toBe('µF');
  });

  it('normalizes ordinal degree and spaced degree forms to °C', () => {
    expect(normalizeMeasurementUnit('º C')).toBe('°C');
    expect(normalizeMeasurementUnit('° C')).toBe('°C');
  });
});

describe('measurement attributes', () => {
  it('marks a photo-sourced measurement as an estimate with the localized evidence text', () => {
    const attributes = measurementsToAttributes(
      [
        {
          name: 'Outside diameter',
          value: '٣٢',
          unit: 'millimeters',
          source: 'photo',
        },
      ],
      'ar',
    );

    expect(attributes).toHaveLength(1);
    expect(attributes[0]?.key).toBe('dimension');
    expect(attributes[0]?.value).toBe('32 mm');
    expect(attributes[0]?.basis).toBe('seen_in_photo');
    expect(attributes[0]?.confidence).toBe(80);
    expect(attributes[0]?.estimate).toBe(true);
    expect(attributes[0]?.evidence).toBe('تقدير من صورة');
  });

  it('marks a user measurement as measured with confidence 95 and no estimate flag', () => {
    const attributes = measurementsToAttributes(
      [
        {
          name: 'Outside diameter',
          value: '32',
          unit: 'mm',
          source: 'user',
        },
      ],
      'ar',
    );

    expect(attributes[0]?.basis).toBe('measured');
    expect(attributes[0]?.confidence).toBe(95);
    expect(attributes[0]?.estimate).toBeUndefined();
    expect(attributes[0]?.evidence).toBe('قِسته بنفسك');
  });

  it('classifies thread pitch measurements, flow measurements and invalid entries', () => {
    const attributes = measurementsToAttributes(
      [
        { name: 'Thread pitch', value: '1.5', unit: 'mm' },
        {
          name: 'Water flow',
          value: '12,5',
          unit: 'لتر/دقيقة',
          source: 'user',
        },
        { name: '', value: '5', unit: 'mm' },
        { name: 'Length', value: 'not a number', unit: 'mm' },
      ],
      'en',
    );

    expect(attributes).toHaveLength(2);
    expect(attributes[0]?.key).toBe('thread');
    expect(attributes[1]?.value).toBe('12.5 L/min');
    expect(attributes[1]?.key).toBe('other');
    expect(measurementsToAttributes(null)).toEqual([]);
  });
});

describe('measurement how-to explanations', () => {
  it('explains diameter and flow measurement in both languages', () => {
    expect(getMeasurementHowTo('Outside diameter', 'en').toLowerCase()).toContain(
      'caliper',
    );
    expect(getMeasurementHowTo('Outside diameter', 'en')).toContain('3.14');
    expect(getMeasurementHowTo('Outside diameter', 'ar')).toContain('فرجار');
    expect(getMeasurementHowTo('Water flow', 'en').toLowerCase()).toContain(
      'bucket',
    );
    expect(getMeasurementHowTo('Water flow', 'en').toLowerCase()).toContain(
      'stopwatch',
    );
    expect(getMeasurementHowTo('تدفق الماء', 'ar')).toContain('دلو');
  });

  it('gives a mathematically correct thread pitch method instead of dividing crest count by 10', () => {
    const english = getMeasurementHowTo('Thread pitch', 'en');
    const arabic = getMeasurementHowTo('خيط اللولب', 'ar');

    expect(english).not.toMatch(/count[^.]*10\s*mm[^.]*divide[^.]*by\s*10/i);
    expect(arabic).not.toMatch(/اقسم\s+العدد\s+على\s+10/);
  });
});
