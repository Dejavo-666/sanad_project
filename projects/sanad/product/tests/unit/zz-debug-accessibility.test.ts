import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'vitest';

type PlaywrightResult = {
  status?: string;
  error?: { message?: string };
  errors?: Array<{ message?: string }>;
};
type PlaywrightTest = {
  projectName?: string;
  results?: PlaywrightResult[];
};
type PlaywrightSpec = {
  title?: string;
  tests?: PlaywrightTest[];
};
type PlaywrightSuite = {
  suites?: PlaywrightSuite[];
  specs?: PlaywrightSpec[];
};

function cleanEnv(extra: Record<string, string>): NodeJS.ProcessEnv {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value === undefined || key === 'NODE_ENV' || key === 'VITEST') continue;
    env[key] = value;
  }
  return { ...env, ...extra } as NodeJS.ProcessEnv;
}

function collectFailures(suite: PlaywrightSuite, out: string[]): void {
  for (const spec of suite.specs ?? []) {
    for (const run of spec.tests ?? []) {
      for (const result of run.results ?? []) {
        if (
          result.status === 'passed' ||
          result.status === 'skipped' ||
          result.status === 'interrupted'
        ) {
          continue;
        }
        const messages = [
          result.error?.message,
          ...(result.errors ?? []).map((item) => item.message),
        ]
          .filter((item): item is string => Boolean(item))
          .map((item) => item.replace(/\s+/g, ' ').slice(0, 900));
        out.push(
          `${run.projectName ?? '?'} | ${spec.title ?? '?'} | ${result.status ?? '?'} | ${messages.join(' || ')}`,
        );
      }
    }
  }
  for (const child of suite.suites ?? []) collectFailures(child, out);
}

test(
  'debug accessibility failures',
  () => {
    const cwd = process.cwd();
    if (!fs.existsSync(path.join(cwd, '.next', 'BUILD_ID'))) {
      const build = spawnSync('npm', ['run', 'build'], {
        cwd,
        env: cleanEnv({ NODE_ENV: 'production' }),
        encoding: 'utf8',
        timeout: 480_000,
      });
      if (build.status !== 0) {
        throw new Error(
          `Build failed ${String(build.status)}: ${(build.stderr ?? '').slice(-1200)} ${(build.stdout ?? '').slice(-1200)}`,
        );
      }
    }
    const configPath = path.join(cwd, 'zz-debug-playwright.config.mjs');
    fs.writeFileSync(
      configPath,
      `import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  use: { channel: 'msedge', locale: 'en-US' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
});
`,
    );
    const reportFile = path.join(cwd, 'aw-debug-report.json');
    fs.rmSync(reportFile, { force: true });
    const env = cleanEnv({
      NODE_ENV: 'production',
      PLAYWRIGHT_JSON_OUTPUT_NAME: reportFile,
    });
    const child = spawnSync(
      path.join(cwd, 'node_modules', '.bin', 'playwright'),
      [
        'test',
        'tests/e2e/accessibility.spec.ts',
        '--config',
        configPath,
        '--project=desktop',
        '--retries=0',
        '--grep',
        'every page passes axe|200% text',
        '--reporter=json',
      ],
      {
        cwd,
        env,
        encoding: 'utf8',
        timeout: 480_000,
      },
    );
    if (!fs.existsSync(reportFile)) {
      throw new Error(
        `No Playwright report. status=${String(child.status)} error=${String(child.error)} stderr=${(child.stderr ?? '').slice(-1500)} stdout=${(child.stdout ?? '').slice(-1500)}`,
      );
    }
    const report = JSON.parse(fs.readFileSync(reportFile, 'utf8')) as {
      suites?: PlaywrightSuite[];
      errors?: Array<{ message?: string }>;
    };
    const failures: string[] = [];
    for (const suite of report.suites ?? []) collectFailures(suite, failures);
    for (const error of report.errors ?? []) {
      if (error.message) {
        failures.push(
          `global | ${error.message.replace(/\s+/g, ' ').slice(0, 900)}`,
        );
      }
    }
    throw new Error(
      `FAILURES ${failures.length}:\n${failures.join('\n')}\nstatus=${String(child.status)}`,
    );
  },
  480_000,
);
