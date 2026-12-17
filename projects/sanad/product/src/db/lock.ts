// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import fs from 'node:fs';
import path from 'node:path';

export type DbLock = {
  lockPath: string;
  release: () => void;
};

const MAX_ACQUIRE_ATTEMPTS = 5;
const activeReleases = new Set<() => void>();
let signalHandlersInstalled = false;

export function isProcessAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return code === 'EPERM';
  }
}

function releaseAllLocks(): void {
  for (const release of Array.from(activeReleases)) {
    release();
  }
}

function onExit(): void {
  releaseAllLocks();
}

function onSigInt(): void {
  releaseAllLocks();
  uninstallHandlersIfIdle();
  process.exit(130);
}

function onSigTerm(): void {
  releaseAllLocks();
  uninstallHandlersIfIdle();
  process.exit(143);
}

function installHandlers(): void {
  if (signalHandlersInstalled) {
    return;
  }
  signalHandlersInstalled = true;
  process.on('exit', onExit);
  process.on('SIGINT', onSigInt);
  process.on('SIGTERM', onSigTerm);
}

function uninstallHandlersIfIdle(): void {
  if (!signalHandlersInstalled || activeReleases.size > 0) {
    return;
  }
  signalHandlersInstalled = false;
  process.off('exit', onExit);
  process.off('SIGINT', onSigInt);
  process.off('SIGTERM', onSigTerm);
}

function readLockPid(lockPath: string): number | null {
  try {
    const content = fs.readFileSync(lockPath, 'utf8').trim();
    if (!/^\d+$/.test(content)) {
      return null;
    }
    const parsed = Number.parseInt(content, 10);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export function acquireDbLock(dataDir: string): DbLock {
  const resolvedDir = path.resolve(dataDir);
  fs.mkdirSync(resolvedDir, { recursive: true });
  const lockPath = path.join(resolvedDir, 'db.lock');
  const myPid = String(process.pid);

  for (let attempt = 0; attempt < MAX_ACQUIRE_ATTEMPTS; attempt += 1) {
    try {
      fs.writeFileSync(lockPath, `${myPid}\n`, { flag: 'wx', encoding: 'utf8' });

      let released = false;
      const release = (): void => {
        if (released) {
          return;
        }
        released = true;
        activeReleases.delete(release);
        try {
          const current = fs.readFileSync(lockPath, 'utf8').trim();
          if (current === myPid) {
            fs.rmSync(lockPath, { force: true });
          }
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw error;
          }
        } finally {
          uninstallHandlersIfIdle();
        }
      };

      activeReleases.add(release);
      installHandlers();
      return { lockPath, release };
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== 'EEXIST') {
        throw error;
      }

      const holderPid = readLockPid(lockPath);
      if (holderPid !== null && isProcessAlive(holderPid)) {
        throw new Error(
          `Sanad or one of its tools is already running (PID ${holderPid}) using "${resolvedDir}". ` +
            `Close the other process before starting again.`,
        );
      }

      // The lock is stale (process no longer exists or file is malformed); take over.
      fs.rmSync(lockPath, { force: true });
    }
  }

  throw new Error(
    `Could not acquire database lock at "${lockPath}" after ${MAX_ACQUIRE_ATTEMPTS} attempts.`,
  );
}
