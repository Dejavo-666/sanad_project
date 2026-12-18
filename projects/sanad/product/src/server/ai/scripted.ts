import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { LocaleCode } from '../../db/schema';
import { AppError, type ErrorCode } from '../../lib/errors';
import {
  EMBEDDING_DIMENSIONS,
  type AiAspect,
  type AiCtx,
  type AiPart,
  type AiProvider,
  type EmbedKind,
  type ProviderEmbedInput,
  type ProviderGenerateInput,
  type ProviderImageInput,
  type ProviderResult,
  type ProviderSearchInput,
  type ProviderSpeakInput,
  type SearchAnswer,
} from './types';

export type ScriptInput = {
  kind: 'generate' | 'search' | 'embed' | 'image' | 'speak';
  ctx: AiCtx;
  system?: string;
  parts?: AiPart[];
  prompt?: string;
  texts?: string[];
  embedKind?: EmbedKind;
  titles?: (string | null)[];
  aspect?: AiAspect;
  locale?: LocaleCode;
  attempt?: number;
};

export type ScriptHandler = (input: ScriptInput) => unknown | Promise<unknown>;

type ScriptRegistry = {
  handlers: Map<string, ScriptHandler>;
  failures: Map<string, Error | ErrorCode>;
  fixturesDirOverride: string | null;
};

const GLOBAL_SCRIPTS_KEY = '__sanadScriptedAiRegistry__' as const;

type GlobalWithScripts = typeof globalThis & {
  [GLOBAL_SCRIPTS_KEY]?: ScriptRegistry;
};

function getRegistry(): ScriptRegistry {
  const store = globalThis as GlobalWithScripts;
  if (!store[GLOBAL_SCRIPTS_KEY]) {
    store[GLOBAL_SCRIPTS_KEY] = {
      handlers: new Map<string, ScriptHandler>(),
      failures: new Map<string, Error | ErrorCode>(),
      fixturesDirOverride: null,
    };
  }
  return store[GLOBAL_SCRIPTS_KEY];
}

export function registerScript(purpose: string, handler: ScriptHandler): void {
  getRegistry().handlers.set(purpose, handler);
}

export function unregisterScript(purpose: string): void {
  getRegistry().handlers.delete(purpose);
}

export function setScriptFailure(
  purpose: string,
  failure: Error | ErrorCode | null,
): void {
  const registry = getRegistry();
  if (failure === null) {
    registry.failures.delete(purpose);
  } else {
    registry.failures.set(purpose, failure);
  }
}

export function setScriptFixturesDirForTests(dir: string | null): void {
  getRegistry().fixturesDirOverride = dir;
}

export function clearScripts(): void {
  const registry = getRegistry();
  registry.handlers.clear();
  registry.failures.clear();
  registry.fixturesDirOverride = null;
}

function getFixturesDir(): string {
  const override = getRegistry().fixturesDirOverride;
  if (override !== null) {
    return override;
  }
  return path.join(process.cwd(), 'tests', 'fixtures', 'ai');
}

function readFixtureForPurpose(purpose: string): { found: boolean; value?: unknown } {
  if (!/^[a-zA-Z0-9._-]+$/.test(purpose) || purpose.includes('..')) {
    return { found: false };
  }
  const dir = path.resolve(getFixturesDir());
  const filePath = path.resolve(dir, `${purpose}.json`);
  if (!filePath.startsWith(`${dir}${path.sep}`)) {
    return { found: false };
  }
  if (!fs.existsSync(filePath)) {
    return { found: false };
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return { found: true, value: JSON.parse(raw) as unknown };
}

function readGuideFixtureForInput(
  input: ScriptInput,
  purpose: string,
): { found: boolean; value?: unknown } {
  if (purpose !== 'guide.write' || input.kind !== 'generate' || !input.parts) {
    return { found: false };
  }
  const text = input.parts
    .filter((part) => part.kind === 'text')
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .join('\n');
  const localeMatch = /Locale:\s*(en|ar)\b/i.exec(text);
  const categoryMatch = /"categorySlug"\s*:\s*"([a-zA-Z0-9_-]+)"/i.exec(text);
  if (!localeMatch && !categoryMatch) {
    return { found: false };
  }
  const locale = localeMatch?.[1]?.toLowerCase() ?? 'en';
  const category = categoryMatch?.[1]?.toLowerCase() ?? null;
  const guidesDir = path.resolve(getFixturesDir(), '..', 'guides');
  const candidates: string[] = [];
  if (category) {
    candidates.push(`${category}.${locale}.json`);
    candidates.push(`${category}.en.json`);
  }
  if (locale === 'ar') {
    candidates.push('plumbing.ar.json');
  }
  if (locale === 'en') {
    candidates.push('plumbing.en.json');
  }
  for (const candidate of candidates) {
    const filePath = path.resolve(guidesDir, candidate);
    if (!filePath.startsWith(`${guidesDir}${path.sep}`)) {
      continue;
    }
    if (!fs.existsSync(filePath)) {
      continue;
    }
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      return { found: true, value: JSON.parse(raw) as unknown };
    } catch {
      return { found: false };
    }
  }
  return { found: false };
}

