import fs from 'node:fs';
import path from 'node:path';
import {
  acquireDbLock,
  isProcessAlive,
  type DbLock,
} from '../../src/db/lock';

export type LockInspection = {
  lockPath: string;
  exists: boolean;
  running: boolean;
  stale: boolean;
  pid: number | null;
};

function readLockPid(lockPath: string): number | null {
  try {
    const raw = fs.readFileSync(lockPath, 'utf8').trim();
    if (!/^\d+$/.test(raw)) {
      return null;
    }
    const pid = Number.parseInt(raw, 10);
    return Number.isSafeInteger(pid) && pid > 0 ? pid : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export function inspectDataDirLock(dataDir: string): LockInspection {
  const resolvedDir = path.resolve(dataDir);
  const lockPath = path.join(resolvedDir, 'db.lock');
  const exists = fs.existsSync(lockPath);
  if (!exists) {
    return { lockPath, exists: false, running: false, stale: false, pid: null };
  }
  const pid = readLockPid(lockPath);
  const running = pid !== null && isProcessAlive(pid);
  return {
    lockPath,
    exists: true,
    running,
    stale: !running,
    pid,
  };
}

export function closeSanadMessage(action: 'backup' | 'restore' | 'doctor'): string {
  const verb = action === 'backup' ? 'run the backup' : action === 'restore' ? 'run the restore' : 'check the database';
  return `Close Sanad first, then ${verb} again.`;
}

export function assertSanadNotRunning(
  dataDir: string,
  action: 'backup' | 'restore',
): void {
  const state = inspectDataDirLock(dataDir);
  if (state.running) {
    throw new Error(closeSanadMessage(action));
  }
}

export function acquireSanadLock(
  dataDir: string,
  action: 'backup' | 'restore' | 'doctor',
): DbLock {
  const state = inspectDataDirLock(dataDir);
  if (state.running) {
    throw new Error(closeSanadMessage(action));
  }
  try {
    return acquireDbLock(dataDir);
  } catch (error) {
    if (error instanceof Error && /already running/i.test(error.message)) {
      throw new Error(closeSanadMessage(action));
    }
    throw error;
  }
}
