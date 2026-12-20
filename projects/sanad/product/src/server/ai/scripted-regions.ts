import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { logEvent } from '../log';
import type { ScriptInput } from './scripted';

// The scripted (test) AI's answers for guide translation ("regions.translate"): each
// requested field that matches the English fixture guide gets the Arabic fixture's
// text; any other field comes back unchanged.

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
  } catch (error) {
    logEvent('warn', 'ai.scripted_translate_request_unreadable', {
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return null;
  }
}

export function readTranslateFixtureForInput(
  input: ScriptInput,
  purpose: string,
  fixturesDir: string,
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
  const guidesDir = path.resolve(fixturesDir, '..', 'guides');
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
  } catch (error) {
    logEvent('warn', 'ai.scripted_translate_fixture_unreadable', {
      category,
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return { found: true, value: unchanged };
  }
}
