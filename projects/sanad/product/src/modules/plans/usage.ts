import 'server-only';
import { and, eq, gt, isNotNull, isNull, ne, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  documents,
  jobs,
  organizationInvites,
  organizationMembers,
  organizations,
  uploads,
  usageCharges,
  usageCounters,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import { getStorage, type Storage } from '@/server/storage';
import { getEntitlements, getUserCountry, resolveDefaultDb } from './entitlements';
import { periodFor, timeZoneForCountry } from './limits';
import {
  METRIC_RESTART_RULE,
  METRIC_TO_PLAN_KEY,
  USAGE_METRICS,
  type Entitlements,
  type LimitReachedDetails,
  type PlanLimits,
  type TotalMetric,
  type UsageItem,
  type UsageMetric,
} from './types';

export function limitForMetric(entitlements: Entitlements, metric: UsageMetric): number {
  const key = METRIC_TO_PLAN_KEY[metric] as keyof PlanLimits;
  const raw = entitlements.limits[key];
  return metric === 'storage' ? raw * 1024 * 1024 : raw;
}

export function limitReachedError(
  metric: UsageMetric,
  limit: number,
  used: number,
  resetsAt: string | null,
  extra?: Record<string, unknown>,
): AppError {
  const details: LimitReachedDetails & Record<string, unknown> = {
    metric,
    limit,
    used,
    resetsAt,
    ...(metric === 'documents'
      ? { detail: 'document_limit_reached', maxDocuments: limit }
      : {}),
    ...(extra ?? {}),
  };
  return new AppError('limit_reached', 429, details);
}

async function periodAndTimezone(
  db: Db,
  userId: string,
  metric: UsageMetric,
  now: Date,
): Promise<{ period: string; resetsAt: Date; timeZone: string } | null> {
  const rule = METRIC_RESTART_RULE[metric];
  if (!rule) return null;
  const country = await getUserCountry(userId, db);
  const timeZone = timeZoneForCountry(country);
  const info = periodFor(rule, timeZone, now);
  return { period: info.key, resetsAt: info.resetsAt, timeZone };
}

export { periodAndTimezone };

async function storedSize(storage: Storage, key: string, userId: string): Promise<number> {
  try {
    return storage.size
      ? await storage.size(key)
      : (await storage.get(key)).byteLength;
  } catch {
    logEvent('warn', 'plans.storage_size_unreadable', { userId });
    return 0;
  }
}

export async function liveUsed(
  db: Db,
  userId: string,
  metric: TotalMetric,
  opts?: AssertWithinTotalOptions,
): Promise<number> {
  if (metric === 'documents') {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(documents)
      .where(eq(documents.ownerId, userId));
    return Number(row?.count ?? 0);
  }
  if (metric === 'storage') {
    const [uploadRow] = await db
      .select({ total: sql<string>`coalesce(sum(${uploads.size}), 0)` })
      .from(uploads)
      .where(eq(uploads.userId, userId));
    let total = Number(uploadRow?.total ?? 0);
    const webDocs = await db
      .select({ storageKey: documents.storageKey })
      .from(documents)
      .where(
        and(
          eq(documents.ownerId, userId),
          isNull(documents.uploadId),
          isNotNull(documents.storageKey),
          opts?.exceptDocumentId ? ne(documents.id, opts.exceptDocumentId) : undefined,
        ),
      );
    if (webDocs.length > 0) {
      const storage = opts?.storage ?? getStorage();
      for (const { storageKey } of webDocs) {
        if (storageKey) total += await storedSize(storage, storageKey, userId);
      }
    }
    return total;
  }
  const now = opts?.now ?? new Date();
  const [memberRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(organizationMembers)
    .innerJoin(organizations, eq(organizationMembers.organizationId, organizations.id))
    .where(eq(organizations.ownerId, userId));
  const [inviteRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(organizationInvites)
    .innerJoin(organizations, eq(organizationInvites.organizationId, organizations.id))
    .where(
      and(
        eq(organizations.ownerId, userId),
        isNull(organizationInvites.usedAt),
        isNull(organizationInvites.revokedAt),
        gt(organizationInvites.expiresAt, now),
      ),
    );
  return Number(memberRow?.count ?? 0) + Number(inviteRow?.count ?? 0);
}

export type AssertWithinTotalOptions = {
  storage?: Storage;
  now?: Date;
  /** A document that is stored again must not be counted twice. */
  exceptDocumentId?: string;
};

export async function checkStorageRoom(
  db: Db,
  userId: string,
  adding: number,
  opts: { storage?: Storage; now?: Date } = {},
): Promise<{ used: number; limit: number; unlimited: boolean }> {
  const entitlements = await getEntitlements(userId, { db });
  const limit = limitForMetric(entitlements, 'storage');
  const used = await liveUsed(db, userId, 'storage', opts);
  if (!entitlements.unlimited && used + adding > limit) {
    throw limitReachedError('storage', limit, used, null);
  }
  return { used, limit, unlimited: entitlements.unlimited };
}

/** An early answer before a file is fetched; the insert checks again, locked. */
export async function checkDocumentRoom(db: Db, userId: string): Promise<void> {
  const entitlements = await getEntitlements(userId, { db });
  if (entitlements.unlimited) return;
  const limit = limitForMetric(entitlements, 'documents');
  const used = await liveUsed(db, userId, 'documents');
  if (used >= limit) throw limitReachedError('documents', limit, used, null);
}

export async function assertWithinTotal(
  tx: Db,
  userId: string,
  metric: TotalMetric,
  adding: number,
  opts: AssertWithinTotalOptions = {},
): Promise<{ used: number; limit: number; unlimited: boolean }> {
  const entitlements = await getEntitlements(userId, { db: tx });
  const limit = limitForMetric(entitlements, metric);
  const lockKey = `plan-total:${metric}:${userId}`;
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))`);
  const used = await liveUsed(tx, userId, metric, opts);
  if (!entitlements.unlimited && used + adding > limit) {
    throw limitReachedError(metric, limit, used, null);
  }
  return { used, limit, unlimited: entitlements.unlimited };
}

export type RefundedCharge = {
  id: string;
  userId: string;
  metric: string;
  period: string;
  amount: number;
  jobId: string | null;
};

async function runRefund(db: Db, jobId: string, now: Date): Promise<RefundedCharge[]> {
  const refunded = await db
    .update(usageCharges)
    .set({ status: 'refunded', refundedAt: now })
    .where(and(eq(usageCharges.jobId, jobId), eq(usageCharges.status, 'charged')))
    .returning({
      id: usageCharges.id,
      userId: usageCharges.userId,
      metric: usageCharges.metric,
      period: usageCharges.period,
      amount: usageCharges.amount,
      jobId: usageCharges.jobId,
    });
  for (const row of refunded) {
    await db
      .update(usageCounters)
      .set({ used: sql`greatest(0, ${usageCounters.used} - ${row.amount})`, updatedAt: now })
      .where(
        and(
          eq(usageCounters.userId, row.userId),
          eq(usageCounters.metric, row.metric),
          eq(usageCounters.period, row.period),
        ),
      );
  }
  return refunded;
}

export async function refundJobCharges(
  jobId: string,
  options?: { db?: Db; now?: Date },
): Promise<RefundedCharge[]> {
  if (!jobId) return [];
  const now = options?.now ?? new Date();
  const db = options?.db ?? (await resolveDefaultDb());
  return db.transaction(async (tx) =>
    runRefund(tx as unknown as Db, jobId, now),
  );
}

export async function sweepFailedJobCharges(options?: { db?: Db }): Promise<number> {
  const db = options?.db ?? (await resolveDefaultDb());
  const rows = await db
    .select({ jobId: usageCharges.jobId })
    .from(usageCharges)
    .innerJoin(jobs, eq(usageCharges.jobId, jobs.id))
    .where(and(eq(usageCharges.status, 'charged'), eq(jobs.status, 'failed')));
  const jobIds = new Set<string>();
  for (const row of rows) {
    if (row.jobId) jobIds.add(row.jobId);
  }
  let count = 0;
  for (const jobId of jobIds) {
    count += (await refundJobCharges(jobId, { db })).length;
  }
  return count;
}

export const refundFailedJobCharges = sweepFailedJobCharges;

export async function getUsage(
  userId: string,
  options?: { db?: Db; now?: Date; storage?: Storage },
): Promise<UsageItem[]> {
  const db = options?.db ?? (await resolveDefaultDb());
  const now = options?.now ?? new Date();
  const entitlements = await getEntitlements(userId, { db });
  const country = await getUserCountry(userId, db);
  const timeZone = timeZoneForCountry(country);
  const items: UsageItem[] = [];

  for (const metric of USAGE_METRICS) {
    const limit = limitForMetric(entitlements, metric);
    if (metric === 'documents' || metric === 'storage' || metric === 'members') {
      const used = await liveUsed(db, userId, metric, {
        now,
        ...(options?.storage ? { storage: options.storage } : {}),
      });
      items.push({
        metric,
        used,
        limit,
        resetsAt: null,
        unlimited: entitlements.unlimited,
      });
    } else {
      const rule = METRIC_RESTART_RULE[metric] as 'month' | 'day';
      const period = periodFor(rule, timeZone, now);
      const [counter] = await db
        .select({ used: usageCounters.used })
        .from(usageCounters)
        .where(
          and(
            eq(usageCounters.userId, userId),
            eq(usageCounters.metric, metric),
            eq(usageCounters.period, period.key),
          ),
        )
        .limit(1);
      items.push({
        metric,
        used: Number(counter?.used ?? 0),
        limit,
        resetsAt: period.resetsAt.toISOString(),
        timeZone,
        unlimited: entitlements.unlimited,
      });
    }
  }
  return items;
}
