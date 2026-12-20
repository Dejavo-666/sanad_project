import 'server-only';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb, type Db } from '../../db/client';
import { aiCalls } from '../../db/schema';
import { getEnv, type Env } from '../../lib/env';
import { AppError, isAppError } from '../../lib/errors';
import { logEvent } from '../log';
import {
  isCachedBudgetReached,
  reserveBudget,
  type BudgetReservation,
} from './budget';
import { createGeminiProvider } from './gemini';
import {
  buildSchemaRepairPrompt,
  parseJsonWithSchema,
  zodToGeminiJsonSchema,
} from './json-schema';
import {
  calculateCostMicros,
  estimateEmbedCostMicros,
  estimateGenerateCostMicros,
  estimateImageCostMicros,
  estimateSearchCostMicros,
  estimateSpeakCostMicros,
} from './pricing';
import { buildSharedSystemPrompt } from './prompts';
import {
  clearScripts,
  createScriptedProvider,
  registerScript,
  setScriptFailure,
  unregisterScript,
} from './scripted';
import {
  DEFAULT_AI_TIMEOUT_MS,
  EMBEDDING_BATCH_SIZE,
  EMBEDDING_DIMENSIONS,
  type Ai,
  type AiCtx,
  type AiPart,
  type AiProvider,
  type AiStatus,
  type AiUsage,
  type EmbedKind,
  type GenerateOptions,
  type ImageOptions,
  type ProviderResult,
  type SearchAnswer,
  type SearchOptions,
  type SpeakOptions,
} from './types';

export type {
  Ai,
  AiAspect,
  AiCtx,
  AiPart,
  AiStatus,
  AiStatusReason,
  AiTier,
  EmbedKind,
  GenerateOptions,
  ImageOptions,
  SearchAnswer,
  SearchCitation,
  SearchOptions,
  SpeakOptions,
} from './types';

export { clearScripts, registerScript, setScriptFailure, unregisterScript };

const transcribeResultSchema = z.object({
  text: z.string().min(1),
  language: z.string().min(2).max(16),
});

export type CreateAiOptions = {
  provider?: AiProvider;
  db?: Db;
  env?: Env;
};

type RecordCallInput = {
  db: Db;
  ctx: AiCtx;
  usage: AiUsage;
  costMicros: number;
  ok: boolean;
  error: string | null;
  ms: number;
};

function safeErrorLabel(error: unknown): string {
  if (isAppError(error)) {
    const details = error.details;
    if (
      typeof details === 'object' &&
      details !== null &&
      'reason' in details &&
      typeof (details as { reason?: unknown }).reason === 'string'
    ) {
      return `${error.code}:${(details as { reason: string }).reason}`;
    }
    return error.code;
  }
  return 'ai_failed';
}

async function recordAiCall(input: RecordCallInput): Promise<void> {
  const billableOutputTokens =
    input.usage.outputTokens + input.usage.thoughtTokens;

  await input.db.insert(aiCalls).values({
    id: crypto.randomUUID(),
    userId: input.ctx.userId,
    projectId: input.ctx.projectId ?? null,
    purpose: input.ctx.purpose,
    model: input.usage.model,
    inputTokens: input.usage.inputTokens,
    outputTokens: billableOutputTokens,
    images: input.usage.images,
    searches: input.usage.searches,
    costMicros: input.costMicros,
    ok: input.ok,
    error: input.error,
    ms: Math.max(0, Math.round(input.ms)),
  });

  logEvent(input.ok ? 'info' : 'error', 'ai.call', {
    purpose: input.ctx.purpose,
    model: input.usage.model,
    ok: input.ok,
    error: input.error,
    inputTokens: input.usage.inputTokens,
    outputTokens: input.usage.outputTokens,
    thoughtTokens: input.usage.thoughtTokens,
    images: input.usage.images,
    searches: input.usage.searches,
    costMicros: input.costMicros,
    ms: Math.max(0, Math.round(input.ms)),
  });
}

function emptyUsage(model: string, zeroCost: boolean): AiUsage {
  return {
    model,
    inputTokens: 0,
    outputTokens: 0,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
    zeroCost,
  };
}

