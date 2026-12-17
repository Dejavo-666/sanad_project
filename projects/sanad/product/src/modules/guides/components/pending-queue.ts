'use client';

import { useCallback, useEffect, useState } from 'react';

export type PendingMutationKind = 'progress' | 'checklist' | 'stopped';

export type PendingMutation = {
  id: string;
  projectId: string;
  kind: PendingMutationKind;
  url: string;
  method: 'PUT' | 'POST';
  body: Record<string, unknown>;
  createdAt: string;
  attempts: number;
  sentOnce?: boolean;
};

export type PendingQueueSettledEvent = {
  mutation: PendingMutation;
  ok: boolean;
  status?: number;
  payload?: unknown;
};

type PendingStore = {
  queue: PendingMutation[];
  loaded: boolean;
  processing: boolean;
  nextAttemptAt: Map<string, number>;
  timers: Set<ReturnType<typeof setTimeout>>;
  listeners: Set<() => void>;
  eventListeners: Set<(event: PendingQueueSettledEvent) => void>;
};

export const MAX_PENDING_RETRIES = 5;
const RETRY_DELAYS_MS = [400, 800, 1500, 2500, 4000] as const;
const STORAGE_PREFIX = 'sanad.workspace.pending.v1:';

const stores = new Map<string, PendingStore>();

function storageKey(projectId: string): string {
  return `${STORAGE_PREFIX}${projectId}`;
}

function getStore(projectId: string): PendingStore {
  let store = stores.get(projectId);
  if (!store) {
    store = {
      queue: [],
      loaded: false,
      processing: false,
      nextAttemptAt: new Map(),
      timers: new Set(),
      listeners: new Set(),
      eventListeners: new Set(),
    };
    stores.set(projectId, store);
  }
  return store;
}

function isPendingMutation(value: unknown): value is PendingMutation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.projectId === 'string' &&
    (entry.kind === 'progress' ||
      entry.kind === 'checklist' ||
      entry.kind === 'stopped') &&
    typeof entry.url === 'string' &&
    (entry.method === 'PUT' || entry.method === 'POST') &&
    typeof entry.body === 'object' &&
    entry.body !== null &&
    !Array.isArray(entry.body) &&
    typeof entry.createdAt === 'string' &&
    typeof entry.attempts === 'number'
  );
}

function loadStore(projectId: string): PendingStore {
  const store = getStore(projectId);
  if (store.loaded) {
    return store;
  }
  store.loaded = true;
  if (typeof window === 'undefined') {
    return store;
  }
  try {
    const raw = window.localStorage.getItem(storageKey(projectId));
    if (!raw) {
      return store;
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      store.queue = parsed
        .filter(isPendingMutation)
        .filter((item) => item.projectId === projectId)
        .map((item) => ({
          ...item,
          attempts: Number.isFinite(item.attempts) ? Math.max(0, item.attempts) : 0,
          sentOnce: true,
        }));
    }
  } catch {
    store.queue = [];
  }
  return store;
}

function persist(projectId: string, store: PendingStore): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    if (store.queue.length === 0) {
      window.localStorage.removeItem(storageKey(projectId));
    } else {
      window.localStorage.setItem(
        storageKey(projectId),
        JSON.stringify(store.queue),
      );
    }
  } catch {
    // Storage may be unavailable in private mode; keep the in-memory queue.
  }
}

function notify(store: PendingStore): void {
  for (const listener of [...store.listeners]) {
    try {
      listener();
    } catch {
      // A listener error must not stop the queue.
    }
  }
}

function emitSettled(store: PendingStore, event: PendingQueueSettledEvent): void {
  for (const listener of [...store.eventListeners]) {
    try {
      listener(event);
    } catch {
      // Ignore listener errors.
    }
  }
}

function removeMutation(store: PendingStore, id: string): void {
  store.queue = store.queue.filter((item) => item.id !== id);
  store.nextAttemptAt.delete(id);
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pending-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

type AttemptResult = {
  ok: boolean;
  retryable: boolean;
  status?: number;
  payload?: unknown;
};

async function attemptMutation(mutation: PendingMutation): Promise<AttemptResult> {
  try {
    const response = await fetch(mutation.url, {
      method: mutation.method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...mutation.body,
        ...(mutation.sentOnce ? { clientUpdatedAt: mutation.createdAt } : {}),
      }),
    });
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (response.ok) {
      return { ok: true, retryable: false, status: response.status, payload };
    }
    if (response.status >= 500 || response.status === 429) {
      return { ok: false, retryable: true, status: response.status, payload };
    }
    return { ok: false, retryable: false, status: response.status, payload };
  } catch {
    return { ok: false, retryable: true };
  }
}

