import 'server-only';
import { NextResponse } from 'next/server';
import { getDb, type Db } from '@/db/client';
import type { LocaleCode } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { aiStatus } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import {
  apiRoute,
  getLocalizedErrorMessage,
  resolveRequestLocale,
} from '@/server/http';
import { readJob } from '@/server/jobs';
import { enforceRateLimit } from '@/server/rate-limit';
import { checkStorageRoom } from '@/modules/plans/service';
import { getStorage, type Storage } from '@/server/storage';
import {
  buildContentDisposition,
  createUpload,
  deleteUpload,
  getLocalizedUploadErrorMessage,
  getUploadRateLimitKey,
  getUploadRecordForAccess,
  parseByteRange,
  type UploadServiceOptions,
} from './service';
import { sniffFileType } from './sniff';
import {
  MAX_MULTIPART_REQUEST_BYTES,
  MAX_POSTER_BYTES,
  UPLOAD_LIMITS_BYTES,
  UPLOAD_RATE_LIMIT,
  UPLOAD_RATE_WINDOW_SECONDS,
  type UploadIntent,
  type UploadKind,
} from './types';

export type RouteTestDeps = {
  db?: Db;
  storage?: Storage;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

export function bufferToBodyInit(buf: Buffer): ArrayBuffer {
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  return copy.buffer;
}

const NON_VIDEO_MULTIPART_OVERHEAD_BYTES = 64 * 1024;
const MULTIPART_SNIFF_SCAN_LIMIT_BYTES = 64 * 1024;

function extractMultipartBoundary(contentType: string): string | null {
  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
  const boundary = match?.[1] ?? match?.[2] ?? null;
  return boundary && boundary.length > 0 ? boundary : null;
}

function concatPrefix(chunks: readonly Uint8Array[], limit: number): Uint8Array {
  let total = 0;
  for (const chunk of chunks) {
    total += chunk.byteLength;
    if (total >= limit) {
      total = limit;
      break;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    const remaining = total - offset;
    if (remaining <= 0) {
      break;
    }
    const slice =
      chunk.byteLength > remaining ? chunk.subarray(0, remaining) : chunk;
    out.set(slice, offset);
    offset += slice.byteLength;
  }
  return out;
}

function findSniffedFilePartInPrefix(
  prefix: Uint8Array,
  boundary: string,
): { bodyOffset: number; kind: UploadKind } | null {
  const marker = `--${boundary}`;
  const latin1 = Buffer.from(
    prefix.buffer,
    prefix.byteOffset,
    prefix.byteLength,
  ).toString('latin1');

  let searchFrom = 0;
  while (searchFrom < latin1.length) {
    const boundaryIdx = latin1.indexOf(marker, searchFrom);
    if (boundaryIdx === -1) {
      return null;
    }

    let partStart = boundaryIdx + marker.length;
    if (latin1.startsWith('--', partStart)) {
      return null;
    }
    if (latin1.startsWith('\r\n', partStart)) {
      partStart += 2;
    } else if (latin1.startsWith('\n', partStart)) {
      partStart += 1;
    } else {
      return null;
    }

    let headerEnd = latin1.indexOf('\r\n\r\n', partStart);
    let sepLen = 4;
    if (headerEnd === -1) {
      headerEnd = latin1.indexOf('\n\n', partStart);
      sepLen = 2;
    }
    if (headerEnd === -1) {
      return null;
    }

    const headerBlock = latin1.slice(partStart, headerEnd);
    const bodyStart = headerEnd + sepLen;
    const isFilePart =
      /content-disposition:[^\r\n]*;\s*name="file"(?:;|\s|$)/i.test(headerBlock);

    if (isFilePart) {
      const availableBody = prefix.byteLength - bodyStart;
      if (availableBody < 64) {
        return null;
      }
      const sample = prefix.subarray(
        bodyStart,
        Math.min(prefix.byteLength, bodyStart + 128),
      );
      const sniffed = sniffFileType(sample);
      if (!sniffed) {
        return null;
      }
      return { bodyOffset: bodyStart, kind: sniffed.kind };
    }

    searchFrom = bodyStart;
  }

  return null;
}

export async function readBoundedMultipartFormData(
  req: Request,
  maxBytes: number = MAX_MULTIPART_REQUEST_BYTES,
): Promise<FormData> {
  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    throw new AppError('bad_request', 400, { detail: 'missing_file' });
  }

  let parsedContentLength: number | null = null;
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength >= 0) {
      parsedContentLength = parsedLength;
      if (parsedLength > maxBytes) {
        throw new AppError('too_large', 413, {
          detail: 'file_too_large',
          maxBytes,
        });
      }
    }
  }

  const boundary = extractMultipartBoundary(contentType);

  let bodyBytes: Uint8Array<ArrayBuffer>;
  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    let sniffScanExhausted = false;
    let perTypeLimit: {
      kind: UploadKind;
      maxBytes: number;
      maxRequestBytes: number;
    } | null = null;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => {});
            throw new AppError('too_large', 413, {
              detail: 'file_too_large',
              maxBytes,
            });
          }
          chunks.push(value);

          if (!perTypeLimit && !sniffScanExhausted && boundary !== null) {
            if (totalBytes >= 64) {
              const prefix = concatPrefix(
                chunks,
                MULTIPART_SNIFF_SCAN_LIMIT_BYTES,
              );
              const detected = findSniffedFilePartInPrefix(prefix, boundary);
              if (detected) {
                const kindLimit = UPLOAD_LIMITS_BYTES[detected.kind];
                const overhead =
                  detected.kind === 'video'
                    ? MAX_POSTER_BYTES + NON_VIDEO_MULTIPART_OVERHEAD_BYTES
                    : NON_VIDEO_MULTIPART_OVERHEAD_BYTES;
                perTypeLimit = {
                  kind: detected.kind,
                  maxBytes: kindLimit,
                  maxRequestBytes: detected.bodyOffset + kindLimit + overhead,
                };
                if (
                  parsedContentLength !== null &&
                  parsedContentLength > perTypeLimit.maxRequestBytes
                ) {
                  await reader.cancel().catch(() => {});
                  throw new AppError('too_large', 413, {
                    detail: 'file_too_large',
                    kind: perTypeLimit.kind,
                    maxBytes: perTypeLimit.maxBytes,
                  });
                }
              } else if (totalBytes >= MULTIPART_SNIFF_SCAN_LIMIT_BYTES) {
                sniffScanExhausted = true;
              }
            }
          }

          if (perTypeLimit && totalBytes > perTypeLimit.maxRequestBytes) {
            await reader.cancel().catch(() => {});
            throw new AppError('too_large', 413, {
              detail: 'file_too_large',
              kind: perTypeLimit.kind,
              maxBytes: perTypeLimit.maxBytes,
            });
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    const combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    bodyBytes = combined;
  } else {
    const arr = await req.arrayBuffer();
    if (arr.byteLength > maxBytes) {
      throw new AppError('too_large', 413, {
        detail: 'file_too_large',
        maxBytes,
      });
    }
    bodyBytes = new Uint8Array(arr);
  }

  try {
    const synthetic = new Response(bodyBytes.buffer, {
      headers: { 'content-type': contentType },
    });
    return await synthetic.formData();
  } catch {
    throw new AppError('bad_request', 400, { detail: 'missing_file' });
  }
}

