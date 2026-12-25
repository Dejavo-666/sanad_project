import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getAuthSecret, getEnv, resetEnvForTests } from '@/lib/env';

const ENV_KEYS = [
  'GEMINI_API_KEY',
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'DATABASE_URL',
  'DATA_DIR',
  'AI_DAILY_BUDGET_USD',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'RELAX_AUTH_LIMITS',
  'EMAIL_PROVIDER',
  'EMAIL_API_KEY',
  'EMAIL_FROM',
  'EMAIL_API_URL',
  'AI_MODEL_MAIN',
  'AI_MODEL_LITE',
  'AI_MODEL_EMBED',
  'AI_MODEL_IMAGE',
  'AI_MODEL_SPEECH',
] as const;

describe('env', () => {
  const originalEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
    resetEnvForTests();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const previous = originalEnv[key];
      if (previous === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous;
      }
    }
    resetEnvForTests();
  });

  it('keeps email off by default and asks for key and sender with resend', () => {
    expect(getEnv().EMAIL_PROVIDER).toBeUndefined();

    process.env.EMAIL_PROVIDER = 'resend';
    process.env.EMAIL_API_KEY = 'test-key';
    resetEnvForTests();
    expect(() => getEnv()).toThrow(/requires EMAIL_API_KEY and EMAIL_FROM/);

    process.env.EMAIL_FROM = 'Sanad <hello@example.com>';
    resetEnvForTests();
    expect(getEnv().EMAIL_PROVIDER).toBe('resend');

    // The key must not travel unencrypted.
    process.env.EMAIL_API_URL = 'http://mail.example.com/emails';
    resetEnvForTests();
    expect(() => getEnv()).toThrow(/EMAIL_API_URL/);
  });

  it('returns the expected defaults when settings are unset', () => {
    const env = getEnv();

    expect(env.APP_URL).toBe('http://localhost:3000');
    expect(env.DATA_DIR).toBe('.data');
    expect(env.AI_DAILY_BUDGET_USD).toBe(1);
    expect(env.AI_PROVIDER).toBe('gemini');
    expect(env.ALLOW_TEST_AI).toBe(false);
    expect(env.RELAX_AUTH_LIMITS).toBe(false);
    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.BETTER_AUTH_SECRET).toBeUndefined();
    expect(env.AI_MODEL_MAIN).toBe('gemini-4-hydrogen');
    expect(env.AI_MODEL_LITE).toBe('gemini-3.5-flash-lite');
    expect(env.AI_MODEL_EMBED).toBe('gemini-embedding-2');
    expect(env.AI_MODEL_IMAGE).toBe('gemini-3.1-flash-lite-image');
    expect(env.AI_MODEL_SPEECH).toBe('gemini-3.8-flash-lite-tts');
  });

  it('treats empty and whitespace-only strings as missing', () => {
    process.env.GEMINI_API_KEY = '';
    process.env.BETTER_AUTH_SECRET = '   ';
    process.env.APP_URL = '';
    process.env.DATABASE_URL = '   ';
    process.env.DATA_DIR = '';
    process.env.AI_DAILY_BUDGET_USD = '';
    process.env.AI_PROVIDER = '';
    process.env.ALLOW_TEST_AI = '';
    process.env.RELAX_AUTH_LIMITS = '  ';
    process.env.AI_MODEL_MAIN = '';
    process.env.AI_MODEL_LITE = '  ';
    process.env.AI_MODEL_EMBED = '';
    process.env.AI_MODEL_IMAGE = '';
    process.env.AI_MODEL_SPEECH = '';

    const env = getEnv();

    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.BETTER_AUTH_SECRET).toBeUndefined();
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.APP_URL).toBe('http://localhost:3000');
    expect(env.DATA_DIR).toBe('.data');
    expect(env.AI_DAILY_BUDGET_USD).toBe(1);
    expect(env.AI_PROVIDER).toBe('gemini');
    expect(env.ALLOW_TEST_AI).toBe(false);
    expect(env.RELAX_AUTH_LIMITS).toBe(false);
    expect(env.AI_MODEL_MAIN).toBe('gemini-4-hydrogen');
    expect(env.AI_MODEL_LITE).toBe('gemini-3.5-flash-lite');
    expect(env.AI_MODEL_EMBED).toBe('gemini-embedding-2');
    expect(env.AI_MODEL_IMAGE).toBe('gemini-3.1-flash-lite-image');
    expect(env.AI_MODEL_SPEECH).toBe('gemini-3.8-flash-lite-tts');
  });

  it('rejects AI_PROVIDER=scripted without ALLOW_TEST_AI=1', () => {
    process.env.AI_PROVIDER = 'scripted';
    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);

    resetEnvForTests();
    process.env.ALLOW_TEST_AI = '0';
    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);
  });

  it('allows AI_PROVIDER=scripted when ALLOW_TEST_AI=1', () => {
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';

    const env = getEnv();
    expect(env.AI_PROVIDER).toBe('scripted');
    expect(env.ALLOW_TEST_AI).toBe(true);
  });

  it('rejects RELAX_AUTH_LIMITS=1 without ALLOW_TEST_AI=1', () => {
    process.env.RELAX_AUTH_LIMITS = '1';
    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);

    resetEnvForTests();
    process.env.ALLOW_TEST_AI = '0';
    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);
  });

  it('rejects RELAX_AUTH_LIMITS values other than 1 or empty', () => {
    process.env.ALLOW_TEST_AI = '1';
    process.env.RELAX_AUTH_LIMITS = 'true';
    expect(() => getEnv()).toThrow(/RELAX_AUTH_LIMITS/);

    resetEnvForTests();
    process.env.RELAX_AUTH_LIMITS = '0';
    expect(() => getEnv()).toThrow(/RELAX_AUTH_LIMITS/);
  });

  it('allows RELAX_AUTH_LIMITS=1 when ALLOW_TEST_AI=1', () => {
    process.env.RELAX_AUTH_LIMITS = '1';
    process.env.ALLOW_TEST_AI = '1';

    const env = getEnv();
    expect(env.RELAX_AUTH_LIMITS).toBe(true);
    expect(env.ALLOW_TEST_AI).toBe(true);
  });

  it('requires BETTER_AUTH_SECRET only when getAuthSecret() is called and explains how to create one', () => {
    expect(() => getEnv()).not.toThrow();
    expect(() => getAuthSecret()).toThrow(/randomBytes\(32\)/);

    resetEnvForTests();
    process.env.BETTER_AUTH_SECRET = 'too-short';
    expect(() => getEnv()).toThrow(/32 characters/);
    expect(() => getEnv()).toThrow(/randomBytes\(32\)/);

    resetEnvForTests();
    const validSecret = 'a'.repeat(32);
    process.env.BETTER_AUTH_SECRET = validSecret;
    expect(getAuthSecret()).toBe(validSecret);
  });

  it('rejects APP_URL without http:// or https:// protocol', () => {
    process.env.APP_URL = 'localhost:3000';
    expect(() => getEnv()).toThrow(/APP_URL.*http:\/\/ or https:\/\//);

    resetEnvForTests();
    process.env.APP_URL = 'ftp://example.com';
    expect(() => getEnv()).toThrow(/APP_URL.*http:\/\/ or https:\/\//);

    resetEnvForTests();
    process.env.APP_URL = 'https://sanad.example';
    expect(getEnv().APP_URL).toBe('https://sanad.example');
  });
});
