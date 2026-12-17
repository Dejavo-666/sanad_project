import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enqueuePendingMutation,
  getPendingMutations,
  MAX_PENDING_RETRIES,
  subscribeQueueEvents,
} from '@/modules/guides/components/pending-queue';

function makeStorage(): {
  data: Map<string, string>;
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
} {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => (data.has(key) ? (data.get(key) ?? null) : null),
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function storageKey(projectId: string): string {
  return `sanad.workspace.pending.v1:${projectId}`;
}

async function flushMicrotasks(): Promise<void> {
  for (let index = 0; index < 10; index += 1) {
    await Promise.resolve();
  }
}

describe('senior workspace pending queue edge cases', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('removes a pending change after the server confirms it and clears localStorage', async () => {
    const storage = makeStorage();
    vi.stubGlobal('window', { localStorage: storage });
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const projectId = 'senior-pending-success';
    const events: Array<{ ok: boolean; status?: number }> = [];
    const unsubscribe = subscribeQueueEvents(projectId, (event) => {
      events.push({ ok: event.ok, status: event.status });
    });

    try {
      enqueuePendingMutation(projectId, {
        kind: 'progress',
        url: '/api/projects/project-1/progress',
        method: 'PUT',
        body: { guideId: 'guide-1', stepKey: 'isolate_water', status: 'doing' },
      });
      expect(storage.getItem(storageKey(projectId))).toContain('isolate_water');

      await vi.waitFor(() => {
        expect(getPendingMutations(projectId)).toEqual([]);
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(url).toBe('/api/projects/project-1/progress');
      expect(init?.method).toBe('PUT');
      const sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
      expect(sent).toMatchObject({
        guideId: 'guide-1',
        stepKey: 'isolate_water',
        status: 'doing',
      });
      expect(storage.getItem(storageKey(projectId))).toBeNull();
      await vi.waitFor(() => {
        expect(events).toEqual([{ ok: true, status: 200 }]);
      });
    } finally {
      unsubscribe();
    }
  });

  it('retries a failed change up to five times and then keeps it in localStorage', async () => {
    vi.useFakeTimers();
    const storage = makeStorage();
    vi.stubGlobal('window', { localStorage: storage });
    const fetchMock = vi.fn<typeof fetch>(async () => {
      throw new TypeError('offline');
    });
    vi.stubGlobal('fetch', fetchMock);
    const projectId = 'senior-pending-retries';

    enqueuePendingMutation(projectId, {
      kind: 'progress',
      url: '/api/projects/project-1/progress',
      method: 'PUT',
      body: { guideId: 'guide-1', stepKey: 'isolate_water', status: 'doing' },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    for (const delay of [400, 800, 1500, 2500, 4000]) {
      await vi.advanceTimersByTimeAsync(delay);
      await flushMicrotasks();
    }

    expect(fetchMock).toHaveBeenCalledTimes(1 + MAX_PENDING_RETRIES);
    const pending = getPendingMutations(projectId);
    expect(pending).toHaveLength(1);
    expect(pending[0]?.attempts).toBe(MAX_PENDING_RETRIES + 1);
    expect(storage.getItem(storageKey(projectId))).toContain('isolate_water');

    await vi.advanceTimersByTimeAsync(60_000);
    await flushMicrotasks();
    expect(fetchMock).toHaveBeenCalledTimes(1 + MAX_PENDING_RETRIES);
  });

  it('drops a change the server refuses and reports it to queue listeners', async () => {
    const storage = makeStorage();
    vi.stubGlobal('window', { localStorage: storage });
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          error: {
            code: 'conflict',
            message: 'Earlier steps are open',
            details: { code: 'make_safe_cannot_be_skipped' },
          },
        }),
        {
          status: 409,
          headers: { 'content-type': 'application/json' },
        },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const projectId = 'senior-pending-refused';
    const events: Array<{ ok: boolean; status?: number }> = [];
    const unsubscribe = subscribeQueueEvents(projectId, (event) => {
      events.push({ ok: event.ok, status: event.status });
    });

    try {
      enqueuePendingMutation(projectId, {
        kind: 'progress',
        url: '/api/projects/project-1/progress',
        method: 'PUT',
        body: { guideId: 'guide-1', stepKey: 'isolate_water', status: 'skipped' },
      });
      await vi.waitFor(() => {
        expect(events).toEqual([{ ok: false, status: 409 }]);
      });
      expect(getPendingMutations(projectId)).toEqual([]);
      expect(storage.getItem(storageKey(projectId))).toBeNull();
    } finally {
      unsubscribe();
    }
  });
});
