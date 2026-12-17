import { describe, expect, it } from 'vitest';
import {
  ARABIC_FONTS,
  ARABIC_FONT_COOKIE,
  DEFAULT_ARABIC_FONT,
  parseArabicFont,
} from '@/modules/preferences/fonts';

describe('parseArabicFont', () => {
  it('accepts each of the five font ids', () => {
    for (const font of ARABIC_FONTS) {
      expect(parseArabicFont(font.id)).toBe(font.id);
    }

    expect(parseArabicFont('cairo')).toBe('cairo');
    expect(parseArabicFont('plex')).toBe('plex');
    expect(parseArabicFont('noto')).toBe('noto');
    expect(parseArabicFont('tajawal')).toBe('tajawal');
    expect(parseArabicFont('almarai')).toBe('almarai');
  });

  it('falls back to cairo for anything else', () => {
    const invalidValues: unknown[] = [
      undefined,
      null,
      '',
      'CAIRO',
      ' cairo',
      'cairo ',
      'comic',
      1,
      { id: 'cairo' },
    ];

    for (const value of invalidValues) {
      expect(parseArabicFont(value)).toBe('cairo');
    }
  });

  it('exports the expected font metadata and cookie name', () => {
    expect(ARABIC_FONTS.map((font) => font.id)).toEqual([
      'cairo',
      'plex',
      'noto',
      'tajawal',
      'almarai',
    ]);
    expect(ARABIC_FONTS.map((font) => font.cssFamily)).toEqual([
      'Cairo',
      'IBM Plex Sans Arabic',
      'Noto Sans Arabic',
      'Tajawal',
      'Almarai',
    ]);
    expect(DEFAULT_ARABIC_FONT).toBe('cairo');
    expect(ARABIC_FONT_COOKIE).toBe('sanad_ar_font');
  });
});
