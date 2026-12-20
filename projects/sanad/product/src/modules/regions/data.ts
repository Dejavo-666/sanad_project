import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  priceNotes,
  regionReports,
  supplierSearches,
  suppliers,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import {
  adminRegionalPatchSchema,
  regionReportInputSchema,
  type AdminRegionalPatch,
  type PriceNoteView,
  type RegionReportView,
  type SupplierStatus,
  type SupplierView,
} from './types';
import {
  loadProfileCountryAndCurrency,
  normalizeCountryCode,
  normalizeOptions,
  parseOrBadRequest,
  toPriceView,
  toSupplierView,
  type RegionalServiceOptions,
} from './data-shared';

export type { RegionalServiceOptions } from './data-shared';
export * from './prices';
export * from './suppliers';

// Reports on regional statements, the admin's review of pending shops and prices,
// and the export of a person's regional data.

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
