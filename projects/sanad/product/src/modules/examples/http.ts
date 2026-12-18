import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { SessionUser } from '@/server/auth';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import { startExample } from './service';

export type ExamplesRouteDeps = {
  db?: Db;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

const startExampleBodySchema = z
  .object({ locale: z.enum(['en', 'ar']).optional() })
  .strict()
  .optional();

export function createStartExamplePostRoute(deps: ExamplesRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: startExampleBodySchema, getSession: deps.getSession },
    async ({ user, params, body, req }) => {
      const key = params.key?.trim() ?? '';
      if (!key) {
        throw new AppError('not_found', 404);
      }
      const locale = body?.locale ?? resolveRequestLocale(req, user);
      const result = await startExample(user.id, key, locale, { db: deps.db });
      return NextResponse.json(
        { project: { id: result.project.id }, example: result.exampleKey },
        { status: 201 },
      );
    },
  );
}
