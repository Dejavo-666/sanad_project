import 'server-only';
import {
  deleteExpiredManualSearches,
  ensureManualSearchJobsRegistered,
  runManualSearchCleanupJob,
  runManualSearchJob,
  setManualSearchJobDepsForTests,
} from './service';

export const MANUAL_SEARCH_DAILY_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

const GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY =
  '__sanadManualSearchDailyTimer__' as const;

type GlobalWithManualSearchDailyTimer = typeof globalThis & {
  [GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY]?: ReturnType<typeof setInterval> | null;
};

export function registerManualSearchJobs(): void {
  ensureManualSearchJobsRegistered();

  const store = globalThis as GlobalWithManualSearchDailyTimer;
  if (!store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY]) {
    const timer = setInterval(() => {
      void deleteExpiredManualSearches().catch(() => {});
    }, MANUAL_SEARCH_DAILY_CLEANUP_INTERVAL_MS);
    timer.unref?.();
    store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY] = timer;
  }
}

export function stopManualSearchDailyTimerForTests(): void {
  const store = globalThis as GlobalWithManualSearchDailyTimer;
  const timer = store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY];
  if (timer) {
    clearInterval(timer);
    store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY] = null;
  }
}

export {
  deleteExpiredManualSearches,
  ensureManualSearchJobsRegistered,
  runManualSearchCleanupJob,
  runManualSearchJob,
  setManualSearchJobDepsForTests,
};
export { runManualSearchJob as executeManualSearchJob } from './service';

registerManualSearchJobs();
