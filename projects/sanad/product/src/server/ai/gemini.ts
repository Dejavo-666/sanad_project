// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { GoogleGenAI } from '@google/genai';
import { AppError } from '../../lib/errors';
import { logEvent } from '../log';
import {
  EMBEDDING_DIMENSIONS,
  formatEmbeddingText,
  type AiPart,
  type AiProvider,
  type ProviderEmbedInput,
  type ProviderGenerateInput,
  type ProviderImageInput,
  type ProviderResult,
  type ProviderSearchInput,
  type ProviderSpeakInput,
  type SearchAnswer,
  type SearchCitation,
} from './types';

export type GeminiInteractionInputPart =
  | { type: 'text'; text: string }
  | {
      type: 'image' | 'document' | 'audio' | 'video';
      mime_type: string;
      data: string;
    };

export type GeminiResponseFormat =
  | {
      type: 'text';
      mime_type: 'application/json';
      schema: Record<string, unknown>;
    }
  | {
      type: 'image';
      mime_type: 'image/jpeg';
      aspect_ratio: '1:1' | '4:3' | '16:9';
      image_size: '1K';
    }
  | {
      type: 'audio';
    };

export type GeminiGenerationConfig = {
  max_output_tokens?: number;
  thinking_level?: 'low' | 'medium' | 'high';
  speech_config?: Array<{ voice: string }>;
};

export type GeminiInteractionRequest = {
  model: string;
  store: false;
  system_instruction?: string;
  input: GeminiInteractionInputPart[];
  tools?: Array<{ type: 'google_search' }>;
  response_format?: GeminiResponseFormat;
  generation_config?: GeminiGenerationConfig;
};

export type GeminiUrlCitationAnnotation = {
  type: 'url_citation';
  url?: string;
  title?: string;
  start_index?: number;
  end_index?: number;
};

export type GeminiInteractionStep =
  | {
      type: 'google_search_call';
      arguments?: { queries?: unknown };
    }
  | {
      type: 'google_search_result';
      result?: Array<{ search_suggestions?: unknown }>;
    }
  | {
      type: 'model_output';
      content?: Array<{
        type?: string;
        text?: unknown;
        annotations?: Array<GeminiUrlCitationAnnotation | { type?: string }>;
      }>;
    }
  | {
      type: string;
    };

export type GeminiInteractionUsage = {
  total_input_tokens?: number;
  total_output_tokens?: number;
  total_thought_tokens?: number;
};

export type GeminiInteractionResponse = {
  status?: string;
  blocked?: boolean;
  finish_reason?: string;
  output_text?: string;
  output_image?: { data?: string; mime_type?: string };
  output_audio?: { data?: string; mime_type?: string };
  steps?: GeminiInteractionStep[];
  usage?: GeminiInteractionUsage;
};

export type GeminiEmbedRequest = {
  model: string;
  contents: Array<{ parts: Array<{ text: string }> }>;
  config: { outputDimensionality: number };
};

export type GeminiEmbedResponse = {
  embeddings?: Array<{ values?: number[] }>;
  usageMetadata?: {
    promptTokenCount?: number;
    totalTokenCount?: number;
  };
};

export interface GeminiSdkClient {
  interactions: {
    create(params: GeminiInteractionRequest): Promise<GeminiInteractionResponse>;
  };
  models: {
    embedContent(params: GeminiEmbedRequest): Promise<GeminiEmbedResponse>;
  };
}

export type GeminiClientFactoryOptions = {
  apiKey: string;
  httpOptions?: { apiVersion: 'v1beta' };
};

export type GeminiProviderOptions = {
  apiKey?: string;
  client?: GeminiSdkClient;
  speechClient?: GeminiSdkClient;
  createClient?: (options: GeminiClientFactoryOptions) => GeminiSdkClient;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  baseRetryDelayMs?: number;
};

const MAX_RETRIES = 2;
const DEFAULT_BASE_RETRY_DELAY_MS = 500;
const MAX_SUGGESTED_WAIT_MS = 60_000;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    timer.unref?.();
  });
}