function getPathValue(root: unknown, path: string): unknown {
  const segments = path
    .trim()
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  let current: unknown = root;
  for (const segment of segments) {
    if (/^\d+$/.test(segment)) {
      if (!Array.isArray(current)) return undefined;
      current = current[Number(segment)];
    } else {
      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }
  return current;
}

function extractRequestedFields(text: string): Record<string, string> | null {
  const marker = /Requested fields \(JSON\):\s*/i.exec(text);
  const startText = marker ? text.slice(marker.index + marker[0].length) : text;
  const firstBrace = startText.indexOf('{');
  const lastBrace = startText.lastIndexOf('}');
  if (firstBrace < 0 || lastBrace <= firstBrace) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      startText.slice(firstBrace, lastBrace + 1),
    ) as unknown;
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (typeof value === 'string') {
        result[key] = value;
      }
    }
    return result;
  } catch {
    return null;
  }
}

function readTranslateFixtureForInput(
  input: ScriptInput,
  purpose: string,
): { found: boolean; value?: unknown } {
  if (purpose !== 'regions.translate' || input.kind !== 'generate' || !input.parts) {
    return { found: false };
  }
  const text = input.parts
    .filter((part) => part.kind === 'text')
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .join('\n');
  const requested = extractRequestedFields(text);
  if (!requested) {
    return { found: false };
  }
  const targetLocale =
    /Target locale:\s*(en|ar)\b/i.exec(text)?.[1]?.toLowerCase() ?? 'en';
  const unchanged: Record<string, string> = { ...requested };
  if (targetLocale !== 'ar') {
    return { found: true, value: unchanged };
  }
  const category =
    /Category slug:\s*([a-zA-Z0-9_-]+)/i.exec(text)?.[1]?.toLowerCase() ??
    /"categorySlug"\s*:\s*"([a-zA-Z0-9_-]+)"/i.exec(text)?.[1]?.toLowerCase() ??
    'plumbing';
  const guidesDir = path.resolve(getFixturesDir(), '..', 'guides');
  const enPath = path.resolve(guidesDir, `${category}.en.json`);
  const arPath = path.resolve(guidesDir, `${category}.ar.json`);
  if (
    !enPath.startsWith(`${guidesDir}${path.sep}`) ||
    !arPath.startsWith(`${guidesDir}${path.sep}`) ||
    !fs.existsSync(enPath) ||
    !fs.existsSync(arPath)
  ) {
    return { found: true, value: unchanged };
  }
  try {
    const enFixture = JSON.parse(fs.readFileSync(enPath, 'utf8')) as unknown;
    const arFixture = JSON.parse(fs.readFileSync(arPath, 'utf8')) as unknown;
    const answer: Record<string, string> = {};
    for (const [fieldPath, sourceText] of Object.entries(requested)) {
      const enValue = getPathValue(enFixture, fieldPath);
      const arValue = getPathValue(arFixture, fieldPath);
      answer[fieldPath] =
        typeof enValue === 'string' &&
        typeof arValue === 'string' &&
        sourceText === enValue
          ? arValue
          : sourceText;
    }
    return { found: true, value: answer };
  } catch {
    return { found: true, value: unchanged };
  }
}

