import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { appSettings } from '@/db/schema';
import { logEvent } from '@/server/log';
import {
  ARABIC_FONTS,
  DEFAULT_ARABIC_FONT,
  parseArabicFont,
  type ArabicFontId,
} from '@/modules/preferences/fonts';

export const DEFAULT_ARABIC_FONT_KEY = 'default_arabic_font';
export const STUDIO_AUTO_PUBLISH_LOW_KEY = 'studio_auto_publish_low';

type CachedFont = {
  value: ArabicFontId;
  fetchedAt: number;
};

type GlobalWithFontCache = typeof globalThis & {
  __sanadDefaultArabicFontCache__?: CachedFont | null;
};

const FONT_CACHE_TTL_MS = 60_000;

export function setDefaultArabicFontCacheForTests(font: ArabicFontId | null): void {
  const store = globalThis as GlobalWithFontCache;
  store.__sanadDefaultArabicFontCache__ = font
    ? { value: font, fetchedAt: Date.now() }
    : null;
}

export function replaceDefaultArabicFontCache(font: ArabicFontId): void {
  const store = globalThis as GlobalWithFontCache;
  store.__sanadDefaultArabicFontCache__ = { value: font, fetchedAt: Date.now() };
}

export async function getDefaultArabicFont(options?: { db?: Db }): Promise<ArabicFontId> {
  const store = globalThis as GlobalWithFontCache;
  const cached = store.__sanadDefaultArabicFontCache__;
  if (cached && Date.now() - cached.fetchedAt < FONT_CACHE_TTL_MS) {
    return cached.value;
  }
  try {
    const db = options?.db ?? (await getDb());
    const [row] = await db
      .select({ value: appSettings.value })
      .from(appSettings)
      .where(eq(appSettings.key, DEFAULT_ARABIC_FONT_KEY))
      .limit(1);
    const raw =
      typeof row?.value === 'string'
        ? row.value
        : row?.value &&
            typeof row.value === 'object' &&
            !Array.isArray(row.value) &&
            'font' in (row.value as Record<string, unknown>)
          ? (row.value as { font?: unknown }).font
          : row?.value;
    const font = parseArabicFont(raw, DEFAULT_ARABIC_FONT);
    store.__sanadDefaultArabicFontCache__ = { value: font, fetchedAt: Date.now() };
    return font;
  } catch (error) {
    logEvent('warn', 'settings.default_font_read_failed', {
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return cached?.value ?? DEFAULT_ARABIC_FONT;
  }
}

export async function saveDefaultArabicFont(
  font: string,
  actorId: string | null,
  dbOverride?: Db,
): Promise<ArabicFontId> {
  if (!ARABIC_FONTS.some((entry) => entry.id === font)) {
    throw new Error('Unknown Arabic font id.');
  }
  const chosen = parseArabicFont(font, DEFAULT_ARABIC_FONT);
  const db = dbOverride ?? (await getDb());
  const now = new Date();
  await db
    .insert(appSettings)
    .values({ key: DEFAULT_ARABIC_FONT_KEY, value: chosen, updatedBy: actorId, updatedAt: now })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value: chosen, updatedBy: actorId, updatedAt: now },
    });
  replaceDefaultArabicFontCache(chosen);
  return chosen;
}

export async function getAppSetting<T>(
  key: string,
  fallback: T,
  dbOverride?: Db,
): Promise<T> {
  const db = dbOverride ?? (await getDb());
  const [row] = await db
    .select({ value: appSettings.value })
    .from(appSettings)
    .where(eq(appSettings.key, key))
    .limit(1);
  if (!row) return fallback;
  return row.value as T;
}

export async function setAppSetting(
  key: string,
  value: unknown,
  actorId: string | null,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  const now = new Date();
  await db
    .insert(appSettings)
    .values({ key, value, updatedBy: actorId, updatedAt: now })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value, updatedBy: actorId, updatedAt: now },
    });
}

export async function isAutoPublishLowEnabled(dbOverride?: Db): Promise<boolean> {
  const value = await getAppSetting<unknown>(
    STUDIO_AUTO_PUBLISH_LOW_KEY,
    false,
    dbOverride,
  );
  return value === true;
}

export async function setAutoPublishLow(
  enabled: boolean,
  actorId: string | null,
  dbOverride?: Db,
): Promise<void> {
  await setAppSetting(STUDIO_AUTO_PUBLISH_LOW_KEY, enabled === true, actorId, dbOverride);
}
