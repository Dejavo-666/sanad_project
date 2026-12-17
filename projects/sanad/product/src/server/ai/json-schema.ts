// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { z, type ZodType } from 'zod';

type JsonObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function unescapeJsonPointerSegment(segment: string): string {
  return segment.replace(/~1/g, '/').replace(/~0/g, '~');
}

function resolveJsonPointer(root: JsonObject, pointer: string): unknown {
  if (pointer === '#') {
    return root;
  }
  if (!pointer.startsWith('#/')) {
    throw new Error(`Unsupported JSON Schema $ref pointer: "${pointer}"`);
  }

  const segments = pointer
    .slice(2)
    .split('/')
    .map(unescapeJsonPointerSegment);

  let current: unknown = root;
  for (const segment of segments) {
    if (Array.isArray(current)) {
      const index = Number(segment);
      if (!Number.isInteger(index) || index < 0 || index >= current.length) {
        throw new Error(`Unresolved JSON Schema $ref pointer: "${pointer}"`);
      }
      current = current[index];
    } else if (isPlainObject(current) && segment in current) {
      current = current[segment];
    } else {
      throw new Error(`Unresolved JSON Schema $ref pointer: "${pointer}"`);
    }
  }
  return current;
}

function inlineSchemaNode(
  node: unknown,
  root: JsonObject,
  visiting: Set<string>,
): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => inlineSchemaNode(item, root, visiting));
  }

  if (!isPlainObject(node)) {
    return node;
  }

  if (typeof node.$ref === 'string') {
    const pointer = node.$ref;
    if (visiting.has(pointer)) {
      throw new Error(`Cyclic JSON Schema $ref detected at "${pointer}"`);
    }

    const target = resolveJsonPointer(root, pointer);
    const nextVisiting = new Set(visiting);
    nextVisiting.add(pointer);
    const resolvedTarget = inlineSchemaNode(target, root, nextVisiting);

    if (!isPlainObject(resolvedTarget)) {
      return resolvedTarget;
    }

    const merged: JsonObject = { ...resolvedTarget };
    for (const [key, value] of Object.entries(node)) {
      if (
        key === '$ref' ||
        key === '$schema' ||
        key === '$defs' ||
        key === 'definitions'
      ) {
        continue;
      }
      merged[key] = inlineSchemaNode(value, root, visiting);
    }
    return merged;
  }

  const cleaned: JsonObject = {};
  for (const [key, value] of Object.entries(node)) {
    if (key === '$schema' || key === '$defs' || key === 'definitions') {
      continue;
    }
    cleaned[key] = inlineSchemaNode(value, root, visiting);
  }
  return cleaned;
}

export function inlineJsonSchemaRefs(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const inlined = inlineSchemaNode(raw, raw, new Set());
  if (!isPlainObject(inlined)) {
    throw new Error('Inlined JSON Schema must be an object.');
  }
  return inlined;
}

export function zodToGeminiJsonSchema(schema: ZodType): Record<string, unknown> {
  const raw = z.toJSONSchema(schema, { target: 'draft-2020-12' });
  if (!isPlainObject(raw)) {
    throw new Error('z.toJSONSchema did not return a JSON Schema object.');
  }
  return inlineJsonSchemaRefs(raw);
}

export type SchemaValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; issues: string[] };

export function parseJsonWithSchema<T>(
  rawText: string,
  schema: ZodType<T>,
): SchemaValidationResult<T> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      issues: [`JSON syntax error: ${message}`],
    };
  }

  const result = schema.safeParse(parsedJson);
  if (result.success) {
    return { ok: true, data: result.data };
  }

  const issues = result.error.issues.map((issue) => {
    const pathLabel = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    return `${pathLabel}: ${issue.message}`;
  });
  return { ok: false, issues };
}

export function buildSchemaRepairPrompt(
  previousOutput: string,
  issues: readonly string[],
): string {
  const clippedOutput =
    previousOutput.length > 4_000
      ? `${previousOutput.slice(0, 4_000)}... [truncated]`
      : previousOutput;

  const bulletList = issues.map((issue) => `- ${issue}`).join('\n');
  return [
    'Your previous JSON response did not match the required schema.',
    'Fix every problem listed below and return ONLY valid JSON that satisfies the schema (including all length, array, and numeric limits):',
    bulletList,
    '',
    'Previous invalid response:',
    clippedOutput,
  ].join('\n');
}