function statusForErrorCode(code: ErrorCode): number {
  switch (code) {
    case 'bad_request':
      return 400;
    case 'unauthorized':
      return 401;
    case 'forbidden':
      return 403;
    case 'not_found':
      return 404;
    case 'conflict':
      return 409;
    case 'rate_limited':
    case 'budget_reached':
    case 'limit_reached':
      return 429;
    case 'ai_unavailable':
      return 503;
    case 'ai_failed':
      return 502;
    default:
      return 500;
  }
}

function checkConfiguredFailure(purpose: string): void {
  const registry = getRegistry();
  const configured = registry.failures.get(purpose) ?? registry.failures.get('*');
  if (!configured) {
    return;
  }
  if (configured instanceof Error) {
    throw configured;
  }
  throw new AppError(configured, statusForErrorCode(configured));
}

export function hashWordsToEmbedding(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSIONS).fill(0);
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

  if (words.length === 0) {
    vector[0] = 1;
    return vector;
  }

  for (const word of words) {
    const digest = crypto.createHash('sha256').update(word, 'utf8').digest();
    for (let k = 0; k < 4; k += 1) {
      const idx = digest.readUInt16BE(k * 2) % EMBEDDING_DIMENSIONS;
      const sign = (digest[8 + k] ?? 0) % 2 === 0 ? 1 : -1;
      vector[idx] = (vector[idx] ?? 0) + sign;
    }
  }

  let normSquared = 0;
  for (const value of vector) {
    normSquared += value * value;
  }
  const norm = Math.sqrt(normSquared);
  if (norm === 0) {
    vector[0] = 1;
    return vector;
  }

  return vector.map((value) => value / norm);
}

