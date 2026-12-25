import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const PRODUCT_ROOT = process.cwd();

describe('hardening documentation promises', () => {
  it('includes SECURITY.md with the protected, unprotected and reporting sections', () => {
    const required = [
      'README.md',
      'docs/ARCHITECTURE.md',
      'docs/GOING-ONLINE.md',
      'docs/SECURITY.md',
      'docs/GUIDE.en.md',
      'docs/GUIDE.ar.md',
    ];
    for (const relative of required) {
      expect(
        fs.existsSync(path.join(PRODUCT_ROOT, relative)),
        relative,
      ).toBe(true);
    }
    const security = fs.readFileSync(
      path.join(PRODUCT_ROOT, 'docs/SECURITY.md'),
      'utf8',
    );
    for (const phrase of [
      'not encrypted',
      'No e-mail verification',
      'No second factor',
      'Reporting a problem',
      'Registered job types',
      'style-src',
    ]) {
      expect(security.toLowerCase()).toContain(phrase.toLowerCase());
    }
    expect(security).toMatch(/no public security e-mail address/i);
  });

  it('keeps the README linked to the security document', () => {
    const readme = fs.readFileSync(
      path.join(PRODUCT_ROOT, 'README.md'),
      'utf8',
    );
    expect(readme).toMatch(/\[[^\]]+\]\(docs\/SECURITY\.md\)/);
    expect(
      fs.existsSync(path.join(PRODUCT_ROOT, 'docs', 'SECURITY.md')),
    ).toBe(true);
  });
});
