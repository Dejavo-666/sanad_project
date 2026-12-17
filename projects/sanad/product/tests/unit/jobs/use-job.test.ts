import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createJobPoller,
  getJobPollDelayMs,
  JOB_FAST_POLL_INTERVAL_MS,
  JOB_SLOW_POLL_AFTER_MS,
  JOB_SLOW_POLL_INTERVAL_MS,
  type UseJobState,
} from '@/lib/use-job';

describe('useJob poller', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('switches polling interval from 1s to 3s after 20s', () => {
    expect(getJobPollDelayMs(0)).toBe(JOB_FAST_POLL_INTERVAL_MS);
    expect(getJobPollDelayMs(19_999)).toBe(1_000);
    expect(getJobPollDelayMs(JOB_SLOW_POLL_AFTER_MS)).toBe(
      JOB_SLOW_POLL_INTERVAL_MS,
    );
    expect(getJobPollDelayMs(45_000)).toBe(3_000);
  });

  it('pauses in a hidden tab, resumes when visible, and stops once finished', async () => {
    vi.useFakeTimers();

    let hidden = false;
    let onVisibilityChange = null as (() => void) | null;
    const updates: UseJobState<unknown>[] = [];
    let pollCount = 0;

    const fetchMock = vi.fn<typeof fetch>(async () => {
      pollCount += 1;
      const body =
        pollCount === 1
          ? {
              id: 'job-1',
              type: 'test',
              status: 'running',
              progress: 30,
              stageKey: 'reading',
              result: null,
              errorCode: null,
            }
          : {
              id: 'job-1',
              type: 'test',
              status: 'done',
              progress: 100,
              stageKey: 'done',
              result: { answer: 'ok' },
              errorCode: null,
            };

      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    const poller = createJobPoller('job-1', {
      onUpdate(state) {
        updates.push(state);
      },
      fetchImpl: fetchMock,
      now: () => Date.now(),
      isHidden: () => hidden,
      subscribeVisibility(cb) {
        onVisibilityChange = cb;
        return () => {
          onVisibilityChange = null;
        };
      },
    });

    // Wait for initial immediate poll
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(updates[0]).toEqual({
      status: 'running',
      progress: 30,
      stage: 'reading',
      result: null,
      error: null,
    });

    // Hide the tab -> polling must pause
    hidden = true;
    onVisibilityChange?.();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Show the tab again -> resumes immediately and finishes
    hidden = false;
    onVisibilityChange?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(updates[1]).toEqual({
      status: 'done',
      progress: 100,
      stage: 'done',
      result: { answer: 'ok' },
      error: null,
    });

    // Must stop polling once finished
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    poller.stop();
  });

  it('polls every 1s before 20s and every 3s after 20s', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          id: 'job-slow',
          type: 'test',
          status: 'running',
          progress: 10,
          stageKey: 'working',
          result: null,
          errorCode: null,
        }),
        {
          status: 200,
          headers: { 'content-type': 'application/json' },
        },
      ),
    );

    const poller = createJobPoller('job-slow', {
      onUpdate() {},
      fetchImpl: fetchMock,
      now: () => Date.now(),
      isHidden: () => false,
      subscribeVisibility: () => () => {},
    });

    // t = 0: initial poll (call 1)
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // t = 2s: +2 polls at 1s interval (calls 2, 3)
    await vi.advanceTimersByTimeAsync(2_000);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // Advance past 20s mark (t = 20s -> 18 more 1s polls = 21 total)
    await vi.advanceTimersByTimeAsync(18_000);
    const countAt20s = fetchMock.mock.calls.length;
    expect(countAt20s).toBe(21);

    // Over the next 6s after 20s, polls happen every 3s -> only +2 polls!
    await vi.advanceTimersByTimeAsync(6_000);
    expect(fetchMock).toHaveBeenCalledTimes(countAt20s + 2);

    poller.stop();
  });
});