export function createAi(options: CreateAiOptions = {}): Ai {
  const env = options.env ?? getEnv();
  const provider: AiProvider =
    options.provider ??
    (env.AI_PROVIDER === 'scripted'
      ? createScriptedProvider()
      : createGeminiProvider({ apiKey: env.GEMINI_API_KEY }));

  async function resolveDb(): Promise<Db> {
    return options.db ?? getDb();
  }

  async function executeWithAccounting<T>(params: {
    ctx: AiCtx;
    model: string;
    estimatedMicros: number;
    run: () => Promise<ProviderResult<T>>;
    validateResult?: (data: T) => { ok: true } | { ok: false; error: string };
  }): Promise<ProviderResult<T>> {
    const db = await resolveDb();
    let reservation: BudgetReservation | null = null;

    if (!provider.isZeroCost) {
      reservation = await reserveBudget(params.estimatedMicros, {
        db,
        budgetUsd: params.ctx.budgetUsd ?? env.AI_DAILY_BUDGET_USD,
      });
    }

    const startedAt = Date.now();
    let recordedCostMicros = 0;

    try {
      const result = await params.run();
      const costMicros = calculateCostMicros(result.usage);
      recordedCostMicros = costMicros;

      const validation = params.validateResult
        ? params.validateResult(result.data)
        : { ok: true as const };

      await recordAiCall({
        db,
        ctx: params.ctx,
        usage: result.usage,
        costMicros,
        ok: validation.ok,
        error: validation.ok ? null : validation.error,
        ms: Date.now() - startedAt,
      });

      return result;
    } catch (error) {
      const label = safeErrorLabel(error);
      await recordAiCall({
        db,
        ctx: params.ctx,
        usage: emptyUsage(params.model, provider.isZeroCost),
        costMicros: 0,
        ok: false,
        error: label,
        ms: Date.now() - startedAt,
      });

      if (isAppError(error)) {
        throw error;
      }
      throw new AppError('ai_failed', 502, { reason: 'provider_error' });
    } finally {
      reservation?.release(recordedCostMicros);
    }
  }

  const ai: Ai = {
    async generate<T>(ctx: AiCtx, o: GenerateOptions<T>): Promise<T> {
      const tier = o.tier ?? 'main';
      const model = tier === 'lite' ? env.AI_MODEL_LITE : env.AI_MODEL_MAIN;
      const timeoutMs = o.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
      const jsonSchema = zodToGeminiJsonSchema(o.schema);

      const attemptOnce = async (
        parts: AiPart[],
        attempt: number,
      ): Promise<
        | { ok: true; data: T }
        | { ok: false; rawText: string; issues: string[] }
      > => {
        const estimatedMicros = estimateGenerateCostMicros({
          model,
          system: o.system,
          parts,
          maxOutputTokens: o.maxOutputTokens,
        });

        const parsedBox: {
          value:
            | { ok: true; data: T }
            | { ok: false; issues: string[] }
            | null;
        } = { value: null };

        const providerResult = await executeWithAccounting<string>({
          ctx,
          model,
          estimatedMicros,
          run: () =>
            provider.generateJson({
              ctx,
              model,
              tier,
              system: o.system,
              parts,
              jsonSchema,
              maxOutputTokens: o.maxOutputTokens,
              timeoutMs,
              attempt,
            }),
          validateResult: (rawText) => {
            const parsed = parseJsonWithSchema(rawText, o.schema);
            parsedBox.value = parsed;
            if (parsed.ok) {
              return { ok: true };
            }
            return { ok: false, error: 'schema_validation_failed' };
          },
        });

        const outcome =
          parsedBox.value ?? parseJsonWithSchema(providerResult.data, o.schema);
        if (outcome.ok) {
          return { ok: true, data: outcome.data };
        }
        return {
          ok: false,
          rawText: providerResult.data,
          issues: outcome.issues,
        };
      };

      const first = await attemptOnce(o.parts, 1);
      if (first.ok) {
        return first.data;
      }

      logEvent('warn', 'ai.schema_repair', {
        purpose: ctx.purpose,
        model,
        issueCount: first.issues.length,
      });

      const repairParts: AiPart[] = [
        ...o.parts,
        {
          kind: 'text',
          text: buildSchemaRepairPrompt(first.rawText, first.issues),
        },
      ];

      const second = await attemptOnce(repairParts, 2);
      if (second.ok) {
        return second.data;
      }

      throw new AppError('ai_failed', 502, {
        reason: 'schema_validation_failed',
        issues: second.issues,
      });
    },

    async search(ctx: AiCtx, o: SearchOptions): Promise<SearchAnswer> {
      const model = env.AI_MODEL_MAIN;
      const timeoutMs = o.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
      const estimatedMicros = estimateSearchCostMicros({
        model,
        system: o.system,
        prompt: o.prompt,
      });

      const result = await executeWithAccounting<SearchAnswer>({
        ctx,
        model,
        estimatedMicros,
        run: () =>
          provider.search({
            ctx,
            model,
            system: o.system,
            prompt: o.prompt,
            timeoutMs,
          }),
      });
      return result.data;
    },

    async embed(
      ctx: AiCtx,
      texts: string[],
      kind: EmbedKind,
      titles?: (string | null)[],
    ): Promise<number[][]> {
      if (texts.length === 0) {
        return [];
      }

      const model = env.AI_MODEL_EMBED;
      const allVectors: number[][] = [];

      for (let start = 0; start < texts.length; start += EMBEDDING_BATCH_SIZE) {
        const batchTexts = texts.slice(start, start + EMBEDDING_BATCH_SIZE);
        const batchTitles = titles
          ? titles.slice(start, start + EMBEDDING_BATCH_SIZE)
          : undefined;
        const estimatedMicros = estimateEmbedCostMicros({
          model,
          texts: batchTexts,
        });

        const result = await executeWithAccounting<number[][]>({
          ctx,
          model,
          estimatedMicros,
          run: () =>
            provider.embedBatch({
              ctx,
              model,
              texts: batchTexts,
              kind,
              titles: batchTitles,
              timeoutMs: DEFAULT_AI_TIMEOUT_MS,
            }),
        });

        for (const vector of result.data) {
          if (vector.length !== EMBEDDING_DIMENSIONS) {
            throw new AppError('ai_failed', 502, {
              reason: 'invalid_embedding_dimension',
              expected: EMBEDDING_DIMENSIONS,
              actual: vector.length,
            });
          }
          allVectors.push(vector);
        }
      }

      return allVectors;
    },

    async image(
      ctx: AiCtx,
      o: ImageOptions,
    ): Promise<{ data: Buffer; mime: string }> {
      const model = env.AI_MODEL_IMAGE;
      const timeoutMs = o.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
      const estimatedMicros = estimateImageCostMicros(model);

      const result = await executeWithAccounting<{
        data: Buffer;
        mime: string;
      }>({
        ctx,
        model,
        estimatedMicros,
        run: () =>
          provider.image({
            ctx,
            model,
            prompt: o.prompt,
            references: o.references,
            aspect: o.aspect,
            timeoutMs,
          }),
      });
      return result.data;
    },

    async transcribe(
      ctx: AiCtx,
      audio: AiPart,
    ): Promise<{ text: string; language: string }> {
      if (audio.kind !== 'audio') {
        throw new AppError('bad_request', 400, {
          reason: 'expected_audio_part',
        });
      }

      return ai.generate(ctx, {
        schema: transcribeResultSchema,
        system: buildSharedSystemPrompt({
          extra:
            'Transcribe the provided audio verbatim and report its ISO 639-1 language code (such as "en" or "ar"). Return JSON matching the schema.',
        }),
        parts: [
          audio,
          {
            kind: 'text',
            text: 'Transcribe the audio verbatim and identify the spoken language code.',
          },
        ],
        tier: 'lite',
      });
    },

    async speak(
      ctx: AiCtx,
      o: SpeakOptions,
    ): Promise<{ data: Buffer; mime: string }> {
      const model = env.AI_MODEL_SPEECH;
      const timeoutMs = o.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
      const estimatedMicros = estimateSpeakCostMicros({
        model,
        text: o.text,
      });

      const result = await executeWithAccounting<{
        data: Buffer;
        mime: string;
      }>({
        ctx,
        model,
        estimatedMicros,
        run: () =>
          provider.speak({
            ctx,
            model,
            text: o.text,
            locale: o.locale,
            timeoutMs,
          }),
      });
      return result.data;
    },
  };

  return ai;
}

