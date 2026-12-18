import 'server-only';
import crypto from 'node:crypto';
import type { ZodType } from 'zod';
import { and, desc, eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  priceNotes,
  regionReports,
  supplierSearches,
  suppliers,
  userProfiles,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { normalizeDigits, normalizeForComparison } from '@/modules/claims/numbers';
import { getCurrencyByCode } from '@/modules/accounts/types';
import {
  isGoogleRedirectUrl,
  parseHttpUrl,
} from '@/modules/manual-search/types';
import { audit } from '@/server/audit';
import { enforceRateLimit } from '@/server/rate-limit';
import {
  adminRegionalPatchSchema,
  priceNoteInputSchema,
  regionReportInputSchema,
  supplierInputSchema,
  type AdminRegionalPatch,
  type PriceNoteView,
  type RegionReportView,
  type SupplierInput,
  type SupplierStatus,
  type SupplierView,
} from './types';

export type RegionalServiceOptions = {
  db?: Db;
  now?: Date;
};

export const SUPPLIER_ADD_RATE_LIMIT = 30;
export const SUPPLIER_ADD_RATE_WINDOW_SECONDS = 24 * 60 * 60;

export function getSupplierAddRateLimitKey(userId: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`regions-suppliers-add:${userId}`, 'utf8')
    .digest('hex');
  return `regions-suppliers-add:${digest}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

function normalizeOptions(value: unknown): RegionalServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isRecord(value)) {
    return value as RegionalServiceOptions;
  }
  return {};
}

function parseOrBadRequest<T>(schema: ZodType<T>, input: unknown): T {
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

function normalizeCountryCode(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim().toUpperCase();
  return trimmed.length > 0 ? trimmed : null;
}

async function loadProfileCountryAndCurrency(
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

function toSupplierView(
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

function toPriceView(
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

export type PriceNoteFilters = {
  country?: string | null;
  item?: string | null;
};

export async function listPriceNotes(
  userId: string,
  filters: PriceNoteFilters = {},
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<PriceNoteView[]> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(filters.country) ?? profile.country ?? null;
  const rows = await db
    .select()
    .from(priceNotes)
    .where(
      or(
        eq(priceNotes.userId, userId),
        eq(priceNotes.status, 'approved'),
      ),
    )
    .orderBy(desc(priceNotes.notedOn), desc(priceNotes.createdAt), desc(priceNotes.id));
  const itemFilter = filters.item ? normalizeForComparison(filters.item) : '';
  return rows
    .filter((row) => (country ? row.country.toUpperCase() === country : true))
    .filter((row) => {
      if (!itemFilter) {
        return true;
      }
      return normalizeForComparison(row.item) === itemFilter;
    })
    .filter(
      (row) => row.userId === userId || row.status === 'approved',
    )
    .map((row) => toPriceView(row, userId));
}

export function amountStringToMinor(
  amount: string | number,
  currency: string,
): number {
  const currencyInfo = getCurrencyByCode(currency);
  if (!currencyInfo) {
    throw new AppError('bad_request', 400, {
      field: 'currency',
      reason: 'invalid_currency',
    });
  }
  const minorUnits = currencyInfo.minorUnits;
  let text =
    typeof amount === 'number'
      ? Number.isFinite(amount)
        ? String(amount)
        : ''
      : normalizeDigits(String(amount)).normalize('NFKC').trim();
  text = text.replace(/\u066b/g, '.').replace(/\u066c/g, ',');
  if (text.startsWith('+')) {
    text = text.slice(1);
  }
  if (!text || text.startsWith('-')) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'invalid_amount',
    });
  }
  if (text.includes(',')) {
    if (text.includes('.')) {
      text = text.replace(/,/g, '');
    } else {
      const parts = text.split(',');
      const allThousands =
        parts[0] !== undefined &&
        parts[0].length >= 1 &&
        !parts[0].startsWith('0') &&
        parts.slice(1).every((part) => part.length === 3);
      if (allThousands) {
        text = parts.join('');
      } else if (parts.length === 2) {
        text = `${parts[0]}.${parts[1]}`;
      } else {
        throw new AppError('bad_request', 400, {
          field: 'amount',
          reason: 'invalid_amount',
        });
      }
    }
  }
  if (!/^\d+(?:\.\d+)?$/.test(text)) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'invalid_amount',
    });
  }
  const [whole = '0', fraction = ''] = text.split('.');
  if (fraction.length > minorUnits) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'too_many_decimals',
    });
  }
  const digits = BigInt(10) ** BigInt(minorUnits);
  const fractionPadded = fraction.padEnd(minorUnits, '0');
  const minor =
    BigInt(whole) * digits + (fractionPadded.length > 0 ? BigInt(fractionPadded) : 0n);
  if (minor <= 0n) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'amount_must_be_positive',
    });
  }
  if (minor > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'amount_too_large',
    });
  }
  return Number(minor);
}

function parseNotedOn(raw: string | undefined, fallback: Date): Date {
  if (!raw || raw.trim().length === 0) {
    return fallback;
  }
  const value = raw.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      throw new AppError('bad_request', 400, {
        field: 'notedOn',
        reason: 'invalid_date',
      });
    }
    return date;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('bad_request', 400, {
      field: 'notedOn',
      reason: 'invalid_date',
    });
  }
  return parsed;
}

export async function addPriceNote(
  userId: string,
  input: unknown,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<PriceNoteView> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const parsed = parseOrBadRequest(priceNoteInputSchema, input);
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(parsed.country) ?? profile.country ?? null;
  if (!country) {
    throw new AppError('bad_request', 400, {
      field: 'country',
      reason: 'country_required',
    });
  }
  const currency = parsed.currency.trim().toUpperCase();
  const amount = amountStringToMinor(parsed.amount, currency);
  const notedOn = parseNotedOn(parsed.notedOn, now);
  const shop = (parsed.shop ?? parsed.source ?? '').trim() || null;
  const [inserted] = await db
    .insert(priceNotes)
    .values({
      id: crypto.randomUUID(),
      userId,
      country,
      item: parsed.item.trim(),
      amount,
      currency,
      source: shop,
      status: 'pending',
      notedOn,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  return toPriceView(inserted, userId);
}

export async function submitRegionReport(
  userId: string,
  input: unknown,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<RegionReportView> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const parsed = parseOrBadRequest(regionReportInputSchema, input);
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(parsed.country) ?? profile.country ?? 'generic';
  const id = crypto.randomUUID();
  await db.insert(regionReports).values({
    id,
    userId,
    country,
    statementKey: parsed.statementKey.trim(),
    message: parsed.message.trim(),
    createdAt: now,
  });
  return {
    id,
    country,
    statementKey: parsed.statementKey.trim(),
    message: parsed.message.trim(),
    createdAt: now.toISOString(),
  };
}

export type PendingRegionalData = {
  suppliers: SupplierView[];
  priceNotes: PriceNoteView[];
};

export async function listPendingRegional(
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<PendingRegionalData> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [pendingSuppliers, pendingPrices] = await Promise.all([
    db
      .select()
      .from(suppliers)
      .where(eq(suppliers.status, 'pending'))
      .orderBy(desc(suppliers.createdAt)),
    db
      .select()
      .from(priceNotes)
      .where(eq(priceNotes.status, 'pending'))
      .orderBy(desc(priceNotes.createdAt)),
  ]);
  return {
    suppliers: pendingSuppliers.map((row) => toSupplierView(row, null)),
    priceNotes: pendingPrices.map((row) => toPriceView(row, null)),
  };
}

export async function reviewRegionalItem(
  adminId: string,
  input: AdminRegionalPatch | unknown,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<{ kind: 'supplier' | 'price'; id: string; status: 'approved' | 'rejected' }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const parsed = parseOrBadRequest(adminRegionalPatchSchema, input);
  if (parsed.kind === 'supplier') {
    const [updated] = await db
      .update(suppliers)
      .set({ status: parsed.status as SupplierStatus, updatedAt: now })
      .where(and(eq(suppliers.id, parsed.id), eq(suppliers.status, 'pending')))
      .returning({ id: suppliers.id });
    if (!updated) {
      const [existing] = await db
        .select({ id: suppliers.id })
        .from(suppliers)
        .where(eq(suppliers.id, parsed.id))
        .limit(1);
      if (!existing) {
        throw new AppError('not_found', 404);
      }
      throw new AppError('conflict', 409, {
        kind: parsed.kind,
        id: parsed.id,
        reason: 'not_pending',
      });
    }
  } else {
    const [updated] = await db
      .update(priceNotes)
      .set({ status: parsed.status, updatedAt: now })
      .where(and(eq(priceNotes.id, parsed.id), eq(priceNotes.status, 'pending')))
      .returning({ id: priceNotes.id });
    if (!updated) {
      const [existing] = await db
        .select({ id: priceNotes.id })
        .from(priceNotes)
        .where(eq(priceNotes.id, parsed.id))
        .limit(1);
      if (!existing) {
        throw new AppError('not_found', 404);
      }
      throw new AppError('conflict', 409, {
        kind: parsed.kind,
        id: parsed.id,
        reason: 'not_pending',
      });
    }
  }
  await audit(
    {
      actorId: adminId,
      action: `regional.${parsed.kind}.${parsed.status}`,
      target: parsed.id,
      data: { kind: parsed.kind, status: parsed.status },
    },
    db,
  );
  return { kind: parsed.kind, id: parsed.id, status: parsed.status };
}

export async function exportRegionalData(
  userId: string,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<{
  suppliers: Array<Record<string, unknown>>;
  priceNotes: Array<Record<string, unknown>>;
  supplierSearches: Array<Record<string, unknown>>;
  regionReports: Array<Record<string, unknown>>;
}> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [supplierRows, priceRows, searchRows, reportRows] = await Promise.all([
    db.select().from(suppliers).where(eq(suppliers.addedBy, userId)),
    db.select().from(priceNotes).where(eq(priceNotes.userId, userId)),
    db
      .select()
      .from(supplierSearches)
      .where(eq(supplierSearches.userId, userId)),
    db
      .select()
      .from(regionReports)
      .where(eq(regionReports.userId, userId)),
  ]);
  return {
    suppliers: supplierRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    priceNotes: priceRows.map((row) => ({
      ...row,
      notedOn: row.notedOn.toISOString(),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    supplierSearches: searchRows.map((row) => ({
      ...row,
      expiresAt: row.expiresAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    })),
    regionReports: reportRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

