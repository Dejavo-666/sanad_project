import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

type StepsModule = typeof import('./lib/start-steps');
type RuntimeModule = typeof import('./lib/start-runtime');

let stepsForLog: StepsModule | null = null;
let runtimeForLog: RuntimeModule | null = null;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function main(): Promise<number> {
  const nodeMajor = process.versions.node.split('.')[0];
  if (nodeMajor !== '24') {
    console.error(
      `Node.js ${process.versions.node} is not version 24 (LTS). Install Node.js version 24 (LTS) from https://nodejs.org and try again.`,
    );
    return 1;
  }

  const steps = (await import(
    new URL('./lib/start-steps.ts', import.meta.url).href
  )) as StepsModule;
  const runtime = (await import(
    new URL('./lib/start-runtime.ts', import.meta.url).href
  )) as RuntimeModule;
  stepsForLog = steps;
  runtimeForLog = runtime;

  const productRoot = process.cwd();
  const envPath = path.join(productRoot, '.env');
  const examplePath = path.join(productRoot, '.env.example');
  const originalEnvContent = runtime.readFileIfExists(envPath);
  const parsedEnv =
    originalEnvContent !== null ? steps.parseEnvContent(originalEnvContent) : {};
  const appUrlRaw =
    process.env.APP_URL && process.env.APP_URL.trim().length > 0
      ? process.env.APP_URL.trim()
      : (parsedEnv.APP_URL ?? '').trim();
  let port: number;
  try {
    port = steps.resolvePortFromAppUrl(
      appUrlRaw.length > 0 ? appUrlRaw : undefined,
    );
  } catch {
    // Leave invalid APP_URL to the app's own start-up check so its one plain
    // line names the setting; start the server on the default port first.
    port = steps.DEFAULT_PORT;
  }
  const origin = `http://localhost:${port}`;

  const initial = await runtime.probeHealth(port, steps);
  if (initial === 'sanad') {
    console.log('Sanad is already running. Opening the browser.');
    runtime.openBrowser(origin, steps);
    return 0;
  }
  if (initial === 'other' || (await runtime.isPortOpen(port))) {
    console.error(
      `Port ${port} is being used by another program. Close that program and try start-sanad.cmd again.`,
    );
    return 1;
  }

  let envContent = originalEnvContent;
  let createdEnv = false;
  if (envContent === null) {
    const exampleContent = runtime.readFileIfExists(examplePath);
    if (exampleContent === null) {
      throw new Error(
        'Cannot find .env.example in the Sanad folder. Download Sanad again or restore that file.',
      );
    }
    envContent = exampleContent;
    createdEnv = true;
  }
  let wroteSecret = false;
  if (steps.isMissingOrEmptySecret(envContent)) {
    const secret = crypto.randomBytes(32).toString('base64url');
    envContent = steps.setAuthSecretInEnv(envContent, secret);
    wroteSecret = true;
  }
  if (createdEnv || wroteSecret) {
    const tempPath = path.join(
      productRoot,
      `.env.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`,
    );
    fs.writeFileSync(tempPath, envContent, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tempPath, envPath);
    if (createdEnv) console.log('Created .env from .env.example.');
    if (wroteSecret) console.log('Added BETTER_AUTH_SECRET to .env.');
  }

  const nodeModulesDir = path.join(productRoot, 'node_modules');
  const nodeModulesExists =
    fs.existsSync(nodeModulesDir) && fs.statSync(nodeModulesDir).isDirectory();
  const needsInstall = steps.needsDependencyInstall({
    nodeModulesExists,
    packageLockMtimeMs: runtime.statMtimeIfExists(path.join(productRoot, 'package-lock.json')),
    installedLockMtimeMs: runtime.statMtimeIfExists(
      path.join(nodeModulesDir, '.package-lock.json'),
    ),
  });
  if (needsInstall) {
    console.log(
      "Installing Sanad's libraries. This needs the internet and can take a few minutes.",
    );
    const installCode = await runtime.runNpm(
      ['ci', '--ignore-scripts'],
      productRoot,
    );
    if (installCode !== 0) {
      console.error(
        "Installing Sanad's libraries failed. Check the internet connection and try again.",
      );
      return installCode;
    }
  }

  const buildIdPath = path.join(productRoot, '.next', 'BUILD_ID');
  const buildIdContent = runtime.readTextIfRegularFile(buildIdPath);
  const needsBuild = steps.shouldBuild({
    buildIdContent,
    buildIdMtimeMs: runtime.statMtimeIfExists(buildIdPath),
    newestInputMtimeMs: runtime.newestMtimeAmong(
      productRoot,
      steps.BUILD_INPUT_DIRECTORIES,
      steps.BUILD_INPUT_FILES,
    ),
  });
  if (needsBuild) {
    console.log(
      buildIdContent !== null
        ? "Updating Sanad's build. This can take a few minutes."
        : "Building Sanad for the first time. This can take a few minutes.",
    );
    if (fs.existsSync(buildIdPath)) {
      fs.rmSync(buildIdPath, { force: true });
    }
    const buildCode = await runtime.runNpm(['run', 'build'], productRoot);
    if (buildCode !== 0) {
      console.error(
        "Building Sanad failed. Read the lines above for the reason, then try again.",
      );
      return buildCode;
    }
  }

  const nextBin = path.join(
    productRoot,
    'node_modules',
    'next',
    'dist',
    'bin',
    'next',
  );
  if (!fs.existsSync(nextBin)) {
    console.error(
      "Sanad's libraries are incomplete because Next.js is missing. Delete the node_modules folder and run start-sanad.cmd again.",
    );
    return 1;
  }

  const child = runtime.startServerChild(
    nextBin,
    steps.getNextServerArgs(port),
    productRoot,
  );

  const output = runtime.createServerOutput(steps);
  let sawOutput = false;
  let exited = false;
  let exitCode: number | null = null;
  let exitSignal: NodeJS.Signals | null = null;
  let spawnError: Error | null = null;
  let resolveClosed: () => void = () => {};
  const closed = new Promise<void>((resolve) => {
    resolveClosed = resolve;
  });
  const markClosed = (): void => {
    if (exited) return;
    exited = true;
    resolveClosed();
  };

  child.stdout?.on('data', (chunk: Buffer) => {
    sawOutput = true;
    output.write(chunk, process.stdout);
  });
  child.stderr?.on('data', (chunk: Buffer) => {
    sawOutput = true;
    output.write(chunk, process.stderr);
  });
  child.once('close', (code: number | null, signal: NodeJS.Signals | null) => {
    exitCode = code;
    exitSignal = signal;
    output.flush();
    markClosed();
  });
  child.once('error', (error: Error) => {
    spawnError = error;
    markClosed();
  });

  let stopRequested = false;
  const onSignal = (signal: NodeJS.Signals): void => {
    if (stopRequested) return;
    stopRequested = true;
    if (!exited && child.exitCode === null) {
      if (process.platform !== 'win32') {
        try {
          child.kill(signal);
        } catch (error) {
          console.error(`Could not stop the server: ${errorMessage(error)}`);
        }
      }
      const timer = setTimeout(() => {
        if (child.exitCode === null) {
          try {
            child.kill('SIGKILL');
          } catch (error) {
            console.error(`Could not stop the server: ${errorMessage(error)}`);
          }
        }
      }, 5_000);
      timer.unref?.();
    }
  };
  process.on('SIGINT', () => onSignal('SIGINT'));
  process.on('SIGTERM', () => onSignal('SIGTERM'));

  const ready = await runtime.waitForReady(port, steps, {
    exited: () => exited,
    spawnError: () => spawnError,
  });
  if (ready === 'exited') {
    if (spawnError !== null) {
      throw spawnError;
    }
    if (!sawOutput) {
      console.error('The server stopped before Sanad was ready.');
    }
    return exitCode ?? (exitSignal !== null ? 1 : 0);
  }
  if (ready === 'timeout') {
    console.error(
      output.logPath !== null
        ? `Sanad did not answer within 90 seconds. Read the lines above and "${output.logPath}", then try again.`
        : 'Sanad did not answer within 90 seconds. Read the lines above, then try again.',
    );
    if (!exited && child.exitCode === null) {
      child.kill('SIGTERM');
      await Promise.race([closed, runtime.sleep(5_000)]);
      if (!exited && child.exitCode === null) {
        child.kill('SIGKILL');
      }
    }
    return 1;
  }

  console.log(steps.SANAD_RUNNING_MESSAGE);
  runtime.openBrowser(origin, steps);
  await closed;
  if (spawnError !== null) {
    throw spawnError;
  }
  return exitCode ?? (exitSignal !== null ? 1 : 0);
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isDirectExecution()) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      const logPath =
        stepsForLog && runtimeForLog
          ? runtimeForLog.appendStartLog(stepsForLog, error)
          : null;
      console.error(`Sanad could not start: ${errorMessage(error)}`);
      if (logPath !== null) {
        console.error(`Details were written to "${logPath}".`);
      }
      process.exitCode = 1;
    },
  );
}