// 5x7 monochrome bitmap font for "TEST"
const BITMAP_GLYPHS: Readonly<Record<string, readonly string[]>> = {
  T: [
    '11111',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
  ],
  E: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '11111',
  ],
  S: [
    '01111',
    '10000',
    '10000',
    '01110',
    '00001',
    '00001',
    '11110',
  ],
};

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i] ?? 0;
    for (let bit = 0; bit < 8; bit += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.byteLength, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

let cachedTestPng: Buffer | null = null;

export function generateTestPngBuffer(): Buffer {
  if (cachedTestPng) {
    return Buffer.from(cachedTestPng);
  }

  const width = 64;
  const height = 24;
  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);

  // Fill background (#F4F7F8)
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type: None
    for (let x = 0; x < width; x += 1) {
      const offset = rowStart + 1 + x * 3;
      raw[offset] = 0xf4;
      raw[offset + 1] = 0xf7;
      raw[offset + 2] = 0xf8;
    }
  }

  // Draw "TEST" at 2x scale in dark ink (#14212B)
  const word = 'TEST';
  const scale = 2;
  const glyphWidth = 5 * scale;
  const glyphHeight = 7 * scale;
  const spacing = 2 * scale;
  const totalWidth = word.length * glyphWidth + (word.length - 1) * spacing;
  const startX = Math.floor((width - totalWidth) / 2);
  const startY = Math.floor((height - glyphHeight) / 2);

  for (let charIdx = 0; charIdx < word.length; charIdx += 1) {
    const ch = word[charIdx] ?? 'T';
    const glyph = BITMAP_GLYPHS[ch];
    if (!glyph) {
      continue;
    }
    const baseX = startX + charIdx * (glyphWidth + spacing);
    for (let gy = 0; gy < glyph.length; gy += 1) {
      const rowPattern = glyph[gy] ?? '';
      for (let gx = 0; gx < rowPattern.length; gx += 1) {
        if (rowPattern[gx] !== '1') {
          continue;
        }
        for (let sy = 0; sy < scale; sy += 1) {
          for (let sx = 0; sx < scale; sx += 1) {
            const px = baseX + gx * scale + sx;
            const py = startY + gy * scale + sy;
            if (px >= 0 && px < width && py >= 0 && py < height) {
              const offset = py * stride + 1 + px * 3;
              raw[offset] = 0x14;
              raw[offset + 1] = 0x21;
              raw[offset + 2] = 0x2b;
            }
          }
        }
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = zlib.deflateSync(raw);
  const signature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  cachedTestPng = Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
  return Buffer.from(cachedTestPng);
}

function generateSilentWavBuffer(): Buffer {
  const sampleRate = 24_000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = 2_400; // 0.1 s
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(
    sampleRate * numChannels * (bitsPerSample / 8),
    28,
  );
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataSize, 40);

  return buffer;
}

function zeroUsage(model = 'scripted') {
  return {
    model,
    inputTokens: 0,
    outputTokens: 0,
    thoughtTokens: 0,
    images: 0,
    searches: 0,
    zeroCost: true as const,
  };
}

function buildScriptedVisualPlan(input: ScriptInput): unknown {
  const text = (input.parts ?? [])
    .filter((part) => part.kind === 'text')
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .join('\n');
  const locale = /Locale:\s*(ar|en)\b/i.exec(text)?.[1]?.toLowerCase() ?? 'en';
  const isArabic = locale === 'ar';
  const keys: string[] = [];
  const seen = new Set<string>();
  const pattern = /STEP_KEY:\s*([^\s|]+)/g;
  let match: RegExpExecArray | null = pattern.exec(text);
  while (match !== null) {
    const key = (match[1] ?? '').trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      keys.push(key);
    }
    match = pattern.exec(text);
  }
  const photoMatch = /- uploadId:\s*([^\s|]+)/.exec(text);
  const photoUploadId = photoMatch?.[1]?.trim() ?? '';
  const steps = keys.map((stepKey, index) => {
    if (index === 1) {
      return {
        stepKey,
        visuals: [
          {
            kind: 'illustration',
            brief: isArabic
              ? 'يدان تستخدمان أداة بسيطة بحرص مع تجهيزات الوقاية الصحيحة.'
              : 'Hands carefully using a simple hand tool with the right protective equipment.',
            alt: isArabic
              ? 'يدان تستخدمان أداة بسيطة.'
              : 'Hands carefully using a simple hand tool.',
          },
        ],
      };
    }
    if (index === 2) {
      return {
        stepKey,
        visuals: [
          {
            kind: 'diagram',
            diagram: {
              type: 'flow',
              direction: 'horizontal',
              nodes: [
                {
                  id: 'start',
                  label: isArabic ? 'المصدر' : 'Start',
                  kind: 'source',
                },
                {
                  id: 'finish',
                  label: isArabic ? 'المخرج' : 'Finish',
                  kind: 'outlet',
                },
              ],
              edges: [
                {
                  from: 'start',
                  to: 'finish',
                  kind: 'water',
                  label: isArabic ? 'التدفق' : 'Flow',
                },
              ],
            },
          },
        ],
      };
    }
    if (index >= 3) {
      return {
        stepKey,
        visuals: [
          {
            kind: 'diagram',
            diagram: {
              type: 'compare',
              right: {
                type: 'sequence',
                boxes: [
                  { id: 'r1', label: isArabic ? 'تحقق أولاً' : 'Check first' },
                  { id: 'r2', label: isArabic ? 'ثم نفّذ' : 'Then do it' },
                  { id: 'r3', label: isArabic ? 'افحص النتيجة' : 'Check result' },
                ],
              },
              wrong: {
                type: 'sequence',
                boxes: [
                  { id: 'w1', label: isArabic ? 'ابدأ فوراً' : 'Start at once' },
                  { id: 'w2', label: isArabic ? 'تجاهل الفحص' : 'Skip checking' },
                  { id: 'w3', label: isArabic ? 'لا تختبر' : 'Do not test' },
                ],
              },
              reason: isArabic
                ? 'الترتيب الخاطئ يخفي المشكلات.'
                : 'Wrong order hides problems.',
            },
          },
        ],
      };
    }
    const visuals: Array<Record<string, unknown>> = [];
    if (index === 0 && photoUploadId) {
      visuals.push({
        kind: 'annotated_photo',
        uploadId: photoUploadId,
        marks: [
          {
            label: isArabic ? 'الجزء المطلوب' : 'The part for this step',
            box: [250, 250, 600, 600],
            kind: 'part',
          },
          {
            label: isArabic ? 'انظر هنا' : 'Look here',
            box: [500, 500, 800, 800],
            kind: 'look_here',
          },
        ],
      });
    }
    visuals.push({
      kind: 'diagram',
      diagram: {
        type: 'sequence',
        boxes: [
          { id: 's1', label: isArabic ? 'افحص المنطقة' : 'Check the area' },
          { id: 's2', label: isArabic ? 'نفّذ الخطوة' : 'Do this step' },
          { id: 's3', label: isArabic ? 'تحقق من النتيجة' : 'Check the result' },
        ],
      },
    });
    return { stepKey, visuals };
  });
  return { steps };
}

