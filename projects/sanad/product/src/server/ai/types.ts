// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import type { ZodType } from 'zod';
import type { LocaleCode } from '../../db/schema';

export type AiPart =
  | { kind: 'text'; text: string }
  | {
      kind: 'image' | 'audio' | 'video' | 'document';
      mime: string;
      data: Buffer;
    };

export type AiCtx = {
  userId: string | null;
  purpose: string;
  projectId?: string;
  /** Override the daily AI budget for this call context, e.g. a capped script. */
  budgetUsd?: number;
};

export type AiTier = 'main' | 'lite';

export type AiAspect = '1:1' | '4:3' | '16:9';

export type EmbedKind = 'query' | 'document';

export type SearchCitation = {
  url: string;
  title: string;
  start: number;
  end: number;
};

export type SearchAnswer = {
  text: string;
  citations: SearchCitation[];
  suggestionsHtml: string[];
  queries: string[];
};

export type GenerateOptions<T> = {
  schema: ZodType<T>;
  system: string;
  parts: AiPart[];
  tier?: AiTier;
  maxOutputTokens?: number;
  timeoutMs?: number;
};

export type SearchOptions = {
  system: string;
  prompt: string;
  timeoutMs?: number;
};

export type ImageOptions = {
  prompt: string;
  references?: AiPart[];
  aspect: AiAspect;
  timeoutMs?: number;
};

export type SpeakOptions = {
  text: string;
  locale: LocaleCode;
  timeoutMs?: number;
};

export interface Ai {
  generate<T>(ctx: AiCtx, o: GenerateOptions<T>): Promise<T>;
  search(ctx: AiCtx, o: SearchOptions): Promise<SearchAnswer>;
  embed(
    ctx: AiCtx,
    texts: string[],
    kind: EmbedKind,
    titles?: (string | null)[],
  ): Promise<number[][]>;
  image(ctx: AiCtx, o: ImageOptions): Promise<{ data: Buffer; mime: string }>;
  transcribe(
    ctx: AiCtx,
    audio: AiPart,
  ): Promise<{ text: string; language: string }>;
  speak(ctx: AiCtx, o: SpeakOptions): Promise<{ data: Buffer; mime: string }>;
}

export type AiStatusReason = 'no_key' | 'budget_reached';

export type AiStatus = {
  available: boolean;
  reason?: AiStatusReason;
  testMode: boolean;
};

export type AiUsage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  images: number;
  searches: number;
  zeroCost?: boolean;
};

export type ProviderResult<T> = {
  data: T;
  usage: AiUsage;
};

export type ProviderGenerateInput = {
  ctx: AiCtx;
  model: string;
  tier: AiTier;
  system: string;
  parts: AiPart[];
  jsonSchema: Record<string, unknown>;
  maxOutputTokens?: number;
  timeoutMs: number;
  attempt: number;
};

export type ProviderSearchInput = {
  ctx: AiCtx;
  model: string;
  system: string;
  prompt: string;
  timeoutMs: number;
};

export type ProviderEmbedInput = {
  ctx: AiCtx;
  model: string;
  texts: string[];
  kind: EmbedKind;
  titles?: (string | null)[];
  timeoutMs: number;
};

export type ProviderImageInput = {
  ctx: AiCtx;
  model: string;
  prompt: string;
  references?: AiPart[];
  aspect: AiAspect;
  timeoutMs: number;
};

export type ProviderSpeakInput = {
  ctx: AiCtx;
  model: string;
  text: string;
  locale: LocaleCode;
  timeoutMs: number;
};

export interface AiProvider {
  readonly name: 'gemini' | 'scripted';
  readonly isZeroCost: boolean;
  generateJson(input: ProviderGenerateInput): Promise<ProviderResult<string>>;
  search(input: ProviderSearchInput): Promise<ProviderResult<SearchAnswer>>;
  embedBatch(input: ProviderEmbedInput): Promise<ProviderResult<number[][]>>;
  image(
    input: ProviderImageInput,
  ): Promise<ProviderResult<{ data: Buffer; mime: string }>>;
  speak(
    input: ProviderSpeakInput,
  ): Promise<ProviderResult<{ data: Buffer; mime: string }>>;
}

export const EMBEDDING_DIMENSIONS = 768;
export const EMBEDDING_BATCH_SIZE = 50;
export const DEFAULT_AI_TIMEOUT_MS = 120_000;

export function formatEmbeddingText(
  text: string,
  kind: EmbedKind,
  title?: string | null,
): string {
  if (kind === 'query') {
    return `task: search result | query: ${text}`;
  }
  const normalizedTitle =
    typeof title === 'string' && title.trim().length > 0
      ? title.trim()
      : 'none';
  return `title: ${normalizedTitle} | text: ${text}`;
}
