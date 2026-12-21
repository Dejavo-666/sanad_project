import { describe, expect, it } from 'vitest';
import {
  COMMUNITY_POLICY_VERSION,
  POLICY_SECTION_IDS,
  getCommunityPolicy,
} from '@/modules/moderation/policy-content';

describe('community rules content', () => {
  it('has the same section ids and point counts in English and Arabic', () => {
    const en = getCommunityPolicy('en');
    const ar = getCommunityPolicy('ar');
    expect(en.version).toBe(1);
    expect(ar.version).toBe(1);
    expect(COMMUNITY_POLICY_VERSION).toBe(1);
    expect(en.sections.map((section) => section.id)).toEqual([
      ...POLICY_SECTION_IDS,
    ]);
    expect(ar.sections.map((section) => section.id)).toEqual(
      en.sections.map((section) => section.id),
    );
    en.sections.forEach((section, index) => {
      expect(ar.sections[index]?.points.length).toBe(section.points.length);
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      expect(ar.sections[index]?.heading.trim().length).toBeGreaterThan(0);
      for (const point of section.points) {
        expect(point.trim().length).toBeGreaterThan(0);
      }
      for (const point of ar.sections[index]!.points) {
        expect(point.trim().length).toBeGreaterThan(0);
        expect(/[\u0600-\u06ff]/.test(point)).toBe(true);
      }
    });
  });

  it('contains no links and keeps safety guidance strict in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      const policy = getCommunityPolicy(locale);
      const text = JSON.stringify(policy);
      expect(text).not.toMatch(/https?:\/\//i);
      expect(text).not.toMatch(/ask an adult|اسأل شخصًا بالغًا|اسأل بالغ/i);
      expect(policy.intro.length).toBeGreaterThan(20);
    }
    const policy = getCommunityPolicy('en');
    expect(policy.sections.find((section) => section.id === 'verified')?.points.join(' ')).toMatch(/any edit removes/i);
  });
});
