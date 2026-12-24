import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { readTextIfFile } from './fs-utils';
import {
  classifyHealthResponse,
  getHealthUrl,
  parseEnvContent,
} from './start-steps';

export type DoctorLevel = 'OK' | 'Warning' | 'Problem';
export type DoctorLine = { level: DoctorLevel; text: string };

const MIN_FREE_DISK_BYTES = 2 * 1024 * 1024 * 1024;
const USAGE = 'Usage: npm run doctor [-- --offline]';

export function parseDoctorArgs(argv: readonly string[]): { offline: boolean } {
  let offline = false;
  for (const arg of argv) {
    if (arg === '--offline') {
      offline = true;
    } else if (arg === '--help' || arg === '-h') {
      throw new Error(USAGE);
    } else {
      throw new Error(`Unknown argument "${arg}". ${USAGE}`);
    }
  }
  return { offline };
}

export function formatGb(bytes: number): string {
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function diskSpaceLine(freeBytes: number): DoctorLine {
  if (freeBytes < MIN_FREE_DISK_BYTES) {
    return {
      level: 'Warning',
      text: `Free disk space is ${formatGb(freeBytes)}. Keep at least 2 GB free for updates and backups.`,
    };
  }
  return { level: 'OK', text: `Free disk space is ${formatGb(freeBytes)}.` };
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function errorCode(error: unknown): string | null {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' ? code : null;
}

export function nearestExistingPath(target: string): string {
  let current = path.resolve(target);
  while (!fs.existsSync(current)) {
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return current;
}

export function freeDiskBytes(target: string): number {
  const stats = fs.statfsSync(nearestExistingPath(target));
  const available = typeof stats.bavail === 'bigint' ? Number(stats.bavail) : stats.bavail;
  const blockSize = typeof stats.bsize === 'bigint' ? Number(stats.bsize) : stats.bsize;
  return available * blockSize;
}

export function checkWritable(dataDir: string, writeProbe = true): DoctorLine {
  if (!fs.existsSync(dataDir)) {
    const parent = nearestExistingPath(path.dirname(dataDir));
    try {
      fs.accessSync(parent, fs.constants.W_OK);
      return {
        level: 'OK',
        text: `The data folder "${dataDir}" does not exist yet and can be created when Sanad starts.`,
      };
    } catch {
      return {
        level: 'Problem',
        text: `The data folder "${dataDir}" cannot be created: "${parent}" is not writable. Check the folder permissions or change DATA_DIR in .env.`,
      };
    }
  }
  if (!writeProbe) {
    try {
      fs.accessSync(dataDir, fs.constants.W_OK);
      return { level: 'OK', text: `The data folder "${dataDir}" is writable.` };
    } catch (error) {
      return {
        level: 'Problem',
        text: `The data folder "${dataDir}" cannot be written (${errorMessage(error)}). Check its permissions or change DATA_DIR in .env.`,
      };
    }
  }
  const probePath = path.join(dataDir, `.doctor-write-test-${process.pid}`);
  let created = false;
  try {
    fs.writeFileSync(probePath, '', { flag: 'wx' });
    created = true;
    return { level: 'OK', text: `The data folder "${dataDir}" can be written.` };
  } catch (error) {
    return {
      level: 'Problem',
      text: `The data folder "${dataDir}" cannot be written (${errorMessage(error)}). Check its permissions or change DATA_DIR in .env.`,
    };
  } finally {
    if (created) {
      try {
        fs.rmSync(probePath, { force: true });
      } catch (cleanupError) {
        console.error(
          `Could not remove the doctor write-test file "${probePath}": ${errorMessage(cleanupError)}`,
        );
      }
    }
  }
}

export function exploreDotEnvSettings(
  cwd: string,
  dotenvValues: Record<string, string>,
): DoctorLine {
  const examplePath = path.join(cwd, '.env.example');
  const exampleContent = readTextIfFile(examplePath);
  const knownKeys = new Set<string>(Object.keys(dotenvValues));
  if (exampleContent !== null) {
    const env = parseEnvContent(exampleContent);
    for (const key of Object.keys(env)) knownKeys.add(key);
  }
  const keys = [...knownKeys].sort();
  const withValues = keys.filter((key) => (dotenvValues[key] ?? '').trim().length > 0);
  const empty = keys.filter((key) => (dotenvValues[key] ?? '').trim().length === 0);
  return {
    level: 'OK',
    text: `The .env file is present. Settings with a value: ${withValues.length > 0 ? withValues.join(', ') : 'none'}. Empty or missing: ${empty.join(', ')}.`,
  };
}

export function describePostgresError(error: unknown): string {
  const code = errorCode(error);
  if (code === '28P01' || code === '28000') {
    return 'The database refused the user name or password.';
  }
  if (code === '3D000') {
    return 'The database name does not exist.';
  }
  if (code === 'ECONNREFUSED') {
    return 'No database server answered at that address.';
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return 'The database server name could not be found.';
  }
  if (code === 'ETIMEDOUT') {
    return 'The database server did not answer in time.';
  }
  return 'The database connection failed.';
}

export async function probeHealth(
  port: number,
  fetchImpl: typeof fetch,
): Promise<'sanad' | 'other' | 'unreachable'> {
  for (const host of ['localhost', '127.0.0.1']) {
    try {
      const response = await fetchImpl(getHealthUrl(port, host), {
        signal: AbortSignal.timeout(1_500),
      });
      const text = await response.text();
      return classifyHealthResponse(response.status, text);
    } catch {
      // wf-ok: trying the other loopback host next
    }
  }
  return 'unreachable';
}

export function isPortOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    let settled = false;
    const finish = (open: boolean): void => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(800);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

export async function checkAiKey(
  key: string,
  fetchImpl: typeof fetch,
): Promise<DoctorLine> {
  try {
    const response = await fetchImpl(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',
      {
        method: 'GET',
        headers: { 'x-goog-api-key': key },
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (response.ok) {
      return { level: 'OK', text: 'The Gemini API key works.' };
    }
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403 ||
      response.status === 404
    ) {
      return {
        level: 'Problem',
        text: `The Gemini API key was refused (HTTP ${response.status}). Check GEMINI_API_KEY in .env.`,
      };
    }
    if (response.status === 429) {
      return {
        level: 'Warning',
        text: 'Google Gemini is rate-limiting this key (HTTP 429). Try again later.',
      };
    }
    if (response.status >= 500) {
      return {
        level: 'Warning',
        text: `Google Gemini is having a problem (HTTP ${response.status}). Try again later.`,
      };
    }
    return {
      level: 'Warning',
      text: `Google Gemini answered with HTTP ${response.status}.`,
    };
  } catch (error) {
    return {
      level: 'Warning',
      text: `Could not reach Google Gemini (${errorMessage(error)}). Check the internet connection.`,
    };
  }
}
