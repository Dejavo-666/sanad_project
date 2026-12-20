import 'server-only';
import type { Db } from '@/db/client';
import type { Ai, AiStatus } from '@/server/ai';
import type { Storage } from '@/server/storage';

export type SearchJobDeps = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  storage?: Storage;
  now?: Date;
};

const SEARCH_JOB_DEPS_KEY = '__sanadSearchJobDeps__' as const;

type GlobalWithSearchDeps = typeof globalThis & {
  [SEARCH_JOB_DEPS_KEY]?: SearchJobDeps | null;
};

export function setSearchJobDepsForTests(deps: SearchJobDeps | null): void {
  const store = globalThis as GlobalWithSearchDeps;
  store[SEARCH_JOB_DEPS_KEY] = deps;
}

export function getSearchJobDeps(): SearchJobDeps {
  const store = globalThis as GlobalWithSearchDeps;
  return store[SEARCH_JOB_DEPS_KEY] ?? {};
}
