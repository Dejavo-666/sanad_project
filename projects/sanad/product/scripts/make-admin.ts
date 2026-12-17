import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { eq, sql } from 'drizzle-orm';
import { closeDb, getDb, type Db } from '../src/db/client';
import {
  auditLog,
  user,
  userProfiles,
  type UserRole,
} from '../src/db/schema';

const VALID_ROLES = new Set<UserRole>(['user', 'reviewer', 'admin']);

export type SetUserRoleResult =
  | {
      ok: true;
      userId: string;
      email: string;
      previousRole: UserRole | null;
      role: UserRole;
    }
  | {
      ok: false;
      reason: 'user_not_found';
      email: string;
    };

export function isValidRole(value: string): value is UserRole {
  return VALID_ROLES.has(value as UserRole);
}

export async function setUserRoleByEmail(
  db: Db,
  rawEmail: string,
  role: UserRole,
): Promise<SetUserRoleResult> {
  const normalizedEmail = rawEmail.trim().toLowerCase();

  const [foundUser] = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(sql`lower(${user.email}) = ${normalizedEmail}`)
    .limit(1);

  if (!foundUser) {
    return { ok: false, reason: 'user_not_found', email: rawEmail.trim() };
  }

  let previousRole: UserRole | null = null;
  const now = new Date();

  await db.transaction(async (tx) => {
    const [existingProfile] = await tx
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, foundUser.id))
      .limit(1);

    previousRole = existingProfile?.role ?? null;

    await tx
      .insert(userProfiles)
      .values({
        userId: foundUser.id,
        role,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userProfiles.userId,
        set: {
          role,
          updatedAt: now,
        },
      });

    await tx.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: null,
      action: 'user.role_updated',
      target: foundUser.id,
      data: {
        email: foundUser.email,
        previousRole,
        role,
        source: 'cli:make-admin',
      },
    });
  });

  return {
    ok: true,
    userId: foundUser.id,
    email: foundUser.email,
    previousRole,
    role,
  };
}

function loadLocalEnv(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

async function main(): Promise<void> {
  loadLocalEnv();

  const [, , emailArg, roleArg = 'admin'] = process.argv;
  if (!emailArg || emailArg.trim().length === 0) {
    console.error(
      'Usage: npx tsx scripts/make-admin.ts <email> [admin|reviewer|user]',
    );
    process.exitCode = 1;
    return;
  }

  if (!isValidRole(roleArg)) {
    console.error(
      `Invalid role "${roleArg}". Expected one of: admin, reviewer, user.`,
    );
    process.exitCode = 1;
    return;
  }

  try {
    const db = await getDb();
    const result = await setUserRoleByEmail(db, emailArg, roleArg);
    if (!result.ok) {
      console.error(
        `No user found with email "${result.email}". Create the account first, then run this command again.`,
      );
      process.exitCode = 1;
      return;
    }

    console.log(
      `Updated role for ${result.email} (${result.userId}) from ${result.previousRole ?? 'none'} to ${result.role}.`,
    );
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
    console.error(`Failed to update user role: ${message}`);
    process.exitCode = 1;
  });
}
