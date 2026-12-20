import 'server-only';
import { logEvent } from '@/server/log';
import {
  ensureSupplierSearchJobsRegistered,
  runRegionsCleanupJob,
} from './supplier-search';
import { ensureTranslateGuideJobRegistered } from './translate-job';

export const REGIONS_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

const REGIONS_CLEANUP_TIMER_KEY = '__sanadRegionsCleanupTimer__' as const;

type GlobalWithRegionsTimer = typeof globalThis & {
  [REGIONS_CLEANUP_TIMER_KEY]?: ReturnType<typeof setInterval> | null;
};

export function registerRegionsJobs(): void {
  ensureTranslateGuideJobRegistered();
  ensureSupplierSearchJobsRegistered();
  const store = globalThis as GlobalWithRegionsTimer;
  if (!store[REGIONS_CLEANUP_TIMER_KEY]) {
    const timer = setInterval(() => {
      void runRegionsCleanupJob().catch((error: unknown) => {
        logEvent('warn', 'regions.cleanup_failed', {
          reason: error instanceof Error ? error.name : 'unknown',
        });
      });
    }, REGIONS_CLEANUP_INTERVAL_MS);
    timer.unref?.();
    store[REGIONS_CLEANUP_TIMER_KEY] = timer;
  }
}

export function stopRegionsCleanupTimerForTests(): void {
  const store = globalThis as GlobalWithRegionsTimer;
  const timer = store[REGIONS_CLEANUP_TIMER_KEY];
  if (timer) {
    clearInterval(timer);
    store[REGIONS_CLEANUP_TIMER_KEY] = null;
  }
}

registerRegionsJobs();

export {
  ensureSupplierSearchJobsRegistered,
  ensureTranslateGuideJobRegistered,
  runRegionsCleanupJob,
};
