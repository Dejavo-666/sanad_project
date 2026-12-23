import type { LocaleCode } from '@/db/schema';
import { DEFAULT_TIME_ZONE } from '@/i18n/time-zone';

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

const MB = 1024 * 1024;

/** The plans count 1,000 MB as 1 GB, so "1000" in a plan reads as 1 GB. */
export function formatStorage(bytes: number, locale: LocaleCode = 'en'): string {
  const mb = bytes / MB;
  const text = mb >= 1000 ? `${formatNumber(mb / 1000)} GB` : `${formatNumber(mb)} MB`;
  // Isolated, or an Arabic sentence would show the unit before the number.
  return locale === 'ar' ? `\u2066${text}\u2069` : text;
}

export function formatMetricValue(
  metric: string,
  value: number,
  locale: LocaleCode = 'en',
): string {
  return metric === 'storage' ? formatStorage(value, locale) : formatNumber(value);
}

/**
 * The time zone is always given, so the server and the browser write the same
 * day; without one of the person's own it is the app's default.
 */
export function formatDate(
  iso: string,
  locale: LocaleCode,
  options: { timeZone?: string; time?: boolean } = {},
): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
      calendar: 'gregory',
      numberingSystem: 'latn',
      dateStyle: 'medium',
      ...(options.time ? { timeStyle: 'short' as const } : {}),
      timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export type JsonResult<T> = {
  ok: boolean;
  /** 0 when the server could not be reached. */
  status: number;
  data: T | null;
  /** The server's own explanation, in the page's language. */
  message: string | null;
  detail: string | null;
};

export async function postJson<T = unknown>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<JsonResult<T>> {
  const headers: Record<string, string> = {
    'x-locale': document.documentElement.lang === 'ar' ? 'ar' : 'en',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, status: 0, data: null, message: null, detail: null };
  }
  let data: T | null = null;
  try {
    data = (await response.json()) as T;
  } catch {
    data = null;
  }
  const error = response.ok
    ? undefined
    : (data as { error?: { message?: unknown; details?: { detail?: unknown } } } | null)?.error;
  return {
    ok: response.ok,
    status: response.status,
    data,
    message: typeof error?.message === 'string' ? error.message : null,
    detail: typeof error?.details?.detail === 'string' ? error.details.detail : null,
  };
}
