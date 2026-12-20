import fs from 'node:fs';
import * as nodeModule from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  runAcademyCritic,
  type CriticRunResult,
} from '../../src/modules/academy/critic';
import type { Ai } from '../../src/server/ai/types';
import type { Db } from '../../src/db/client';

export type CriticCliOptions = {
  field: string | null;
  maxUsd: number;
};

const USAGE =
  'Usage: npx tsx scripts/academy/critic.ts [--field <slug>] --max-usd <n>';

export function parseCriticArgs(argv: readonly string[]): CriticCliOptions {
  let field: string | null = null;
  let maxUsd: number | null = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected argument "${arg}". ${USAGE}`);
    }
    const equalIndex = arg.indexOf('=');
    const name = equalIndex >= 0 ? arg.slice(0, equalIndex) : arg;
    const inlineValue = equalIndex >= 0 ? arg.slice(equalIndex + 1) : null;
    const takeValue = (): string => {
      if (inlineValue !== null) return inlineValue;
      const next = argv[index + 1];
      if (next === undefined) {
        throw new Error(`Option ${name} needs a value. ${USAGE}`);
      }
      index += 1;
      return next;
    };
    if (name === '--field') {
      const value = takeValue().trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
        throw new Error(`Invalid --field value "${value}". ${USAGE}`);
      }
      field = value;
    } else if (name === '--max-usd') {
      const raw = takeValue().trim();
      const value = Number(raw);
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`Invalid --max-usd value "${raw}". Use a positive number.`);
      }
      maxUsd = value;
    } else if (name === '--help' || name === '-h') {
      throw new Error(USAGE);
    } else {
      throw new Error(`Unknown option "${name}". ${USAGE}`);
    }
  }
  if (maxUsd === null) {
    throw new Error(`--max-usd is required. ${USAGE}`);
  }
  return { field, maxUsd };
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
        return {
          url: 'data:text/javascript,export%20{};',
          shortCircuit: true,
        };
      }
      return nextResolve(specifier, context);
    },
  });
}

export type CriticMainDeps = {
  run?: (options: {
    ai: Pick<Ai, 'generate'>;
    contentDir: string;
    dataDir: string;
    field: string | null;
    maxUsd: number;
    db?: Db;
    model?: string;
  }) => Promise<CriticRunResult>;
  writeStdout?: (text: string) => void;
  writeStderr?: (text: string) => void;
  cwd?: string;
};

export async function main(
  argv: readonly string[] = process.argv.slice(2),
  deps: CriticMainDeps = {},
): Promise<CriticRunResult | null> {
  const cwd = deps.cwd ?? process.cwd();
  const envPath = path.join(cwd, '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
  const options = parseCriticArgs(argv);
  installServerOnlyHook();

  const [envModule, aiIndex, dbClient] = await Promise.all([
    import('../../src/lib/env'),
    import('../../src/server/ai/index'),
    import('../../src/db/client'),
  ]);
  envModule.resetEnvForTests();
  const env = envModule.getEnv();

  if (env.AI_PROVIDER !== 'scripted' && !env.GEMINI_API_KEY) {
    const message =
      'AI is not configured: GEMINI_API_KEY is missing. The academy critic was not run.';
    (deps.writeStderr ?? ((text: string) => process.stderr.write(text)))(`${message}\n`);
    process.exitCode = 1;
    return null;
  }

  const db: Db =
    env.AI_PROVIDER === 'scripted'
      ? await dbClient.createTestDb()
      : await dbClient.getDb();
  const ai = aiIndex.createAi({ db, env });
  const contentDir = path.join(cwd, 'content', 'academy');
  const dataDir = path.resolve(cwd, env.DATA_DIR);
  const runner = deps.run ?? runAcademyCritic;
  try {
    const result = await runner({
      ai,
      contentDir,
      dataDir,
      field: options.field,
      maxUsd: options.maxUsd,
      db,
      model: env.AI_MODEL_MAIN,
    });
    const out = deps.writeStdout ?? ((text: string) => process.stdout.write(text));
    for (const file of result.files) {
      out(`Wrote ${file.path}\n`);
    }
    out(
      `Academy critic: ${result.calls} call(s), cost $${(result.spentMicros / 1_000_000).toFixed(4)} of $${(result.maxMicros / 1_000_000).toFixed(4)}${result.stoppedAtCap ? ' (stopped at cap)' : ''}\n`,
    );
    for (const error of result.errors) {
      out(`Error: ${error}\n`);
    }
    return result;
  } finally {
    if (env.AI_PROVIDER !== 'scripted') {
      await dbClient.closeDb();
    }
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
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Academy critic failed: ${message}\n`);
    process.exitCode = 1;
  });
}
