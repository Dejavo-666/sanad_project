import { describe, expect, it } from 'vitest';
import {
  isMissingOrEmptySecret,
  parseEnvContent,
  setAuthSecretInEnv,
} from '../../../../scripts/lib/start-steps';

const SECRET = 'start-generated-secret-0123456789abcdefghij';

describe('start script dotenv parsing and secret writing', () => {
  it('treats a value that is only a comment after spaces as empty', () => {
    const content =
      'BETTER_AUTH_SECRET=   # generate this before signing in\nGEMINI_API_KEY=\n';
    expect(parseEnvContent(content).BETTER_AUTH_SECRET).toBe('');
    expect(isMissingOrEmptySecret(content)).toBe(true);
  });

  it('recognizes an empty quoted secret followed by an inline comment', () => {
    expect(
      isMissingOrEmptySecret('BETTER_AUTH_SECRET="" # fill me\n'),
    ).toBe(true);
    expect(
      isMissingOrEmptySecret("BETTER_AUTH_SECRET='' # fill me\n"),
    ).toBe(true);
  });

  it('parses quoted values with a trailing comment and hashes inside quotes', () => {
    expect(
      parseEnvContent('APP_URL="http://localhost:4123" # local only\n')
        .APP_URL,
    ).toBe('http://localhost:4123');
    expect(
      parseEnvContent('GEMINI_API_KEY="secret # not a comment" # note\n')
        .GEMINI_API_KEY,
    ).toBe('secret # not a comment');
    expect(
      parseEnvContent("DATA_DIR='data # folder' # note\n").DATA_DIR,
    ).toBe('data # folder');
  });

  it('keeps ordinary single-quoted and unquoted values with inline comments working', () => {
    expect(parseEnvContent("DATA_DIR='data folder'\n").DATA_DIR).toBe(
      'data folder',
    );
    expect(parseEnvContent('INLINE=value # trailing comment\n').INLINE).toBe(
      'value',
    );
  });

  it('fills an empty secret line after a UTF-8 BOM without adding a second line', () => {
    const original = `\uFEFFBETTER_AUTH_SECRET=\nAPP_URL=http://localhost:3000\n`;
    expect(setAuthSecretInEnv(original, SECRET)).toBe(
      `\uFEFFBETTER_AUTH_SECRET=${SECRET}\nAPP_URL=http://localhost:3000\n`,
    );
  });
});
