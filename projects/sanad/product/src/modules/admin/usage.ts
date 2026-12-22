import 'server-only';
import { gte, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { aiCalls, guides, projects } from '@/db/schema';
import { getEnv } from '@/lib/env';
import { getLocalDayKey, getLocalDayStart, getSpentTodayMicros } from '@/server/ai/budget';
import { usdToMicros } from '@/server/ai/pricing';

export type UsageBucket = {
  key: string;
  calls: number;
  failures: number;
  tokens: number;
  costMicros: number;
};

export type AiUsageReport = {
  from: string;
  to: string;
  budget: {
    spentMicros: number;
    budgetMicros: number;
    leftMicros: number;
  };
  byDay: UsageBucket[];
  byPurpose: UsageBucket[];
  byModel: UsageBucket[];
  projects: {
    total: number;
    running: number;
    finished: number;
    byStatus: Record<string, number>;
  };
  outcomes: {
    solved: number;
    partly: number;
    notSolved: number;
    handedToProfessional: number;
  };
  masked: { count: number };
};

type RawCall = {
  createdAt: Date;
  purpose: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costMicros: number;
  ok: boolean;
};

function emptyBucket(key: string): UsageBucket {
  return { key, calls: 0, failures: 0, tokens: 0, costMicros: 0 };
}

function addToBucket(bucket: UsageBucket, call: RawCall): void {
  bucket.calls += 1;
  if (!call.ok) bucket.failures += 1;
  bucket.tokens += Number(call.inputTokens) + Number(call.outputTokens);
  bucket.costMicros += Number(call.costMicros);
}

function grouped(rows: RawCall[], pick: (row: RawCall) => string): UsageBucket[] {
  const map = new Map<string, UsageBucket>();
  for (const row of rows) {
    const key = pick(row) || 'unknown';
    let bucket = map.get(key);
    if (!bucket) {
      bucket = emptyBucket(key);
      map.set(key, bucket);
    }
    addToBucket(bucket, row);
  }
  return Array.from(map.values()).sort(
    (a, b) => b.costMicros - a.costMicros || a.key.localeCompare(b.key),
  );
}

export function lastThirtyDayKeys(now: Date): string[] {
  const keys: string[] = [];
  const cursor = getLocalDayStart(now);
  cursor.setDate(cursor.getDate() - 29);
  for (let i = 0; i < 30; i += 1) {
    keys.push(getLocalDayKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

export async function getAiUsageReport(options: {
  db?: Db;
  now?: Date;
} = {}): Promise<AiUsageReport> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const dayKeys = lastThirtyDayKeys(now);
  const rangeStart = new Date(now);
  rangeStart.setHours(0, 0, 0, 0);
  rangeStart.setDate(rangeStart.getDate() - 29);

  const [callRows, spentMicros, projectRows, maskedRows] = await Promise.all([
    db
      .select({
        createdAt: aiCalls.createdAt,
        purpose: aiCalls.purpose,
        model: aiCalls.model,
        inputTokens: aiCalls.inputTokens,
        outputTokens: aiCalls.outputTokens,
        costMicros: aiCalls.costMicros,
        ok: aiCalls.ok,
      })
      .from(aiCalls)
      .where(gte(aiCalls.createdAt, rangeStart)),
    getSpentTodayMicros({ db, now }),
    db
      .select({
        status: projects.status,
        outcome: projects.outcome,
        count: sql<number>`count(*)::int`,
      })
      .from(projects)
      .groupBy(projects.status, projects.outcome),
    db.select({ content: guides.content }).from(guides),
  ]);

  const calls: RawCall[] = callRows.map((row) => ({
    createdAt: row.createdAt,
    purpose: row.purpose,
    model: row.model,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    costMicros: row.costMicros,
    ok: row.ok,
  }));

  const dayBuckets = new Map<string, UsageBucket>(
    dayKeys.map((key) => [key, emptyBucket(key)]),
  );
  for (const call of calls) {
    const key = getLocalDayKey(call.createdAt);
    const bucket = dayBuckets.get(key);
    if (bucket) addToBucket(bucket, call);
  }

  const byStatus: Record<string, number> = {};
  const outcomes = { solved: 0, partly: 0, notSolved: 0, handedToProfessional: 0 };
  let projectTotal = 0;
  for (const row of projectRows) {
    const count = Number(row.count ?? 0);
    projectTotal += count;
    byStatus[row.status] = (byStatus[row.status] ?? 0) + count;
    if (row.outcome === 'solved') outcomes.solved += count;
    else if (row.outcome === 'partly') outcomes.partly += count;
    else if (row.outcome === 'not_solved') outcomes.notSolved += count;
    else if (row.outcome === 'handed_to_professional') outcomes.handedToProfessional += count;
  }

  let maskedCount = 0;
  for (const row of maskedRows) {
    const serialized = JSON.stringify(row.content ?? {});
    const matches = serialized.match(/\{\{\s*check\s*\}\}/g);
    maskedCount += matches ? matches.length : 0;
  }

  const budgetMicros = usdToMicros(getEnv().AI_DAILY_BUDGET_USD);
  return {
    from: dayKeys[0] ?? getLocalDayKey(now),
    to: dayKeys[dayKeys.length - 1] ?? getLocalDayKey(now),
    budget: {
      spentMicros,
      budgetMicros,
      leftMicros: Math.max(0, budgetMicros - spentMicros),
    },
    byDay: dayKeys.map((key) => dayBuckets.get(key) ?? emptyBucket(key)),
    byPurpose: grouped(calls, (row) => row.purpose),
    byModel: grouped(calls, (row) => row.model),
    projects: {
      total: projectTotal,
      running: byStatus.active ?? 0,
      finished: byStatus.completed ?? 0,
      byStatus,
    },
    outcomes,
    masked: { count: maskedCount },
  };
}
