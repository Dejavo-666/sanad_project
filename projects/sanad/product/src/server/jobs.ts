import 'server-only';
import crypto from 'node:crypto';
import { and, eq, gte, inArray, isNotNull, isNull, lt, sql } from 'drizzle-orm';
import type { ZodType } from 'zod';
import { getDb, type Db } from '../db/client';
import { jobs, type JobStatus } from '../db/schema';
import { AppError, isAppError } from '../lib/errors';
import { logEvent } from './log';

export const JOB_MAX_CONCURRENCY = 2;
export const JOB_POLL_INTERVAL_MS = 1_000;
export const JOB_HEARTBEAT_INTERVAL_MS = 20_000;
export const JOB_STALE_AFTER_MS = 5 * 60 * 1_000;

export type JobHandle = {
  jobId: string;
  userId: string;
  setProgress(pct: number, stageKey: string): Promise<void>;
};

export type JobHandler<P> = (
  payload: P,
  handle: JobHandle,
) => Promise<unknown>;

export type EnqueueJobOptions = {
  dedupeKey?: string;
  projectId?: string;
  db?: Db;
};

export type JobSnapshot = {
  id: string;
  type: string;
  status: JobStatus;
  progress: number;
  stageKey: string | null;
  result: unknown;
  errorCode: string | null;
};

type RegisteredJob = {
  type: string;
  payloadSchema: ZodType<unknown>;
  run: (payload: unknown, handle: JobHandle) => Promise<unknown>;
};

type JobRegistryState = {
  handlers: Map<string, RegisteredJob>;
  enqueueListeners: Set<() => void>;
  failedListeners: Set<(jobId: string) => void | Promise<void>>;
};

const GLOBAL_JOBS_REGISTRY_KEY = '__sanadJobsRegistryState__' as const;

type GlobalWithJobsRegistry = typeof globalThis & {
  [GLOBAL_JOBS_REGISTRY_KEY]?: JobRegistryState;
};

function getRegistryState(): JobRegistryState {
  const store = globalThis as GlobalWithJobsRegistry;
  if (!store[GLOBAL_JOBS_REGISTRY_KEY]) {
    store[GLOBAL_JOBS_REGISTRY_KEY] = {
      handlers: new Map<string, RegisteredJob>(),
      enqueueListeners: new Set<() => void>(),
      failedListeners: new Set<(jobId: string) => void | Promise<void>>(),
    };
  }
  return store[GLOBAL_JOBS_REGISTRY_KEY];
}

export function registerJob<P>(
  type: string,
  payload: ZodType<P>,
  run: JobHandler<P>,
): void {
  const state = getRegistryState();
  state.handlers.set(type, {
    type,
    payloadSchema: payload as ZodType<unknown>,
    run: (parsedPayload, handle) => run(parsedPayload as P, handle),
  });
}

export function unregisterJobForTests(type: string): void {
  getRegistryState().handlers.delete(type);
}

export function isJobRegistered(type: string): boolean {
  return getRegistryState().handlers.has(type);
}

export function getRegisteredJobTypes(): string[] {
  return Array.from(getRegistryState().handlers.keys()).sort();
}

export function clearJobsRegistryForTests(): void {
  getRegistryState().handlers.clear();
}

