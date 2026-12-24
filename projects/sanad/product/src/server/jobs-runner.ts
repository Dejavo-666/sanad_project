import 'server-only';
// Fixed registration imports for all feature job modules.
import '../modules/academy/jobs';
import '../modules/assistant/jobs';
import '../modules/community/jobs';
import '../modules/documents/jobs';
import '../modules/expert/jobs';
import '../modules/farm/jobs';
import '../modules/guides/jobs';
import '../modules/identification/jobs';
import '../modules/records/jobs';
import '../modules/plans/register';
import '../modules/regions/jobs';
import '../modules/search/jobs';
import '../modules/skills/jobs';
import '../modules/studio/jobs';
import '../modules/visuals/jobs';
import './email/jobs';
import { getSpentTodayMicros } from './ai/budget';
import { sweepFailedJobCharges } from '../modules/plans/service';
import { createJobRunner, type JobRunner } from './jobs';
import { logEvent } from './log';

const GLOBAL_JOB_RUNNER_KEY = '__sanadGlobalJobRunner__' as const;

type GlobalWithJobRunner = typeof globalThis & {
  [GLOBAL_JOB_RUNNER_KEY]?: JobRunner;
};

function warmAiBudgetCache(): void {
  void getSpentTodayMicros().catch(() => {
    logEvent('warn', 'ai.budget_cache_warm_failed');
  });
}

export function startJobsRunner(): JobRunner {
  const store = globalThis as GlobalWithJobRunner;
  if (!store[GLOBAL_JOB_RUNNER_KEY]) {
    const runner = createJobRunner();
    store[GLOBAL_JOB_RUNNER_KEY] = runner;
    runner.start();
    void sweepFailedJobCharges().catch((error) => {
      logEvent('error', 'plans.refund_sweep_failed', {
        reason: error instanceof Error ? error.name : 'unknown',
      });
    });
    warmAiBudgetCache();
    logEvent('info', 'job_runner.started');
  } else if (!store[GLOBAL_JOB_RUNNER_KEY].isRunning()) {
    store[GLOBAL_JOB_RUNNER_KEY].start();
    void sweepFailedJobCharges().catch((error) => {
      logEvent('error', 'plans.refund_sweep_failed', {
        reason: error instanceof Error ? error.name : 'unknown',
      });
    });
    warmAiBudgetCache();
    logEvent('info', 'job_runner.started');
  }
  return store[GLOBAL_JOB_RUNNER_KEY];
}

export async function stopJobsRunner(): Promise<void> {
  const store = globalThis as GlobalWithJobRunner;
  const runner = store[GLOBAL_JOB_RUNNER_KEY];
  if (!runner) {
    return;
  }
  delete store[GLOBAL_JOB_RUNNER_KEY];
  await runner.stop();
  logEvent('info', 'job_runner.stopped');
}
