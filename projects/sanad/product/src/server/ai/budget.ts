import 'server-only';
import { gte, sql } from 'drizzle-orm';
import { getDb, type Db } from '../../db/client';
import { aiCalls } from '../../db/schema';
import { getEnv } from '../../lib/env';
import { AppError } from '../../lib/errors';
import { usdToMicros } from './pricing';

export type BudgetReservation = {
  readonly estimatedMicros: number;
  release(actualCostMicros?: number): void;
};

type BudgetState = {
  activeReservedMicros: number;
  cachedDayKey: string | null;
  cachedSpentMicros: number;
  mutexChain: Promise<void>;
};

const GLOBAL_BUDGET_KEY = '__sanadAiBudgetState__' as const;

type GlobalWithBudget = typeof globalThis & {
  [GLOBAL_BUDGET_KEY]?: BudgetState;
};

function getBudgetState(): BudgetState {
  const store = globalThis as GlobalWithBudget;
  if (!store[GLOBAL_BUDGET_KEY]) {
    store[GLOBAL_BUDGET_KEY] = {
      activeReservedMicros: 0,
      cachedDayKey: null,
      cachedSpentMicros: 0,
      mutexChain: Promise.resolve(),
    };
  }
  return store[GLOBAL_BUDGET_KEY];
}

export function getLocalDayStart(now: Date = new Date()): Date {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );
}

export function getLocalDayKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getSpentTodayMicros(opts?: {
  db?: Db;
  now?: Date;
}): Promise<number> {
  const db = opts?.db ?? (await getDb());
  const now = opts?.now ?? new Date();
  const dayStart = getLocalDayStart(now);
  const dayKey = getLocalDayKey(now);

  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${aiCalls.costMicros}), 0)`,
    })
    .from(aiCalls)
    .where(gte(aiCalls.createdAt, dayStart));

  const rawTotal = rows[0]?.total ?? '0';
  const spentMicros = Number(rawTotal);
  const safeSpent = Number.isFinite(spentMicros) && spentMicros > 0 ? spentMicros : 0;

  const state = getBudgetState();
  state.cachedDayKey = dayKey;
  state.cachedSpentMicros = safeSpent;

  return safeSpent;
}

async function runSerialized<T>(fn: () => Promise<T>): Promise<T> {
  const state = getBudgetState();
  const previous = state.mutexChain;
  let releaseNext!: () => void;
  state.mutexChain = new Promise<void>((resolve) => {
    releaseNext = resolve;
  });

  await previous;
  try {
    return await fn();
  } finally {
    releaseNext();
  }
}

export async function reserveBudget(
  estimatedMicros: number,
  opts?: { db?: Db; now?: Date; budgetUsd?: number },
): Promise<BudgetReservation> {
  const normalizedEstimate =
    Number.isFinite(estimatedMicros) && estimatedMicros > 0
      ? Math.ceil(estimatedMicros)
      : 0;
  const now = opts?.now ?? new Date();
  const dayKey = getLocalDayKey(now);
  const budgetUsd = opts?.budgetUsd ?? getEnv().AI_DAILY_BUDGET_USD;
  const limitMicros = usdToMicros(budgetUsd);

  return runSerialized(async () => {
    const state = getBudgetState();
    const spentMicros = await getSpentTodayMicros({ db: opts?.db, now });

    if (
      limitMicros <= 0 ||
      spentMicros + state.activeReservedMicros + normalizedEstimate > limitMicros
    ) {
      throw new AppError('budget_reached', 429, {
        spentMicros,
        reservedMicros: state.activeReservedMicros,
        estimatedMicros: normalizedEstimate,
        limitMicros,
      });
    }

    state.activeReservedMicros += normalizedEstimate;

    let released = false;
    return {
      estimatedMicros: normalizedEstimate,
      release(actualCostMicros?: number): void {
        if (released) {
          return;
        }
        released = true;
        state.activeReservedMicros = Math.max(
          0,
          state.activeReservedMicros - normalizedEstimate,
        );
        if (
          typeof actualCostMicros === 'number' &&
          Number.isFinite(actualCostMicros) &&
          actualCostMicros > 0 &&
          state.cachedDayKey === dayKey
        ) {
          state.cachedSpentMicros += Math.ceil(actualCostMicros);
        }
      },
    };
  });
}

export function isCachedBudgetReached(now: Date = new Date()): boolean {
  const limitMicros = usdToMicros(getEnv().AI_DAILY_BUDGET_USD);
  if (limitMicros <= 0) {
    return true;
  }

  const state = getBudgetState();
  const dayKey = getLocalDayKey(now);
  const spent = state.cachedDayKey === dayKey ? state.cachedSpentMicros : 0;
  return spent + state.activeReservedMicros >= limitMicros;
}

export function getActiveReservedMicros(): number {
  return getBudgetState().activeReservedMicros;
}

export function resetBudgetStateForTests(): void {
  const store = globalThis as GlobalWithBudget;
  delete store[GLOBAL_BUDGET_KEY];
}