type CachedAiEntry = {
  signature: string;
  ai: Ai;
};

const GLOBAL_AI_KEY = '__sanadAiInstance__' as const;

type GlobalWithAi = typeof globalThis & {
  [GLOBAL_AI_KEY]?: CachedAiEntry;
};

function envSignature(env: Env): string {
  return [
    env.AI_PROVIDER,
    env.ALLOW_TEST_AI ? '1' : '0',
    env.GEMINI_API_KEY ?? '',
    env.AI_MODEL_MAIN,
    env.AI_MODEL_LITE,
    env.AI_MODEL_EMBED,
    env.AI_MODEL_IMAGE,
    env.AI_MODEL_SPEECH,
    String(env.AI_DAILY_BUDGET_USD),
  ].join('|');
}

export function getAi(): Ai {
  const env = getEnv();
  const signature = envSignature(env);
  const store = globalThis as GlobalWithAi;

  if (store[GLOBAL_AI_KEY]?.signature !== signature) {
    store[GLOBAL_AI_KEY] = {
      signature,
      ai: createAi({ env }),
    };
  }

  return store[GLOBAL_AI_KEY].ai;
}

export function aiStatus(): AiStatus {
  const env = getEnv();

  if (env.AI_PROVIDER === 'scripted' && env.ALLOW_TEST_AI) {
    return { available: true, testMode: true };
  }

  if (!env.GEMINI_API_KEY) {
    return { available: false, reason: 'no_key', testMode: false };
  }

  if (isCachedBudgetReached()) {
    return { available: false, reason: 'budget_reached', testMode: false };
  }

  return { available: true, testMode: false };
}

export function resetAiForTests(): void {
  const store = globalThis as GlobalWithAi;
  delete store[GLOBAL_AI_KEY];
}
