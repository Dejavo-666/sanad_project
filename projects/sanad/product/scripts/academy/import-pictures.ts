import fs from 'node:fs';
import * as nodeModule from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { eq, sql } from 'drizzle-orm';

export type ImportPicturesArgs = { adminEmail: string; limit: number | null };

const USAGE =
  'Usage: npx tsx scripts/academy/import-pictures.ts --admin <email> [--limit <n>]';

export function parseImportPicturesArgs(argv: readonly string[]): ImportPicturesArgs {
  let adminEmail: string | null = null;
  let limit: number | null = null;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index] ?? '';
    if (!argument.startsWith('--')) {
      throw new Error(`Unexpected argument "${argument}". ${USAGE}`);
    }
    const equal = argument.indexOf('=');
    const name = equal >= 0 ? argument.slice(0, equal) : argument;
    const inline = equal >= 0 ? argument.slice(equal + 1) : null;
    const takeValue = (): string => {
      if (inline !== null) return inline;
      const next = argv[index + 1];
      if (next === undefined) {
        throw new Error(`Option ${name} needs a value. ${USAGE}`);
      }
      index += 1;
      return next;
    };
    if (name === '--admin') {
      const value = takeValue().trim();
      if (!value) throw new Error(`--admin needs an email address. ${USAGE}`);
      adminEmail = value;
    } else if (name === '--limit') {
      const raw = takeValue().trim();
      const value = Number(raw);
      if (!Number.isInteger(value) || value < 1) {
        throw new Error(`Invalid --limit value "${raw}". Use a positive whole number.`);
      }
      limit = value;
    } else if (name === '--help' || name === '-h') {
      throw new Error(USAGE);
    } else {
      throw new Error(`Unknown option "${name}". ${USAGE}`);
    }
  }
  if (!adminEmail) throw new Error(`--admin is required. ${USAGE}`);
  return { adminEmail, limit };
}

function installServerOnlyHook(): void {
  const registrar = nodeModule as unknown as {
    registerHooks?: (hooks: {
      resolve: (
        specifier: string,
        context: unknown,
        nextResolve: (specifier: string, context: unknown) => unknown,
      ) => unknown;
    }) => void;
  };
  if (typeof registrar.registerHooks !== 'function') return;
  registrar.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'server-only') {
        return { url: 'data:text/javascript,export%20{};', shortCircuit: true };
      }
      return nextResolve(specifier, context);
    },
  });
}

function loadLocalEnv(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
}

export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
  const args = parseImportPicturesArgs(argv);
  loadLocalEnv();
  installServerOnlyHook();
  const [envModule, dbClient, schema, importModule] = await Promise.all([
    import('../../src/lib/env'),
    import('../../src/db/client'),
    import('../../src/db/schema'),
    import('../../src/modules/academy/picture-import'),
  ]);
  envModule.resetEnvForTests();
  const db = await dbClient.getDb();
  try {
    const [found] = await db
      .select({
        id: schema.user.id,
        email: schema.user.email,
        role: schema.userProfiles.role,
      })
      .from(schema.user)
      .leftJoin(
        schema.userProfiles,
        eq(schema.userProfiles.userId, schema.user.id),
      )
      .where(sql`lower(${schema.user.email}) = ${args.adminEmail.toLowerCase()}`)
      .limit(1);
    if (!found) {
      process.stderr.write(`No user found with email "${args.adminEmail}".\n`);
      process.exitCode = 1;
      return;
    }
    if (found.role !== 'admin') {
      process.stderr.write(
        `User "${found.email}" is not an administrator, so pictures were not imported.\n`,
      );
      process.exitCode = 1;
      return;
    }
    const result = await importModule.importLessonPictures(db, {
      actorUserId: found.id,
      ...(args.limit === null ? {} : { limit: args.limit }),
    });
    process.stdout.write(
      `Imported ${result.imported} picture(s); ${result.alreadyImported} already imported, ` +
        `${result.ownerEdited} owner-edited, ${result.stale} stale, ${result.failed.length} failed.\n`,
    );
    for (const failure of result.failed) {
      const where = failure.lesson ? `${failure.lesson}/${failure.file}` : failure.file;
      process.stdout.write(`Failed ${where}: ${failure.reason}\n`);
    }
    if (result.failed.length > 0) process.exitCode = 1;
  } finally {
    await dbClient.closeDb();
  }
}

function isDirectExecution(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  const entryPath = path.resolve(entry);
  const selfPath = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entryPath.toLowerCase() === selfPath.toLowerCase()
    : entryPath === selfPath;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    process.stderr.write(
      `Import pictures failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  });
}
