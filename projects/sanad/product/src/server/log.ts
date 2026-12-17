// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.

export type LogLevel = 'info' | 'warn' | 'error';

export type LogFields = Record<string, unknown>;

const SENSITIVE_KEY_PATTERN =
  /^(api[-_]?key|gemini[-_]?api[-_]?key|secret|password|authorization|prompt|system|system[-_]?instruction|parts|files?|buffer|base64|raw[-_]?data)$/i;

const API_KEY_VALUE_PATTERN = /AIza[0-9A-Za-z_-]{20,}/g;

function sanitizeValue(value: unknown, depth: number): unknown {
  if (depth > 4) {
    return '[Truncated]';
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return value.replace(API_KEY_VALUE_PATTERN, '[REDACTED_KEY]');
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
      message: value.message.replace(API_KEY_VALUE_PATTERN, '[REDACTED_KEY]'),
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = sanitizeValue(entry, depth + 1);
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
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        payload[key] = '[REDACTED]';
      } else {
        payload[key] = sanitizeValue(value, 0);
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