function wrapGoogleGenAiClient(sdkClient: GoogleGenAI): GeminiSdkClient {
  return {
    interactions: {
      create: (params) =>
        (
          sdkClient.interactions.create as unknown as (
            request: GeminiInteractionRequest,
          ) => Promise<GeminiInteractionResponse>
        ).call(sdkClient.interactions, params),
    },
    models: {
      embedContent: (params) =>
        (
          sdkClient.models.embedContent as unknown as (
            request: GeminiEmbedRequest,
          ) => Promise<GeminiEmbedResponse>
        ).call(sdkClient.models, params),
    },
  };
}

function defaultCreateClient(
  options: GeminiClientFactoryOptions,
): GeminiSdkClient {
  const sdkClient = options.httpOptions
    ? new GoogleGenAI({
        apiKey: options.apiKey,
        httpOptions: options.httpOptions,
      })
    : new GoogleGenAI({ apiKey: options.apiKey });
  return wrapGoogleGenAiClient(sdkClient);
}

export function toInteractionInputPart(part: AiPart): GeminiInteractionInputPart {
  if (part.kind === 'text') {
    return { type: 'text', text: part.text };
  }
  return {
    type: part.kind,
    mime_type: part.mime,
    data: part.data.toString('base64'),
  };
}

function readUsageTokens(usage: GeminiInteractionUsage | undefined): {
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
} {
  return {
    inputTokens:
      typeof usage?.total_input_tokens === 'number' &&
      Number.isFinite(usage.total_input_tokens)
        ? Math.max(0, Math.floor(usage.total_input_tokens))
        : 0,
    outputTokens:
      typeof usage?.total_output_tokens === 'number' &&
      Number.isFinite(usage.total_output_tokens)
        ? Math.max(0, Math.floor(usage.total_output_tokens))
        : 0,
    thoughtTokens:
      typeof usage?.total_thought_tokens === 'number' &&
      Number.isFinite(usage.total_thought_tokens)
        ? Math.max(0, Math.floor(usage.total_thought_tokens))
        : 0,
  };
}

function isBlockedResponse(response: GeminiInteractionResponse): boolean {
  if (response.blocked === true) {
    return true;
  }
  const status = response.status?.toLowerCase();
  if (status === 'failed' || status === 'blocked' || status === 'cancelled') {
    return true;
  }
  const reason = response.finish_reason?.toUpperCase();
  if (
    reason === 'SAFETY' ||
    reason === 'BLOCKED' ||
    reason === 'PROHIBITED_CONTENT' ||
    reason === 'RECITATION'
  ) {
    return true;
  }
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractHttpStatus(error: unknown): number | null {
  if (!isRecord(error)) {
    return null;
  }
  const candidates = [
    error.status,
    error.statusCode,
    error.code,
    isRecord(error.response) ? error.response.status : undefined,
    isRecord(error.error) ? error.error.code : undefined,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isInteger(candidate)) {
      return candidate;
    }
  }
  if (typeof error.message === 'string') {
    const match = /\b(401|403|429|5\d\d)\b/.exec(error.message);
    if (match?.[1]) {
      return Number.parseInt(match[1], 10);
    }
  }
  return null;
}

function isInvalidApiKeyError(error: unknown, status: number | null): boolean {
  if (status === 401) {
    return true;
  }
  const message =
    error instanceof Error
      ? error.message
      : isRecord(error) && typeof error.message === 'string'
        ? error.message
        : '';
  const lower = message.toLowerCase();
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('unauthenticated')
  ) {
    return true;
  }
  return false;
}

