import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const PRODUCT_ROOT = process.cwd();

type RunningStart = {
  child: ChildProcess;
  output: () => string;
  waitForOutput: (text: string, timeoutMs?: number) => Promise<void>;
  waitForExit: (timeoutMs?: number) => Promise<number | null>;
  stop: () => Promise<void>;
};

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (typeof address === 'object' && address !== null) {
        const port = address.port;
        server.close(() => resolve(port));
      } else {
        server.close(() => reject(new Error('Could not get a free port.')));
      }
    });
  });
}

function makeProductCopy(port: number, withAiKey: boolean): {
  base: string;
  root: string;
  fakeBin: string;
  browserLog: string;
} {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-start-test-'));
  const root = path.join(base, 'Sanad test (1) & co');
  fs.mkdirSync(path.join(root, 'scripts', 'lib'), { recursive: true });
  fs.copyFileSync(
    path.join(PRODUCT_ROOT, 'scripts', 'start.ts'),
    path.join(root, 'scripts', 'start.ts'),
  );
  fs.copyFileSync(
    path.join(PRODUCT_ROOT, 'scripts', 'lib', 'start-steps.ts'),
    path.join(root, 'scripts', 'lib', 'start-steps.ts'),
  );
  fs.copyFileSync(
    path.join(PRODUCT_ROOT, 'scripts', 'lib', 'start-runtime.ts'),
    path.join(root, 'scripts', 'lib', 'start-runtime.ts'),
  );
  fs.writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'sanad', version: '0.1.0', private: true, type: 'module' }, null, 2),
  );
  fs.writeFileSync(
    path.join(root, 'package-lock.json'),
    JSON.stringify({ name: 'sanad', lockfileVersion: 3 }, null, 2),
  );
  const example = fs
    .readFileSync(path.join(PRODUCT_ROOT, '.env.example'), 'utf8')
    .replace(/\nAPP_URL=.*\n/, `\nAPP_URL=http://localhost:${port}\n`);
  fs.writeFileSync(path.join(root, '.env.example'), example);
  if (withAiKey) {
    fs.writeFileSync(
      path.join(root, '.env'),
      `GEMINI_API_KEY=test-placeholder-ai-key\nBETTER_AUTH_SECRET=\nAPP_URL=http://localhost:${port}\n`,
    );
  }

  const nextBinDir = path.join(root, 'node_modules', 'next', 'dist', 'bin');
  fs.mkdirSync(nextBinDir, { recursive: true });
  fs.writeFileSync(
    path.join(nextBinDir, 'next'),
    [
      "import fs from 'node:fs';",
      "import http from 'node:http';",
      "import path from 'node:path';",
      'const args = process.argv.slice(2);',
      "const portAt = args.indexOf('-p');",
      "const port = portAt >= 0 ? Number(args[portAt + 1]) : 3000;",
      "const hostAt = args.indexOf('-H');",
      "const host = hostAt >= 0 ? String(args[hostAt + 1]) : '0.0.0.0';",
      'if (process.env.SANAD_FAKE_EXIT_LINE) {',
      '  console.error(process.env.SANAD_FAKE_EXIT_LINE);',
      '  process.exit(1);',
      '}',
      'fs.writeFileSync(',
      "  path.join(process.cwd(), '.fake-server-started'),",
      '  JSON.stringify({ port, host, args, pid: process.pid }),',
      "  'utf8',",
      ');',
      'const server = http.createServer((req, res) => {',
      "  if (req.url === '/api/health') {",
      "    res.writeHead(200, { 'content-type': 'application/json' });",
      "    res.end(JSON.stringify({ ok: true, app: 'sanad' }));",
      '    return;',
      '  }',
      '  res.writeHead(200);',
      "  res.end('Sanad test page');",
      '});',
      "server.listen(port, host, () => {",
      "  console.log(`Fake Sanad listening on ${host}:${port}`);",
      "  console.log(JSON.stringify({ ts: new Date().toISOString(), level: 'info', event: 'fake.started', note: 'سند' }));",
      '});',
      "const stop = () => { server.closeAllConnections?.(); server.close(() => process.exit(0)); };",
      "process.on('SIGTERM', stop);",
      "process.on('SIGINT', stop);",
    ].join('\n'),
  );
  const modulesLock = path.join(root, 'node_modules', '.package-lock.json');
  fs.writeFileSync(modulesLock, '{}');
  const oldTime = new Date('2026-01-01T00:00:00.000Z');
  const newerTime = new Date('2026-01-02T00:00:00.000Z');
  for (const dir of ['src', 'messages', 'content', 'db', 'public']) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    const file = path.join(root, dir, 'sample.txt');
    fs.writeFileSync(file, 'source\n');
    fs.utimesSync(file, oldTime, oldTime);
  }
  fs.writeFileSync(path.join(root, 'next.config.ts'), 'export default {};\n');
  fs.utimesSync(path.join(root, 'next.config.ts'), oldTime, oldTime);
  fs.utimesSync(path.join(root, 'package-lock.json'), oldTime, oldTime);
  fs.utimesSync(modulesLock, newerTime, newerTime);
  fs.mkdirSync(path.join(root, '.next'), { recursive: true });
  const buildId = path.join(root, '.next', 'BUILD_ID');
  fs.writeFileSync(buildId, 'test-build\n');
  fs.utimesSync(buildId, newerTime, newerTime);
  fs.utimesSync(path.join(root, '.env.example'), oldTime, oldTime);

  const fakeBin = path.join(base, 'bin');
  fs.mkdirSync(fakeBin, { recursive: true });
  const browserLog = path.join(base, 'browser.log');
  const browserScript = [
    '#!/bin/sh',
    'printf "%s\\n" "$1" >> "$SANAD_FAKE_BROWSER_LOG"',
  ].join('\n');
  for (const name of ['xdg-open', 'open']) {
    const scriptPath = path.join(fakeBin, name);
    fs.writeFileSync(scriptPath, browserScript, { mode: 0o755 });
  }
  return { base, root, fakeBin, browserLog };
}

