import 'server-only';
import { and, eq, like } from 'drizzle-orm';
import arMessages from '../../../messages/ar/accounts.json' with { type: 'json' };
import enMessages from '../../../messages/en/accounts.json' with { type: 'json' };
import { getBrandName } from '@/config/brand';
import { getDb, type Db } from '@/db/client';
import { userProfiles, verification, type LocaleCode } from '@/db/schema';
import { getEnv } from '@/lib/env';
import { isAppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { isEmailOn } from '@/server/email/drivers';
import { sendEmail } from '@/server/email/send';
import { renderEmail, type EmailContent } from '@/server/email/template';
import { logEvent } from '@/server/log';
import {
  deleteRateLimitKeys,
  getSignInEmailRateLimitKey,
} from '@/server/rate-limit';

export const RESET_LINK_VALID_SECONDS = 60 * 60;

type AccountUser = { id: string; email: string };

const TEXTS = { en: enMessages.emails, ar: arMessages.emails };

async function getUserLocale(userId: string): Promise<LocaleCode> {
  const db = await getDb();
  const [row] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.locale === 'ar' ? 'ar' : 'en';
}

function resetPageLink(locale: LocaleCode, token: string): string {
  const { origin } = new URL(getEnv().APP_URL);
  return `${origin}/${locale}/reset-password?token=${encodeURIComponent(token)}`;
}

function buildEmail(locale: LocaleCode, token: string | null): EmailContent {
  const fill = (value: string) =>
    value.replaceAll('{appName}', getBrandName(locale));
  if (token === null) {
    const texts = TEXTS[locale].passwordChanged;
    return {
      subject: fill(texts.subject),
      paragraphs: [fill(texts.text)],
      note: fill(texts.note),
    };
  }
  const texts = TEXTS[locale].resetPassword;
  return {
    subject: fill(texts.subject),
    paragraphs: [fill(texts.text)],
    button: { label: texts.button, url: resetPageLink(locale, token) },
    note: fill(texts.note),
  };
}

/** Without a token it is the "your password was changed" email. */
async function queueEmail(
  user: AccountUser,
  token: string | null,
): Promise<void> {
  if (!isEmailOn()) {
    return;
  }
  try {
    const locale = await getUserLocale(user.id);
    await sendEmail(
      renderEmail(locale, user.email, buildEmail(locale, token)),
      user.id,
    );
  } catch (error) {
    // The answer must stay the same as for an address without an account.
    logEvent('error', 'email.queue_failed', {
      userId: user.id,
      reason: isAppError(error) ? error.code : 'unknown',
    });
  }
}

/** Links that were asked for and not used yet stop working. */
export async function deleteResetLinks(
  userId: string,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  await db
    .delete(verification)
    .where(
      and(
        eq(verification.value, userId),
        like(verification.identifier, 'reset-password:%'),
      ),
    );
}

/** Settings for better-auth, used in src/server/auth-instance.ts. */
export const passwordResetOptions = {
  resetPasswordTokenExpiresIn: RESET_LINK_VALID_SECONDS,
  revokeSessionsOnPasswordReset: true,
  sendResetPassword: async ({
    user,
    token,
  }: {
    user: AccountUser;
    token: string;
  }) => {
    await queueEmail(user, token);
  },
  onPasswordReset: async ({ user }: { user: AccountUser }) => {
    await deleteResetLinks(user.id);
    await deleteRateLimitKeys([getSignInEmailRateLimitKey(user.email)]);
    await audit({
      actorId: user.id,
      action: 'auth.password_reset',
      target: user.id,
    });
    await queueEmail(user, null);
  },
};
