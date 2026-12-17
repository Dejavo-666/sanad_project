import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import type { Storage } from '@/server/storage';
import { exportProjectData } from './export';
import {
  completeProject,
  deleteRecord,
  getRecord,
  listMaintenanceReminders,
  setMaintenanceReminder,
  setProjectPhotoRole,
  startFromRecord,
  updateRecord,
} from './service';
import { findSimilar } from './similar';
import {
  completeProjectBodySchema,
  maintenanceReminderPutBodySchema,
  PHOTO_ROLES,
  photoRoleEntrySchema,
  recordUpdateBodySchema,
  similarBodySchema,
  startFromRecordBodySchema,
} from './types';

export type RecordsRouteDeps = {
  db?: Db;
  ai?: Ai;
  storage?: Storage;
  now?: Date;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export function createCompleteProjectPostRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: completeProjectBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      return completeProject(user.id, requireId(params), body, {
        db: deps.db,
        ai: deps.ai,
        storage: deps.storage,
        now: deps.now,
      });
    },
  );
}

export function createProjectExportGetRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const id = requireId(params);
      const result = await exportProjectData(user.id, id, {
        db: deps.db,
        storage: deps.storage,
        now: deps.now,
      });
      return new Response(new Uint8Array(result.zip), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="project-${id}.zip"`,
          'Content-Length': String(result.zip.byteLength),
          'Cache-Control': 'no-store',
        },
      });
    },
  );
}

export function createRecordsSimilarPostRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: similarBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      const matches = await findSimilar(
        user.id,
        {
          text: body.text,
          product: body.product ?? null,
          categorySlug: body.categorySlug ?? null,
        },
        {
          db: deps.db,
          ai: deps.ai,
          excludeProjectId: body.excludeProjectId ?? null,
        },
      );
      return {
        results: matches,
        matches,
        own: matches.own,
        community: matches.community,
      };
    },
  );
}

export function createRecordGetRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const record = await getRecord(user.id, requireId(params), {
        db: deps.db,
      });
      return { record };
    },
  );
}

export function createRecordPatchRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: recordUpdateBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const record = await updateRecord(user.id, requireId(params), body, {
        db: deps.db,
        ai: deps.ai,
        now: deps.now,
      });
      return { record };
    },
  );
}

export function createRecordDeleteRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deleteRecord(user.id, requireId(params), {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

const photoRolePatchSchema = z
  .object({
    uploadId: z.string().trim().min(1).max(200).optional(),
    role: z.enum(PHOTO_ROLES).optional(),
    photoRoles: z
      .union([
        z.array(photoRoleEntrySchema).max(100),
        z.record(z.string(), z.enum(PHOTO_ROLES)),
      ])
      .optional(),
  })
  .strict();

export function createProjectPhotosPatchRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: photoRolePatchSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const id = requireId(params);
      const updates: Array<{ uploadId: string; role: (typeof PHOTO_ROLES)[number] }> = [];
      if (body.photoRoles) {
        if (Array.isArray(body.photoRoles)) {
          for (const entry of body.photoRoles) {
            const candidate: unknown =
              typeof entry === 'object' && entry !== null
                ? (entry as Record<string, unknown>).role ??
                  (entry as Record<string, unknown>).phase
                : undefined;
            const role =
              candidate === 'before' ||
              candidate === 'during' ||
              candidate === 'after'
                ? candidate
                : null;
            const uploadId =
              typeof entry.uploadId === 'string'
                ? entry.uploadId
                : typeof entry.id === 'string'
                  ? entry.id
                  : '';
            if (uploadId && role) {
              updates.push({ uploadId, role });
            }
          }
        } else {
          for (const [uploadId, role] of Object.entries(body.photoRoles)) {
            updates.push({ uploadId, role });
          }
        }
      }
      if (body.uploadId && body.role) {
        updates.push({ uploadId: body.uploadId, role: body.role });
      }
      if (updates.length === 0) {
        throw new AppError('bad_request', 400, { detail: 'missing_photo_role' });
      }
      const results = [];
      for (const update of updates) {
        results.push(
          await setProjectPhotoRole(user.id, id, update.uploadId, update.role, {
            db: deps.db,
            now: deps.now,
          }),
        );
      }
      return { updated: results.length, results };
    },
  );
}

export function createMaintenanceGetRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const reminders = await listMaintenanceReminders(
        user.id,
        requireId(params),
        { db: deps.db },
      );
      return { reminders };
    },
  );
}

export function createMaintenancePutRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: maintenanceReminderPutBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const reminder = await setMaintenanceReminder(
        user.id,
        requireId(params),
        body,
        { db: deps.db, now: deps.now },
      );
      return { reminder };
    },
  );
}

export function createStartFromRecordPostRoute(deps: RecordsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: startFromRecordBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const project = await startFromRecord(
        user.id,
        requireId(params),
        body ?? undefined,
        { db: deps.db, ai: deps.ai, now: deps.now },
      );
      return NextResponse.json({ project }, { status: 201 });
    },
  );
}
