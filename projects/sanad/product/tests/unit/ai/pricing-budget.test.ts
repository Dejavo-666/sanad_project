import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { aiCalls } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { aiStatus, resetAiForTests } from '@/server/ai';
import {
  getActiveReservedMicros,
  getSpentTodayMicros,
  reserveBudget,
  resetBudgetStateForTests,
  type BudgetReservation,
} from '@/server/ai/budget';
import {
  calculateCostMicros,
  getModelPricing,
  HIGHEST_MODEL_PRICING,
  SEARCH_MICROS_EACH,
} from '@/server/ai/pricing';

describe('pricing', () => {
  it('calculates exact whole micro-dollars for worked examples across all models', () => {
    // gemini-4-hydrogen: $1.50/M in, $7.50/M out (thinking tokens billed as output)
    // 10,000 in -> 15,000 micros; (2,000 out + 1,000 thought) -> 22,500 micros; total = 37,500 micros ($0.0375)
    expect(
      calculateCostMicros({
        model: 'gemini-4-hydrogen',
        inputTokens: 10_000,
        outputTokens: 2_000,
        thoughtTokens: 1_000,
        images: 0,
        searches: 0,
      }),
    ).toBe(37_500);

    // gemini-3.5-flash-lite: $0.30/M in, $2.50/M out
    // 10,000 in -> 3,000 micros; 4,000 out -> 10,000 micros; total = 13,000 micros
    expect(
      calculateCostMicros({
        model: 'gemini-3.5-flash-lite',
        inputTokens: 10_000,
        outputTokens: 4_000,
        thoughtTokens: 0,
        images: 0,
        searches: 0,
      }),
    ).toBe(13_000);

    // gemini-embedding-2: $0.20/M in, $0 out
    expect(
      calculateCostMicros({
        model: 'gemini-embedding-2',
        inputTokens: 50_000,
        outputTokens: 0,
        thoughtTokens: 0,
        images: 0,
        searches: 0,
      }),
    ).toBe(10_000);

    // speech: $1.00/M in, $12.00/M out
    expect(
      calculateCostMicros({
        model: 'gemini-3.8-flash-lite-tts',
        inputTokens: 500,
        outputTokens: 1_000,
        thoughtTokens: 0,
        images: 0,
        searches: 0,
      }),
    ).toBe(12_500);

    // image: $0.034 each = 34,000 micros
    expect(
      calculateCostMicros({
        model: 'gemini-3.1-flash-lite-image',
        inputTokens: 0,
        outputTokens: 0,
        thoughtTokens: 0,
        images: 2,
        searches: 0,
      }),
    ).toBe(68_000);

    // search: $0.014 each = 14,000 micros plus token cost
    expect(
      calculateCostMicros({
        model: 'gemini-4-hydrogen',
        inputTokens: 1_000,
        outputTokens: 500,
        thoughtTokens: 500,
        images: 0,
        searches: 2,
      }),
    ).toBe(1_500 + 7_500 + 2 * SEARCH_MICROS_EACH);
  });

  it('uses the highest prices in the table for unknown models and zero for scripted calls', () => {
    expect(getModelPricing('some-future-model')).toEqual(HIGHEST_MODEL_PRICING);
    expect(HIGHEST_MODEL_PRICING).toEqual({
      inputUsdPerMillion: 1.5,
      outputUsdPerMillion: 12.0,
      perImageUsd: 0.034,
    });

    expect(
      calculateCostMicros({
        model: 'some-future-model',
        inputTokens: 1_000,
        outputTokens: 1_000,
        thoughtTokens: 0,
        images: 1,
        searches: 1,
      }),
    ).toBe(1_500 + 12_000 + 34_000 + 14_000);

    expect(
      calculateCostMicros({
        model: 'gemini-4-hydrogen',
        inputTokens: 100_000,
        outputTokens: 100_000,
        thoughtTokens: 0,
        images: 5,
        searches: 5,
        zeroCost: true,
      }),
    ).toBe(0);
  });
});