function scriptedVisualsFallback(
  purpose: string,
  input: ScriptInput,
): { found: boolean; value?: unknown } {
  if (purpose === 'visuals.check') {
    return {
      found: true,
      value: {
        ok: true,
        matches: true,
        safe: true,
        hasText: false,
        reason: 'Matches the brief, safe, and no text.',
      },
    };
  }
  if (purpose === 'visuals.plan' && input.kind === 'generate') {
    return { found: true, value: buildScriptedVisualPlan(input) };
  }
  return { found: false };
}

async function resolveScriptValue(
  purpose: string,
  input: ScriptInput,
): Promise<{ found: boolean; value?: unknown }> {
  const handler = getRegistry().handlers.get(purpose);
  if (handler) {
    return { found: true, value: await handler(input) };
  }
  const guideFixture = readGuideFixtureForInput(input, purpose);
  if (guideFixture.found) {
    return guideFixture;
  }
  const translateFixture = readTranslateFixtureForInput(input, purpose);
  if (translateFixture.found) {
    return translateFixture;
  }
  const fromFixture = readFixtureForPurpose(purpose);
  if (fromFixture.found) {
    return fromFixture;
  }
  return scriptedVisualsFallback(purpose, input);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function createScriptedProvider(): AiProvider {
  return {
    name: 'scripted',
    isZeroCost: true,

    async generateJson(
      input: ProviderGenerateInput,
    ): Promise<ProviderResult<string>> {
      checkConfiguredFailure(input.ctx.purpose);

      const resolved = await resolveScriptValue(input.ctx.purpose, {
        kind: 'generate',
        ctx: input.ctx,
        system: input.system,
        parts: input.parts,
        attempt: input.attempt,
      });

      if (!resolved.found) {
        throw new AppError('ai_failed', 502, {
          reason: 'missing_script',
          purpose: input.ctx.purpose,
        });
      }

      const rawText =
        typeof resolved.value === 'string'
          ? resolved.value
          : JSON.stringify(resolved.value);

      return {
        data: rawText,
        usage: zeroUsage(`scripted:${input.model}`),
      };
    },

    async search(
      input: ProviderSearchInput,
    ): Promise<ProviderResult<SearchAnswer>> {
      checkConfiguredFailure(input.ctx.purpose);

      const resolved = await resolveScriptValue(input.ctx.purpose, {
        kind: 'search',
        ctx: input.ctx,
        system: input.system,
        prompt: input.prompt,
      });

      if (!resolved.found || !isRecord(resolved.value)) {
        throw new AppError('ai_failed', 502, {
          reason: 'missing_script',
          purpose: input.ctx.purpose,
        });
      }

      const raw = resolved.value;
      const text = typeof raw.text === 'string' ? raw.text : '';
      if (text.trim().length === 0) {
        throw new AppError('ai_failed', 502, { reason: 'empty_output' });
      }

      const citations = Array.isArray(raw.citations)
        ? raw.citations.filter(
            (item): item is SearchAnswer['citations'][number] =>
              isRecord(item) &&
              typeof item.url === 'string' &&
              typeof item.title === 'string' &&
              typeof item.start === 'number' &&
              typeof item.end === 'number',
          )
        : [];
      const suggestionsHtml = Array.isArray(raw.suggestionsHtml)
        ? raw.suggestionsHtml.filter((item): item is string => typeof item === 'string')
        : [];
      const queries = Array.isArray(raw.queries)
        ? raw.queries.filter((item): item is string => typeof item === 'string')
        : [];

      return {
        data: { text, citations, suggestionsHtml, queries },
        usage: zeroUsage(`scripted:${input.model}`),
      };
    },

    async embedBatch(
      input: ProviderEmbedInput,
    ): Promise<ProviderResult<number[][]>> {
      checkConfiguredFailure(input.ctx.purpose);

      const resolved = await resolveScriptValue(input.ctx.purpose, {
        kind: 'embed',
        ctx: input.ctx,
        texts: input.texts,
        embedKind: input.kind,
        titles: input.titles,
      });

      if (resolved.found && Array.isArray(resolved.value)) {
        const vectors = resolved.value as number[][];
        for (const vector of vectors) {
          if (
            !Array.isArray(vector) ||
            vector.length !== EMBEDDING_DIMENSIONS ||
            !vector.every((n) => typeof n === 'number' && Number.isFinite(n))
          ) {
            throw new AppError('ai_failed', 502, {
              reason: 'invalid_embedding_dimension',
            });
          }
        }
        return {
          data: vectors,
          usage: zeroUsage(`scripted:${input.model}`),
        };
      }

      const vectors = input.texts.map((text, index) => {
        const title = input.titles?.[index];
        const combined =
          input.kind === 'document' && typeof title === 'string' && title.trim()
            ? `${title} ${text}`
            : text;
        return hashWordsToEmbedding(combined);
      });

      return {
        data: vectors,
        usage: zeroUsage(`scripted:${input.model}`),
      };
    },

    async image(
      input: ProviderImageInput,
    ): Promise<ProviderResult<{ data: Buffer; mime: string }>> {
      checkConfiguredFailure(input.ctx.purpose);

      const resolved = await resolveScriptValue(input.ctx.purpose, {
        kind: 'image',
        ctx: input.ctx,
        prompt: input.prompt,
        parts: input.references,
        aspect: input.aspect,
      });

      if (resolved.found && isRecord(resolved.value)) {
        if (Buffer.isBuffer(resolved.value.data)) {
          return {
            data: {
              data: resolved.value.data,
              mime:
                typeof resolved.value.mime === 'string'
                  ? resolved.value.mime
                  : 'image/png',
            },
            usage: zeroUsage(`scripted:${input.model}`),
          };
        }
        if (typeof resolved.value.base64 === 'string') {
          return {
            data: {
              data: Buffer.from(resolved.value.base64, 'base64'),
              mime:
                typeof resolved.value.mime === 'string'
                  ? resolved.value.mime
                  : 'image/png',
            },
            usage: zeroUsage(`scripted:${input.model}`),
          };
        }
      }

      return {
        data: {
          data: generateTestPngBuffer(),
          mime: 'image/png',
        },
        usage: zeroUsage(`scripted:${input.model}`),
      };
    },

    async speak(
      input: ProviderSpeakInput,
    ): Promise<ProviderResult<{ data: Buffer; mime: string }>> {
      checkConfiguredFailure(input.ctx.purpose);

      const resolved = await resolveScriptValue(input.ctx.purpose, {
        kind: 'speak',
        ctx: input.ctx,
        prompt: input.text,
        locale: input.locale,
      });

      if (resolved.found && isRecord(resolved.value)) {
        if (Buffer.isBuffer(resolved.value.data)) {
          return {
            data: {
              data: resolved.value.data,
              mime:
                typeof resolved.value.mime === 'string'
                  ? resolved.value.mime
                  : 'audio/wav',
            },
            usage: zeroUsage(`scripted:${input.model}`),
          };
        }
        if (typeof resolved.value.base64 === 'string') {
          return {
            data: {
              data: Buffer.from(resolved.value.base64, 'base64'),
              mime:
                typeof resolved.value.mime === 'string'
                  ? resolved.value.mime
                  : 'audio/wav',
            },
            usage: zeroUsage(`scripted:${input.model}`),
          };
        }
      }

      return {
        data: {
          data: generateSilentWavBuffer(),
          mime: 'audio/wav',
        },
        usage: zeroUsage(`scripted:${input.model}`),
      };
    },
  };
}
