import { describe, expect, it } from 'vitest';
import {
  SANAD_RUNNING_MESSAGE,
  classifyHealthResponse,
  getBrowserLaunch,
  getHealthUrl,
  getNextServerArgs,
  isAppLogLine,
  isMissingOrEmptySecret,
  isSanadHealthPayload,
  isSupportedNodeVersion,
  needsDependencyInstall,
  parseEnvContent,
  readEnvValue,
  resolvePortFromAppUrl,
  setAuthSecretInEnv,
  shouldBuild,
} from '../../../scripts/lib/start-steps';

describe('start-up decisions', () => {
  it('reads dotenv files, quotes, comments and line endings', () => {
    const content =
      '\uFEFF# comment\r\n' +
      'GEMINI_API_KEY=abc123\r\n' +
      'APP_URL="http://localhost:4123" \r\n' +
      "DATA_DIR='data folder'\r\n" +
      'export AI_PROVIDER=gemini\r\n' +
      'EMPTY=\r\n' +
      'INLINE=value # trailing comment\r\n';
    const parsed = parseEnvContent(content);
    expect(parsed.GEMINI_API_KEY).toBe('abc123');
    expect(parsed.APP_URL).toBe('http://localhost:4123');
    expect(parsed.DATA_DIR).toBe('data folder');
    expect(parsed.AI_PROVIDER).toBe('gemini');
    expect(parsed.EMPTY).toBe('');
    expect(parsed.INLINE).toBe('value');
    expect(readEnvValue(content, 'APP_URL')).toBe('http://localhost:4123');
    expect(readEnvValue(content, 'MISSING')).toBeUndefined();
    expect(readEnvValue(null, 'APP_URL')).toBeUndefined();
  });

  it('takes the port from APP_URL with the expected defaults', () => {
    expect(resolvePortFromAppUrl(undefined)).toBe(3000);
    expect(resolvePortFromAppUrl('')).toBe(3000);
    expect(resolvePortFromAppUrl('http://localhost:4123')).toBe(4123);
    expect(resolvePortFromAppUrl('https://sanad.example')).toBe(443);
    expect(resolvePortFromAppUrl('http://localhost')).toBe(80);
    expect(() => resolvePortFromAppUrl('not a url')).toThrow(/APP_URL/);
    expect(() => resolvePortFromAppUrl('ftp://example.com')).toThrow(/APP_URL/);
  });

  it('classifies health answers without confusing another program with Sanad', () => {
    expect(isSanadHealthPayload({ ok: true, app: 'sanad' })).toBe(true);
    expect(isSanadHealthPayload({ ok: true })).toBe(false);
    expect(isSanadHealthPayload(null)).toBe(false);
    expect(classifyHealthResponse(200, '{"ok":true,"app":"sanad"}')).toBe('sanad');
    expect(classifyHealthResponse(200, '{"ok":true}')).toBe('other');
    expect(classifyHealthResponse(200, '<html>hello</html>')).toBe('other');
    expect(classifyHealthResponse(500, '{"ok":true,"app":"sanad"}')).toBe('other');
    expect(getHealthUrl(3000)).toBe('http://localhost:3000/api/health');
    expect(getHealthUrl(3000, '127.0.0.1')).toBe('http://127.0.0.1:3000/api/health');
  });

  it("tells the app's own log lines from lines a person should read", () => {
    expect(
      isAppLogLine('{"ts":"2026-12-24T10:00:00.000Z","level":"info","event":"jobs.started"}\n'),
    ).toBe(true);
    expect(isAppLogLine('Invalid environment configuration: APP_URL\n')).toBe(false);
    expect(isAppLogLine('{"ts":"broken\n')).toBe(false);
    expect(isAppLogLine('{"ts":"2026-12-24T10:00:00.000Z"}\n')).toBe(false);
    expect(isAppLogLine('\n')).toBe(false);
  });

  it('finds a missing or empty secret but not a quoted empty value', () => {
    expect(isMissingOrEmptySecret(null)).toBe(true);
    expect(isMissingOrEmptySecret('GEMINI_API_KEY=x\n')).toBe(true);
    expect(isMissingOrEmptySecret('BETTER_AUTH_SECRET=\n')).toBe(true);
    expect(isMissingOrEmptySecret('BETTER_AUTH_SECRET="   "\n')).toBe(true);
    expect(isMissingOrEmptySecret('BETTER_AUTH_SECRET=abcdef\n')).toBe(false);
  });

  it('writes the secret into its own line and leaves every other byte alone', () => {
    const original =
      '# keep this comment\r\nGEMINI_API_KEY=my-key\r\nBETTER_AUTH_SECRET=\r\nAPP_URL=\r\n';
    const changed = setAuthSecretInEnv(original, 'secret-value');
    expect(changed).toBe(
      '# keep this comment\r\nGEMINI_API_KEY=my-key\r\nBETTER_AUTH_SECRET=secret-value\r\nAPP_URL=\r\n',
    );
    const withoutSecret = 'GEMINI_API_KEY=my-key\nAPP_URL=http://localhost:3000';
    const appended = setAuthSecretInEnv(withoutSecret, 'secret-value');
    expect(appended).toBe(
      'GEMINI_API_KEY=my-key\nAPP_URL=http://localhost:3000\nBETTER_AUTH_SECRET=secret-value\n',
    );
    expect(setAuthSecretInEnv('', 'secret-value')).toBe(
      'BETTER_AUTH_SECRET=secret-value\n',
    );
  });

  it('decides when dependencies must be installed', () => {
    expect(
      needsDependencyInstall({
        nodeModulesExists: false,
        packageLockMtimeMs: 200,
        installedLockMtimeMs: 100,
      }),
    ).toBe(true);
    expect(
      needsDependencyInstall({
        nodeModulesExists: true,
        packageLockMtimeMs: 100,
        installedLockMtimeMs: null,
      }),
    ).toBe(true);
    expect(
      needsDependencyInstall({
        nodeModulesExists: true,
        packageLockMtimeMs: 200,
        installedLockMtimeMs: 100,
      }),
    ).toBe(true);
    expect(
      needsDependencyInstall({
        nodeModulesExists: true,
        packageLockMtimeMs: 100,
        installedLockMtimeMs: 100,
      }),
    ).toBe(false);
    expect(
      needsDependencyInstall({
        nodeModulesExists: true,
        packageLockMtimeMs: 100,
        installedLockMtimeMs: 200,
      }),
    ).toBe(false);
  });

  it('decides when a build is missing, unfinished or older than its inputs', () => {
    expect(
      shouldBuild({
        buildIdContent: null,
        buildIdMtimeMs: null,
        newestInputMtimeMs: 100,
      }),
    ).toBe(true);
    expect(
      shouldBuild({
        buildIdContent: '   ',
        buildIdMtimeMs: 500,
        newestInputMtimeMs: 100,
      }),
    ).toBe(true);
    expect(
      shouldBuild({
        buildIdContent: 'build-id',
        buildIdMtimeMs: 100,
        newestInputMtimeMs: 200,
      }),
    ).toBe(true);
    expect(
      shouldBuild({
        buildIdContent: 'build-id',
        buildIdMtimeMs: 200,
        newestInputMtimeMs: 200,
      }),
    ).toBe(false);
    expect(
      shouldBuild({
        buildIdContent: 'build-id',
        buildIdMtimeMs: 200,
        newestInputMtimeMs: null,
      }),
    ).toBe(false);
  });

  it('checks Node 24, the listening address and browser commands', () => {
    expect(isSupportedNodeVersion('24.11.1')).toBe(true);
    expect(isSupportedNodeVersion('v24.0.0')).toBe(true);
    expect(isSupportedNodeVersion('20.19.0')).toBe(false);
    expect(isSupportedNodeVersion('25.0.0')).toBe(false);
    expect(getNextServerArgs(4123)).toEqual([
      'start',
      '-H',
      '127.0.0.1',
      '-p',
      '4123',
    ]);
    expect(getBrowserLaunch('win32', 'http://localhost:3000')).toEqual({
      command: 'cmd',
      args: ['/c', 'start', '', 'http://localhost:3000'],
    });
    expect(getBrowserLaunch('darwin', 'http://localhost:3000')).toEqual({
      command: 'open',
      args: ['http://localhost:3000'],
    });
    expect(getBrowserLaunch('linux', 'http://localhost:3000')).toEqual({
      command: 'xdg-open',
      args: ['http://localhost:3000'],
    });
    expect(SANAD_RUNNING_MESSAGE).toBe(
      'Sanad is running. To stop it, close this window or press Ctrl+C.',
    );
  });
});
