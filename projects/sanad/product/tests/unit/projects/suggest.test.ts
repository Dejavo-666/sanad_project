import crypto from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { suggestProjectCategory } from '@/modules/projects/service';
import type { Ai, AiCtx, GenerateOptions } from '@/server/ai';

type GenerateResult = {
  categorySlug: string;
  kind: string;
  title: string;
  confidence: number;
};

type StubGenerate = (
  ctx: AiCtx,
  options: GenerateOptions<GenerateResult>,
) => Promise<GenerateResult>;

function makeStubAi(generate: StubGenerate): Ai {
  return {
    generate: async <T,>(ctx: AiCtx, options: GenerateOptions<T>): Promise<T> => {
      const value = await generate(
        ctx,
        options as unknown as GenerateOptions<GenerateResult>,
      );
      return value as unknown as T;
    },
    search: async () => {
      throw new AppError('ai_failed', 502);
    },
    embed: async () => [],
    image: async () => {
      throw new AppError('ai_failed', 502);
    },
    transcribe: async () => {
      throw new AppError('ai_failed', 502);
    },
    speak: async () => {
      throw new AppError('ai_failed', 502);
    },
  };
}

async function seedUser(db: Db, suffix: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `User ${suffix}`,
    email: `suggest-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  return userId;
}

describe('suggestProjectCategory', () => {
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    db = await createTestDb();
    userId = await seedUser(db, 'a');
  });

  it('accepts a suggestion for a field from the list', async () => {
    const ai = makeStubAi(async () => ({
      categorySlug: 'plumbing',
      kind: 'repair',
      title: '  Fix   the kitchen tap  ',
      confidence: 0.86,
    }));

    const result = await suggestProjectCategory(
      userId,
      { goal: 'The kitchen tap drips', locale: 'en' },
      { db, ai },
    );

    expect(result.reason).toBe('ok');
    expect(result.suggestion).not.toBeNull();
    expect(result.suggestion?.categorySlug).toBe('plumbing');
    expect(result.suggestion?.categoryName.en).toBe('Plumbing');
    expect(result.suggestion?.title).toBe('Fix the kitchen tap');
    expect(result.suggestion?.kind).toBe('repair');
    expect(result.suggestion?.confidence).toBeCloseTo(0.86);
  });

  it('discards a suggestion whose field is outside the list', async () => {
    const ai = makeStubAi(async () => ({
      categorySlug: 'quantum-plumbing',
      kind: 'repair',
      title: 'Whatever',
      confidence: 0.9,
    }));

    const result = await suggestProjectCategory(
      userId,
      { goal: 'Something odd', locale: 'en' },
      { db, ai },
    );

    expect(result.suggestion).toBeNull();
    expect(result.reason).toBe('category_outside_list');
  });

  it('discards a suggestion pointing at a subcategory instead of a top-level field', async () => {
    const ai = makeStubAi(async () => ({
      categorySlug: 'plumbing-faucets',
      kind: 'repair',
      title: 'Tap',
      confidence: 0.7,
    }));

    const result = await suggestProjectCategory(
      userId,
      { goal: 'Tap drips', locale: 'en' },
      { db, ai },
    );

    expect(result.suggestion).toBeNull();
    expect(result.reason).toBe('category_outside_list');
  });

  it('falls back to the description when the suggested title is empty', async () => {
    const ai = makeStubAi(async () => ({
      categorySlug: 'electrical',
      kind: 'install',
      title: '   ',
      confidence: 0.5,
    }));

    const result = await suggestProjectCategory(
      userId,
      { goal: 'Install a new ceiling fan in the living room', locale: 'en' },
      { db, ai },
    );

    expect(result.suggestion?.title).toBe(
      'Install a new ceiling fan in the living room'.slice(0, 60),
    );
  });

  it('reports unavailability, budget limits and AI failures instead of throwing', async () => {
    const unavailable = makeStubAi(async () => {
      throw new AppError('ai_unavailable', 503);
    });
    expect(
      await suggestProjectCategory(userId, { goal: 'x', locale: 'en' }, { db, ai: unavailable }),
    ).toEqual({ suggestion: null, reason: 'ai_unavailable' });

    const budget = makeStubAi(async () => {
      throw new AppError('budget_reached', 429);
    });
    expect(
      await suggestProjectCategory(userId, { goal: 'x', locale: 'en' }, { db, ai: budget }),
    ).toEqual({ suggestion: null, reason: 'budget_reached' });

    const failing = makeStubAi(async () => {
      throw new AppError('ai_failed', 502);
    });
    expect(
      await suggestProjectCategory(userId, { goal: 'x', locale: 'en' }, { db, ai: failing }),
    ).toEqual({ suggestion: null, reason: 'ai_failed' });
  });

  it('passes the description and any photos to the lite model with the project.classify purpose', async () => {
    const seen: Array<{ purpose: string; tier?: string; parts: unknown }> = [];
    const ai = makeStubAi(async (ctx, options) => {
      seen.push({
        purpose: ctx.purpose,
        tier: options.tier,
        parts: options.parts,
      });
      return {
        categorySlug: 'appliances',
        kind: 'repair',
        title: 'Washer',
        confidence: 0.75,
      };
    });

    const result = await suggestProjectCategory(
      userId,
      { goal: 'Washer will not drain', locale: 'ar' },
      { db, ai },
    );

    expect(result.reason).toBe('ok');
    expect(seen).toHaveLength(1);
    expect(seen[0]?.purpose).toBe('project.classify');
    expect(seen[0]?.tier).toBe('lite');
    expect(seen[0]?.parts).toEqual([
      { kind: 'text', text: 'Project description:\nWasher will not drain' },
    ]);
  });
});
