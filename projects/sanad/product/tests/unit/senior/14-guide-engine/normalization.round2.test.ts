import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanClaims } from '@/modules/claims/scan';
import {
  isVagueInstruction,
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

describe('senior guide round 2 scan and vague edge cases', () => {
  it('treats a leading-zero decimal-comma torque as 0.125 Nm rather than 125 Nm', () => {
    const text = 'Tighten the retaining nut to 0,125 Nm before refitting the cover.';
    const hits = scanClaims(text, [{ value: 0.125, unit: 'Nm', source: 'user' }]);
    expect(hits).toEqual([]);
  });

  it('does not allow an invented 0,125 Nm value merely because 125 Nm is allowed', () => {
    const text = 'Tighten the retaining nut to 0,125 Nm before refitting the cover.';
    const hits = scanClaims(text, [{ value: 125, unit: 'Nm', source: 'user' }]);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.start).toBe(text.indexOf('0,125'));
  });

  it('treats a full-width leading-zero decimal-comma torque as 0.125 Nm in the guide scanner', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to ０，１２５ Nm before refitting the cover.';
    expect(
      scanGuideClaims(content, [{ value: 0.125, unit: 'Nm', source: 'user' }]),
    ).toEqual([]);
  });

  it('detects a vague remove-the instruction under 40 characters with six object words', () => {
    const text = 'Remove the old gas pipe valve top cap.';
    expect(Array.from(text).length).toBeLessThan(40);
    expect(isVagueInstruction(text)).toBe(true);
  });

  it('detects a short vague instruction containing a word joiner', () => {
    const text = 'Remove\u2060 the old plastic tap cover.';
    expect(Array.from(text).length).toBeLessThan(40);
    expect(isVagueInstruction(text)).toBe(true);
  });

  it('detects a short vague Arabic instruction addressed to a female user', () => {
    expect(isVagueInstruction('أزيلي الغطاء.')).toBe(true);
  });
});
