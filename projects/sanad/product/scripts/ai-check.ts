import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { closeDb, getDb } from '../src/db/client';
import { aiCalls } from '../src/db/schema';
import { getEnv } from '../src/lib/env';
import { createGeminiProvider } from '../src/server/ai/gemini';
import {
  parseJsonWithSchema,
  zodToGeminiJsonSchema,
} from '../src/server/ai/json-schema';
import { calculateCostMicros, microsToUsd } from '../src/server/ai/pricing';
import { EMBEDDING_DIMENSIONS, type AiUsage } from '../src/server/ai/types';

function loadLocalEnv(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

const checkTextSchema = z.object({
  ok: z.boolean(),
  reply: z.string().min(1).max(40),
});

async function recordCheckCalls(
  entries: {
    purpose: string;
    usage: AiUsage;
    costMicros: number;
    ms: number;
  }[],
): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(aiCalls).values(
      entries.map((entry) => ({
        id: crypto.randomUUID(),
        userId: null,
        projectId: null,
        purpose: entry.purpose,
        model: entry.usage.model,
        inputTokens: entry.usage.inputTokens,
        outputTokens: entry.usage.outputTokens + entry.usage.thoughtTokens,
        images: entry.usage.images,
        searches: entry.usage.searches,
        costMicros: entry.costMicros,
        ok: true,
        error: null,
        ms: Math.max(0, Math.round(entry.ms)),
      })),
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Note: could not record check calls in ai_calls (${message}).`);
  } finally {
    await closeDb();
  }
}

async function main(): Promise<void> {
  loadLocalEnv();
  const env = getEnv();

  if (!env.GEMINI_API_KEY) {
    console.error(
      'GEMINI_API_KEY is not set in .env. Add a valid key before running scripts/ai-check.ts.',
    );
    process.exitCode = 1;
    return;
  }

  const provider = createGeminiProvider({ apiKey: env.GEMINI_API_KEY });

  const textJsonSchema = zodToGeminiJsonSchema(checkTextSchema);
  const textStartedAt = Date.now();
  const textResult = await provider.generateJson({
    ctx: { userId: null, purpose: 'ai_check_text' },
    model: env.AI_MODEL_LITE,
    tier: 'lite',
    system: 'Return strictly valid JSON matching the schema.',
    parts: [
      {
        kind: 'text',
        text: 'Respond with ok=true and reply="Sanad AI check OK".',
      },
    ],
    jsonSchema: textJsonSchema,
    maxOutputTokens: 512,
    timeoutMs: 30_000,
    attempt: 1,
  });
  const textMs = Date.now() - textStartedAt;

  const validated = parseJsonWithSchema(textResult.data, checkTextSchema);
  if (!validated.ok) {
    throw new Error(
      `Text check failed schema validation: ${validated.issues.join('; ')}`,
    );
  }

  const textCostMicros = calculateCostMicros(textResult.usage);

  const embedStartedAt = Date.now();
  const embedResult = await provider.embedBatch({
    ctx: { userId: null, purpose: 'ai_check_embed' },
    model: env.AI_MODEL_EMBED,
    texts: ['Sanad workshop manual connection check'],
    kind: 'query',
    timeoutMs: 30_000,
  });
  const embedMs = Date.now() - embedStartedAt;

  const vector = embedResult.data[0];
  if (!vector || vector.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Embedding check returned ${vector?.length ?? 0} dimensions instead of ${EMBEDDING_DIMENSIONS}.`,
    );
  }

  const embedCostMicros = calculateCostMicros(embedResult.usage);
  const totalCostMicros = textCostMicros + embedCostMicros;

  await recordCheckCalls([
    {
      purpose: 'ai_check_text',
      usage: textResult.usage,
      costMicros: textCostMicros,
      ms: textMs,
    },
    {
      purpose: 'ai_check_embed',
      usage: embedResult.usage,
      costMicros: embedCostMicros,
      ms: embedMs,
    },
  ]);

  console.log('AI connection check succeeded:');
  console.log(
    `  Text: model=${textResult.usage.model}, in=${textResult.usage.inputTokens}, out=${textResult.usage.outputTokens}, thought=${textResult.usage.thoughtTokens}, cost=$${microsToUsd(textCostMicros).toFixed(6)} (${textCostMicros} micros), reply="${validated.data.reply}"`,
  );
  console.log(
    `  Embed: model=${embedResult.usage.model}, dims=${vector.length}, in=${embedResult.usage.inputTokens}, cost=$${microsToUsd(embedCostMicros).toFixed(6)} (${embedCostMicros} micros)`,
  );
  console.log(
    `  Total cost: $${microsToUsd(totalCostMicros).toFixed(6)} (${totalCostMicros} micros)`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`AI check failed: ${message}`);
  process.exitCode = 1;
});
