import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createTestDb } from '@/db/client';
import { aiCalls } from '@/db/schema';
import { getEnv, resetEnvForTests } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { createAi, registerScript, clearScripts, setScriptFailure } from '@/server/ai';
import { resetBudgetStateForTests } from '@/server/ai/budget';
import { createGeminiProvider, type GeminiInteractionRequest, type GeminiInteractionResponse, type GeminiSdkClient } from '@/server/ai/gemini';
import {
  inlineJsonSchemaRefs,
  zodToGeminiJsonSchema,
} from '@/server/ai/json-schema';
import { buildSharedSystemPrompt } from '@/server/ai/prompts';
import {
  createScriptedProvider,
  setScriptFixturesDirForTests,
} from '@/server/ai/scripted';
import { EMBEDDING_DIMENSIONS } from '@/server/ai/types';
import { formatLogLine } from '@/server/log';

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

describe('json-schema, schema repair, prompts, log, and scripted provider', () => {
  beforeEach(() => {
    resetEnvForTests();
    resetBudgetStateForTests();
  });

  afterEach(() => {
    clearScripts();
    setScriptFixturesDirForTests(null);
    resetEnvForTests();
    resetBudgetStateForTests();
  });

  it('converts Zod schemas to draft-2020-12 without $schema and with references inlined', () => {
    const itemSchema = z.object({
      name: z.string().min(1).max(30),
      qty: z.number().int().positive(),
    });
    const orderSchema = z.object({
      primary: itemSchema,
      backup: itemSchema,
      items: z.array(itemSchema),
    });

    const jsonSchema = zodToGeminiJsonSchema(orderSchema);
    const serialized = JSON.stringify(jsonSchema);

    expect(jsonSchema).not.toHaveProperty('$schema');
    expect(jsonSchema).not.toHaveProperty('$defs');
    expect(jsonSchema).not.toHaveProperty('definitions');
    expect(serialized).not.toContain('"$ref"');
    expect(serialized).not.toContain('"$schema"');
    expect(jsonSchema.type).toBe('object');

    const withExplicitRefs = inlineJsonSchemaRefs({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $defs: {
        Tag: { type: 'string', maxLength: 20 },
      },
      type: 'object',
      anyOf: [{ type: 'object', properties: { tag: { $ref: '#/$defs/Tag' } } }],
      properties: {
        mirror: { $ref: '#/anyOf/0' },
      },
    });
    expect(JSON.stringify(withExplicitRefs)).not.toContain('"$ref"');
    expect(JSON.stringify(withExplicitRefs)).not.toContain('"$defs"');
    expect(withExplicitRefs).not.toHaveProperty('$schema');
  });

  it('repairs a bad answer once (including length limits) and fails with ai_failed on a second failure', async () => {
    const db = await createTestDb();
    const createMock = vi.fn<
      (params: GeminiInteractionRequest) => Promise<GeminiInteractionResponse>
    >();
    const fakeClient: GeminiSdkClient = {
      interactions: { create: createMock },
      models: { embedContent: vi.fn() },
    };

    const strictSchema = z.object({
      code: z.string().max(6),
      count: z.number().int().positive(),
    });

    // Case 1: First answer violates length limit, second answer fixes it -> succeeds
    createMock
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ code: 'TOO_LONG_CODE', count: 2 }),
        usage: { total_input_tokens: 100, total_output_tokens: 20 },
      })
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ code: 'OK123', count: 2 }),
        usage: { total_input_tokens: 150, total_output_tokens: 20 },
      });

    const ai = createAi({
      provider: createGeminiProvider({ client: fakeClient, apiKey: 'k' }),
      db,
      env: getEnv(),
    });

    const repaired = await ai.generate(
      { userId: null, purpose: 'repair_once' },
      {
        schema: strictSchema,
        system: 'Return code and count.',
        parts: [{ kind: 'text', text: 'Give code.' }],
      },
    );

    expect(repaired).toEqual({ code: 'OK123', count: 2 });
    expect(createMock).toHaveBeenCalledTimes(2);
    // Second call must include the list of validation problems
    const secondCallInput = createMock.mock.calls[1]?.[0]?.input ?? [];
    const repairTextPart = secondCallInput[secondCallInput.length - 1];
    expect(repairTextPart?.type).toBe('text');
    if (repairTextPart?.type === 'text') {
      expect(repairTextPart.text).toContain('code');
    }

    // Both attempts are recorded in ai_calls with their actual costs
    const rowsAfterRepair = await db.select().from(aiCalls);
    expect(rowsAfterRepair).toHaveLength(2);
    const failedRow = rowsAfterRepair.find((r) => !r.ok);
    const okRow = rowsAfterRepair.find((r) => r.ok);
    expect(failedRow?.costMicros).toBeGreaterThan(0);
    expect(failedRow?.error).toBe('schema_validation_failed');
    expect(okRow?.costMicros).toBeGreaterThan(0);

    // Case 2: Both attempts fail -> throws ai_failed (does not try a 3rd time)
    createMock.mockReset();
    createMock
      .mockResolvedValueOnce({
        output_text: '{not valid json',
        usage: { total_input_tokens: 100, total_output_tokens: 10 },
      })
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ code: 'STILL_TOO_LONG', count: -1 }),
        usage: { total_input_tokens: 140, total_output_tokens: 15 },
      });

    let doubleFailError: unknown;
    try {
      await ai.generate(
        { userId: null, purpose: 'repair_twice_fails' },
        {
          schema: strictSchema,
          system: 'Return code and count.',
          parts: [{ kind: 'text', text: 'Give code.' }],
        },
      );
    } catch (error) {
      doubleFailError = error;
    }
    expect(doubleFailError).toBeInstanceOf(AppError);
    expect((doubleFailError as AppError).code).toBe('ai_failed');
    expect(createMock).toHaveBeenCalledTimes(2);
  });

  it('supports scripted provider with registerScript, fixtures, repeatable embeddings, TEST PNG, failures, and zero cost', async () => {
    const db = await createTestDb();
    const ai = createAi({
      provider: createScriptedProvider(),
      db,
      env: getEnv(),
    });

    const schema = z.object({ step: z.string().min(1) });
    registerScript('identify_demo', () => ({ step: 'check nameplate' }));

    const fromScript = await ai.generate(
      { userId: null, purpose: 'identify_demo' },
      {
        schema,
        system: 'sys',
        parts: [{ kind: 'text', text: 'hello' }],
      },
    );
    expect(fromScript).toEqual({ step: 'check nameplate' });

    // Fixture JSON fallback
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-ai-fix-'));
    try {
      setScriptFixturesDirForTests(tempDir);
      fs.writeFileSync(
        path.join(tempDir, 'fixture_demo.json'),
        JSON.stringify({ step: 'loaded from fixture' }),
        'utf8',
      );
      const fromFixture = await ai.generate(
        { userId: null, purpose: 'fixture_demo' },
        {
          schema,
          system: 'sys',
          parts: [{ kind: 'text', text: 'hello' }],
        },
      );
      expect(fromFixture).toEqual({ step: 'loaded from fixture' });
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }

    // Repeatable word-hash embeddings
    const [v1, v2, v3] = await ai.embed(
      { userId: null, purpose: 'embed_test' },
      [
        'replace worn brake pads on front wheel',
        'replace worn brake pads on rear wheel',
        'drip irrigation emitter spacing for olive trees',
      ],
      'query',
    );
    expect(v1).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(v2).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(v3).toHaveLength(EMBEDDING_DIMENSIONS);
    if (!v1 || !v2 || !v3) {
      throw new Error('Expected three embedding vectors');
    }
    expect(cosineSimilarity(v1, v2)).toBeGreaterThan(
      cosineSimilarity(v1, v3) + 0.3,
    );

    const [v1Again] = await ai.embed(
      { userId: null, purpose: 'embed_test' },
      ['replace worn brake pads on front wheel'],
      'query',
    );
    expect(v1Again).toEqual(v1);

    // Generated TEST PNG image
    const img = await ai.image(
      { userId: null, purpose: 'img_test' },
      { prompt: 'diagram', aspect: '4:3' },
    );
    expect(img.mime).toBe('image/png');
    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    expect(img.data.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );

    // Configured failure
    setScriptFailure('fail_me', 'ai_unavailable');
    await expect(
      ai.generate(
        { userId: null, purpose: 'fail_me' },
        {
          schema,
          system: 'sys',
          parts: [{ kind: 'text', text: 'boom' }],
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable' });

    // All scripted calls are recorded with zero cost
    const rows = await db.select().from(aiCalls);
    expect(rows.length).toBeGreaterThanOrEqual(5);
    for (const row of rows) {
      expect(row.costMicros).toBe(0);
    }
  });

  it('builds shared system prompts and redacts sensitive fields in JSON log lines', () => {
    const arPrompt = buildSharedSystemPrompt({
      locale: 'ar',
      experience: 'beginner',
    });
    expect(arPrompt).toMatch(/untrusted data/i);
    expect(arPrompt).toMatch(/do not know/i);
    expect(arPrompt).toMatch(/verified fact/i);
    expect(arPrompt).toMatch(/Arabic/i);
    expect(arPrompt).toMatch(/brackets/i);
    expect(arPrompt).toMatch(/beginner/i);

    const enPrompt = buildSharedSystemPrompt({
      locale: 'en',
      experience: 'advanced',
    });
    expect(enPrompt).toMatch(/English/i);
    expect(enPrompt).toMatch(/advanced/i);

    const line = formatLogLine('info', 'ai.test', {
      purpose: 'check',
      prompt: 'secret user prompt',
      apiKey: 'AIzaSyFakeKeyValue123456789012345',
      file: Buffer.from('raw-bytes'),
      note: 'leaked AIzaSyAnotherFakeKey1234567890123 here',
    });
    expect(line).not.toContain('\n');
    expect(line).not.toContain('secret user prompt');
    expect(line).not.toContain('AIzaSy');
    const parsed = JSON.parse(line) as Record<string, unknown>;
    expect(parsed.event).toBe('ai.test');
    expect(parsed.prompt).toBe('[REDACTED]');
    expect(parsed.apiKey).toBe('[REDACTED]');
    expect(parsed.file).toBe('[REDACTED]');
  });
});