function parseRetryAfterValue(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.min(MAX_SUGGESTED_WAIT_MS, Math.ceil(raw));
  }
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const secondsMatch = /^(\d+(?:\.\d+)?)s?$/i.exec(trimmed);
  if (secondsMatch?.[1]) {
    const seconds = Number.parseFloat(secondsMatch[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(MAX_SUGGESTED_WAIT_MS, Math.ceil(seconds * 1_000));
    }
  }

  const parsedDate = Date.parse(trimmed);
  if (Number.isFinite(parsedDate)) {
    const diff = parsedDate - Date.now();
    if (diff > 0) {
      return Math.min(MAX_SUGGESTED_WAIT_MS, Math.ceil(diff));
    }
  }

  return null;
}

function readHeaderValue(headers: unknown, name: string): string | null {
  if (!isRecord(headers)) {
    return null;
  }
  if (typeof headers.get === 'function') {
    const value: unknown = (headers.get as (k: string) => unknown)(name);
    return typeof value === 'string' ? value : null;
  }
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === name.toLowerCase() && typeof value === 'string') {
      return value;
    }
  }
  return null;
}

function extractSuggestedWaitMs(error: unknown): number | null {
  if (!isRecord(error)) {
    return null;
  }

  if (typeof error.retryAfterMs === 'number') {
    const parsed = parseRetryAfterValue(error.retryAfterMs);
    if (parsed !== null) {
      return parsed;
    }
  }

  if (error.retryAfter !== undefined) {
    const parsed =
      typeof error.retryAfter === 'number'
        ? parseRetryAfterValue(error.retryAfter * 1_000)
        : parseRetryAfterValue(error.retryAfter);
    if (parsed !== null) {
      return parsed;
    }
  }

  const headerValue =
    readHeaderValue(error.headers, 'retry-after') ??
    (isRecord(error.response)
      ? readHeaderValue(error.response.headers, 'retry-after')
      : null);
  if (headerValue !== null) {
    const parsed = parseRetryAfterValue(headerValue);
    if (parsed !== null) {
      return parsed;
    }
  }

  if (Array.isArray(error.details)) {
    for (const detail of error.details) {
      if (isRecord(detail) && detail.retryDelay !== undefined) {
        const parsed = parseRetryAfterValue(detail.retryDelay);
        if (parsed !== null) {
          return parsed;
        }
      }
    }
  }

  return null;
}

function isRetryableStatus(status: number | null): boolean {
  return status === 429 || (status !== null && status >= 500 && status < 600);
}

async function withTimeout<T>(
  operation: () => Promise<T>,
  timeoutMs: number,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new AppError('ai_failed', 504, {
              reason: 'timeout',
              timeoutMs,
            }),
          );
        }, timeoutMs);
        timer.unref?.();
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export function extractSearchAnswer(
  response: GeminiInteractionResponse,
): { answer: SearchAnswer; searchCallCount: number } {
  const queries: string[] = [];
  const suggestionsHtml: string[] = [];
  const seenSuggestions = new Set<string>();
  const citations: SearchCitation[] = [];
  const stepTexts: string[] = [];
  let searchCallCount = 0;

  for (const step of response.steps ?? []) {
    if (step.type === 'google_search_call' && 'arguments' in step) {
      searchCallCount += 1;
      const rawQueries = step.arguments?.queries;
      if (Array.isArray(rawQueries)) {
        for (const q of rawQueries) {
          if (typeof q === 'string' && q.trim().length > 0) {
            queries.push(q);
          }
        }
      }
      continue;
    }

    if (step.type === 'google_search_result' && 'result' in step) {
      const results = step.result;
      if (Array.isArray(results)) {
        for (const item of results) {
          const suggestions = item?.search_suggestions;
          if (typeof suggestions === 'string' && suggestions.trim().length > 0) {
            if (!seenSuggestions.has(suggestions)) {
              seenSuggestions.add(suggestions);
              suggestionsHtml.push(suggestions);
            }
          } else if (Array.isArray(suggestions)) {
            for (const html of suggestions) {
              if (
                typeof html === 'string' &&
                html.trim().length > 0 &&
                !seenSuggestions.has(html)
              ) {
                seenSuggestions.add(html);
                suggestionsHtml.push(html);
              }
            }
          }
        }
      }
      continue;
    }

    if (step.type === 'model_output' && 'content' in step) {
      const content = step.content;
      if (Array.isArray(content)) {
        const blockTexts: string[] = [];
        for (const part of content) {
          if (part?.type !== 'text') {
            continue;
          }
          if (typeof part.text === 'string' && part.text.length > 0) {
            blockTexts.push(part.text);
          }
          if (Array.isArray(part.annotations)) {
            for (const annotation of part.annotations) {
              if (
                annotation?.type === 'url_citation' &&
                'url' in annotation &&
                typeof annotation.url === 'string' &&
                annotation.url.length > 0
              ) {
                citations.push({
                  url: annotation.url,
                  title:
                    typeof annotation.title === 'string'
                      ? annotation.title
                      : '',
                  start:
                    typeof annotation.start_index === 'number' &&
                    Number.isFinite(annotation.start_index)
                      ? annotation.start_index
                      : 0,
                  end:
                    typeof annotation.end_index === 'number' &&
                    Number.isFinite(annotation.end_index)
                      ? annotation.end_index
                      : 0,
                });
              }
            }
          }
        }
        if (blockTexts.length > 0) {
          stepTexts.push(blockTexts.join(''));
        }
      }
    }
  }

  const combinedText =
    stepTexts.length > 0
      ? stepTexts.join('\n').trim()
      : (response.output_text ?? '').trim();

  if (combinedText.length === 0) {
    throw new AppError('ai_failed', 502, { reason: 'empty_output' });
  }

  return {
    answer: {
      text: combinedText,
      citations,
      suggestionsHtml,
      queries,
    },
    searchCallCount,
  };
}

