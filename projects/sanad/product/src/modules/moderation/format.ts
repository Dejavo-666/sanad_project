const ARABIC_INDIC_DIGITS_RE = /[\u0660-\u0669\u06f0-\u06f9]/g;

export function toLatinDigits(value: string): string {
  return value.replace(ARABIC_INDIC_DIGITS_RE, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
  });
}

export function formatModerationDate(
  locale: string | null | undefined,
  value: string | null | undefined,
): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    const formatted = new Intl.DateTimeFormat(
      locale === 'ar' ? 'ar' : 'en-GB',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      },
    ).format(date);
    return toLatinDigits(formatted);
  } catch (error) {
    console.error(
      'moderation.date_format_failed',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return value;
  }
}

export function formatModerationNumber(
  locale: string | null | undefined,
  value: number | string,
): string {
  if (typeof value === 'string') return toLatinDigits(value);
  try {
    const formatted = new Intl.NumberFormat(
      locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB',
      {
        maximumFractionDigits: 2,
      },
    ).format(value);
    return toLatinDigits(formatted)
      .replace(/\u066b/g, '.')
      .replace(/\u066c/g, ',');
  } catch (error) {
    console.error(
      'moderation.number_format_failed',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return String(value);
  }
}
