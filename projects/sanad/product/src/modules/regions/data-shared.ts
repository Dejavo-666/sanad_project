import 'server-only';
import type { ZodType } from 'zod';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { priceNotes, suppliers, userProfiles } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { PriceNoteView, SupplierView } from './types';

// Helpers shared by the regional data files (suppliers, prices, reports and review).

export type RegionalServiceOptions = {
  db?: Db;
  now?: Date;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

export function normalizeOptions(value: unknown): RegionalServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isRecord(value)) {
    return value as RegionalServiceOptions;
  }
  return {};
}

export function parseOrBadRequest<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError('bad_request', 400, {
      fields: result.error.issues.map((issue) => ({
        path: issue.path.map((segment) => String(segment)).join('.'),
        message: issue.message,
      })),
    });
  }
  return result.data;
}

export function normalizeCountryCode(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim().toUpperCase();
  return trimmed.length > 0 ? trimmed : null;
}

export async function loadProfileCountryAndCurrency(
  db: Db,
  userId: string,
): Promise<{ country: string | null; currency: string | null }> {
  const [row] = await db
    .select({
      country: userProfiles.country,
      currency: userProfiles.currency,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return {
    country: normalizeCountryCode(row?.country),
    currency: row?.currency ? row.currency.toUpperCase() : null,
  };
}

export function toSupplierView(
  row: typeof suppliers.$inferSelect,
  userId: string | null,
): SupplierView {
  const isOwn = userId !== null && row.addedBy === userId;
  return {
    id: row.id,
    country: row.country,
    city: row.city,
    name: row.name,
    categories: Array.isArray(row.categories) ? row.categories : [],
    url: row.url,
    phone: row.phone,
    status: row.status,
    isOwn,
    waitingForApproval: row.status === 'pending' && isOwn,
    addedBy: row.addedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toPriceView(
  row: typeof priceNotes.$inferSelect,
  userId: string | null,
): PriceNoteView {
  const isOwn = userId !== null && row.userId === userId;
  return {
    id: row.id,
    country: row.country,
    item: row.item,
    amount: row.amount,
    amountMinor: row.amount,
    currency: row.currency,
    shop: row.source,
    source: row.source,
    status: row.status,
    notedOn: row.notedOn.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isOwn,
    waitingForApproval: row.status === 'pending' && isOwn,
  };
}
