import 'server-only';
import { desc, like } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { aiCalls } from '@/db/schema';
import { getEnv } from '@/lib/env';
import { getSpentTodayMicros } from '@/server/ai/budget';
import { calculateCostMicros, MODEL_PRICING, usdToMicros } from '@/server/ai/pricing';

export type StudioCostEstimate = {
  count: number;
  perPieceMicros: number;
  totalMicros: number;
  rough: boolean;
  piecesUsed: number;
  budget: {
    spentMicros: number;
    budgetMicros: number;
    leftMicros: number;
    over: boolean;
  };
};

// One piece is written, translated, read by the critic and often repaired once:
// about four long calls, each with a whole lesson in and most with one out.
const ROUGH_INPUT_TOKENS = 32_000;
const ROUGH_OUTPUT_TOKENS = 28_000;

export function roughPieceCostMicros(): number {
  const model = Object.keys(MODEL_PRICING)[0] ?? 'unknown';
  return calculateCostMicros({
    model,
    inputTokens: ROUGH_INPUT_TOKENS,
    outputTokens: ROUGH_OUTPUT_TOKENS,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
  });
}

async function averagePieceCostMicros(db: Db): Promise<{
  perPieceMicros: number;
  piecesUsed: number;
  rough: boolean;
}> {
  const rows = await db
    .select({
      purpose: aiCalls.purpose,
      costMicros: aiCalls.costMicros,
      createdAt: aiCalls.createdAt,
    })
    .from(aiCalls)
    .where(like(aiCalls.purpose, 'studio.%'))
    .orderBy(desc(aiCalls.createdAt), desc(aiCalls.id))
    .limit(400);
  const ordered = [...rows].reverse();
  const pieces: number[] = [];
  for (const row of ordered) {
    if (row.purpose === 'studio.generate') {
      pieces.push(Number(row.costMicros ?? 0));
    } else if (pieces.length > 0) {
      pieces[pieces.length - 1] = (pieces[pieces.length - 1] ?? 0) + Number(row.costMicros ?? 0);
    }
  }
  const recent = pieces.slice(-20);
  if (recent.length >= 3) {
    const total = recent.reduce((sum, value) => sum + value, 0);
    return {
      perPieceMicros: Math.round(total / recent.length),
      piecesUsed: recent.length,
      rough: false,
    };
  }
  return {
    perPieceMicros: roughPieceCostMicros(),
    piecesUsed: recent.length,
    rough: true,
  };
}

export async function estimateStudioBatchCost(
  input: { count: number },
  options: { db?: Db; now?: Date } = {},
): Promise<StudioCostEstimate> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const count = Math.max(1, Math.min(10, Math.floor(Number(input.count) || 1)));
  const average = await averagePieceCostMicros(db);
  const spentMicros = await getSpentTodayMicros({ db, now });
  const budgetMicros = usdToMicros(getEnv().AI_DAILY_BUDGET_USD);
  const leftMicros = Math.max(0, budgetMicros - spentMicros);
  const totalMicros = average.perPieceMicros * count;
  return {
    count,
    perPieceMicros: average.perPieceMicros,
    totalMicros,
    rough: average.rough,
    piecesUsed: average.piecesUsed,
    budget: {
      spentMicros,
      budgetMicros,
      leftMicros,
      over: budgetMicros <= 0 || totalMicros > leftMicros,
    },
  };
}
