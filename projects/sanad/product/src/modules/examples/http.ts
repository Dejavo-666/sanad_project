import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import { startExample } from './service';

export type ExamplesRouteDeps = {
  db?: Db;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

const startExampleBodySchema = z
  .object({ locale: z.enum(['en', 'ar']).optional() })
  .strict()
  .optional();

// "Try an example" starts the project from the saved example on the server,
// so the browser sends only the example's key and the page language.
export function createStartExamplePostRoute(deps: ExamplesRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: startExampleBodySchema, getSession: deps.getSession },
    async ({ user, params, body }) => {
      const key = params.key?.trim() ?? '';
      if (!key) {
        throw new AppError('not_found', 404);
      }
      const project = await startExample(user.id, key, {
        db: deps.db,
        ...(body?.locale ? { locale: body.locale } : {}),
      });
      return NextResponse.json(
        { project: { id: project.id } },
        { status: 201 },
      );
    },
  );
}