export function onJobFailed(
  listener: (jobId: string) => void | Promise<void>,
): () => void {
  const listeners = getRegistryState().failedListeners;
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function notifyJobFailed(jobId: string): Promise<void> {
  for (const listener of Array.from(getRegistryState().failedListeners)) {
    try {
      await listener(jobId);
    } catch (error) {
      logEvent('error', 'job.failed_listener_error', {
        jobId,
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }
}

export function onJobEnqueued(listener: () => void): () => void {
  const listeners = getRegistryState().enqueueListeners;
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyJobEnqueued(): void {
  for (const listener of Array.from(getRegistryState().enqueueListeners)) {
    try {
      listener();
    } catch {
      // Listener errors should never break enqueueJob.
    }
  }
}

// Active dedupeKey values share a global unique index, so callers should include
// the userId or projectId in dedupeKey. Lookups also filter by userId so a key
// collision never returns another user's job ID.
export async function enqueueJob(
  type: string,
  userId: string | null,
  payload: unknown,
  opts?: EnqueueJobOptions,
): Promise<string> {
  const registered = getRegistryState().handlers.get(type);
  if (!registered) {
    throw new AppError('bad_request', 400, {
      reason: 'unknown_job_type',
      type,
    });
  }

  const parsed = registered.payloadSchema.safeParse(payload);
  if (!parsed.success) {
    throw new AppError('bad_request', 400, {
      reason: 'invalid_job_payload',
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  const db = opts?.db ?? (await getDb());
  const dedupeKey = opts?.dedupeKey?.trim() || null;
  const userCondition =
    userId === null ? isNull(jobs.userId) : eq(jobs.userId, userId);

  if (dedupeKey) {
    const existing = await db
      .select({ id: jobs.id })
      .from(jobs)
      .where(
        and(
          userCondition,
          eq(jobs.dedupeKey, dedupeKey),
          inArray(jobs.status, ['queued', 'running']),
        ),
      )
      .limit(1);

    if (existing[0]) {
      return existing[0].id;
    }
  }

  const id = crypto.randomUUID();
  const payloadRecord =
    typeof parsed.data === 'object' &&
    parsed.data !== null &&
    !Array.isArray(parsed.data)
      ? (parsed.data as Record<string, unknown>)
      : { value: parsed.data };

  const inserted = await db
    .insert(jobs)
    .values({
      id,
      type,
      userId,
      projectId: opts?.projectId ?? null,
      payload: payloadRecord,
      status: 'queued',
      progress: 0,
      stageKey: null,
      result: null,
      errorCode: null,
      dedupeKey,
      attempts: 0,
      lockedAt: null,
    })
    .onConflictDoNothing()
    .returning({ id: jobs.id });

  if (inserted[0]) {
    logEvent('info', 'job.enqueued', {
      jobId: inserted[0].id,
      type,
      hasDedupeKey: dedupeKey !== null,
    });
    notifyJobEnqueued();
    return inserted[0].id;
  }

  if (dedupeKey) {
    const winner = await db
      .select({ id: jobs.id })
      .from(jobs)
      .where(
        and(
          userCondition,
          eq(jobs.dedupeKey, dedupeKey),
          inArray(jobs.status, ['queued', 'running']),
        ),
      )
      .limit(1);

    if (winner[0]) {
      return winner[0].id;
    }
  }

  throw new AppError('conflict', 409, { reason: 'job_enqueue_conflict' });
}

export async function readJob(
  userId: string,
  jobId: string,
  opts?: { db?: Db },
): Promise<JobSnapshot> {
  const db = opts?.db ?? (await getDb());

  const rows = await db
    .select({
      id: jobs.id,
      type: jobs.type,
      status: jobs.status,
      progress: jobs.progress,
      stageKey: jobs.stageKey,
      result: jobs.result,
      errorCode: jobs.errorCode,
    })
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.userId, userId)))
    .limit(1);

  const row = rows[0];
  if (!row) {
    throw new AppError('not_found', 404);
  }

  return {
    id: row.id,
    type: row.type,
    status: row.status,
    progress: row.progress,
    stageKey: row.stageKey,
    result: row.result ?? null,
    errorCode: row.errorCode,
  };
}

type ClaimedJobRow = {
  id: string;
  type: string;
  userId: string;
  payload: unknown;
  attempts: number;
};

function extractRowsFromExecuteResult(
  result: unknown,
): Record<string, unknown>[] {
  if (Array.isArray(result)) {
    return result.filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null,
    );
  }
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows?: unknown }).rows)
  ) {
    return ((result as { rows: unknown[] }).rows).filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null,
    );
  }
  return [];
}

function parseClaimedJobRow(row: Record<string, unknown>): ClaimedJobRow | null {
  if (typeof row.id !== 'string' || typeof row.type !== 'string') {
    return null;
  }
  let payload: unknown = row.payload;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload) as unknown;
    } catch {
      payload = {};
    }
  }
  const attempts =
    typeof row.attempts === 'number'
      ? row.attempts
      : Number(row.attempts ?? 1);

  return {
    id: row.id,
    type: row.type,
    userId: typeof row.user_id === 'string' ? row.user_id : '',
    payload,
    attempts: Number.isFinite(attempts) ? attempts : 1,
  };
}