function startSanad(
  root: string,
  fakeBin: string,
  browserLog: string,
  extraEnv: Record<string, string> = {},
): RunningStart {
  const envPath = path.join(root, '.env');
  const envText = fs.readFileSync(
    fs.existsSync(envPath) ? envPath : path.join(root, '.env.example'),
    'utf8',
  );
  const port = /^APP_URL=.*:(\d+)/m.exec(envText)?.[1] ?? '3000';
  const child = spawn(process.execPath, ['scripts/start.ts'], {
    cwd: root,
    env: {
      ...process.env,
      APP_URL: `http://localhost:${port}`,
      DATA_DIR: '',
      PATH: `${fakeBin}${path.delimiter}${process.env.PATH ?? ''}`,
      SANAD_FAKE_BROWSER_LOG: browserLog,
      ...extraEnv,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const waiters: Array<{ text: string; resolve: () => void; reject: (e: Error) => void; timer: NodeJS.Timeout }> = [];
  const checkWaiters = (): void => {
    for (const waiter of [...waiters]) {
      if (output.includes(waiter.text)) {
        clearTimeout(waiter.timer);
        waiters.splice(waiters.indexOf(waiter), 1);
        waiter.resolve();
      }
    }
  };
  const append = (chunk: Buffer): void => {
    output += chunk.toString('utf8');
    checkWaiters();
  };
  child.stdout?.on('data', append);
  child.stderr?.on('data', append);
  const exitPromise = new Promise<number | null>((resolve) => {
    child.once('close', (code) => resolve(code));
  });

  return {
    child,
    output: () => output,
    waitForOutput: (text, timeoutMs = 20_000) =>
      new Promise<void>((resolve, reject) => {
        if (output.includes(text)) {
          resolve();
          return;
        }
        const timer = setTimeout(() => {
          reject(new Error(`Timed out waiting for "${text}". Output was:\n${output}`));
        }, timeoutMs);
        waiters.push({ text, resolve, reject, timer });
      }),
    waitForExit: (timeoutMs = 20_000) =>
      Promise.race([
        exitPromise,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Start did not exit. Output:\n${output}`)), timeoutMs),
        ),
      ]),
    stop: async () => {
      if (child.exitCode !== null || child.signalCode !== null) return;
      child.kill('SIGTERM');
      await Promise.race([
        exitPromise,
        new Promise<void>((resolve) => setTimeout(resolve, 5_000)),
      ]);
      if (child.exitCode === null && child.signalCode === null) {
        child.kill('SIGKILL');
        await exitPromise;
      }
    },
  };
}

async function waitForBrowserCalls(filePath: string, count: number): Promise<string[]> {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    if (fs.existsSync(filePath)) {
      const lines = fs
        .readFileSync(filePath, 'utf8')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length >= count) return lines;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${count} browser call(s) in ${filePath}`);
}

describe('start.ts run for real in a folder with spaces, brackets and &', () => {
  const tempBases: string[] = [];

  afterEach(() => {
    for (const base of tempBases.splice(0)) {
      fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('starts once, creates .env with a secret, then a second run only opens the browser', async () => {
    const port = await getFreePort();
    const copy = makeProductCopy(port, false);
    tempBases.push(copy.base);
    const running = startSanad(copy.root, copy.fakeBin, copy.browserLog);
    try {
      await running.waitForOutput('Sanad is running. To stop it, close this window or press Ctrl+C.');
      const envText = fs.readFileSync(path.join(copy.root, '.env'), 'utf8');
      expect(envText).toContain('GEMINI_API_KEY=');
      const secretMatch = /^BETTER_AUTH_SECRET=(.+)$/m.exec(envText);
      expect(secretMatch?.[1]).toBeTruthy();
      expect((secretMatch?.[1] ?? '').length).toBeGreaterThanOrEqual(32);
      expect(running.output()).not.toContain(secretMatch?.[1] ?? 'never');
      const marker = JSON.parse(
        fs.readFileSync(path.join(copy.root, '.fake-server-started'), 'utf8'),
      ) as { port: number; host: string; args: string[]; pid: number };
      // The app's log lines go to a file, so that the window stays readable.
      expect(running.output()).toContain('Fake Sanad listening');
      expect(running.output()).not.toContain('fake.started');
      const serverLog = path.join(copy.root, '.data', 'logs', 'server.log');
      expect(fs.readFileSync(serverLog, 'utf8')).toMatch(/"event":"fake\.started","note":"سند"/);
      expect(fs.readFileSync(serverLog, 'utf8')).not.toContain('Fake Sanad');
      expect(marker.port).toBe(port);
      expect(marker.host).toBe('127.0.0.1');
      expect(marker.args).toContain('-H');
      expect(marker.args).toContain('127.0.0.1');
      const firstCalls = await waitForBrowserCalls(copy.browserLog, 1);
      expect(firstCalls[0]).toBe(`http://localhost:${port}`);

      const second = startSanad(copy.root, copy.fakeBin, copy.browserLog);
      const code = await second.waitForExit();
      expect(code).toBe(0);
      expect(second.output()).toContain('Sanad is already running');
      const calls = await waitForBrowserCalls(copy.browserLog, 2);
      expect(calls[1]).toBe(`http://localhost:${port}`);
      expect(fs.readFileSync(path.join(copy.root, '.env'), 'utf8')).toBe(envText);
      const markerAfter = JSON.parse(
        fs.readFileSync(path.join(copy.root, '.fake-server-started'), 'utf8'),
      ) as { pid: number };
      expect(markerAfter.pid).toBe(marker.pid);
    } finally {
      await running.stop();
    }
  });

  it('keeps an existing GEMINI_API_KEY line byte for byte and fills only an empty secret', async () => {
    const port = await getFreePort();
    const copy = makeProductCopy(port, true);
    tempBases.push(copy.base);
    const original = fs.readFileSync(path.join(copy.root, '.env'), 'utf8');
    const running = startSanad(copy.root, copy.fakeBin, copy.browserLog);
    try {
      await running.waitForOutput('Added BETTER_AUTH_SECRET to .env.');
      const after = fs.readFileSync(path.join(copy.root, '.env'), 'utf8');
      expect(after).toContain('GEMINI_API_KEY=test-placeholder-ai-key\n');
      expect(after).toContain(`APP_URL=http://localhost:${port}\n`);
      const secretLine = /^BETTER_AUTH_SECRET=(.+)$/m.exec(after)?.[1] ?? '';
      expect(secretLine.length).toBeGreaterThanOrEqual(32);
      expect(after.replace(/^BETTER_AUTH_SECRET=.*$/m, 'BETTER_AUTH_SECRET=')).toBe(
        original,
      );
      await running.waitForOutput('Sanad is running. To stop it, close this window or press Ctrl+C.');
    } finally {
      await running.stop();
    }
  });

  it('stops at once with a plain message when another program uses the port', async () => {
    const port = await getFreePort();
    const copy = makeProductCopy(port, false);
    tempBases.push(copy.base);
    const blocker = http.createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'text/plain' });
      response.end('other');
    });
    await new Promise<void>((resolve) => blocker.listen(port, '127.0.0.1', resolve));
    try {
      const running = startSanad(copy.root, copy.fakeBin, copy.browserLog);
      const code = await running.waitForExit(10_000);
      expect(code).toBe(1);
      expect(running.output()).toContain(`Port ${port} is being used by another program`);
      expect(fs.existsSync(path.join(copy.root, '.env'))).toBe(false);
      expect(fs.existsSync(path.join(copy.root, '.fake-server-started'))).toBe(false);
    } finally {
      blocker.closeAllConnections();
      await new Promise<void>((resolve) => blocker.close(() => resolve()));
    }
  });

  it('shows the line a server prints when it ends at once instead of waiting 90 seconds', async () => {
    const port = await getFreePort();
    const copy = makeProductCopy(port, false);
    tempBases.push(copy.base);
    const started = Date.now();
    const running = startSanad(copy.root, copy.fakeBin, copy.browserLog, {
      SANAD_FAKE_EXIT_LINE: 'Invalid environment configuration: example line',
    });
    try {
      const code = await running.waitForExit(15_000);
      expect(code).toBe(1);
      expect(Date.now() - started).toBeLessThan(10_000);
      expect(running.output()).toContain(
        'Invalid environment configuration: example line',
      );
      expect(running.output()).not.toContain('90 seconds');
    } finally {
      await running.stop();
    }
  });
});