function isFileLike(value: unknown): value is Blob & { name?: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'arrayBuffer' in value &&
    typeof (value as { arrayBuffer?: unknown }).arrayBuffer === 'function'
  );
}

function buildUploadAppErrorResponse(
  locale: LocaleCode,
  error: AppError,
): Response {
  const specificMessage = getLocalizedUploadErrorMessage(
    locale,
    error.code,
    error.details,
  );
  const message =
    specificMessage ?? getLocalizedErrorMessage(locale, error.code);
  const body =
    error.details !== undefined
      ? { error: { code: error.code, message, details: error.details } }
      : { error: { code: error.code, message } };
  return NextResponse.json(body, { status: error.status });
}

export function createUploadsPostRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, req }) => {
      const locale = resolveRequestLocale(req, user);
      try {
        await enforceRateLimit(
          getUploadRateLimitKey(user.id),
          UPLOAD_RATE_LIMIT,
          UPLOAD_RATE_WINDOW_SECONDS,
          { db: deps.db },
        );

        const declaredLength = Number(req.headers.get('content-length'));
        if (Number.isFinite(declaredLength) && declaredLength > 0) {
          await checkStorageRoom(
            deps.db ?? (await getDb()),
            user.id,
            Math.max(0, declaredLength - NON_VIDEO_MULTIPART_OVERHEAD_BYTES),
            { storage: deps.storage },
          );
        }

        const formData = await readBoundedMultipartFormData(
          req,
          MAX_MULTIPART_REQUEST_BYTES,
        );

        const fileEntries = formData.getAll('file');
        if (fileEntries.length === 0) {
          throw new AppError('bad_request', 400, { detail: 'missing_file' });
        }
        if (fileEntries.length > 1) {
          throw new AppError('bad_request', 400, {
            detail: 'multiple_files_not_allowed',
          });
        }

        const fileEntry = fileEntries[0];
        if (!isFileLike(fileEntry)) {
          throw new AppError('bad_request', 400, { detail: 'missing_file' });
        }

        const rawIntent = formData.get('intent');
        const intent: UploadIntent | undefined =
          typeof rawIntent === 'string' &&
          rawIntent.trim().toLowerCase() === 'audio'
            ? 'audio'
            : undefined;

        const rawDuration = formData.get('durationS');
        let durationS: number | null = null;
        if (typeof rawDuration === 'string' && rawDuration.trim().length > 0) {
          const parsedDuration = Number(rawDuration);
          if (Number.isFinite(parsedDuration) && parsedDuration >= 0) {
            durationS = parsedDuration;
          }
        }

        let posterBuffer: Buffer | null = null;
        const posterEntry = formData.get('poster');
        if (posterEntry !== null && isFileLike(posterEntry)) {
          if (posterEntry.size > MAX_POSTER_BYTES) {
            throw new AppError('too_large', 413, {
              detail: 'file_too_large',
              kind: 'image',
              maxBytes: MAX_POSTER_BYTES,
            });
          }
          if (posterEntry.size > 0) {
            posterBuffer = Buffer.from(await posterEntry.arrayBuffer());
          }
        }

        const dataBuffer = Buffer.from(await fileEntry.arrayBuffer());
        const originalName =
          typeof fileEntry.name === 'string' && fileEntry.name.length > 0
            ? fileEntry.name
            : 'upload';

        const serviceOpts: UploadServiceOptions = {
          db: deps.db,
          storage: deps.storage,
        };

        const upload = await createUpload(
          {
            userId: user.id,
            data: dataBuffer,
            originalName,
            intent,
            poster: posterBuffer,
            durationS,
          },
          serviceOpts,
        );

        return NextResponse.json({ upload }, { status: 201 });
      } catch (error) {
        if (isAppError(error)) {
          return buildUploadAppErrorResponse(locale, error);
        }
        throw error;
      }
    },
  );
}

