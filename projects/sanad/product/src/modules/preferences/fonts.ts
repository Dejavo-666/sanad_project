export const ARABIC_FONTS = [
  {
    id: 'cairo',
    label: 'Cairo',
    cssFamily: 'Cairo',
  },
  {
    id: 'plex',
    label: 'IBM Plex Sans Arabic',
    cssFamily: 'IBM Plex Sans Arabic',
  },
  {
    id: 'noto',
    label: 'Noto Sans Arabic',
    cssFamily: 'Noto Sans Arabic',
  },
  {
    id: 'tajawal',
    label: 'Tajawal',
    cssFamily: 'Tajawal',
  },
  {
    id: 'almarai',
    label: 'Almarai',
    cssFamily: 'Almarai',
  },
] as const;

export type ArabicFontId = (typeof ARABIC_FONTS)[number]['id'];

export type ArabicFontOption = (typeof ARABIC_FONTS)[number];

export const DEFAULT_ARABIC_FONT: ArabicFontId = 'cairo';

export const ARABIC_FONT_COOKIE = 'sanad_ar_font';

export function parseArabicFont(
  value: unknown,
  fallback: ArabicFontId = DEFAULT_ARABIC_FONT,
): ArabicFontId {
  if (typeof value !== 'string') {
    return fallback;
  }

  const match = ARABIC_FONTS.find((font) => font.id === value);
  return match ? match.id : fallback;
}