describe('daily AI budget', () => {
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of [
      'GEMINI_API_KEY',
      'AI_PROVIDER',
      'ALLOW_TEST_AI',
      'AI_DAILY_BUDGET_USD',
    ]) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    resetEnvForTests();
    resetBudgetStateForTests();
    resetAiForTests();
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
    resetBudgetStateForTests();
    resetAiForTests();
  });

  it('sums only calls since local midnight and ignores yesterday', async () => {
    const db = await createTestDb();
    const now = new Date();
    const yesterday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 1,
      23,
      55,
      0,
    );

    await db.insert(aiCalls).values([
      {
        id: crypto.randomUUID(),
        userId: null,
        purpose: 'old_call',
        model: 'gemini-4-hydrogen',
        costMicros: 900_000,
        ok: true,
        ms: 100,
        createdAt: yesterday,
      },
      {
        id: crypto.randomUUID(),
        userId: null,
        purpose: 'today_call_1',
        model: 'gemini-4-hydrogen',
        costMicros: 120_000,
        ok: true,
        ms: 100,
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId: null,
        purpose: 'today_call_2',
        model: 'gemini-3.5-flash-lite',
        costMicros: 30_000,
        ok: true,
        ms: 50,
        createdAt: now,
      },
    ]);

    const spent = await getSpentTodayMicros({ db, now });
    expect(spent).toBe(150_000);
  });

  it('prevents two simultaneous calls from both passing a nearly full budget and releases reservations after errors', async () => {
    const db = await createTestDb();
    const now = new Date();

    // Daily budget = $1.00 (1,000,000 micros); already spent 970,000 -> 30,000 remaining
    await db.insert(aiCalls).values({
      id: crypto.randomUUID(),
      userId: null,
      purpose: 'earlier_today',
      model: 'gemini-4-hydrogen',
      costMicros: 970_000,
      ok: true,
      ms: 200,
      createdAt: now,
    });

    // Two concurrent 20,000-micro reservations at the exact same moment:
    // 970,000 + 20,000 = 990,000 (allowed), but 970,000 + 20,000 + 20,000 = 1,010,000 (refused!)
    const results = await Promise.allSettled([
      reserveBudget(20_000, { db, now, budgetUsd: 1 }),
      reserveBudget(20_000, { db, now, budgetUsd: 1 }),
    ]);

    const fulfilled = results.filter(
      (r): r is PromiseFulfilledResult<BudgetReservation> =>
        r.status === 'fulfilled',
    );
    const rejected = results.filter(
      (r): r is PromiseRejectedResult => r.status === 'rejected',
    );

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toBeInstanceOf(AppError);
    expect((rejected[0]?.reason as AppError).code).toBe('budget_reached');
    expect(getActiveReservedMicros()).toBe(20_000);

    // Release the winning reservation (simulating call failure with 0 spend)
    fulfilled[0]?.value.release();
    expect(getActiveReservedMicros()).toBe(0);

    // Calling release twice is safe and never goes negative
    fulfilled[0]?.value.release();
    expect(getActiveReservedMicros()).toBe(0);

    // Now a fresh 25,000-micro reservation succeeds because the failed call released its hold
    const afterRelease = await reserveBudget(25_000, { db, now, budgetUsd: 1 });
    expect(getActiveReservedMicros()).toBe(25_000);
    afterRelease.release(25_000);
    expect(getActiveReservedMicros()).toBe(0);
  });

  it('reports aiStatus accurately for no_key, available, budget_reached, and testMode', async () => {
    const db = await createTestDb();

    // No key
    expect(aiStatus()).toEqual({
      available: false,
      reason: 'no_key',
      testMode: false,
    });

    // With key and budget remaining
    process.env.GEMINI_API_KEY = 'fake-key-for-status';
    process.env.AI_DAILY_BUDGET_USD = '1';
    resetEnvForTests();
    expect(aiStatus()).toEqual({
      available: true,
      testMode: false,
    });

    // After budget is exhausted
    await db.insert(aiCalls).values({
      id: crypto.randomUUID(),
      userId: null,
      purpose: 'big_call',
      model: 'gemini-4-hydrogen',
      costMicros: 1_000_000,
      ok: true,
      ms: 300,
    });
    await getSpentTodayMicros({ db });
    expect(aiStatus()).toEqual({
      available: false,
      reason: 'budget_reached',
      testMode: false,
    });

    // Scripted test mode
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    resetEnvForTests();
    expect(aiStatus()).toEqual({
      available: true,
      testMode: true,
    });
  });
});
