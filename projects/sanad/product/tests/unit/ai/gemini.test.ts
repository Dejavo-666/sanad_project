import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createTestDb } from '@/db/client';
import { aiCalls } from '@/db/schema';
import { getEnv, resetEnvForTests } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { createAi } from '@/server/ai';
import { resetBudgetStateForTests } from '@/server/ai/budget';
import {
  createGeminiProvider,
  type GeminiClientFactoryOptions,
  type GeminiEmbedRequest,
  type GeminiEmbedResponse,
  type GeminiInteractionRequest,
  type GeminiInteractionResponse,
  type GeminiSdkClient,
} from '@/server/ai/gemini';
import { zodToGeminiJsonSchema } from '@/server/ai/json-schema';
import { EMBEDDING_DIMENSIONS } from '@/server/ai/types';

function makeVector(seed: number, length = EMBEDDING_DIMENSIONS): number[] {
  return Array.from({ length }, (_, idx) => ((idx + seed) % 10) / 10);
}

function createFakeSdkClient() {
  const createMock = vi.fn<
    (params: GeminiInteractionRequest) => Promise<GeminiInteractionResponse>
  >();
  const embedMock = vi.fn<
    (params: GeminiEmbedRequest) => Promise<GeminiEmbedResponse>
  >();

  const client: GeminiSdkClient = {
    interactions: {
      create: createMock,
    },
    models: {
      embedContent: embedMock,
    },
  };

  return { client, createMock, embedMock };
}

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))
    ) {
      files.push(full);
    }
  }
  return files;
}

