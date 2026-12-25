import 'server-only';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { ZodError, type ZodType } from 'zod';
import arErrors from '../../messages/ar/errors.json' with { type: 'json' };
import enErrors from '../../messages/en/errors.json' with { type: 'json' };
import type { LocaleCode } from '@/db/schema';
import { getEnv } from '@/lib/env';
import { AppError, isAppError, type ErrorCode } from '@/lib/errors';
import {
  getSessionUserFromHeaders,
  hasRequiredRole,
  type SessionUser,
} from './auth';

export const MAX_JSON_BODY_BYTES = 1024 * 1024;

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const ERROR_MESSAGES: Record<LocaleCode, Record<ErrorCode, string>> = {
  en: enErrors,
  ar: arErrors,
};

export type RouteAuth = 'public' | 'user' | 'reviewer' | 'admin';

export const API_ROUTE_AUTH = Symbol.for('sanad.apiRoute.auth');

export function getRouteAuth(
  handler: unknown,
): RouteAuth | undefined {
  if (typeof handler !== 'function' && typeof handler !== 'object') {
    return undefined;
  }
  if (handler === null) {
    return undefined;
  }
  const value = (handler as Record<symbol, unknown>)[API_ROUTE_AUTH];
  return value === 'public' ||
    value === 'user' ||
    value === 'reviewer' ||
    value === 'admin'
    ? value
    : undefined;
}

export type SessionUserForAuth<A extends RouteAuth> = A extends 'public'
  ? SessionUser | null
  : SessionUser;

export type ApiRouteOptions<
  A extends RouteAuth,
  B = undefined,
  Q = undefined,
> = {
  auth: A;
  body?: ZodType<B>;
  query?: ZodType<Q>;
  /** Optional session resolver override for unit tests. */
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

export type ApiRouteContext<
  A extends RouteAuth,
  B = undefined,
  Q = undefined,
> = {
  user: SessionUserForAuth<A>;
  body: B;
  query: Q;
  params: Record<string, string>;
  req: Request;
};

export type NextRouteParamsContext = {
  params?: Promise<Record<string, string | string[] | undefined>>;
};

export function resolveRequestLocale(
  req: Request,
  user: SessionUser | null = null,
): LocaleCode {
  if (user?.locale === 'ar' || user?.locale === 'en') {
    return user.locale;
  }

  const headerLocale = req.headers.get('x-locale')?.trim().toLowerCase();
  if (headerLocale === 'ar') {
    return 'ar';
  }
  return 'en';
}

export function getLocalizedErrorMessage(
  locale: LocaleCode,
  code: ErrorCode,
): string {
  return ERROR_MESSAGES[locale][code];
}

export function assertSameOrigin(req: Request): void {
  const method = req.method.toUpperCase();
  if (!MUTATING_METHODS.has(method)) {
    return;
  }

  const expectedOrigin = new URL(getEnv().APP_URL).origin;
  const origin = req.headers.get('origin');

  if (origin !== null && origin.trim().length > 0) {
    if (origin !== expectedOrigin) {
      throw new AppError('forbidden', 403);
    }
    return;
  }

  const secFetchSite = req.headers.get('sec-fetch-site');
  if (secFetchSite !== 'same-origin') {
    throw new AppError('forbidden', 403);
  }
}

function zodErrorToAppError(error: ZodError): AppError {
  const fields = error.issues.map((issue) => ({
    path: issue.path.map((segment) => String(segment)).join('.'),
    message: issue.message,
  }));
  return new AppError('bad_request', 400, { fields });
}

export async function readBoundedText(
  req: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES,
): Promise<string> {
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      throw new AppError('too_large', 413);
    }
  }

  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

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
            throw new AppError('too_large', 413);
          }
          chunks.push(value);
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

    return new TextDecoder('utf-8').decode(combined);
  }

  const buffer = await req.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    throw new AppError('too_large', 413);
  }
  return new TextDecoder('utf-8').decode(buffer);
}

