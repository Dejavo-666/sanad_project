import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { suppliers } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { normalizeDigits, normalizeForComparison } from '@/modules/claims/numbers';
import {
  isGoogleRedirectUrl,
  parseHttpUrl,
} from '@/modules/manual-search/types';
import { enforceRateLimit } from '@/server/rate-limit';
import {
  supplierInputSchema,
  type SupplierInput,
  type SupplierView,
} from './types';
import {
  loadProfileCountryAndCurrency,
  normalizeCountryCode,
  normalizeOptions,
  parseOrBadRequest,
  toSupplierView,
  type RegionalServiceOptions,
} from './data-shared';

// Local shops: listing them and adding one (waits for an admin's approval).

export const SUPPLIER_ADD_RATE_LIMIT = 30;
export const SUPPLIER_ADD_RATE_WINDOW_SECONDS = 24 * 60 * 60;

export function getSupplierAddRateLimitKey(userId: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`regions-suppliers-add:${userId}`, 'utf8')
    .digest('hex');
  return `regions-suppliers-add:${digest}`;
}

function parseCategories(
  input: Pick<SupplierInput, 'categories' | 'sells' | 'whatTheySell'>,
): string[] {
  const raw = input.categories ?? input.sells ?? input.whatTheySell;
  const list =
    typeof raw === 'string'
      ? raw.split(/[,،;\n]+/u)
      : Array.isArray(raw)
        ? raw
        : [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const value = String(item).trim().slice(0, 80);
    if (!value) {
      continue;
    }
    const key = normalizeForComparison(value);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(value);
  }
  return result.slice(0, 30);
}

function validateSupplierUrl(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  const value = raw.trim();
  if (!value) {
    return null;
  }
  if (value.length > 2048) {
    throw new AppError('bad_request', 400, {
      field: 'url',
      reason: 'url_too_long',
    });
  }
  const parsed = parseHttpUrl(value);
  if (!parsed || parsed.protocol !== 'https:') {
    throw new AppError('bad_request', 400, {
      field: 'url',
      reason: 'invalid_url',
    });
  }
  if (parsed.username || parsed.password) {
    throw new AppError('bad_request', 400, {
      field: 'url',
      reason: 'invalid_url',
    });
  }
  if (isGoogleRedirectUrl(value, parsed)) {
    throw new AppError('bad_request', 400, {
      field: 'url',
      reason: 'redirect_url',
    });
  }
  return value;
}

function validateSupplierPhone(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  const value = raw.trim();
  if (!value) {
    return null;
  }
  const folded = normalizeDigits(value);
  if (!/^[0-9+\s-]+$/.test(folded) || !/[0-9]/.test(folded)) {
    throw new AppError('bad_request', 400, {
      field: 'phone',
      reason: 'invalid_phone',
    });
  }
  return folded.slice(0, 40);
}

export type SupplierFilters = {
  country?: string | null;
  city?: string | null;
  category?: string | null;
};

export async function listSuppliers(
  userId: string,
  filters: SupplierFilters = {},
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<SupplierView[]> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(filters.country) ?? profile.country ?? null;
  const rows = await db
    .select()
    .from(suppliers)
    .where(
      or(
        eq(suppliers.status, 'approved'),
        and(eq(suppliers.addedBy, userId), eq(suppliers.status, 'pending')),
      ),
    )
    .orderBy(desc(suppliers.createdAt), desc(suppliers.id));
  const city = filters.city ? normalizeForComparison(filters.city) : '';
  const category = filters.category
    ? normalizeForComparison(filters.category)
    : '';
  return rows
    .filter((row) => (country ? row.country.toUpperCase() === country : true))
    .filter((row) =>
      city ? normalizeForComparison(row.city ?? '') === city : true,
    )
    .filter((row) => {
      if (!category) {
        return true;
      }
      return (Array.isArray(row.categories) ? row.categories : []).some((item) =>
        normalizeForComparison(item).includes(category),
      );
    })
    .map((row) => toSupplierView(row, userId));
}

export async function addSupplier(
  userId: string,
  input: unknown,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<SupplierView> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const parsed = parseOrBadRequest(supplierInputSchema, input);
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(parsed.country) ?? profile.country ?? null;
  if (!country || country.length !== 2) {
    throw new AppError('bad_request', 400, {
      field: 'country',
      reason: 'country_required',
    });
  }
  const url = validateSupplierUrl(parsed.url ?? null);
  const phone = validateSupplierPhone(parsed.phone ?? null);
  const categories = parseCategories(parsed);
  await enforceRateLimit(
    getSupplierAddRateLimitKey(userId),
    SUPPLIER_ADD_RATE_LIMIT,
    SUPPLIER_ADD_RATE_WINDOW_SECONDS,
    { db, now },
  );
  const [inserted] = await db
    .insert(suppliers)
    .values({
      id: crypto.randomUUID(),
      country,
      city: parsed.city?.trim() || null,
      name: parsed.name.trim(),
      categories,
      url,
      phone,
      addedBy: userId,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  return toSupplierView(inserted, userId);
}
