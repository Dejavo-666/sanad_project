import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createTestDb } from '@/db/client';
import { jobs, user } from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  clearJobsRegistryForTests,
  createJobRunner,
  enqueueJob,
  readJob,
  reclaimStaleJobs,
  registerJob,
  runPendingJobsForTests,
} from '@/server/jobs';

async function seedUsers(db: Awaited<ReturnType<typeof createTestDb>>) {
  await db.insert(user).values([
    { id: 'user-a', name: 'User A', email: 'a@example.com' },
    { id: 'user-b', name: 'User B', email: 'b@example.com' },
  ]);
}

describe('background jobs', () => {
  afterEach(() => {
    clearJobsRegistryForTests();
  });

  it('never runs the same job twice when two runners compete', async () => {
    const db = await createTestDb();
    await seedUsers(db);

    const executions = new Map<string, number>();

    registerJob(
      'demo.work',
      z.object({ item: z.string() }),
      async (payload, handle) => {
        const current = executions.get(handle.jobId) ?? 0;
        executions.set(handle.jobId, current + 1);
        await handle.setProgress(50, 'working');
        await new Promise((resolve) => setTimeout(resolve, 15));
        return { processed: payload.item };
      },
    );

    const jobIds: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      jobIds.push(
        await enqueueJob('demo.work', 'user-a', { item: `item-${i}` }, { db }),
      );
    }

    const runner1 = createJobRunner({
      db,
      maxConcurrency: 2,
      pollIntervalMs: 10,
      heartbeatIntervalMs: 500,
    });
    const runner2 = createJobRunner({
      db,
      maxConcurrency: 2,
      pollIntervalMs: 10,
      heartbeatIntervalMs: 500,
    });

    runner1.start();
    runner2.start();

    try {
      const deadline = Date.now() + 5_000;
      while (Date.now() < deadline) {
        const rows = await db.select({ status: jobs.status }).from(jobs);
        if (rows.every((r) => r.status === 'done')) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
    } finally {
      await Promise.all([runner1.stop(), runner2.stop()]);
    }

    for (const id of jobIds) {
      expect(executions.get(id)).toBe(1);
      const snapshot = await readJob('user-a', id, { db });
      expect(snapshot.status).toBe('done');
      expect(snapshot.progress).toBe(100);
      expect(snapshot.stageKey).toBe('working');
    }
  });

  it('retries an abandoned running job once and marks it failed on a second abandonment', async () => {
    const db = await createTestDb();
    await seedUsers(db);

    let runCount = 0;
    registerJob('demo.slow', z.object({ label: z.string() }), async () => {
      runCount += 1;
      return { ok: true };
    });

    const jobId = await enqueueJob(
      'demo.slow',
      'user-a',
      { label: 'stalled' },
      { db },
    );

    const sixMinutesAgo = new Date(Date.now() - 6 * 60 * 1_000);

    // Simulate attempt 1 abandoned in 'running' state for > 5 minutes
    await db
      .update(jobs)
      .set({
        status: 'running',
        attempts: 1,
        lockedAt: sixMinutesAgo,
      })
      .where(eq(jobs.id, jobId));

    const firstReclaim = await reclaimStaleJobs(db);
    expect(firstReclaim).toEqual({ requeued: 1, failed: 0 });

    const afterRequeue = await readJob('user-a', jobId, { db });
    expect(afterRequeue.status).toBe('queued');

    // Simulate attempt 2 ALSO abandoned in 'running' state for > 5 minutes
    await db
      .update(jobs)
      .set({
        status: 'running',
        attempts: 2,
        lockedAt: sixMinutesAgo,
      })
      .where(eq(jobs.id, jobId));

    const secondReclaim = await reclaimStaleJobs(db);
    expect(secondReclaim).toEqual({ requeued: 0, failed: 1 });

    const afterSecondAbandon = await readJob('user-a', jobId, { db });
    expect(afterSecondAbandon.status).toBe('failed');
    expect(afterSecondAbandon.errorCode).toBe('internal');
    expect(runCount).toBe(0);

    // And prove a freshly abandoned attempt-1 job actually runs to completion via runPendingJobsForTests
    const retryableId = await enqueueJob(
      'demo.slow',
      'user-a',
      { label: 'recovers' },
      { db },
    );
    await db
      .update(jobs)
      .set({
        status: 'running',
        attempts: 1,
        lockedAt: sixMinutesAgo,
      })
      .where(eq(jobs.id, retryableId));

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);
    expect(runCount).toBe(1);
    const recovered = await readJob('user-a', retryableId, { db });
    expect(recovered.status).toBe('done');
    expect(recovered.result).toEqual({ ok: true });
  });

  it('returns not_found when reading another user job', async () => {
    const db = await createTestDb();
    await seedUsers(db);

    registerJob('demo.private', z.object({}), async () => ({ secret: 42 }));
    const jobId = await enqueueJob('demo.private', 'user-a', {}, { db });

    const ownerView = await readJob('user-a', jobId, { db });
    expect(ownerView.id).toBe(jobId);

    let notFoundError: unknown;
    try {
      await readJob('user-b', jobId, { db });
    } catch (error) {
      notFoundError = error;
    }
    expect(notFoundError).toBeInstanceOf(AppError);
    expect((notFoundError as AppError).code).toBe('not_found');
    expect((notFoundError as AppError).status).toBe(404);
  });

  it('deduplicates active jobs by dedupeKey and allows re-enqueuing after completion', async () => {
    const db = await createTestDb();
    await seedUsers(db);

    registerJob('demo.dedupe', z.object({ n: z.number() }), async (p) => ({
      doubled: p.n * 2,
    }));

    const [id1, id2] = await Promise.all([
      enqueueJob(
        'demo.dedupe',
        'user-a',
        { n: 10 },
        { dedupeKey: 'proj-1:identify', db },
      ),
      enqueueJob(
        'demo.dedupe',
        'user-a',
        { n: 10 },
        { dedupeKey: 'proj-1:identify', db },
      ),
    ]);
    const id3 = await enqueueJob(
      'demo.dedupe',
      'user-a',
      { n: 10 },
      { dedupeKey: 'proj-1:identify', db },
    );

    expect(id1).toBe(id2);
    expect(id1).toBe(id3);

    // Another user colliding on the same active dedupeKey must not receive user-a's job ID
    let crossUserError: unknown;
    try {
      await enqueueJob(
        'demo.dedupe',
        'user-b',
        { n: 10 },
        { dedupeKey: 'proj-1:identify', db },
      );
    } catch (error) {
      crossUserError = error;
    }
    expect(crossUserError).toBeInstanceOf(AppError);
    expect((crossUserError as AppError).code).toBe('conflict');
    expect((crossUserError as AppError).status).toBe(409);

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);

    // After finishing, the same dedupeKey creates a new job
    const id4 = await enqueueJob(
      'demo.dedupe',
      'user-a',
      { n: 20 },
      { dedupeKey: 'proj-1:identify', db },
    );
    expect(id4).not.toBe(id1);
  });

  it('stores AppError codes on failure and maps unknown errors to internal', async () => {
    const db = await createTestDb();
    await seedUsers(db);

    registerJob('demo.app_error', z.object({}), async () => {
      throw new AppError('budget_reached', 429);
    });
    registerJob('demo.crash', z.object({}), async () => {
      throw new Error('unexpected crash');
    });

    const appErrId = await enqueueJob('demo.app_error', 'user-a', {}, { db });
    const crashId = await enqueueJob('demo.crash', 'user-a', {}, { db });

    await runPendingJobsForTests({ db });

    const appErrJob = await readJob('user-a', appErrId, { db });
    expect(appErrJob.status).toBe('failed');
    expect(appErrJob.errorCode).toBe('budget_reached');

    const crashJob = await readJob('user-a', crashId, { db });
    expect(crashJob.status).toBe('failed');
    expect(crashJob.errorCode).toBe('internal');
  });
});