export async function claimNextQueuedJob(db: Db): Promise<ClaimedJobRow | null> {
  const result = await db.execute(sql`
    UPDATE jobs
    SET status = 'running',
        attempts = attempts + 1,
        locked_at = now(),
        updated_at = now()
    WHERE id = (
      SELECT id
      FROM jobs
      WHERE status = 'queued'
      ORDER BY created_at ASC, id ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id, type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at, created_at, updated_at
  `);

  const rows = extractRowsFromExecuteResult(result);
  const first = rows[0];
  if (!first) {
    return null;
  }
  return parseClaimedJobRow(first);
}

export async function reclaimStaleJobs(
  db: Db,
  opts?: { staleAfterMs?: number; now?: Date },
): Promise<{ requeued: number; failed: number }> {
  const now = opts?.now ?? new Date();
  const staleAfterMs = opts?.staleAfterMs ?? JOB_STALE_AFTER_MS;
  const cutoff = new Date(now.getTime() - staleAfterMs);

  const requeued = await db
    .update(jobs)
    .set({
      status: 'queued',
      lockedAt: null,
      updatedAt: now,
    })
    .where(
      and(
        eq(jobs.status, 'running'),
        isNotNull(jobs.lockedAt),
        lt(jobs.lockedAt, cutoff),
        lt(jobs.attempts, 2),
      ),
    )
    .returning({ id: jobs.id, type: jobs.type });

  const failed = await db
    .update(jobs)
    .set({
      status: 'failed',
      errorCode: 'internal',
      lockedAt: null,
      updatedAt: now,
    })
    .where(
      and(
        eq(jobs.status, 'running'),
        isNotNull(jobs.lockedAt),
        lt(jobs.lockedAt, cutoff),
        gte(jobs.attempts, 2),
      ),
    )
    .returning({ id: jobs.id, type: jobs.type });

  for (const job of requeued) {
    logEvent('warn', 'job.requeued_stale', {
      jobId: job.id,
      type: job.type,
    });
  }
  for (const job of failed) {
    logEvent('error', 'job.failed_stale', {
      jobId: job.id,
      type: job.type,
    });
    await notifyJobFailed(job.id);
  }

  return {
    requeued: requeued.length,
    failed: failed.length,
  };
}

