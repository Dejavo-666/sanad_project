// Node-only runtime helpers for scripts/start.ts. Imports Node built-ins only;
// the steps module is imported by type only so Node can run this before node_modules exists.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { StringDecoder } from 'node:string_decoder';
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

/**
 * Runs npm with fixed words only. On Windows npm is a .cmd file, which needs a
 * shell; the command is then one string, because Node warns about a shell
 * together with separate arguments.
 */
export function runNpm(args: readonly string[], cwd: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const child =
      process.platform === 'win32'
        ? spawn(['npm', ...args].join(' '), { cwd, stdio: 'inherit', shell: true })
        : spawn('npm', [...args], { cwd, stdio: 'inherit' });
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

function makeLogDir(steps: StepsModule): string {
  const productRoot = process.cwd();
  const envContent = readFileIfExists(path.join(productRoot, '.env'));
  const envValues = envContent ? steps.parseEnvContent(envContent) : {};
  const dataDirRaw =
    process.env.DATA_DIR?.trim() || envValues.DATA_DIR?.trim() || '.data';
  const logDir = path.join(path.resolve(productRoot, dataDirRaw), 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  return logDir;
}

const SERVER_LOG_MAX_BYTES = 5 * 1024 * 1024;

export type ServerOutput = {
  /** Where the app's own log lines go, or null when no file could be made. */
  logPath: string | null;
  write: (chunk: Buffer, target: NodeJS.WriteStream) => void;
  flush: () => void;
};

/**
 * The app writes one JSON line for each event: ids, counts and codes, no
 * personal text. They go to logs/server.log, so that the window stays readable.
 * Every other line, such as the reason why a start failed, is shown as it is
 * and is not kept.
 */
export function createServerOutput(steps: StepsModule): ServerOutput {
  let logPath: string | null = null;
  try {
    logPath = path.join(makeLogDir(steps), 'server.log');
    if (fs.existsSync(logPath) && fs.statSync(logPath).size > SERVER_LOG_MAX_BYTES) {
      fs.renameSync(logPath, `${logPath}.old`);
    }
  } catch (error) {
    console.error(`Could not make the log folder: ${errorMessage(error)}`);
    logPath = null;
  }

  const pending = new Map<NodeJS.WriteStream, string>();
  const writeLine = (line: string, target: NodeJS.WriteStream): void => {
    if (logPath !== null && steps.isAppLogLine(line)) {
      try {
        fs.appendFileSync(logPath, line, 'utf8');
        return;
      } catch (error) {
        logPath = null;
        console.error(`Could not write the log file: ${errorMessage(error)}`);
      }
    }
    target.write(line);
  };
  const decoders = new Map<NodeJS.WriteStream, StringDecoder>();
  return {
    get logPath() {
      return logPath;
    },
    write(chunk, target) {
      const decoder = decoders.get(target) ?? new StringDecoder('utf8');
      decoders.set(target, decoder);
      const text = (pending.get(target) ?? '') + decoder.write(chunk);
      const end = text.lastIndexOf('\n') + 1;
      pending.set(target, text.slice(end));
      for (const line of text.slice(0, end).split(/(?<=\n)/)) {
        if (line.length > 0) writeLine(line, target);
      }
    },
    flush() {
      for (const [target, rest] of pending) {
        if (rest.length > 0) writeLine(`${rest}\n`, target);
      }
      pending.clear();
    },
  };
}

export function appendStartLog(steps: StepsModule, error: unknown): string | null {
  try {
    const logDir = makeLogDir(steps);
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
