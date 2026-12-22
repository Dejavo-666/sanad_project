import { createTestDb, type Db } from '@/db/client';
import type { Ai } from '@/server/ai';
import { setStorageForTests, type Storage } from '@/server/storage';
import { makeTempStorage } from '../../community/helpers';

export const cleanAi = {
  categories: [{ kind: 'none', severity: 0, quote: '', why: 'Nothing wrong.' }],
  technicalIssues: [],
  suggestion: '',
};

export function fakeAi(result: unknown, fail = false): Ai {
  return {
    generate: async () => {
      if (fail) throw new Error('provider unavailable');
      return result;
    },
  } as unknown as Ai;
}

export type CapturedPart = {
  kind: string;
  text?: string;
  mime?: string;
  data?: Buffer;
};

export type CapturedCall = {
  ctx: { userId: string | null; purpose: string };
  opts: {
    tier?: string;
    timeoutMs?: number;
    maxOutputTokens?: number;
    parts: CapturedPart[];
    schema?: unknown;
    system?: string;
  };
};

export function recordingAi(result: unknown): {
  ai: Ai;
  calls: CapturedCall[];
} {
  const calls: CapturedCall[] = [];
  const ai = {
    generate: async (
      ctx: CapturedCall['ctx'],
      opts: CapturedCall['opts'],
    ) => {
      calls.push({ ctx, opts });
      return result;
    },
  } as unknown as Ai;
  return { ai, calls };
}

export async function setupModerationTest(): Promise<{
  db: Db;
  storage: Storage;
  cleanup: () => Promise<void>;
}> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  return { db, storage: temp.storage, cleanup: temp.cleanup };
}
