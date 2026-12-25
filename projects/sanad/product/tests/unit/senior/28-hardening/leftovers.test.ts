import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { listSourceFiles } from './helpers';

function helperNames(files: ReturnType<typeof listSourceFiles>): string[] {
  const names = new Set<string>();
  for (const file of files) {
    for (const match of file.text.matchAll(
      /export\s+function\s+(get[A-Za-z0-9_]*RateLimitKey)\s*\(/g,
    )) {
      if (match[1]) names.add(match[1]);
    }
  }
  return [...names].sort();
}

describe('hardening cleanup and documentation claims', () => {
  it('enforces every exported rate-limit key helper through rateLimit or enforceRateLimit', () => {
    const files = listSourceFiles();
    const unenforced = helperNames(files).filter((name) => {
      if (name === 'getUserRateLimitKey') return false;
      const callPattern = new RegExp(
        `(?:enforceRateLimit|rateLimit)\\s*\\(\\s*${name}\\s*\\(`,
      );
      return !files.some((file) => callPattern.test(file.text));
    });
    expect(
      unenforced,
      'these exported rate-limit key helpers are never enforced',
    ).toEqual([]);
  });

  it('does not claim a manual-search rate limit in the job table when no code enforces it', () => {
    const files = listSourceFiles();
    const enforced = files.some((file) =>
      /(?:enforceRateLimit|rateLimit)\s*\(\s*getManualSearchRateLimitKey\s*\(/.test(
        file.text,
      ),
    );
    const security = fs.readFileSync(
      path.join(process.cwd(), 'docs', 'SECURITY.md'),
      'utf8',
    );
    const row =
      security
        .split('\n')
        .find((line) => line.includes('`documents.manual-search`')) ?? '';
    expect(row.length).toBeGreaterThan(0);
    expect(
      /manual-search rate limit/i.test(row) && !enforced,
      'documents.manual-search is documented with a manual-search rate limit but no code enforces one',
    ).toBe(false);
  });

  it('leaves no placeholder-only source module in src', () => {
    const offenders = listSourceFiles()
      .filter((file) => {
        const code = file.text
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/\/\/[^\n]*/g, '')
          .trim();
        return code.length === 0 || /^export\s*\{\s*\};?$/.test(code);
      })
      .map((file) => file.relativePath);
    expect(offenders, 'unused placeholder source files remain').toEqual([]);
  });
});
