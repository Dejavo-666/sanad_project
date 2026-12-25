import 'server-only';
import { AppError } from '@/lib/errors';
import { isEmailOn } from '@/server/email/drivers';
import { MAX_JSON_BODY_BYTES, readBoundedText } from '@/server/http';
import {
  enforceAddressRateLimit,
  enforceRateLimit,
  hashRateLimitSubject,
} from '@/server/rate-limit';

export const RESET_EMAILS_PER_PERSON = 3;
export const RESET_EMAILS_PER_VISITOR = 30;
export const RESET_TRIES_PER_VISITOR = 30;
export const RESET_WINDOW_SECONDS = 60 * 60;

/** Finding an account and writing its link takes a little longer than finding none, so no answer comes sooner. */
export const RESET_ANSWER_MIN_MS = 400;

const ASK_PATH = '/request-password-reset';
const RESET_PATH = '/reset-password';

type AuthHandler = (req: Request) => Promise<Response>;

export function getResetEmailRateLimitKey(email: string): string {
  return `email:ask:${hashRateLimitSubject(email.trim().toLowerCase())}`;
}

export function isPasswordResetRequest(req: Request): boolean {
  const path = getAuthPath(req);
  return path === ASK_PATH || path === RESET_PATH;
}

function getAuthPath(req: Request): string {
  return new URL(req.url).pathname
    .replace(/^\/api\/auth/, '')
    .replace(/\/+$/, '');
}

function readEmail(text: string): string {
  try {
    const body: unknown = JSON.parse(text);
    const email = (body as { email?: unknown } | null)?.email;
    if (typeof email === 'string' && email.trim().length > 0) {
      return email.trim().toLowerCase();
    }
  } catch {
    // wf-ok: a broken body gets the same bad_request as a missing address
  }
  throw new AppError('bad_request', 400);
}

function withBody(req: Request, body: string): Request {
  const headers = new Headers(req.headers);
  headers.delete('content-length');
  headers.set('content-type', 'application/json');
  return new Request(req.url, { method: 'POST', headers, body });
}

/**
 * Limits how often someone can ask for a reset email or try a reset link. It
 * counts and answers the same way whether or not the address has an account.
 */
export async function handlePasswordResetRequest(
  req: Request,
  next: AuthHandler,
): Promise<Response> {
  if (getAuthPath(req) === RESET_PATH) {
    await enforceAddressRateLimit(
      'email:reset:addr',
      RESET_TRIES_PER_VISITOR,
      RESET_WINDOW_SECONDS,
      { headers: req.headers },
    );
    return next(withBody(req, await readBoundedText(req, MAX_JSON_BODY_BYTES)));
  }

  if (!isEmailOn()) {
    throw new AppError('not_found', 404);
  }
  const email = readEmail(await readBoundedText(req, MAX_JSON_BODY_BYTES));
  await enforceAddressRateLimit(
    'email:ask:addr',
    RESET_EMAILS_PER_VISITOR,
    RESET_WINDOW_SECONDS,
    { headers: req.headers },
  );
  await enforceRateLimit(
    getResetEmailRateLimitKey(email),
    RESET_EMAILS_PER_PERSON,
    RESET_WINDOW_SECONDS,
  );

  // Only the address goes on: the link always leads to this app's own page.
  const [response] = await Promise.all([
    next(withBody(req, JSON.stringify({ email }))),
    new Promise((resolve) => setTimeout(resolve, RESET_ANSWER_MIN_MS)),
  ]);
  return response;
}
