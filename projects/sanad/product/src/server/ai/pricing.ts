// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import type { AiPart, AiUsage } from './types';

export type ModelPricing = {
  /** US dollars per 1,000,000 input tokens (equals micro-dollars per token). */
  inputUsdPerMillion: number;
  /** US dollars per 1,000,000 output or thinking tokens (equals micro-dollars per token). */
  outputUsdPerMillion: number;
  /** US dollars per generated image. */
  perImageUsd: number;
};

/** US dollars per Google Search grounding call. */
export const SEARCH_USD_EACH = 0.014;
export const SEARCH_MICROS_EACH = 14_000;
export const MICROS_PER_USD = 1_000_000;

export const MODEL_PRICING: Readonly<Record<string, ModelPricing>> = {
  'gemini-4-hydrogen': {
    inputUsdPerMillion: 1.5,
    outputUsdPerMillion: 7.5,
    perImageUsd: 0,
  },
  'gemini-3.5-flash-lite': {
    inputUsdPerMillion: 0.3,
    outputUsdPerMillion: 2.5,
    perImageUsd: 0,
  },
  'gemini-embedding-2': {
    inputUsdPerMillion: 0.2,
    outputUsdPerMillion: 0,
    perImageUsd: 0,
  },
  'gemini-3.8-flash-lite-tts': {
    inputUsdPerMillion: 1.0,
    outputUsdPerMillion: 12.0,
    perImageUsd: 0,
  },
  'gemini-3.1-flash-lite-image': {
    inputUsdPerMillion: 0,
    outputUsdPerMillion: 0,
    perImageUsd: 0.034,
  },
};

export const HIGHEST_MODEL_PRICING: ModelPricing = Object.values(
  MODEL_PRICING,
).reduce<ModelPricing>(
  (highest, entry) => ({
    inputUsdPerMillion: Math.max(
      highest.inputUsdPerMillion,
      entry.inputUsdPerMillion,
    ),
    outputUsdPerMillion: Math.max(
      highest.outputUsdPerMillion,
      entry.outputUsdPerMillion,
    ),
    perImageUsd: Math.max(highest.perImageUsd, entry.perImageUsd),
  }),
  { inputUsdPerMillion: 0, outputUsdPerMillion: 0, perImageUsd: 0 },
);

export function getModelPricing(model: string): ModelPricing {
  const exact = MODEL_PRICING[model];
  if (exact) {
    return exact;
  }
  return HIGHEST_MODEL_PRICING;
}

export function usdToMicros(usd: number): number {
  if (!Number.isFinite(usd) || usd <= 0) {
    return 0;
  }
  return Math.round(usd * MICROS_PER_USD);
}

export function microsToUsd(micros: number): number {
  return micros / MICROS_PER_USD;
}

function nonNegativeInt(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

export function calculateCostMicros(
  usage: Pick<
    AiUsage,
    'model' | 'inputTokens' | 'outputTokens' | 'thoughtTokens' | 'images' | 'searches' | 'zeroCost'
  >,
): number {
  if (usage.zeroCost) {
    return 0;
  }

  const pricing = getModelPricing(usage.model);
  const inputTokens = nonNegativeInt(usage.inputTokens);
  const billableOutputTokens =
    nonNegativeInt(usage.outputTokens) + nonNegativeInt(usage.thoughtTokens);
  const images = nonNegativeInt(usage.images);
  const searches = nonNegativeInt(usage.searches);

  // Use hundredths of a micro-dollar (integer) to avoid IEEE-754 rounding drift.
  const inputRateHundredths = Math.round(pricing.inputUsdPerMillion * 100);
  const outputRateHundredths = Math.round(pricing.outputUsdPerMillion * 100);
  const tokenMicros = Math.ceil(
    (inputTokens * inputRateHundredths +
      billableOutputTokens * outputRateHundredths) /
      100,
  );

  const imageMicros = images * Math.round(pricing.perImageUsd * MICROS_PER_USD);
  const searchMicros = searches * SEARCH_MICROS_EACH;

  return tokenMicros + imageMicros + searchMicros;
}

export function estimateTokensFromParts(parts: readonly AiPart[]): number {
  let tokens = 0;
  for (const part of parts) {
    if (part.kind === 'text') {
      tokens += Math.ceil(part.text.length / 3);
    } else if (part.kind === 'image') {
      tokens += 1_500;
    } else {
      tokens += Math.max(1_000, Math.min(30_000, Math.ceil(part.data.byteLength / 500)));
    }
  }
  return Math.max(256, tokens);
}

export function estimateGenerateCostMicros(opts: {
  model: string;
  system: string;
  parts: readonly AiPart[];
  maxOutputTokens?: number;
}): number {
  const inputTokens =
    Math.ceil(opts.system.length / 3) + estimateTokensFromParts(opts.parts);
  const outputTokens = opts.maxOutputTokens ?? 4_096;
  return calculateCostMicros({
    model: opts.model,
    inputTokens,
    outputTokens,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
  });
}

export function estimateSearchCostMicros(opts: {
  model: string;
  system: string;
  prompt: string;
}): number {
  const inputTokens = Math.max(
    256,
    Math.ceil((opts.system.length + opts.prompt.length) / 3),
  );
  return calculateCostMicros({
    model: opts.model,
    inputTokens,
    outputTokens: 4_096,
    thoughtTokens: 0,
    images: 0,
    searches: 1,
  });
}

export function estimateEmbedCostMicros(opts: {
  model: string;
  texts: readonly string[];
}): number {
  const totalChars = opts.texts.reduce((sum, text) => sum + text.length, 0);
  const inputTokens = Math.max(64, Math.ceil(totalChars / 3));
  return calculateCostMicros({
    model: opts.model,
    inputTokens,
    outputTokens: 0,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
  });
}

export function estimateImageCostMicros(model: string): number {
  return calculateCostMicros({
    model,
    inputTokens: 0,
    outputTokens: 0,
    thoughtTokens: 0,
    images: 1,
    searches: 0,
  });
}

export function estimateSpeakCostMicros(opts: {
  model: string;
  text: string;
}): number {
  const inputTokens = Math.max(64, Math.ceil(opts.text.length / 3));
  const outputTokens = Math.max(512, opts.text.length * 8);
  return calculateCostMicros({
    model: opts.model,
    inputTokens,
    outputTokens,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
  });
}
