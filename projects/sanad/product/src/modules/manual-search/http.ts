import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import './jobs';
import {
  getLatestManualSearch,
  startManualSearch,
} from './service';
import { manualSearchStartBodySchema } from './types';

export type ManualSearchRouteDeps = {
  db?: Db;
  ai?: Ai;
  now?: Date;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export function createManualSearchGetRoute(
  deps: ManualSearchRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const search = await getLatestManualSearch(
        user.id,
        requireProjectId(params),
        { db: deps.db, now: deps.now },
      );
      return { search };
    },
  );
}

export function createManualSearchPostRoute(
  deps: ManualSearchRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: manualSearchStartBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params }) => {
      const result = await startManualSearch(
        user.id,
        requireProjectId(params),
        { db: deps.db, ai: deps.ai, now: deps.now },
      );
      return NextResponse.json(result, {
        status: result.cached ? 200 : 202,
      });
    },
  );
}

export const createProjectManualSearchGetRoute = createManualSearchGetRoute;
export const createProjectManualSearchPostRoute = createManualSearchPostRoute;
export const createProjectManualSearchRoute = createManualSearchPostRoute;
