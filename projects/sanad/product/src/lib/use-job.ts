'use client';

import { useEffect, useState } from 'react';

export type JobPollStatus = 'queued' | 'running' | 'done' | 'failed';

export type UseJobState<T = unknown> = {
  status: JobPollStatus | null;
  progress: number;
  stage: string | null;
  result: T | null;
  error: string | null;
};

export const JOB_FAST_POLL_INTERVAL_MS = 1_000;
export const JOB_SLOW_POLL_INTERVAL_MS = 3_000;
export const JOB_SLOW_POLL_AFTER_MS = 20_000;
const MAX_CONSECUTIVE_TRANSIENT_ERRORS = 5;

export function getJobPollDelayMs(elapsedMs: number): number {
  return elapsedMs >= JOB_SLOW_POLL_AFTER_MS
    ? JOB_SLOW_POLL_INTERVAL_MS
    : JOB_FAST_POLL_INTERVAL_MS;
}

export function isTerminalJobStatus(status: JobPollStatus | null): boolean {
  return status === 'done' || status === 'failed';
}

type JobApiResponse = {
  id?: unknown;
  type?: unknown;
  status?: unknown;
  progress?: unknown;
  stageKey?: unknown;
  result?: unknown;
  errorCode?: unknown;
  error?: { code?: unknown };
};

function isJobPollStatus(value: unknown): value is JobPollStatus {
  return (
    value === 'queued' ||
    value === 'running' ||
    value === 'done' ||
    value === 'failed'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export type JobPollerOptions<T> = {
  onUpdate: (state: UseJobState<T>) => void;
  fetchImpl?: typeof fetch;
  now?: () => number;
  isHidden?: () => boolean;
  subscribeVisibility?: (onChange: () => void) => () => void;
};

export type JobPoller = {
  stop: () => void;
};

function defaultIsHidden(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'hidden';
}

function defaultSubscribeVisibility(onChange: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }
  document.addEventListener('visibilitychange', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
  };
}

export function createJobPoller<T = unknown>(
  id: string,
  options: JobPollerOptions<T>,
): JobPoller {
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const isHidden = options.isHidden ?? defaultIsHidden;
  const subscribeVisibility =
    options.subscribeVisibility ?? defaultSubscribeVisibility;

  const startedAt = now();
  let stopped = false;
  let finished = false;
  let inFlight = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let controller: AbortController | null = null;
  let consecutiveErrors = 0;

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function scheduleNext(): void {
    if (stopped || finished || isHidden()) {
      return;
    }
    clearTimer();
    const delay = getJobPollDelayMs(Math.max(0, now() - startedAt));
    timer = setTimeout(() => {
      timer = null;
      void pollOnce();
    }, delay);
  }

  async function pollOnce(): Promise<void> {
    if (stopped || finished || inFlight || isHidden()) {
      return;
    }

    inFlight = true;
    controller = new AbortController();

    try {
      const response = await fetchImpl(`/api/jobs/${encodeURIComponent(id)}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (stopped) {
        return;
      }

      let body: JobApiResponse | null = null;
      try {
        const parsed: unknown = await response.json();
        if (isRecord(parsed)) {
          body = parsed as JobApiResponse;
        }
      } catch {
        body = null;
      }

      if (!response.ok) {
        const errorCode =
          typeof body?.error?.code === 'string'
            ? body.error.code
            : response.status === 404
              ? 'not_found'
              : response.status === 401
                ? 'unauthorized'
                : response.status === 403
                  ? 'forbidden'
                  : 'internal';

        if (
          response.status === 400 ||
          response.status === 401 ||
          response.status === 403 ||
          response.status === 404
        ) {
          finished = true;
          options.onUpdate({
            status: 'failed',
            progress: 0,
            stage: null,
            result: null,
            error: errorCode,
          });
          return;
        }

        consecutiveErrors += 1;
        if (consecutiveErrors >= MAX_CONSECUTIVE_TRANSIENT_ERRORS) {
          finished = true;
          options.onUpdate({
            status: 'failed',
            progress: 0,
            stage: null,
            result: null,
            error: errorCode,
          });
          return;
        }
        return;
      }

      consecutiveErrors = 0;

      const status = isJobPollStatus(body?.status) ? body.status : 'queued';
      const progress =
        typeof body?.progress === 'number' && Number.isFinite(body.progress)
          ? Math.max(0, Math.min(100, Math.round(body.progress)))
          : 0;
      const stage = typeof body?.stageKey === 'string' ? body.stageKey : null;
      const result =
        body && 'result' in body && body.result !== undefined
          ? (body.result as T | null)
          : null;
      const error =
        typeof body?.errorCode === 'string' ? body.errorCode : null;

      if (isTerminalJobStatus(status)) {
        finished = true;
      }

      options.onUpdate({
        status,
        progress,
        stage,
        result,
        error,
      });
    } catch (error) {
      if (stopped) {
        return;
      }
      if (
        typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name?: unknown }).name === 'AbortError'
      ) {
        return;
      }
      consecutiveErrors += 1;
      if (consecutiveErrors >= MAX_CONSECUTIVE_TRANSIENT_ERRORS) {
        finished = true;
        options.onUpdate({
          status: 'failed',
          progress: 0,
          stage: null,
          result: null,
          error: 'internal',
        });
      }
    } finally {
      inFlight = false;
      controller = null;
      if (!stopped && !finished) {
        scheduleNext();
      }
    }
  }

  const unsubscribeVisibility = subscribeVisibility(() => {
    if (stopped || finished) {
      return;
    }
    if (isHidden()) {
      clearTimer();
    } else if (!inFlight) {
      clearTimer();
      void pollOnce();
    }
  });

  if (!isHidden()) {
    void pollOnce();
  }

  return {
    stop(): void {
      if (stopped) {
        return;
      }
      stopped = true;
      clearTimer();
      unsubscribeVisibility();
      if (controller !== null) {
        controller.abort();
        controller = null;
      }
    },
  };
}

type StoredJobState<T> = UseJobState<T> & {
  jobId: string | null;
};

export function useJob<T = unknown>(
  id: string | null | undefined,
): UseJobState<T> {
  const normalizedId = typeof id === 'string' && id.trim().length > 0 ? id : null;

  const [stored, setStored] = useState<StoredJobState<T>>({
    jobId: null,
    status: null,
    progress: 0,
    stage: null,
    result: null,
    error: null,
  });

  useEffect(() => {
    if (!normalizedId) {
      return undefined;
    }

    const poller = createJobPoller<T>(normalizedId, {
      onUpdate(next) {
        setStored({
          jobId: normalizedId,
          ...next,
        });
      },
    });

    return () => {
      poller.stop();
    };
  }, [normalizedId]);

  if (!normalizedId) {
    return {
      status: null,
      progress: 0,
      stage: null,
      result: null,
      error: null,
    };
  }

  if (stored.jobId !== normalizedId) {
    return {
      status: 'queued',
      progress: 0,
      stage: null,
      result: null,
      error: null,
    };
  }

  return {
    status: stored.status,
    progress: stored.progress,
    stage: stored.stage,
    result: stored.result,
    error: stored.error,
  };
}
