import 'server-only';
import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { usageCharges, usageCounters } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getEntitlements, resolveDefaultDb } from './entitlements';
import { ensurePlanJobListener } from './listener';
import { loadPlansConfig } from './limits';
import {
  assertWithinTotal,
  limitForMetric,
  limitReachedError,
  periodAndTimezone,
  sweepFailedJobCharges,
} from './usage';
import {
  TOTAL_METRICS,
  type TotalMetric,
  type UsageMetric,
} from './types';

export { getEntitlements } from './entitlements';
export { periodFor, timeZoneForCountry } from './limits';
export {
  assertWithinTotal,
  checkDocumentRoom,
  checkStorageRoom,
  refundJobCharges,
  sweepFailedJobCharges,
  refundFailedJobCharges,
  getUsage,
} from './usage';
export type { RefundedCharge, AssertWithinTotalOptions } from './usage';
export * from './groups';
export * from './invites';

export type ConsumeOptions = {
  db?: Db;
  jobId?: string;
  now?: Date;
};

export type ConsumeResult = {
  metric: UsageMetric;
  used: number;
  limit: number;
  resetsAt: string | null;
  unlimited: boolean;
  duplicate?: boolean;
};

function isTotalMetric(metric: UsageMetric): metric is TotalMetric {
  return (TOTAL_METRICS as readonly string[]).includes(metric);
}

function extractRows(result: unknown): Record<string, unknown>[] {
  if (Array.isArray(result)) {
    return result.filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null,
    );
  }
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows?: unknown }).rows)
  ) {
    return (result as { rows: unknown[] }).rows.filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null,
    );
  }
  return [];
}

async function runConsume(
  db: Db,
  userId: string,
  metric: UsageMetric,
  amount: number,
  opts: ConsumeOptions,
): Promise<ConsumeResult> {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new AppError('bad_request', 400, { detail: 'invalid_amount' });
  }
  if (isTotalMetric(metric)) {
    const result = await assertWithinTotal(db, userId, metric, amount, {
      now: opts.now,
    });
    return {
      metric,
      used: result.used + amount,
      limit: result.limit,
      resetsAt: null,
      unlimited: result.unlimited,
    };
  }

  const entitlements = await getEntitlements(userId, { db });
  const limit = limitForMetric(entitlements, metric);
  const now = opts.now ?? new Date();
  const periodInfo = await periodAndTimezone(db, userId, metric, now);
  if (!periodInfo) {
    throw new AppError('bad_request', 400, { detail: 'unknown_metric' });
  }
  const resetsAtIso = periodInfo.resetsAt.toISOString();

  if (opts.jobId) {
    const inserted = await db
      .insert(usageCharges)
      .values({
        id: crypto.randomUUID(),
        userId,
        metric,
        period: periodInfo.period,
        amount,
        jobId: opts.jobId,
        status: 'charged',
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: usageCharges.id });
    if (inserted.length === 0) {
      const [counter] = await db
        .select({ used: usageCounters.used })
        .from(usageCounters)
        .where(
          and(
            eq(usageCounters.userId, userId),
            eq(usageCounters.metric, metric),
            eq(usageCounters.period, periodInfo.period),
          ),
        )
        .limit(1);
      return {
        metric,
        used: counter?.used ?? 0,
        limit,
        resetsAt: resetsAtIso,
        unlimited: entitlements.unlimited,
        duplicate: true,
      };
    }
  }

  if (!entitlements.unlimited && amount > limit) {
    const [counter] = await db
      .select({ used: usageCounters.used })
      .from(usageCounters)
      .where(
        and(
          eq(usageCounters.userId, userId),
          eq(usageCounters.metric, metric),
          eq(usageCounters.period, periodInfo.period),
        ),
      )
      .limit(1);
    if (opts.jobId) {
      await db
        .delete(usageCharges)
        .where(
          and(
            eq(usageCharges.metric, metric),
            eq(usageCharges.jobId, opts.jobId),
            eq(usageCharges.status, 'charged'),
          ),
        );
    }
    throw limitReachedError(metric, limit, counter?.used ?? 0, resetsAtIso, {
      timeZone: periodInfo.timeZone,
    });
  }

  const nowDate = now;
  const rows = entitlements.unlimited
    ? await db.execute(sql`
        INSERT INTO usage_counters (id, user_id, metric, period, used, created_at, updated_at)
        VALUES (${crypto.randomUUID()}, ${userId}, ${metric}, ${periodInfo.period}, ${amount}, ${nowDate}, ${nowDate})
        ON CONFLICT (user_id, metric, period)
        DO UPDATE SET used = usage_counters.used + EXCLUDED.used, updated_at = ${nowDate}
        RETURNING used
      `)
    : await db.execute(sql`
        INSERT INTO usage_counters (id, user_id, metric, period, used, created_at, updated_at)
        VALUES (${crypto.randomUUID()}, ${userId}, ${metric}, ${periodInfo.period}, ${amount}, ${nowDate}, ${nowDate})
        ON CONFLICT (user_id, metric, period)
        DO UPDATE SET used = usage_counters.used + EXCLUDED.used, updated_at = ${nowDate}
        WHERE usage_counters.used + EXCLUDED.used <= ${limit}
        RETURNING used
      `);
  const row = extractRows(rows)[0] as { used?: unknown } | undefined;
  if (!row) {
    if (opts.jobId) {
      await db
        .delete(usageCharges)
        .where(
          and(
            eq(usageCharges.metric, metric),
            eq(usageCharges.jobId, opts.jobId),
            eq(usageCharges.status, 'charged'),
          ),
        );
    }
    const [counter] = await db
      .select({ used: usageCounters.used })
      .from(usageCounters)
      .where(
        and(
          eq(usageCounters.userId, userId),
          eq(usageCounters.metric, metric),
          eq(usageCounters.period, periodInfo.period),
        ),
      )
      .limit(1);
    throw limitReachedError(metric, limit, counter?.used ?? 0, resetsAtIso, {
      timeZone: periodInfo.timeZone,
    });
  }
  return {
    metric,
    used: Number(row.used ?? amount),
    limit,
    resetsAt: resetsAtIso,
    unlimited: entitlements.unlimited,
  };
}

export async function consume(
  userId: string,
  metric: UsageMetric,
  amount: number = 1,
  opts: ConsumeOptions = {},
): Promise<ConsumeResult> {
  if (opts.db) {
    return runConsume(opts.db, userId, metric, amount, opts);
  }
  const root = await resolveDefaultDb();
  return root.transaction(async (tx) =>
    runConsume(tx as unknown as Db, userId, metric, amount, opts),
  );
}

export async function sweepFailedBeforeStart(db: Db): Promise<number> {
  return sweepFailedJobCharges({ db });
}

export function allPlanIds(): string[] {
  return loadPlansConfig().plans.map((plan) => plan.id);
}

ensurePlanJobListener();
