import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { hasLocale, type Formats } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing, type AppLocale } from './routing';
import { DEFAULT_TIME_ZONE } from './time-zone';

export { DEFAULT_TIME_ZONE };

export const i18nFormats: Formats = {
  dateTime: {
    short: {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
    medium: {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
    dateTime: {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    },
  },
  number: {
    integer: {
      maximumFractionDigits: 0,
    },
    precise: {
      maximumFractionDigits: 2,
    },
    percent: {
      style: 'percent',
      maximumFractionDigits: 1,
    },
  },
};

type MessageRecord = {
  [key: string]: string | MessageRecord;
};

function isMessageRecord(value: unknown): value is MessageRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).every(
    (entry) => typeof entry === 'string' || isMessageRecord(entry),
  );
}

async function loadLocaleMessages(locale: AppLocale): Promise<MessageRecord> {
  const dirPath = path.join(process.cwd(), 'messages', locale);
  const entries = await readdir(dirPath, { withFileTypes: true });
  const jsonFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort();

  const merged: MessageRecord = {};

  for (const fileName of jsonFiles) {
    const filePath = path.join(dirPath, fileName);
    const raw = await readFile(filePath, 'utf8');
    const parsed: unknown = JSON.parse(raw);

    if (!isMessageRecord(parsed)) {
      throw new Error(`Invalid message catalogue in ${filePath}`);
    }

    const namespace = fileName.slice(0, -'.json'.length);
    merged[namespace] = parsed;
  }

  return merged;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const messages = await loadLocaleMessages(locale);

  return {
    locale,
    messages,
    timeZone: DEFAULT_TIME_ZONE,
    formats: i18nFormats,
  };
});
