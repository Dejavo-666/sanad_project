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

  const { startJobsRunner } = await import('./server/jobs-runner');
  startJobsRunner();
}