export function createUploadByIdGetRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const id = params.id?.trim();
      if (!id) {
        throw new AppError('not_found', 404);
      }

      const serviceOpts: UploadServiceOptions = {
        db: deps.db,
        storage: deps.storage,
      };
      const record = await getUploadRecordForAccess(user, id, serviceOpts);
      const storage = deps.storage ?? getStorage();

      const csp =
        record.mime === 'application/pdf'
          ? "frame-ancestors 'self'"
          : "sandbox; default-src 'none'";

      const baseHeaders: Record<string, string> = {
        'Content-Type': record.mime,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': csp,
        'Cache-Control': 'private, max-age=3600',
        'Content-Disposition': buildContentDisposition(
          'inline',
          record.originalName,
        ),
      };

      const supportsRange =
        record.kind === 'audio' || record.kind === 'video';
      const rangeHeader = req.headers.get('range');

      if (supportsRange) {
        baseHeaders['Accept-Ranges'] = 'bytes';
      }

      if (supportsRange && rangeHeader !== null) {
        const parsed = parseByteRange(rangeHeader, record.size);
        if (!parsed.ok) {
          return new Response(null, {
            status: 416,
            headers: {
              'Content-Range': `bytes */${record.size}`,
              'Accept-Ranges': 'bytes',
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'private, max-age=3600',
            },
          });
        }

        const slice = storage.getRange
          ? await storage.getRange(record.storageKey, parsed.start, parsed.end)
          : (await storage.get(record.storageKey)).subarray(
              parsed.start,
              parsed.end + 1,
            );

        return new Response(bufferToBodyInit(slice), {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Range': `bytes ${parsed.start}-${parsed.end}/${record.size}`,
            'Content-Length': String(slice.byteLength),
          },
        });
      }

      const data = await storage.get(record.storageKey);
      return new Response(bufferToBodyInit(data), {
        status: 200,
        headers: {
          ...baseHeaders,
          'Content-Length': String(data.byteLength),
        },
      });
    },
  );
}

export function createUploadByIdDeleteRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params, req }) => {
      const id = params.id?.trim();
      if (!id) {
        throw new AppError('not_found', 404);
      }

      const locale = resolveRequestLocale(req, user);
      try {
        return await deleteUpload(user.id, id, {
          db: deps.db,
          storage: deps.storage,
        });
      } catch (error) {
        if (isAppError(error)) {
          return buildUploadAppErrorResponse(locale, error);
        }
        throw error;
      }
    },
  );
}

export function createUploadThumbGetRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const id = params.id?.trim();
      if (!id) {
        throw new AppError('not_found', 404);
      }

      const serviceOpts: UploadServiceOptions = {
        db: deps.db,
        storage: deps.storage,
      };
      const record = await getUploadRecordForAccess(user, id, serviceOpts);
      if (!record.thumbKey) {
        throw new AppError('not_found', 404);
      }

      const storage = deps.storage ?? getStorage();
      const thumb = await storage.get(record.thumbKey);

      return new Response(bufferToBodyInit(thumb), {
        status: 200,
        headers: {
          'Content-Type': 'image/webp',
          'Content-Length': String(thumb.byteLength),
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "sandbox; default-src 'none'",
          'Cache-Control': 'private, max-age=3600',
          'Content-Disposition': buildContentDisposition(
            'inline',
            `${record.originalName}.webp`,
          ),
        },
      });
    },
  );
}

export function createJobByIdGetRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const id = params.id?.trim();
      if (!id) {
        throw new AppError('not_found', 404);
      }

      const snapshot = await readJob(user.id, id, { db: deps.db });
      return NextResponse.json(snapshot, {
        headers: {
          'Cache-Control': 'no-store',
        },
      });
    },
  );
}

export function createAiStatusGetRoute(deps: RouteTestDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async () => {
      return NextResponse.json(aiStatus(), {
        headers: {
          'Cache-Control': 'no-store',
        },
      });
    },
  );
}