export function createGeminiProvider(
  options: GeminiProviderOptions = {},
): AiProvider {
  const sleep = options.sleep ?? defaultSleep;
  const random = options.random ?? Math.random;
  const baseRetryDelayMs =
    options.baseRetryDelayMs ?? DEFAULT_BASE_RETRY_DELAY_MS;
  const factory = options.createClient ?? defaultCreateClient;

  let cachedClient: GeminiSdkClient | null = options.client ?? null;
  let cachedSpeechClient: GeminiSdkClient | null = options.speechClient ?? null;

  function requireApiKey(): string {
    const key = options.apiKey?.trim();
    if (!key) {
      throw new AppError('ai_unavailable', 503, { reason: 'no_key' });
    }
    return key;
  }

  function getClient(): GeminiSdkClient {
    if (!cachedClient) {
      cachedClient = factory({ apiKey: requireApiKey() });
    }
    return cachedClient;
  }

  function getSpeechClient(): GeminiSdkClient {
    if (!cachedSpeechClient) {
      cachedSpeechClient = factory({
        apiKey: requireApiKey(),
        httpOptions: { apiVersion: 'v1beta' },
      });
    }
    return cachedSpeechClient;
  }

  async function executeWithRetries<T>(
    purpose: string,
    model: string,
    timeoutMs: number,
    call: () => Promise<T>,
  ): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        return await withTimeout(call, timeoutMs);
      } catch (error) {
        lastError = error;

        if (error instanceof AppError) {
          throw error;
        }

        const status = extractHttpStatus(error);
        if (isInvalidApiKeyError(error, status)) {
          throw new AppError('ai_unavailable', 503, { reason: 'invalid_key' });
        }

        if (isRetryableStatus(status) && attempt < MAX_RETRIES) {
          const exponentialDelay = baseRetryDelayMs * Math.pow(2, attempt);
          const jitter = Math.floor(random() * baseRetryDelayMs * 0.5);
          const backoffDelay = exponentialDelay + jitter;
          const suggestedDelay = extractSuggestedWaitMs(error);
          const waitMs =
            suggestedDelay !== null
              ? Math.max(suggestedDelay, backoffDelay)
              : backoffDelay;

          logEvent('warn', 'ai.retry', {
            purpose,
            model,
            attempt: attempt + 1,
            status,
            waitMs,
          });
          await sleep(waitMs);
          continue;
        }

        throw new AppError('ai_failed', 502, {
          reason: status !== null ? `http_${status}` : 'provider_error',
          status,
        });
      }
    }

    const status = extractHttpStatus(lastError);
    throw new AppError('ai_failed', 502, {
      reason: status !== null ? `http_${status}` : 'provider_error',
      status,
    });
  }

  return {
    name: 'gemini',
    isZeroCost: false,

    async generateJson(
      input: ProviderGenerateInput,
    ): Promise<ProviderResult<string>> {
      const client = getClient();
      const request: GeminiInteractionRequest = {
        model: input.model,
        store: false,
        system_instruction: input.system,
        input: input.parts.map(toInteractionInputPart),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: input.jsonSchema,
        },
        generation_config: {
          ...(input.maxOutputTokens !== undefined
            ? { max_output_tokens: input.maxOutputTokens }
            : {}),
          thinking_level: input.tier === 'lite' ? 'low' : 'medium',
        },
      };

      const response = await executeWithRetries(
        input.ctx.purpose,
        input.model,
        input.timeoutMs,
        () => client.interactions.create(request),
      );

      if (isBlockedResponse(response)) {
        throw new AppError('ai_failed', 502, { reason: 'blocked_output' });
      }

      const rawText = response.output_text?.trim() ?? '';
      if (rawText.length === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_output' });
      }

      const tokens = readUsageTokens(response.usage);
      return {
        data: rawText,
        usage: {
          model: input.model,
          inputTokens: tokens.inputTokens,
          outputTokens: tokens.outputTokens,
          thoughtTokens: tokens.thoughtTokens,
          images: 0,
          searches: 0,
        },
      };
    },

    async search(
      input: ProviderSearchInput,
    ): Promise<ProviderResult<SearchAnswer>> {
      const client = getClient();
      const request: GeminiInteractionRequest = {
        model: input.model,
        store: false,
        system_instruction: input.system,
        input: [{ type: 'text', text: input.prompt }],
        tools: [{ type: 'google_search' }],
        generation_config: {
          thinking_level: 'medium',
        },
      };

      const response = await executeWithRetries(
        input.ctx.purpose,
        input.model,
        input.timeoutMs,
        () => client.interactions.create(request),
      );

      if (isBlockedResponse(response)) {
        throw new AppError('ai_failed', 502, { reason: 'blocked_output' });
      }

      const { answer, searchCallCount } = extractSearchAnswer(response);
      const tokens = readUsageTokens(response.usage);
      const billedSearches =
        answer.queries.length > 0 ? answer.queries.length : searchCallCount;

      return {
        data: answer,
        usage: {
          model: input.model,
          inputTokens: tokens.inputTokens,
          outputTokens: tokens.outputTokens,
          thoughtTokens: tokens.thoughtTokens,
          images: 0,
          searches: billedSearches,
        },
      };
    },

    async embedBatch(
      input: ProviderEmbedInput,
    ): Promise<ProviderResult<number[][]>> {
      const client = getClient();
      const formattedTexts = input.texts.map((text, index) =>
        formatEmbeddingText(text, input.kind, input.titles?.[index]),
      );

      const request: GeminiEmbedRequest = {
        model: input.model,
        contents: formattedTexts.map((text) => ({ parts: [{ text }] })),
        config: { outputDimensionality: EMBEDDING_DIMENSIONS },
      };

      const response = await executeWithRetries(
        input.ctx.purpose,
        input.model,
        input.timeoutMs,
        () => client.models.embedContent(request),
      );

      const rawEmbeddings = response.embeddings;
      if (
        !Array.isArray(rawEmbeddings) ||
        rawEmbeddings.length !== formattedTexts.length
      ) {
        throw new AppError('ai_failed', 502, {
          reason: 'invalid_embedding_count',
        });
      }

      const vectors: number[][] = [];
      for (const entry of rawEmbeddings) {
        const values = entry?.values;
        if (
          !Array.isArray(values) ||
          values.length !== EMBEDDING_DIMENSIONS ||
          !values.every((n) => typeof n === 'number' && Number.isFinite(n))
        ) {
          throw new AppError('ai_failed', 502, {
            reason: 'invalid_embedding_dimension',
            expected: EMBEDDING_DIMENSIONS,
            actual: Array.isArray(values) ? values.length : null,
          });
        }
        vectors.push(values);
      }

      const totalChars = formattedTexts.reduce(
        (sum, text) => sum + text.length,
        0,
      );
      const reportedTokens =
        response.usageMetadata?.promptTokenCount ??
        response.usageMetadata?.totalTokenCount;
      const inputTokens =
        typeof reportedTokens === 'number' &&
        Number.isFinite(reportedTokens) &&
        reportedTokens >= 0
          ? Math.floor(reportedTokens)
          : Math.max(1, Math.ceil(totalChars / 4));

      return {
        data: vectors,
        usage: {
          model: input.model,
          inputTokens,
          outputTokens: 0,
          thoughtTokens: 0,
          images: 0,
          searches: 0,
        },
      };
    },

    async image(
      input: ProviderImageInput,
    ): Promise<ProviderResult<{ data: Buffer; mime: string }>> {
      const client = getClient();
      const inputParts: GeminiInteractionInputPart[] = [
        ...(input.references ?? []).map(toInteractionInputPart),
        { type: 'text', text: input.prompt },
      ];

      const request: GeminiInteractionRequest = {
        model: input.model,
        store: false,
        input: inputParts,
        response_format: {
          type: 'image',
          mime_type: 'image/jpeg',
          aspect_ratio: input.aspect,
          image_size: '1K',
        },
      };

      const response = await executeWithRetries(
        input.ctx.purpose,
        input.model,
        input.timeoutMs,
        () => client.interactions.create(request),
      );

      if (isBlockedResponse(response)) {
        throw new AppError('ai_failed', 502, { reason: 'blocked_output' });
      }

      const base64 = response.output_image?.data;
      if (typeof base64 !== 'string' || base64.trim().length === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_image_output' });
      }

      const data = Buffer.from(base64, 'base64');
      if (data.byteLength === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_image_output' });
      }

      const tokens = readUsageTokens(response.usage);
      return {
        data: {
          data,
          mime: response.output_image?.mime_type ?? 'image/jpeg',
        },
        usage: {
          model: input.model,
          inputTokens: tokens.inputTokens,
          outputTokens: tokens.outputTokens,
          thoughtTokens: tokens.thoughtTokens,
          images: 1,
          searches: 0,
        },
      };
    },

    async speak(
      input: ProviderSpeakInput,
    ): Promise<ProviderResult<{ data: Buffer; mime: string }>> {
      const speechClient = getSpeechClient();
      const request: GeminiInteractionRequest = {
        model: input.model,
        store: false,
        input: [{ type: 'text', text: input.text }],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice: 'Kore' }],
        },
      };

      const response = await executeWithRetries(
        input.ctx.purpose,
        input.model,
        input.timeoutMs,
        () => speechClient.interactions.create(request),
      );

      if (isBlockedResponse(response)) {
        throw new AppError('ai_failed', 502, { reason: 'blocked_output' });
      }

      const base64 = response.output_audio?.data;
      if (typeof base64 !== 'string' || base64.trim().length === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_audio_output' });
      }

      const data = Buffer.from(base64, 'base64');
      if (data.byteLength === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_audio_output' });
      }

      const tokens = readUsageTokens(response.usage);
      return {
        data: {
          data,
          mime: response.output_audio?.mime_type ?? 'audio/wav',
        },
        usage: {
          model: input.model,
          inputTokens: tokens.inputTokens,
          outputTokens: tokens.outputTokens,
          thoughtTokens: tokens.thoughtTokens,
          images: 0,
          searches: 0,
        },
      };
    },
  };
}