function extractQueryObject(req: Request): Record<string, string | string[]> {
  const url = new URL(req.url);
  const result: Record<string, string | string[]> = {};

  for (const [key, value] of url.searchParams.entries()) {
    const existing = result[key];
    if (existing === undefined) {
      result[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      result[key] = [existing, value];
    }
  }

  return result;
}

async function normalizeParams(
  context?: NextRouteParamsContext,
): Promise<Record<string, string>> {
  if (!context?.params) {
    return {};
  }

  const resolved = await context.params;
  const normalized: Record<string, string> = {};

  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'string') {
      normalized[key] = value;
    } else if (Array.isArray(value)) {
      normalized[key] = value.join('/');
    }
  }

  return normalized;
}

function buildErrorResponse(
  locale: LocaleCode,
  code: ErrorCode,
  status: number,
  details?: unknown,
): Response {
  const message = getLocalizedErrorMessage(locale, code);
  const body =
    details !== undefined
      ? { error: { code, message, details } }
      : { error: { code, message } };
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export function apiRoute<
  A extends RouteAuth,
  B = undefined,
  Q = undefined,
>(
  opts: ApiRouteOptions<A, B, Q>,
  handler: (ctx: ApiRouteContext<A, B, Q>) => Promise<unknown | Response>,
): (req: Request, context?: NextRouteParamsContext) => Promise<Response> {
  const routeHandler = async function routeHandler(
    req: Request,
    context?: NextRouteParamsContext,
  ): Promise<Response> {
    let locale: LocaleCode = resolveRequestLocale(req, null);

    try {
      assertSameOrigin(req);

      const sessionResolver =
        opts.getSession ?? ((r: Request) => getSessionUserFromHeaders(r.headers));
      const user = await sessionResolver(req);
      locale = resolveRequestLocale(req, user);

      if (opts.auth !== 'public') {
        if (!user) {
          throw new AppError('unauthorized', 401);
        }
        if (!hasRequiredRole(user.role, opts.auth)) {
          throw new AppError('forbidden', 403);
        }
      }

      const params = await normalizeParams(context);

      let parsedQuery = undefined as Q;
      if (opts.query) {
        const rawQuery = extractQueryObject(req);
        const queryResult = opts.query.safeParse(rawQuery);
        if (!queryResult.success) {
          throw zodErrorToAppError(queryResult.error);
        }
        parsedQuery = queryResult.data;
      }

      let parsedBody = undefined as B;
      if (opts.body) {
        const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
        let jsonValue: unknown;
        try {
          jsonValue = rawText.length > 0 ? JSON.parse(rawText) : undefined;
        } catch {
          throw new AppError('bad_request', 400);
        }

        const bodyResult = opts.body.safeParse(jsonValue);
        if (!bodyResult.success) {
          throw zodErrorToAppError(bodyResult.error);
        }
        parsedBody = bodyResult.data;
      }

      const result = await handler({
        user: user as SessionUserForAuth<A>,
        body: parsedBody,
        query: parsedQuery,
        params,
        req,
      });

      if (result instanceof Response) {
        if (result.headers.has('Cache-Control')) {
          return result;
        }
        const headers = new Headers(result.headers);
        headers.set('Cache-Control', 'private, no-store');
        return new Response(result.body, {
          status: result.status,
          statusText: result.statusText,
          headers,
        });
      }

      return NextResponse.json(result, {
        headers: { 'Cache-Control': 'private, no-store' },
      });
    } catch (error) {
      if (error instanceof ZodError) {
        const badRequest = zodErrorToAppError(error);
        return buildErrorResponse(
          locale,
          badRequest.code,
          badRequest.status,
          badRequest.details,
        );
      }

      if (isAppError(error)) {
        return buildErrorResponse(
          locale,
          error.code,
          error.status,
          error.details,
        );
      }

      const reference = crypto.randomUUID();
      const errorName = error instanceof Error ? error.name : 'UnknownError';
      console.error(`[api:${reference}]`, errorName);
      return buildErrorResponse(locale, 'internal', 500, { reference });
    }
  };

  Object.defineProperty(routeHandler, API_ROUTE_AUTH, {
    value: opts.auth,
    enumerable: false,
    configurable: false,
    writable: false,
  });

  return routeHandler;
}
