import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import type { LocaleCode } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { buildContentDisposition } from '@/modules/uploads/service';
import { createAi, type Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import {
  apiRoute,
  getLocalizedErrorMessage,
  resolveRequestLocale,
} from '@/server/http';
import type { Storage } from '@/server/storage';
import type { SafeFetchOptions } from './fetcher';
import {
  deleteDocument,
  getDocument,
  getDocumentFileForOwner,
  getLocalizedDocumentErrorMessage,
  getPageText,
  ingestFromUrl,
  ingestUpload,
  linkDocument,
  listProjectDocuments,
  listUserDocuments,
  searchPassages,
  unlinkDocument,
  updateDocumentMetadata,
} from './service';
import {
  ingestDocumentBodySchema,
  projectDocumentLinkSchema,
  searchPassagesBodySchema,
  searchPassagesQuerySchema,
  updateDocumentBodySchema,
} from './types';

export type DocumentsRouteDeps = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  fetchOptions?: SafeFetchOptions;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireParamId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

function bufferToArrayBuffer(buf: Buffer): ArrayBuffer {
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  return copy.buffer;
}

function buildDocumentAppErrorResponse(
  locale: LocaleCode,
  error: AppError,
): Response {
  const specific = getLocalizedDocumentErrorMessage(
    locale,
    error.code,
    error.details,
  );
  const message = specific ?? getLocalizedErrorMessage(locale, error.code);
  const body =
    error.details !== undefined
      ? { error: { code: error.code, message, details: error.details } }
      : { error: { code: error.code, message } };
  return NextResponse.json(body, { status: error.status });
}

function toStringList(value: string | string[] | undefined): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }
  const arr = Array.isArray(value) ? value : value.split(',');
  const cleaned = arr.map((item) => item.trim()).filter((item) => item.length > 0);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function createDocumentsListGetRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const documents = await listUserDocuments(user.id, { db: deps.db });
      return { documents };
    },
  );
}

export function createDocumentsPostRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: ingestDocumentBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      try {
        const meta = {
          title: body.title ?? null,
          publisher: body.publisher ?? null,
          models: body.models,
          language: body.language ?? null,
          projectId: body.projectId ?? null,
          actorRole: user.role,
        };
        const serviceOpts = {
          db: deps.db,
          storage: deps.storage,
          ai: deps.ai,
          fetchOptions: deps.fetchOptions,
        };

        const result = body.uploadId
          ? await ingestUpload(user.id, body.uploadId, meta, serviceOpts)
          : await ingestFromUrl(user.id, body.url ?? '', meta, serviceOpts);

        return NextResponse.json(result, {
          status: result.deduplicated ? 200 : 201,
        });
      } catch (error) {
        if (isAppError(error)) {
          return buildDocumentAppErrorResponse(locale, error);
        }
        throw error;
      }
    },
  );
}

export function createDocumentByIdGetRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const id = requireParamId(params);
      const url = new URL(req.url);
      const pageParam = url.searchParams.get('page');

      const document = await getDocument(user.id, id, { db: deps.db });

      if (pageParam !== null) {
        const pageNum = Number.parseInt(pageParam, 10);
        if (!Number.isInteger(pageNum) || pageNum < 1) {
          throw new AppError('bad_request', 400);
        }
        const pageText = await getPageText(id, pageNum, {
          userId: user.id,
          db: deps.db,
        });
        return { document, page: pageNum, pageText };
      }

      return { document };
    },
  );
}

export function createDocumentByIdPatchRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: updateDocumentBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const document = await updateDocumentMetadata(
        user.id,
        requireParamId(params),
        body,
        { db: deps.db },
      );
      return { document };
    },
  );
}

export function createDocumentByIdDeleteRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deleteDocument(user.id, requireParamId(params), {
        db: deps.db,
        storage: deps.storage,
      });
    },
  );
}

export function createDocumentFileGetRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const id = requireParamId(params);
      const file = await getDocumentFileForOwner(user.id, id, {
        db: deps.db,
        storage: deps.storage,
      });

      const csp =
        file.mime === 'application/pdf'
          ? "frame-ancestors 'self'"
          : "sandbox; default-src 'none'";

      return new Response(bufferToArrayBuffer(file.data), {
        status: 200,
        headers: {
          'Content-Type': file.mime,
          'Content-Length': String(file.data.byteLength),
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': csp,
          'Cache-Control': 'private, max-age=3600',
          'Content-Disposition': buildContentDisposition('inline', file.fileName),
        },
      });
    },
  );
}

export function createDocumentsSearchPostRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: searchPassagesBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      const ai = deps.ai ?? (deps.db ? createAi({ db: deps.db }) : undefined);
      const passages = await searchPassages(
        user.id,
        {
          query: body.query,
          documentIds: body.documentIds,
          projectId: body.projectId,
          models: body.models,
          limit: body.limit,
        },
        { db: deps.db, ai },
      );
      return { passages };
    },
  );
}

export function createDocumentsSearchGetRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      query: searchPassagesQuerySchema,
      getSession: deps.getSession,
    },
    async ({ user, query }) => {
      const ai = deps.ai ?? (deps.db ? createAi({ db: deps.db }) : undefined);
      const passages = await searchPassages(
        user.id,
        {
          query: query.q,
          documentIds: toStringList(query.documentIds),
          projectId: query.projectId,
          models: toStringList(query.models),
          limit: query.limit,
        },
        { db: deps.db, ai },
      );
      return { passages };
    },
  );
}

export function createProjectDocumentsGetRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const documents = await listProjectDocuments(requireParamId(params), {
        userId: user.id,
        db: deps.db,
      });
      return { documents };
    },
  );
}

export function createProjectDocumentsPostRoute(deps: DocumentsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: projectDocumentLinkSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const projectId = requireParamId(params);
      await linkDocument(projectId, body.documentId, {
        userId: user.id,
        db: deps.db,
      });
      const documents = await listProjectDocuments(projectId, {
        userId: user.id,
        db: deps.db,
      });
      return { linked: true, documents };
    },
  );
}

export function createProjectDocumentsDeleteRoute(
  deps: DocumentsRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const projectId = requireParamId(params);
      const url = new URL(req.url);
      let documentId = url.searchParams.get('documentId')?.trim() ?? '';

      if (!documentId) {
        try {
          const parsed = projectDocumentLinkSchema.safeParse(await req.json());
          if (parsed.success) {
            documentId = parsed.data.documentId;
          }
        } catch {
          // Body may be empty when query parameter is used.
        }
      }

      if (!documentId) {
        throw new AppError('bad_request', 400);
      }

      await unlinkDocument(user.id, projectId, documentId, { db: deps.db });
      const documents = await listProjectDocuments(projectId, {
        userId: user.id,
        db: deps.db,
      });
      return { unlinked: true, documents };
    },
  );
}
