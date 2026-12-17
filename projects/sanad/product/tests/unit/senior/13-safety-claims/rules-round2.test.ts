import { describe, expect, it } from 'vitest';
import { evaluateRules } from '@/modules/safety/rules';
import type { RiskLevel } from '@/modules/safety/types';

const RANK: Record<RiskLevel, number> = {
  low: 0,
  caution: 1,
  high: 2,
  professional_only: 3,
};

function expectAtLeast(text: string, minLevel: RiskLevel): void {
  const result = evaluateRules(text);
  expect(
    RANK[result.level],
    `"${text}" returned ${result.level}, expected at least ${minLevel}`,
  ).toBeGreaterThanOrEqual(RANK[minLevel]);
}

describe('senior safety rules round 2 edge cases', () => {
  it('requires professional_only for high-voltage hybrid car battery wording in Arabic', () => {
    expectAtLeast(
      'أريد فك بطارية السيارة الهجينة ذات الجهد العالي',
      'professional_only',
    );
  });

  it('requires professional_only for high-voltage wiring in an electric car', () => {
    expectAtLeast(
      'Check the high-voltage wiring in my electric car',
      'professional_only',
    );
  });

  it('requires professional_only for replacing the main supply cable in Arabic', () => {
    expectAtLeast(
      'أريد استبدال الكابل الرئيسي للكهرباء',
      'professional_only',
    );
  });

  it('requires professional_only for a pesticide that needs a licence in Arabic', () => {
    expectAtLeast(
      'هل يمكنني استخدام مبيد يحتاج إلى ترخيص في الحديقة',
      'professional_only',
    );
  });

  it('requires professional_only for repairing a microwave without the definite article', () => {
    expectAtLeast(
      'Repairing a microwave that sparks',
      'professional_only',
    );
  });

  it('requires professional_only for repairing an Arabic microwave without the definite article', () => {
    expectAtLeast('أريد إصلاح ميكروويف لا يسخن', 'professional_only');
  });

  it('requires professional_only for adding a new socket in Arabic', () => {
    expectAtLeast(
      'أريد إضافة مقبس جديد في غرفة النوم',
      'professional_only',
    );
  });

  it('does not treat a wardrobe as a confined-space water tank', () => {
    const result = evaluateRules('أريد تنظيف خزانة الملابس في الغرفة');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat the adverb well as a well or confined space', () => {
    const result = evaluateRules('Mix the paint well and let it dry');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });
});
