// Node-only runtime helpers for scripts/start.ts. Imports Node built-ins only;
// the steps module is imported by type only so Node can run this before node_modules exists.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

type StepsModule = typeof import('./start-steps');

export type ReadyState = {
  exited: () => boolean;
  spawnError: () => Error | null;
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isMissingFileError(error: unknown): boolean {
  return (error as NodeJS.ErrnoException | null)?.code === 'ENOENT';
}

export function readFileIfExists(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
}

export function readTextIfRegularFile(filePath: string): string | null {
  try {
    const stat = fs.lstatSync(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
}

export function statMtimeIfExists(filePath: string): number | null {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch (error) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
}

export function newestMtimeAmong(
  root: string,
  directories: readonly string[],
  files: readonly string[],
): number | null {
  let newest: number | null = null;
  const consider = (filePath: string): void => {
    const mtime = statMtimeIfExists(filePath);
    if (mtime !== null && (newest === null || mtime > newest)) {
      newest = mtime;
    }
  };
  const walk = (dir: string): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      if (isMissingFileError(error)) return;
      throw error;
    }
    for (const entry of entries) {
      const child = path.join(dir, entry.name);
      const stat = fs.lstatSync(child);
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) {
        walk(child);
      } else if (stat.isFile()) {
        consider(child);
      }
    }
  };
  for (const directory of directories) {
    walk(path.join(root, directory));
  }
  for (const file of files) {
    consider(path.join(root, file));
  }
  return newest;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHealth(
  url: string,
  steps: StepsModule,
): Promise<'sanad' | 'other' | 'unreachable'> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(2_000),
      cache: 'no-store',
    });
    const body = await response.text();
    return steps.classifyHealthResponse(response.status, body);
  } catch {
    return 'unreachable';
  }
}

export async function probeHealth(
  port: number,
  steps: StepsModule,
): Promise<'sanad' | 'other' | 'unreachable'> {
  const localhost = await fetchHealth(steps.getHealthUrl(port, 'localhost'), steps);
  if (localhost !== 'unreachable') {
    return localhost;
  }
  return fetchHealth(steps.getHealthUrl(port, '127.0.0.1'), steps);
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
    socket.setTimeout(1_000);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

export function runCommand(
  command: string,
  args: string[],
  cwd: string,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.once('error', reject);
    child.once('close', (code, signal) => {
      resolve(code ?? (signal !== null ? 1 : 0));
    });
  });
}

export function openBrowser(url: string, steps: StepsModule): void {
  const launch = steps.getBrowserLaunch(process.platform, url);
  try {
    const opener = spawn(launch.command, launch.args, {
      stdio: 'ignore',
      detached: true,
    });
    opener.once('error', (error) => {
      console.error(`Could not open the browser automatically: ${error.message}`);
    });
    opener.unref();
  } catch (error) {
    console.error(`Could not open the browser automatically: ${errorMessage(error)}`);
  }
}

export function appendStartLog(steps: StepsModule, error: unknown): string | null {
  try {
    const productRoot = process.cwd();
    const envContent = readFileIfExists(path.join(productRoot, '.env'));
    const envValues = envContent ? steps.parseEnvContent(envContent) : {};
    const dataDirRaw =
      process.env.DATA_DIR && process.env.DATA_DIR.trim().length > 0
        ? process.env.DATA_DIR
        : envValues.DATA_DIR && envValues.DATA_DIR.trim().length > 0
          ? envValues.DATA_DIR
          : '.data';
    const logDir = path.join(path.resolve(productRoot, dataDirRaw), 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const detail = error instanceof Error ? (error.stack ?? error.message) : String(error);
    const logPath = path.join(logDir, 'scripts.log');
    fs.appendFileSync(
      logPath,
      `[${new Date().toISOString()}] start failed: ${detail}\n`,
      'utf8',
    );
    return logPath;
  } catch (logError) {
    console.error(`Could not write the error log: ${errorMessage(logError)}`);
    return null;
  }
}

export async function waitForReady(
  port: number,
  steps: StepsModule,
  state: ReadyState,
): Promise<'ready' | 'exited' | 'timeout'> {
  const deadline = Date.now() + steps.HEALTH_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (state.spawnError() !== null) return 'exited';
    if (state.exited()) return 'exited';
    const probe = await probeHealth(port, steps);
    if (probe === 'sanad') return 'ready';
    if (state.spawnError() !== null) return 'exited';
    if (state.exited()) return 'exited';
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    await sleep(Math.min(steps.HEALTH_POLL_INTERVAL_MS, remaining));
  }
  return 'timeout';
}

export function startServerChild(
  nextBin: string,
  serverArgs: string[],
  productRoot: string,
): ReturnType<typeof spawn> {
  return spawn(process.execPath, [nextBin, ...serverArgs], {
    cwd: productRoot,
    env: process.env,
    stdio: ['inherit', 'pipe', 'pipe'],
  });
}
