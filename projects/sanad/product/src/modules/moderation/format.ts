export function formatModerationDate(
  locale: 'en' | 'ar',
  value: string | null | undefined,
): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch (error) {
    console.error('moderation.date_format_failed', error);
    return value;
  }
}

export function formatModerationNumber(
  locale: 'en' | 'ar',
  value: number | string,
): string {
  if (typeof value === 'string') return value;
  try {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-GB', {
      maximumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    console.error('moderation.number_format_failed', error);
    return String(value);
  }
}