describe('gemini provider with fake SDK client', () => {
  beforeEach(() => {
    resetEnvForTests();
    resetBudgetStateForTests();
  });

  afterEach(() => {
    resetEnvForTests();
    resetBudgetStateForTests();
  });

  it('imports @google/genai only in src/server/ai/gemini.ts', () => {
    const root = process.cwd();
    const allFiles = [
      ...collectTsFiles(path.join(root, 'src')),
      ...collectTsFiles(path.join(root, 'scripts')),
    ];

    const importers = allFiles
      .filter((filePath) => {
        const content = fs.readFileSync(filePath, 'utf8');
        return /['"]@google\/genai['"]/.test(content);
      })
      .map((filePath) => path.relative(root, filePath).replace(/\\/g, '/'));

    expect(importers).toEqual(['src/server/ai/gemini.ts']);
  });

  it('sends the exact request object for text, photo, and PDF with store: false and tier thinking levels', async () => {
    const db = await createTestDb();
    const { client, createMock } = createFakeSdkClient();
    const answerSchema = z.object({
      summary: z.string().max(100),
      confidence: z.number().min(0).max(1),
    });

    createMock
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ summary: 'Text answer', confidence: 0.9 }),
        usage: {
          total_input_tokens: 120,
          total_output_tokens: 45,
          total_thought_tokens: 30,
        },
      })
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ summary: 'Photo answer', confidence: 0.8 }),
        usage: {
          total_input_tokens: 500,
          total_output_tokens: 50,
          total_thought_tokens: 10,
        },
      })
      .mockResolvedValueOnce({
        output_text: JSON.stringify({ summary: 'PDF answer', confidence: 0.95 }),
        usage: {
          total_input_tokens: 800,
          total_output_tokens: 60,
          total_thought_tokens: 0,
        },
      });

    const provider = createGeminiProvider({ client, apiKey: 'test-key' });
    const env = getEnv();
    const ai = createAi({ provider, db, env });
    const expectedJsonSchema = zodToGeminiJsonSchema(answerSchema);

    // 1. Text (main tier -> thinking_level: 'medium')
    const textRes = await ai.generate(
      { userId: null, purpose: 'test_text' },
      {
        schema: answerSchema,
        system: 'Be concise.',
        parts: [{ kind: 'text', text: 'What is this?' }],
        maxOutputTokens: 512,
      },
    );
    expect(textRes).toEqual({ summary: 'Text answer', confidence: 0.9 });
    expect(createMock.mock.calls[0]?.[0]).toEqual({
      model: env.AI_MODEL_MAIN,
      store: false,
      system_instruction: 'Be concise.',
      input: [{ type: 'text', text: 'What is this?' }],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: expectedJsonSchema,
      },
      generation_config: {
        max_output_tokens: 512,
        thinking_level: 'medium',
      },
    });

    // 2. Photo (lite tier -> thinking_level: 'low')
    const photoBytes = Buffer.from('fake-jpeg-bytes');
    const photoRes = await ai.generate(
      { userId: null, purpose: 'test_photo' },
      {
        schema: answerSchema,
        system: 'Inspect the photo.',
        parts: [
          { kind: 'image', mime: 'image/jpeg', data: photoBytes },
          { kind: 'text', text: 'Read the label.' },
        ],
        tier: 'lite',
      },
    );
    expect(photoRes).toEqual({ summary: 'Photo answer', confidence: 0.8 });
    expect(createMock.mock.calls[1]?.[0]).toEqual({
      model: env.AI_MODEL_LITE,
      store: false,
      system_instruction: 'Inspect the photo.',
      input: [
        {
          type: 'image',
          mime_type: 'image/jpeg',
          data: photoBytes.toString('base64'),
        },
        { type: 'text', text: 'Read the label.' },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: expectedJsonSchema,
      },
      generation_config: {
        thinking_level: 'low',
      },
    });

    // 3. PDF document
    const pdfBytes = Buffer.from('%PDF-1.7 sample');
    const pdfRes = await ai.generate(
      { userId: null, purpose: 'test_pdf' },
      {
        schema: answerSchema,
        system: 'Read the manual.',
        parts: [
          { kind: 'document', mime: 'application/pdf', data: pdfBytes },
          { kind: 'text', text: 'Summarize page 1.' },
        ],
      },
    );
    expect(pdfRes).toEqual({ summary: 'PDF answer', confidence: 0.95 });
    expect(createMock.mock.calls[2]?.[0]).toEqual({
      model: env.AI_MODEL_MAIN,
      store: false,
      system_instruction: 'Read the manual.',
      input: [
        {
          type: 'document',
          mime_type: 'application/pdf',
          data: pdfBytes.toString('base64'),
        },
        { type: 'text', text: 'Summarize page 1.' },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: expectedJsonSchema,
      },
      generation_config: {
        thinking_level: 'medium',
      },
    });
  });

  it('sends the exact request object for search and reads queries, suggestionsHtml, and url citations from steps', async () => {
    const db = await createTestDb();
    const { client, createMock } = createFakeSdkClient();

    createMock.mockResolvedValueOnce({
      steps: [
        {
          type: 'google_search_call',
          arguments: {
            queries: ['Bosch WAE20160 manual PDF', 'Bosch WAE20160 service'],
          },
        },
        {
          type: 'google_search_result',
          result: [
            {
              search_suggestions:
                '<div class="google-suggestion"><a href="https://google.com/search?q=bosch">Bosch manual</a></div>',
            },
          ],
        },
        {
          type: 'model_output',
          content: [
            {
              type: 'text',
              text: 'The official manual is available from Bosch Home.',
              annotations: [
                {
                  type: 'url_citation',
                  url: 'https://www.bosch-home.com/manuals/wae20160.pdf',
                  title: 'Bosch WAE20160 User Manual',
                  start_index: 4,
                  end_index: 48,
                },
              ],
            },
          ],
        },
      ],
      usage: {
        total_input_tokens: 200,
        total_output_tokens: 100,
        total_thought_tokens: 50,
      },
    });

    const provider = createGeminiProvider({ client, apiKey: 'test-key' });
    const env = getEnv();
    const ai = createAi({ provider, db, env });

    const answer = await ai.search(
      { userId: null, purpose: 'manual_search' },
      {
        system: 'Find official manuals only.',
        prompt: 'Find the official manual for Bosch WAE20160.',
      },
    );

    expect(createMock.mock.calls[0]?.[0]).toEqual({
      model: env.AI_MODEL_MAIN,
      store: false,
      system_instruction: 'Find official manuals only.',
      input: [
        {
          type: 'text',
          text: 'Find the official manual for Bosch WAE20160.',
        },
      ],
      tools: [{ type: 'google_search' }],
      generation_config: {
        thinking_level: 'medium',
      },
    });

    expect(answer).toEqual({
      text: 'The official manual is available from Bosch Home.',
      queries: ['Bosch WAE20160 manual PDF', 'Bosch WAE20160 service'],
      suggestionsHtml: [
        '<div class="google-suggestion"><a href="https://google.com/search?q=bosch">Bosch manual</a></div>',
      ],
      citations: [
        {
          url: 'https://www.bosch-home.com/manuals/wae20160.pdf',
          title: 'Bosch WAE20160 User Manual',
          start: 4,
          end: 48,
        },
      ],
    });
  });

  it('sends the exact request objects for image, speech (v1beta client), and embeddings (batching & formatting)', async () => {
    const db = await createTestDb();
    const mainSdk = createFakeSdkClient();
    const speechSdk = createFakeSdkClient();
    const factoryCalls: GeminiClientFactoryOptions[] = [];

    const provider = createGeminiProvider({
      apiKey: 'secret-test-key',
      createClient(opts) {
        factoryCalls.push(opts);
        if (opts.httpOptions?.apiVersion === 'v1beta') {
          return speechSdk.client;
        }
        return mainSdk.client;
      },
    });

    const imgBytes = Buffer.from('jpeg-image-data');
    mainSdk.createMock.mockResolvedValueOnce({
      output_image: {
        data: imgBytes.toString('base64'),
        mime_type: 'image/jpeg',
      },
      usage: { total_input_tokens: 20, total_output_tokens: 0 },
    });

    const wavBytes = Buffer.from('RIFF-wav-bytes');
    speechSdk.createMock.mockResolvedValueOnce({
      output_audio: {
        data: wavBytes.toString('base64'),
        mime_type: 'audio/wav',
      },
      usage: { total_input_tokens: 15, total_output_tokens: 250 },
    });

    // 55 texts -> batch of 50 + batch of 5
    mainSdk.embedMock
      .mockResolvedValueOnce({
        embeddings: Array.from({ length: 50 }, (_, i) => ({
          values: makeVector(i),
        })),
        usageMetadata: { promptTokenCount: 500 },
      })
      .mockResolvedValueOnce({
        embeddings: Array.from({ length: 5 }, (_, i) => ({
          values: makeVector(50 + i),
        })),
        usageMetadata: { promptTokenCount: 50 },
      })
      .mockResolvedValueOnce({
        embeddings: [{ values: makeVector(1) }, { values: makeVector(2) }],
        usageMetadata: { promptTokenCount: 30 },
      });

    const env = getEnv();
    const ai = createAi({ provider, db, env });

    // Image
    const refPhoto = Buffer.from('reference-photo');
    const imageResult = await ai.image(
      { userId: null, purpose: 'step_illustration' },
      {
        prompt: 'Clean diagram of a P-trap under a kitchen sink.',
        references: [{ kind: 'image', mime: 'image/png', data: refPhoto }],
        aspect: '4:3',
      },
    );
    expect(imageResult.data.equals(imgBytes)).toBe(true);
    expect(imageResult.mime).toBe('image/jpeg');
    expect(mainSdk.createMock.mock.calls[0]?.[0]).toEqual({
      model: env.AI_MODEL_IMAGE,
      store: false,
      input: [
        {
          type: 'image',
          mime_type: 'image/png',
          data: refPhoto.toString('base64'),
        },
        {
          type: 'text',
          text: 'Clean diagram of a P-trap under a kitchen sink.',
        },
      ],
      response_format: {
        type: 'image',
        mime_type: 'image/jpeg',
        aspect_ratio: '4:3',
        image_size: '1K',
      },
    });

    // Speech (verifies v1beta client creation)
    const speechResult = await ai.speak(
      { userId: null, purpose: 'step_tts' },
      { text: 'Shut off the water supply valve.', locale: 'en' },
    );
    expect(speechResult.data.equals(wavBytes)).toBe(true);
    expect(speechResult.mime).toBe('audio/wav');
    expect(speechSdk.createMock.mock.calls[0]?.[0]).toEqual({
      model: env.AI_MODEL_SPEECH,
      store: false,
      input: [{ type: 'text', text: 'Shut off the water supply valve.' }],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ voice: 'Kore' }],
      },
    });
    expect(factoryCalls).toEqual([
      { apiKey: 'secret-test-key' },
      { apiKey: 'secret-test-key', httpOptions: { apiVersion: 'v1beta' } },
    ]);

    // Embeddings (batching of 50 for query, and title formatting for document)
    const queryTexts = Array.from({ length: 55 }, (_, i) => `query ${i}`);
    const queryVectors = await ai.embed(
      { userId: null, purpose: 'embed_queries' },
      queryTexts,
      'query',
    );
    expect(queryVectors).toHaveLength(55);
    expect(mainSdk.embedMock).toHaveBeenCalledTimes(2);
    expect(mainSdk.embedMock.mock.calls[0]?.[0]).toEqual({
      model: env.AI_MODEL_EMBED,
      contents: queryTexts.slice(0, 50).map((t) => ({
        parts: [{ text: `task: search result | query: ${t}` }],
      })),
      config: { outputDimensionality: 768 },
    });
    expect(mainSdk.embedMock.mock.calls[1]?.[0]).toEqual({
      model: env.AI_MODEL_EMBED,
      contents: queryTexts.slice(50).map((t) => ({
        parts: [{ text: `task: search result | query: ${t}` }],
      })),
      config: { outputDimensionality: 768 },
    });

    await ai.embed(
      { userId: null, purpose: 'embed_docs' },
      ['Torque bolt', 'Check seal'],
      'document',
      ['Cylinder Head', null],
    );
    expect(mainSdk.embedMock.mock.calls[2]?.[0]).toEqual({
      model: env.AI_MODEL_EMBED,
      contents: [
        { parts: [{ text: 'title: Cylinder Head | text: Torque bolt' }] },
        { parts: [{ text: 'title: none | text: Check seal' }] },
      ],
      config: { outputDimensionality: 768 },
    });
  });

  it('throws ai_failed when embedding length is not 768', async () => {
    const { client, embedMock } = createFakeSdkClient();
    embedMock.mockResolvedValueOnce({
      embeddings: [{ values: [0.1, 0.2, 0.3] }],
    });

    const provider = createGeminiProvider({ client, apiKey: 'test-key' });
    await expect(
      provider.embedBatch({
        ctx: { userId: null, purpose: 'bad_dim' },
        model: 'gemini-embedding-2',
        texts: ['hello'],
        kind: 'query',
        timeoutMs: 10_000,
      }),
    ).rejects.toMatchObject({
      code: 'ai_failed',
    });
  });

  it('retries 429 twice with growing waits respecting Retry-After, and does not retry 401', async () => {
    const sleeps: number[] = [];
    const { client, createMock } = createFakeSdkClient();

    const rateLimitErr1 = Object.assign(new Error('Too Many Requests'), {
      status: 429,
      headers: { 'retry-after': '2' },
    });
    const rateLimitErr2 = Object.assign(new Error('Too Many Requests'), {
      status: 429,
    });

    createMock
      .mockRejectedValueOnce(rateLimitErr1)
      .mockRejectedValueOnce(rateLimitErr2)
      .mockResolvedValueOnce({
        output_text: '{"ok":true}',
        usage: { total_input_tokens: 10, total_output_tokens: 5 },
      });

    const provider = createGeminiProvider({
      client,
      apiKey: 'test-key',
      baseRetryDelayMs: 100,
      random: () => 0.5,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });

    const result = await provider.generateJson({
      ctx: { userId: null, purpose: 'retry_test' },
      model: 'gemini-3.5-flash-lite',
      tier: 'lite',
      system: 'sys',
      parts: [{ kind: 'text', text: 'hi' }],
      jsonSchema: { type: 'object' },
      timeoutMs: 5_000,
      attempt: 1,
    });

    expect(result.data).toBe('{"ok":true}');
    expect(createMock).toHaveBeenCalledTimes(3);
    // Attempt 1 respected Retry-After: 2s (2000ms); Attempt 2 used 100*2 + 25 = 225ms
    expect(sleeps).toEqual([2000, 225]);

    // 401 must NOT retry and must throw ai_unavailable
    createMock.mockReset();
    sleeps.length = 0;
    const authError = Object.assign(new Error('Unauthorized: API_KEY_INVALID'), {
      status: 401,
    });
    createMock.mockRejectedValueOnce(authError);

    let authCaught: unknown;
    try {
      await provider.generateJson({
        ctx: { userId: null, purpose: 'auth_fail' },
        model: 'gemini-3.5-flash-lite',
        tier: 'lite',
        system: 'sys',
        parts: [{ kind: 'text', text: 'hi' }],
        jsonSchema: { type: 'object' },
        timeoutMs: 5_000,
        attempt: 1,
      });
    } catch (error) {
      authCaught = error;
    }
    expect(authCaught).toBeInstanceOf(AppError);
    expect((authCaught as AppError).code).toBe('ai_unavailable');
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);

    // 503 must retry twice and succeed on third attempt
    createMock.mockReset();
    sleeps.length = 0;
    const serverErr = Object.assign(new Error('Service Unavailable'), {
      status: 503,
    });
    createMock
      .mockRejectedValueOnce(serverErr)
      .mockRejectedValueOnce(serverErr)
      .mockResolvedValueOnce({
        output_text: '{"ok":true}',
        usage: { total_input_tokens: 10, total_output_tokens: 5 },
      });

    const recovered = await provider.generateJson({
      ctx: { userId: null, purpose: 'retry_5xx' },
      model: 'gemini-3.5-flash-lite',
      tier: 'lite',
      system: 'sys',
      parts: [{ kind: 'text', text: 'hi' }],
      jsonSchema: { type: 'object' },
      timeoutMs: 5_000,
      attempt: 1,
    });
    expect(recovered.data).toBe('{"ok":true}');
    expect(createMock).toHaveBeenCalledTimes(3);
    expect(sleeps).toEqual([125, 225]);
  });

  it('rejects empty or blocked output with ai_failed and records timeouts in ai_calls', async () => {
    resetEnvForTests();
    const db = await createTestDb();
    const { client, createMock } = createFakeSdkClient();

    createMock.mockResolvedValueOnce({
      blocked: true,
      output_text: '',
    });

    const provider = createGeminiProvider({ client, apiKey: 'test-key' });
    const ai = createAi({ provider, db, env: getEnv() });

    await expect(
      ai.generate(
        { userId: null, purpose: 'blocked_call' },
        {
          schema: z.object({ ok: z.boolean() }),
          system: 'sys',
          parts: [{ kind: 'text', text: 'hi' }],
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_failed' });

    // Timeout race test
    createMock.mockImplementationOnce(
      () =>
        new Promise<GeminiInteractionResponse>(() => {
          // Never resolves
        }),
    );

    await expect(
      ai.generate(
        { userId: null, purpose: 'timeout_call' },
        {
          schema: z.object({ ok: z.boolean() }),
          system: 'sys',
          parts: [{ kind: 'text', text: 'slow' }],
          timeoutMs: 25,
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_failed' });

    const rows = await db.select().from(aiCalls);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.purpose === 'timeout_call')).toMatchObject({
      ok: false,
      error: 'ai_failed:timeout',
      costMicros: 0,
    });
  });
});
