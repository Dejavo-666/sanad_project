import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { maskResultPersonalData } from './normalize';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import type { Storage } from '@/server/storage';
import './jobs';
import {
  addMeasurementFromBody,
  confirmIdentification,
  deleteMeasurement,
  getIdentificationProjectState,
  listMeasurements,
  startIdentification,
  type MeasurementServiceOptions,
} from './service';
import {
  confirmIdentificationBodySchema,
  identifyBodySchema,
  measurementCreateSchema,
  measurementDeleteBodySchema,
} from './types';

export type IdentificationRouteDeps = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireParam(params: Record<string, string>, key: string): string {
  const value = params[key]?.trim();
  if (!value) {
    throw new AppError('not_found', 404);
  }
  return value;
}

export function createProjectIdentifyPostRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: identifyBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      const result = await startIdentification(
        user.id,
        requireParam(params, 'id'),
        {
          text: body?.text,
          uploadIds: body?.uploadIds,
          locale,
        },
        { db: deps.db, storage: deps.storage, ai: deps.ai },
      );
      return NextResponse.json(result, { status: 202 });
    },
  );
}

export function createProjectIdentifyGetRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const locale = resolveRequestLocale(req, user);
      const state = await getIdentificationProjectState(
        user.id,
        requireParam(params, 'id'),
        { db: deps.db, locale },
      );
      return {
        latest: state.latest
          ? {
              ...state.latest,
              result: maskResultPersonalData(state.latest.result),
            }
          : null,
        versions: state.versions,
        measurements: state.measurements,
        confirmedId: state.confirmedId,
      };
    },
  );
}

export function createIdentificationConfirmPostRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: confirmIdentificationBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const confirmed = await confirmIdentification(
        user.id,
        requireParam(params, 'id'),
        requireParam(params, 'iid'),
        body ?? {},
        { db: deps.db },
      );
      // Like the GET route, never send a full serial number or VIN back.
      const identification = {
        ...confirmed.identification,
        result: maskResultPersonalData(confirmed.identification.result),
      };
      return { ...confirmed, result: identification.result, identification };
    },
  );
}

export function createMeasurementsGetRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const locale = resolveRequestLocale(req, user);
      const measurements = await listMeasurements(
        user.id,
        requireParam(params, 'id'),
        { db: deps.db, locale },
      );
      return { measurements };
    },
  );
}

export function createMeasurementsPostRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: measurementCreateSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      const measurement = await addMeasurementFromBody(
        user.id,
        requireParam(params, 'id'),
        body,
        { db: deps.db, locale },
      );
      return NextResponse.json({ measurement }, { status: 201 });
    },
  );
}

export function createMeasurementsDeleteRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: measurementDeleteBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const projectId = requireParam(params, 'id');
      const url = new URL(req.url);
      const id =
        body?.id?.trim() ||
        body?.measurementId?.trim() ||
        url.searchParams.get('id')?.trim() ||
        url.searchParams.get('measurementId')?.trim() ||
        '';
      if (!id) {
        throw new AppError('bad_request', 400, {
          detail: 'measurement_id_required',
        });
      }
      return deleteMeasurement(user.id, projectId, id, { db: deps.db });
    },
  );
}

export function createMeasurementDeleteRoute(
  deps: IdentificationRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const projectId = requireParam(params, 'id');
      const measurementId =
        params.mid?.trim() || params.measurementId?.trim() || '';
      if (!measurementId) {
        throw new AppError('not_found', 404);
      }
      return deleteMeasurement(user.id, projectId, measurementId, {
        db: deps.db,
      });
    },
  );
}

export const createProjectIdentifyRoute = createProjectIdentifyPostRoute;
export const createIdentificationConfirmRoute =
  createIdentificationConfirmPostRoute;
export const createMeasurementListRoute = createMeasurementsGetRoute;
export const createMeasurementCreateRoute = createMeasurementsPostRoute;
export const createMeasurementRemoveRoute = createMeasurementsDeleteRoute;

export type { MeasurementServiceOptions };