export async function executeClaimedJob(
  db: Db,
  job: ClaimedJobRow,
  heartbeatIntervalMs: number = JOB_HEARTBEAT_INTERVAL_MS,
): Promise<void> {
  const registered = getRegistryState().handlers.get(job.type);
  if (!registered) {
    const failed = await db
      .update(jobs)
      .set({
        status: 'failed',
        errorCode: 'internal',
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')))
      .returning({ id: jobs.id });

    logEvent('error', 'job.unregistered_type', {
      jobId: job.id,
      type: job.type,
    });
    if (failed.length > 0) await notifyJobFailed(job.id);
    return;
  }

  const parsedPayload = registered.payloadSchema.safeParse(job.payload);
  if (!parsedPayload.success) {
    const failed = await db
      .update(jobs)
      .set({
        status: 'failed',
        errorCode: 'bad_request',
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')))
      .returning({ id: jobs.id });

    logEvent('error', 'job.invalid_payload', {
      jobId: job.id,
      type: job.type,
    });
    if (failed.length > 0) await notifyJobFailed(job.id);
    return;
  }

  let finished = false;
  const heartbeatTimer = setInterval(() => {
    if (finished) {
      return;
    }
    void db
      .update(jobs)
      .set({
        lockedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')))
      .catch(() => {
        logEvent('warn', 'job.heartbeat_failed', {
          jobId: job.id,
          type: job.type,
        });
      });
  }, heartbeatIntervalMs);
  heartbeatTimer.unref?.();

  const handle: JobHandle = {
    jobId: job.id,
    userId: job.userId,
    async setProgress(pct: number, stageKey: string): Promise<void> {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      await db
        .update(jobs)
        .set({
          progress: clamped,
          stageKey,
          lockedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')));
    },
  };

  const startedAt = Date.now();
  try {
    const result = await registered.run(parsedPayload.data, handle);
    finished = true;

    await db
      .update(jobs)
      .set({
        status: 'done',
        progress: 100,
        result: result ?? null,
        errorCode: null,
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')));

    logEvent('info', 'job.done', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      ms: Date.now() - startedAt,
    });
  } catch (error) {
    finished = true;
    const errorCode = isAppError(error) ? error.code : 'internal';

    const failed = await db
      .update(jobs)
      .set({
        status: 'failed',
        errorCode,
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, job.id), eq(jobs.status, 'running')))
      .returning({ id: jobs.id });

    logEvent('error', 'job.failed', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      errorCode,
      ms: Date.now() - startedAt,
    });
    if (failed.length > 0) await notifyJobFailed(job.id);
  } finally {
    finished = true;
    clearInterval(heartbeatTimer);
  }
}

export type JobRunnerOptions = {
  db?: Db;
  maxConcurrency?: number;
  pollIntervalMs?: number;
  heartbeatIntervalMs?: number;
  staleAfterMs?: number;
};

export type JobRunner = {
  start(): void;
  stop(): Promise<void>;
  tick(): Promise<void>;
  activeCount(): number;
  isRunning(): boolean;
};

export function createJobRunner(opts: JobRunnerOptions = {}): JobRunner {
  const maxConcurrency = opts.maxConcurrency ?? JOB_MAX_CONCURRENCY;
  const pollIntervalMs = opts.pollIntervalMs ?? JOB_POLL_INTERVAL_MS;
  const heartbeatIntervalMs =
    opts.heartbeatIntervalMs ?? JOB_HEARTBEAT_INTERVAL_MS;
  const staleAfterMs = opts.staleAfterMs ?? JOB_STALE_AFTER_MS;

  let running = false;
  let timer: ReturnType<typeof setInterval> | null = null;
  let unsubscribeEnqueue: (() => void) | null = null;
  let claimingCount = 0;
  const inFlight = new Set<Promise<void>>();

  async function resolveDb(): Promise<Db> {
    return opts.db ?? getDb();
  }

  async function pump(): Promise<void> {
    if (!running) {
      return;
    }

    let db: Db;
    try {
      db = await resolveDb();
    } catch {
      logEvent('error', 'job_runner.db_error');
      return;
    }

    while (running && inFlight.size + claimingCount < maxConcurrency) {
      claimingCount += 1;
      let claimed: ClaimedJobRow | null = null;
      try {
        claimed = await claimNextQueuedJob(db);
      } catch {
        logEvent('error', 'job_runner.claim_error');
        return;
      } finally {
        claimingCount -= 1;
      }

      if (!claimed) {
        return;
      }

      const job = claimed;
      const task = executeClaimedJob(db, job, heartbeatIntervalMs).finally(
        () => {
          inFlight.delete(task);
          if (running) {
            void pump();
          }
        },
      );
      inFlight.add(task);
    }
  }

  async function tick(): Promise<void> {
    if (!running) {
      return;
    }
    try {
      const db = await resolveDb();
      await reclaimStaleJobs(db, { staleAfterMs });
    } catch {
      logEvent('error', 'job_runner.reclaim_error');
      return;
    }
    await pump();
  }

  return {
    start(): void {
      if (running) {
        return;
      }
      running = true;
      unsubscribeEnqueue = onJobEnqueued(() => {
        if (running) {
          void pump();
        }
      });
      timer = setInterval(() => {
        void tick();
      }, pollIntervalMs);
      timer.unref?.();
      void tick();
    },

    async stop(): Promise<void> {
      if (!running) {
        return;
      }
      running = false;
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
      if (unsubscribeEnqueue !== null) {
        unsubscribeEnqueue();
        unsubscribeEnqueue = null;
      }
      if (inFlight.size > 0) {
        await Promise.allSettled(Array.from(inFlight));
      }
    },

    tick,

    activeCount(): number {
      return inFlight.size;
    },

    isRunning(): boolean {
      return running;
    },
  };
}

export async function runPendingJobsForTests(opts?: {
  db?: Db;
  maxJobs?: number;
  staleAfterMs?: number;
  now?: Date;
  heartbeatIntervalMs?: number;
}): Promise<number> {
  const db = opts?.db ?? (await getDb());
  const maxJobs = opts?.maxJobs ?? 100;
  const heartbeatIntervalMs =
    opts?.heartbeatIntervalMs ?? JOB_HEARTBEAT_INTERVAL_MS;

  await reclaimStaleJobs(db, {
    staleAfterMs: opts?.staleAfterMs,
    now: opts?.now,
  });

  let processed = 0;
  while (processed < maxJobs) {
    const claimed = await claimNextQueuedJob(db);
    if (!claimed) {
      break;
    }
    await executeClaimedJob(db, claimed, heartbeatIntervalMs);
    processed += 1;
  }

  return processed;
}
