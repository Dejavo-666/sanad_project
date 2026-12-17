import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { maskClaims, scanClaims } from '@/modules/claims/scan';
import {
  maskGuideClaimFindings,
  sanitizeGuideReferences,
  scanGuideClaims,
} from '@/modules/guides/checks';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

describe('senior guide claim normalization regressions', () => {
  it('flags and fully masks a critical torque written with a full-width decimal comma', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to ４５，５ Nm before refitting the cover.';
    const findings = scanGuideClaims(content, []);
    expect(findings.map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
    const masked = maskGuideClaimFindings(content, findings);
    const text = masked.content.steps[1]!.instructions[0] ?? '';
    expect(text).toContain('{{check}}');
    expect(text).not.toMatch(/[0-9\uFF10-\uFF19]/u);
  });

  it('does not let a right-to-left mark between value and unit hide a critical torque', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 45\u200F Nm before refitting the cover.';
    expect(scanGuideClaims(content, []).map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
  });

  it('treats NFKC look-alike units such as full-width Nm as a critical torque unit', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 45 Ｎｍ before refitting the cover.';
    expect(scanGuideClaims(content, []).map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
  });

  it('scans a decimal-comma value as one quantity in the base claim scanner', () => {
    const text = 'Tighten the retaining nut to 45,5 Nm before refitting the cover.';
    const hits = scanClaims(text, []);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.text).toBe('45,5 Nm');
    const masked = maskClaims(text, hits);
    expect(masked).toContain('{{check}}');
    expect(masked).not.toMatch(/45/);
  });

  it('replaces an empty fact token with a check marker during sanitation', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] = 'Use {{fact:}} and continue.';
    const sanitized = sanitizeGuideReferences(content, new Set<string>());
    const text = sanitized.content.steps[1]!.instructions[0] ?? '';
    expect(text).not.toContain('{{fact:}}');
    expect(text).toContain('{{check}}');
  });

  it('keeps a thousands-comma torque equal to the allowed thousand value', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] = 'Tighten the retaining nut to 1,000 Nm.';
    expect(
      scanGuideClaims(content, [{ value: 1000, unit: 'Nm', source: 'user' }]),
    ).toEqual([]);
  });

  it('flags both sides of an Arabic-Indic tolerance with a zero-width space', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to ١٢\u200B ±٠٫٥ Nm before refitting the cover.';
    const finding = scanGuideClaims(content, []).find(
      (item) => item.path === 'steps[1].instructions[0]',
    );
    expect(finding?.hits.some((hit) => hit.text.includes('١٢'))).toBe(true);
    expect(finding?.hits.some((hit) => hit.text.includes('٠٫٥'))).toBe(true);
  });
});
