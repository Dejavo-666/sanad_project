export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') {
    return;
  }
  if (
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.VITEST === 'true'
  ) {
    return;
  }

  const { getAuthSecret, getEnv } = await import('./lib/env');
  try {
    getEnv();
    // Nobody can sign in without it, so say so now and not at the first visit.
    getAuthSecret();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Invalid environment configuration';
    console.error(message.replace(/\s+/g, ' ').trim());
    process.exit(1);
  }

  const { startJobsRunner } = await import('./server/jobs-runner');
  startJobsRunner();
}
