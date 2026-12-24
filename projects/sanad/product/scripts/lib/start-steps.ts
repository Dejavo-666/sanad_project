// Shared by scripts/start.ts (run before node_modules exists) and unit tests.
// Keep this file free of imports and Node-only values: small pure decisions only.

export const DEFAULT_PORT = 3000;
export const DEFAULT_APP_URL = 'http://localhost:3000';
export const HEALTH_TIMEOUT_MS = 90_000;
export const HEALTH_POLL_INTERVAL_MS = 250;
export const SANAD_RUNNING_MESSAGE =
  'Sanad is running. To stop it, close this window or press Ctrl+C.';
export const BUILD_INPUT_DIRECTORIES = ['src', 'messages', 'content', 'db', 'public'];
export const BUILD_INPUT_FILES = ['next.config.ts', 'package-lock.json'];

export type EnvMap = Record<string, string>;

export type DependencyInstallInput = {
  nodeModulesExists: boolean;
  packageLockMtimeMs: number | null;
  installedLockMtimeMs: number | null;
};

export type BuildInput = {
  buildIdContent: string | null;
  buildIdMtimeMs: number | null;
  newestInputMtimeMs: number | null;
};

export type BrowserLaunch = {
  command: string;
  args: string[];
};

function unquoteEnvValue(raw: string): string {
  const value = raw.trim();
  if (value.length === 0) {
    return '';
  }

  const quote = value[0];
  if (quote === '"' || quote === "'") {
    let closingIndex = -1;
    for (let index = 1; index < value.length; index += 1) {
      const char = value[index];
      if (quote === '"' && char === '\\') {
        index += 1;
        continue;
      }
      if (char === quote) {
        closingIndex = index;
        break;
      }
    }
    if (closingIndex > 0) {
      const inner = value.slice(1, closingIndex);
      if (quote === '"') {
        return inner
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, '\\');
      }
      return inner;
    }
  }

  if (value.startsWith('#')) {
    return '';
  }
  const commentAt = value.search(/[ \t]#/);
  return (commentAt >= 0 ? value.slice(0, commentAt) : value).trim();
}

export function parseEnvContent(content: string): EnvMap {
  const result: EnvMap = {};
  const text = content.startsWith('\uFEFF') ? content.slice(1) : content;
  for (const rawLine of text.split(/\r?\n|\r/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith('#')) {
      continue;
    }
    const withoutExport = line.startsWith('export ')
      ? line.slice('export '.length).trim()
      : line;
    const equals = withoutExport.indexOf('=');
    if (equals <= 0) {
      continue;
    }
    const key = withoutExport.slice(0, equals).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      continue;
    }
    result[key] = unquoteEnvValue(withoutExport.slice(equals + 1));
  }
  return result;
}

export function readEnvValue(
  content: string | null | undefined,
  key: string,
): string | undefined {
  if (content === null || content === undefined) {
    return undefined;
  }
  return parseEnvContent(content)[key];
}

export function resolvePortFromAppUrl(
  appUrl: string | undefined | null,
): number {
  if (appUrl === undefined || appUrl === null || appUrl.trim().length === 0) {
    return DEFAULT_PORT;
  }
  let parsed: URL;
  try {
    parsed = new URL(appUrl.trim());
  } catch {
    throw new Error(
      'APP_URL must be a valid address, for example http://localhost:3000.',
    );
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('APP_URL must start with http:// or https://.');
  }
  if (parsed.port.length > 0) {
    const port = Number(parsed.port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('APP_URL has an invalid port number.');
    }
    return port;
  }
  return parsed.protocol === 'https:' ? 443 : 80;
}

export function getHealthUrl(port: number, host = 'localhost'): string {
  return `http://${host}:${port}/api/health`;
}

/** One of the app's own log lines, as src/server/log.ts writes them. */
export function isAppLogLine(line: string): boolean {
  if (!line.startsWith('{"ts":"')) return false;
  try {
    const value: unknown = JSON.parse(line);
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as { event?: unknown }).event === 'string'
    );
  } catch {
    return false;
  }
}

export function isSanadHealthPayload(value: unknown): boolean {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as { ok?: unknown; app?: unknown };
  return record.ok === true && record.app === 'sanad';
}

export function classifyHealthResponse(
  status: number,
  bodyText: string,
): 'sanad' | 'other' {
  if (status !== 200) {
    return 'other';
  }
  try {
    const parsed: unknown = JSON.parse(bodyText);
    return isSanadHealthPayload(parsed) ? 'sanad' : 'other';
  } catch {
    return 'other';
  }
}

export function isMissingOrEmptySecret(
  content: string | null | undefined,
): boolean {
  const value = readEnvValue(content, 'BETTER_AUTH_SECRET');
  return value === undefined || value.trim().length === 0;
}

export function setAuthSecretInEnv(content: string, secret: string): string {
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  let output = '';
  let found = false;
  let firstLine = true;
  let index = 0;

  while (index < content.length) {
    const newlineIndex = content.indexOf('\n', index);
    const lineEnd = newlineIndex === -1 ? content.length : newlineIndex + 1;
    const raw = content.slice(index, lineEnd);
    index = lineEnd;

    let body = raw;
    let ending = '';
    if (body.endsWith('\r\n')) {
      ending = '\r\n';
      body = body.slice(0, -2);
    } else if (body.endsWith('\n')) {
      ending = '\n';
      body = body.slice(0, -1);
    } else if (body.endsWith('\r')) {
      ending = '\r';
      body = body.slice(0, -1);
    }

    let bom = '';
    let matchBody = body;
    if (firstLine && matchBody.startsWith('\uFEFF')) {
      bom = '\uFEFF';
      matchBody = matchBody.slice(1);
    }
    firstLine = false;

    const match = /^([ \t]*(?:export[ \t]+)?BETTER_AUTH_SECRET[ \t]*=)(.*)$/.exec(
      matchBody,
    );
    if (match) {
      found = true;
      output += `${bom}${match[1]}${secret}${ending}`;
    } else {
      output += raw;
    }
  }

  if (!found) {
    const needsNewline =
      content.length > 0 &&
      !content.endsWith('\n') &&
      !content.endsWith('\r');
    output += `${needsNewline ? eol : ''}BETTER_AUTH_SECRET=${secret}${eol}`;
  }

  return output;
}

export function needsDependencyInstall(
  input: DependencyInstallInput,
): boolean {
  if (!input.nodeModulesExists) {
    return true;
  }
  if (input.packageLockMtimeMs === null || input.installedLockMtimeMs === null) {
    return true;
  }
  return input.packageLockMtimeMs > input.installedLockMtimeMs;
}

export function shouldBuild(input: BuildInput): boolean {
  if (input.buildIdContent === null || input.buildIdContent.trim().length === 0) {
    return true;
  }
  if (input.buildIdMtimeMs === null) {
    return true;
  }
  if (input.newestInputMtimeMs === null) {
    return false;
  }
  return input.newestInputMtimeMs > input.buildIdMtimeMs;
}

export function isSupportedNodeVersion(version: string): boolean {
  const major = version.trim().replace(/^v/i, '').split('.')[0];
  return major === '24';
}

export function getNextServerArgs(port: number): string[] {
  return ['start', '-H', '127.0.0.1', '-p', String(port)];
}

export function getBrowserLaunch(
  platform: string,
  url: string,
): BrowserLaunch {
  if (platform === 'win32') {
    return { command: 'cmd', args: ['/c', 'start', '', url] };
  }
  if (platform === 'darwin') {
    return { command: 'open', args: [url] };
  }
  return { command: 'xdg-open', args: [url] };
}
