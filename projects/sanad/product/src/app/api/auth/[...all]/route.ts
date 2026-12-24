import crypto from 'node:crypto';
import { toNextJsHandler } from 'better-auth/next-js';
import { eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import arAccounts from '../../../../../messages/ar/accounts.json' with { type: 'json' };
import enAccounts from '../../../../../messages/en/accounts.json' with { type: 'json' };
import { getDb } from '@/db/client';
import { user, userProfiles, type LocaleCode } from '@/db/schema';
import { isAppError, type ErrorCode } from '@/lib/errors';
import {
  handlePasswordResetRequest,
  isPasswordResetRequest,
} from '@/modules/accounts/password-reset-requests';
import {
  ADULT_CONFIRMED_INTERNAL_HEADER,
  getAuth,
} from '@/server/auth-instance';
import {
  assertSameOrigin,
  getLocalizedErrorMessage,
  MAX_JSON_BODY_BYTES,
  readBoundedText,
  resolveRequestLocale,
} from '@/server/http';
import { logEvent } from '@/server/log';
import {
  checkSignInRateLimit,
  checkSignUpRateLimit,
} from '@/server/rate-limit';

const AUTH_MESSAGES: Record<
  LocaleCode,
  { invalidCredentials: string; adultConfirmationRequired: string }
> = {
  en: {
    invalidCredentials: enAccounts.auth.invalidCredentials,
    adultConfirmationRequired: enAccounts.auth.adultConfirmationRequired,
  },
  ar: {
    invalidCredentials: arAccounts.auth.invalidCredentials,
    adultConfirmationRequired: arAccounts.auth.adultConfirmationRequired,
  },
};

function authErrorJson(
  status: number,
  code: ErrorCode,
  message: string,
  extraHeaders?: Record<string, string>,
): Response {
  return NextResponse.json(
    {
      code,
      message,
      error: {
        code,
        message,
      },
    },
    {
      status,
      headers: extraHeaders,
    },
  );
}

function parseJsonObject(rawText: string): Record<string, unknown> | null {
  if (rawText.trim().length === 0) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * A database error holds the values of its query, for example an email address
 * or the token of a reset link, so only its code goes to the log.
 */
function getSafeReason(error: unknown): string {
  const { code } = ((error as { cause?: unknown } | null)?.cause ?? {}) as {
    code?: unknown;
  };
  return typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code)
    ? `db_${code.toLowerCase()}`
    : 'unknown';
}

async function answer(
  locale: LocaleCode,
  handle: () => Promise<Response>,
): Promise<Response> {
  const logFailure = (reason: string) =>
    logEvent('error', 'auth.request_failed', {
      reference: crypto.randomUUID(),
      reason,
    });
  try {
    const response = await handle();
    if (response.status >= 500) {
      logFailure(`answered_${response.status}`);
    }
    return response;
  } catch (error) {
    if (!isAppError(error)) {
      logFailure(getSafeReason(error));
      return authErrorJson(
        500,
        'internal',
        getLocalizedErrorMessage(locale, 'internal'),
      );
    }
    const { retryAfterSeconds } = (error.details ?? {}) as {
      retryAfterSeconds?: number;
    };
    return authErrorJson(
      error.status,
      error.code,
      getLocalizedErrorMessage(locale, error.code),
      retryAfterSeconds
        ? { 'Retry-After': String(retryAfterSeconds) }
        : undefined,
    );
  }
}

export async function GET(req: Request): Promise<Response> {
  return answer(resolveRequestLocale(req, null), async () =>
    toNextJsHandler(await getAuth()).GET(req),
  );
}

export async function POST(req: Request): Promise<Response> {
  const locale = resolveRequestLocale(req, null);
  return answer(locale, () => handlePost(req, locale));
}

async function handlePost(
  req: Request,
  locale: LocaleCode,
): Promise<Response> {
  const pathname = new URL(req.url).pathname;

  assertSameOrigin(req);

  const auth = await getAuth();
  const handler = toNextJsHandler(auth);

  if (isPasswordResetRequest(req)) {
    return await handlePasswordResetRequest(req, handler.POST);
  }

  if (pathname.endsWith('/sign-up/email')) {
    const addressLimit = await checkSignUpRateLimit({
      headers: req.headers,
    });
    if (!addressLimit.allowed) {
      return authErrorJson(
        429,
        'rate_limited',
        getLocalizedErrorMessage(locale, 'rate_limited'),
        { 'Retry-After': String(addressLimit.retryAfterSeconds) },
      );
    }

    const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
    const parsed = parseJsonObject(rawText);
    if (!parsed) {
      return authErrorJson(
        400,
        'bad_request',
        getLocalizedErrorMessage(locale, 'bad_request'),
      );
    }

    if (parsed.adultConfirmed !== true) {
      return authErrorJson(
        400,
        'bad_request',
        AUTH_MESSAGES[locale].adultConfirmationRequired,
      );
    }

    const forwardedHeaders = new Headers(req.headers);
    forwardedHeaders.delete('content-length');
    forwardedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
    forwardedHeaders.set(ADULT_CONFIRMED_INTERNAL_HEADER, '1');

    const forwardedReq = new Request(req.url, {
      method: 'POST',
      headers: forwardedHeaders,
      body: rawText,
    });

    const response = await handler.POST(forwardedReq);

    if (response.ok && locale === 'ar' && typeof parsed.email === 'string') {
      const normalizedEmail = parsed.email.trim().toLowerCase();
      if (normalizedEmail.length > 0) {
        const db = await getDb();
        const [createdUser] = await db
          .select({ id: user.id })
          .from(user)
          .where(sql`lower(${user.email}) = ${normalizedEmail}`)
          .limit(1);
        if (createdUser) {
          await db
            .update(userProfiles)
            .set({ locale: 'ar', updatedAt: new Date() })
            .where(eq(userProfiles.userId, createdUser.id));
        }
      }
    }

    return response;
  }

  if (pathname.endsWith('/sign-in/email')) {
    const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
    const parsed = parseJsonObject(rawText);
    if (!parsed) {
      return authErrorJson(
        400,
        'bad_request',
        getLocalizedErrorMessage(locale, 'bad_request'),
      );
    }

    const normalizedEmail =
      typeof parsed.email === 'string'
        ? parsed.email.trim().toLowerCase()
        : '';

    const signInLimit = await checkSignInRateLimit(normalizedEmail, {
      headers: req.headers,
    });
    if (!signInLimit.allowed) {
      return authErrorJson(
        429,
        'rate_limited',
        getLocalizedErrorMessage(locale, 'rate_limited'),
        { 'Retry-After': String(signInLimit.retryAfterSeconds) },
      );
    }

    const forwardedHeaders = new Headers(req.headers);
    forwardedHeaders.delete('content-length');
    forwardedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);

    const forwardedReq = new Request(req.url, {
      method: 'POST',
      headers: forwardedHeaders,
      body: rawText,
    });

    const response = await handler.POST(forwardedReq);
    if (response.status === 401) {
      return authErrorJson(
        401,
        'unauthorized',
        AUTH_MESSAGES[locale].invalidCredentials,
      );
    }

    return response;
  }

  if (req.headers.has(ADULT_CONFIRMED_INTERNAL_HEADER)) {
    const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
    const sanitizedHeaders = new Headers(req.headers);
    sanitizedHeaders.delete('content-length');
    sanitizedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
    const sanitizedReq = new Request(req.url, {
      method: 'POST',
      headers: sanitizedHeaders,
      body: rawText,
    });
    return handler.POST(sanitizedReq);
  }

  return handler.POST(req);
}
