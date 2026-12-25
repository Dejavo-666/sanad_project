import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { and, eq, like, sql } from 'drizzle-orm';
import { closeDb, getDb, type Db } from '../src/db/client';
import {
  account,
  auditLog,
  session,
  user,
  verification,
} from '../src/db/schema';
import { getAuthSecret, getEnv } from '../src/lib/env';
import { loadLocalEnv } from './lib/env';

export type ResetPasswordResult =
  | {
      ok: true;
      userId: string;
      email: string;
      newPassword: string;
      sessionsRevoked: number;
    }
  | {
      ok: false;
      reason: 'user_not_found';
      email: string;
    };

function generateRandomPassword(): string {
  // 18 random bytes -> 24 base64url characters (within Better Auth's 10-128 requirement).
  return crypto.randomBytes(18).toString('base64url');
}

export async function resetPasswordByEmail(
  db: Db,
  rawEmail: string,
): Promise<ResetPasswordResult> {
  const normalizedEmail = rawEmail.trim().toLowerCase();

  const [foundUser] = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(sql`lower(${user.email}) = ${normalizedEmail}`)
    .limit(1);

  if (!foundUser) {
    return { ok: false, reason: 'user_not_found', email: rawEmail.trim() };
  }

  const env = getEnv();
  const auth = betterAuth({
    baseURL: env.APP_URL,
    secret: getAuthSecret(),
    trustedOrigins: [env.APP_URL],
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
  });

  const newPassword = generateRandomPassword();
  const ctx = await auth.$context;
  const hashedPassword = await ctx.password.hash(newPassword);
  const now = new Date();
  let sessionsRevoked = 0;

  await db.transaction(async (tx) => {
    const [existingCredential] = await tx
      .select({ id: account.id })
      .from(account)
      .where(
        and(
          eq(account.userId, foundUser.id),
          eq(account.providerId, 'credential'),
        ),
      )
      .limit(1);

    if (existingCredential) {
      await tx
        .update(account)
        .set({ password: hashedPassword, updatedAt: now })
        .where(eq(account.id, existingCredential.id));
    } else {
      await tx.insert(account).values({
        id: crypto.randomUUID(),
        accountId: foundUser.id,
        providerId: 'credential',
        userId: foundUser.id,
        password: hashedPassword,
        createdAt: now,
        updatedAt: now,
      });
    }

    const deletedSessions = await tx
      .delete(session)
      .where(eq(session.userId, foundUser.id))
      .returning({ id: session.id });
    sessionsRevoked = deletedSessions.length;

    // Links from an earlier reset email stop working too.
    await tx
      .delete(verification)
      .where(
        and(
          eq(verification.value, foundUser.id),
          like(verification.identifier, 'reset-password:%'),
        ),
      );

    await tx.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: null,
      action: 'user.password_reset',
      target: foundUser.id,
      data: {
        source: 'cli:reset-password',
        sessionsRevoked,
      },
    });
  });

  return {
    ok: true,
    userId: foundUser.id,
    email: foundUser.email,
    newPassword,
    sessionsRevoked,
  };
}

async function main(): Promise<void> {
  loadLocalEnv();

  const [, , emailArg] = process.argv;
  if (!emailArg || emailArg.trim().length === 0) {
    console.error('Usage: npx tsx scripts/reset-password.ts <email>');
    process.exitCode = 1;
    return;
  }

  try {
    const db = await getDb();
    const result = await resetPasswordByEmail(db, emailArg);
    if (!result.ok) {
      console.error(`No user found with email "${result.email}".`);
      process.exitCode = 1;
      return;
    }

    console.log(
      `Password reset for ${result.email} (${result.userId}). ` +
        `Revoked ${result.sessionsRevoked} active session(s).`,
    );
    console.log(`New temporary password: ${result.newPassword}`);
  } finally {
    await closeDb();
  }
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) {
    return false;
  }
  const entryPath = path.resolve(process.argv[1]);
  const selfPath = path.resolve(fileURLToPath(import.meta.url));
  if (process.platform === 'win32') {
    return entryPath.toLowerCase() === selfPath.toLowerCase();
  }
  return entryPath === selfPath;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to reset password: ${message}`);
    process.exitCode = 1;
  });
}