async function processQueue(projectId: string): Promise<void> {
  const store = loadStore(projectId);
  if (store.processing) {
    return;
  }
  store.processing = true;
  try {
    while (true) {
      const now = Date.now();
      const next = [...store.queue]
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .find((item) => (store.nextAttemptAt.get(item.id) ?? 0) <= now);
      if (!next) {
        break;
      }
      const result = await attemptMutation(next);
      if (result.ok) {
        removeMutation(store, next.id);
        persist(projectId, store);
        notify(store);
        emitSettled(store, {
          mutation: next,
          ok: true,
          status: result.status,
          payload: result.payload,
        });
        continue;
      }
      if (result.retryable) {
        next.attempts += 1;
        next.sentOnce = true;
        persist(projectId, store);
        notify(store);
        if (next.attempts <= MAX_PENDING_RETRIES) {
          const delay =
            RETRY_DELAYS_MS[
              Math.min(next.attempts - 1, RETRY_DELAYS_MS.length - 1)
            ] ?? 4000;
          store.nextAttemptAt.set(next.id, Date.now() + delay);
          const timer = setTimeout(() => {
            store.timers.delete(timer);
            void processQueue(projectId);
          }, delay);
          store.timers.add(timer);
        } else {
          store.nextAttemptAt.set(next.id, Number.MAX_SAFE_INTEGER);
        }
        continue;
      }
      removeMutation(store, next.id);
      persist(projectId, store);
      notify(store);
      emitSettled(store, {
        mutation: next,
        ok: false,
        status: result.status,
        payload: result.payload,
      });
    }
  } finally {
    store.processing = false;
  }
}

export function enqueuePendingMutation(
  projectId: string,
  input: {
    kind: PendingMutationKind;
    url: string;
    method?: 'PUT' | 'POST';
    body: Record<string, unknown>;
  },
): PendingMutation {
  const store = loadStore(projectId);
  const mutation: PendingMutation = {
    id: makeId(),
    projectId,
    kind: input.kind,
    url: input.url,
    method: input.method ?? 'PUT',
    body: input.body,
    createdAt: new Date().toISOString(),
    attempts: 0,
    sentOnce: false,
  };
  store.queue = [...store.queue, mutation];
  persist(projectId, store);
  notify(store);
  void processQueue(projectId);
  return mutation;
}

export function retryPendingNow(projectId: string): void {
  const store = loadStore(projectId);
  if (store.queue.length === 0) {
    return;
  }
  for (const timer of store.timers) {
    clearTimeout(timer);
  }
  store.timers.clear();
  for (const mutation of store.queue) {
    mutation.attempts = 0;
    store.nextAttemptAt.set(mutation.id, 0);
  }
  persist(projectId, store);
  notify(store);
  void processQueue(projectId);
}

export function getPendingMutations(projectId: string): PendingMutation[] {
  return [...loadStore(projectId).queue];
}

export function subscribePending(
  projectId: string,
  listener: () => void,
): () => void {
  const store = loadStore(projectId);
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
}

export function subscribeQueueEvents(
  projectId: string,
  listener: (event: PendingQueueSettledEvent) => void,
): () => void {
  const store = loadStore(projectId);
  store.eventListeners.add(listener);
  return () => {
    store.eventListeners.delete(listener);
  };
}

export function usePendingQueue(projectId: string): {
  pending: PendingMutation[];
  hydrated: boolean;
  enqueue: (input: {
    kind: PendingMutationKind;
    url: string;
    method?: 'PUT' | 'POST';
    body: Record<string, unknown>;
  }) => PendingMutation;
  retryNow: () => void;
} {
  const [pending, setPending] = useState<PendingMutation[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const store = loadStore(projectId);
    const sync = () => {
      if (active) {
        setPending([...store.queue]);
      }
    };
    let unsubscribe = () => {};
    const onOnline = () => retryPendingNow(projectId);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        retryPendingNow(projectId);
      }
    };
    const timer = window.setTimeout(() => {
      if (!active) {
        return;
      }
      sync();
      setHydrated(true);
      unsubscribe = subscribePending(projectId, sync);
      window.addEventListener('online', onOnline);
      document.addEventListener('visibilitychange', onVisibility);
      if (store.queue.length > 0) {
        void processQueue(projectId);
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [projectId]);

  const enqueue = useCallback(
    (input: {
      kind: PendingMutationKind;
      url: string;
      method?: 'PUT' | 'POST';
      body: Record<string, unknown>;
    }) => enqueuePendingMutation(projectId, input),
    [projectId],
  );
  const retryNow = useCallback(() => retryPendingNow(projectId), [projectId]);

  return { pending, hydrated, enqueue, retryNow };
}
