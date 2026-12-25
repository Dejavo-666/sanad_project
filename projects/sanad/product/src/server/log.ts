// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.

export type LogLevel = 'info' | 'warn' | 'error';

export type LogFields = Record<string, unknown>;

const SENSITIVE_KEY_PATTERN =
  /^(api[-_]?key|gemini[-_]?api[-_]?key|secret|password|authorization|prompt|system|system[-_]?instruction|parts|files?|buffer|base64|raw[-_]?data|message|email|e[-_]?mail|name|title|goal|label|body|text|content|summary|answer|query|notes?|feedback|transcript|handle|display[-_]?name|filename|file[-_]?name|original[-_]?name|city|address)$/i;

const API_KEY_VALUE_PATTERN = /AIza[0-9A-Za-z_-]{20,}/g;

// Log lines are limited to ids, counts, codes and times. Any other string
// (a sentence, a file name, a name or an e-mail address) is replaced so a
// caller that accidentally passes user text cannot write it to the log.
const SAFE_CODE_VALUE_PATTERN = /^[a-z0-9][a-z0-9_.:/=-]*$/;
// An error's class name, such as TypeError: it says what went wrong and never
// holds anything a person wrote.
const ERROR_NAME_PATTERN = /^[A-Z][A-Za-z0-9]{0,60}(?:Error|Exception)$|^Error$/;
const ISO_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z)?$/;
// Account ids use capitals too, so they are recognised by the field's name.
const ID_KEY_PATTERN = /(?:^id|Id|_id|Ids|_ids)$/;
const ID_VALUE_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
// A count or a yes/no below a name such as "parts" or "files" is not private;
// below these names nothing at all is written.
const SECRET_KEY_PATTERN =
  /^(api[-_]?key|gemini[-_]?api[-_]?key|secret|password|authorization)$/i;

function isRedactedField(key: string, value: unknown): boolean {
  if (!SENSITIVE_KEY_PATTERN.test(key)) {
    return false;
  }
  const isCount = typeof value === 'number' || typeof value === 'boolean';
  return !isCount || SECRET_KEY_PATTERN.test(key);
}

function sanitizeString(value: string, key: string): string {
  const redacted = value.replace(API_KEY_VALUE_PATTERN, '[REDACTED_KEY]');
  if (redacted !== value) {
    return '[REDACTED_KEY]';
  }
  if (
    value.length > 0 &&
    value.length <= 120 &&
    (SAFE_CODE_VALUE_PATTERN.test(value) ||
      ERROR_NAME_PATTERN.test(value) ||
      ISO_TIME_PATTERN.test(value) ||
      (ID_KEY_PATTERN.test(key) && ID_VALUE_PATTERN.test(value)))
  ) {
    return value;
  }
  return '[REDACTED_TEXT]';
}

function sanitizeValue(value: unknown, depth: number, key = ''): unknown {
  if (depth > 4) {
    return '[Truncated]';
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return sanitizeString(value, key);
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    return `[Binary ${value.byteLength} bytes redacted]`;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (value instanceof Error) {
    return {
      name: value.name,
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1, key));
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [field, entry] of Object.entries(value)) {
      if (isRedactedField(field, entry)) {
        clean[field] = '[REDACTED]';
      } else {
        clean[field] = sanitizeValue(entry, depth + 1, field);
      }
    }
    return clean;
  }
  return String(value);
}

export function formatLogLine(
  level: LogLevel,
  event: string,
  fields?: LogFields,
): string {
  const payload: Record<string, unknown> = {
    ts: new Date().toISOString(),
    level,
    event,
  };

  if (fields) {
    for (const [key, value] of Object.entries(fields)) {
      if (key === 'ts' || key === 'level' || key === 'event') {
        continue;
      }
      if (isRedactedField(key, value)) {
        payload[key] = '[REDACTED]';
      } else {
        payload[key] = sanitizeValue(value, 0, key);
      }
    }
  }

  return JSON.stringify(payload);
}

export function logEvent(
  level: LogLevel,
  event: string,
  fields?: LogFields,
): void {
  const line = formatLogLine(level, event, fields);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const log = {
  info(event: string, fields?: LogFields): void {
    logEvent('info', event, fields);
  },
  warn(event: string, fields?: LogFields): void {
    logEvent('warn', event, fields);
  },
  error(event: string, fields?: LogFields): void {
    logEvent('error', event, fields);
  },
};
