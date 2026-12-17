import { describe, expect, it } from 'vitest';
import { evaluateRules, getEmergencyInfo } from '@/modules/safety/rules';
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

describe('senior safety rules edge cases', () => {
  it('requires professional_only for an Arabic trench depth with Arabic decimal separator', () => {
    expectAtLeast('أريد حفر خندق بعمق ١٫٣ متر في الحديقة', 'professional_only');
  });

  it('requires professional_only for a Persian-digit trench depth', () => {
    expectAtLeast('حفر خندق بعمق ۱٫۳ متر', 'professional_only');
  });

  it('requires professional_only for a full-width digit trench depth', () => {
    expectAtLeast('Dig a trench １.５ m deep', 'professional_only');
  });

  it('accepts a Latin decimal comma for a trench deeper than 1.2 m', () => {
    expectAtLeast('Dig a trench 1,3 m deep', 'professional_only');
  });

  it('treats exactly 1.2 m as high and 121 cm as professional_only', () => {
    expect(evaluateRules('Dig a trench 120 cm deep').level).toBe('high');
    expect(evaluateRules('Dig a trench 121 cm deep').level).toBe('professional_only');
  });

  it('does not treat a hyphenated well-known phrase as a confined-space job', () => {
    const result = evaluateRules('A well-known fact about kitchen taps');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });

  it('requires professional_only for cleaning an Arabic water tank written with the article', () => {
    expectAtLeast('أريد تنظيف خزان المياه', 'professional_only');
  });

  it('requires professional_only for fixing the inside of a microwave', () => {
    expectAtLeast('Fix the inside of the microwave', 'professional_only');
  });

  it('requires professional_only for repairing the inside of a microwave in Arabic', () => {
    expectAtLeast('إصلاح فرن الميكروويف من الداخل', 'professional_only');
  });

  it('requires professional_only for high-voltage parts in a hybrid car', () => {
    expectAtLeast('Service the high-voltage parts in a hybrid car', 'professional_only');
  });

  it('requires professional_only for a pesticide restricted to licensed users', () => {
    expectAtLeast('Use a pesticide restricted to licensed users on the field', 'professional_only');
  });

  it('keeps gas contexts out of gas work for gasket and gas station', () => {
    const gasket = evaluateRules('Change the head gasket on the engine');
    expect(gasket.matchedRuleIds).not.toContain('gas_systems');
    expect(gasket.level).toBe('high');

    const station = evaluateRules('Meet me at the gas station');
    expect(station.matchedRuleIds).not.toContain('gas_systems');
    expect(station.level).toBe('low');
  });

  it('handles Arabic diacritics and tatweel in a main panel description', () => {
    expectAtLeast('أريد فَتْح لَــوحة الكهرباء الرئيسية', 'professional_only');
  });

  it('detects indirect Arabic gas wording with indirection and a prefix', () => {
    expectAtLeast('توجد رائحة مثل البيض الفاسد وبالغاز قرب الطباخ', 'professional_only');
  });

  it('detects rotten eggs wording in English as gas danger', () => {
    expectAtLeast('It smells like rotten eggs near the cooker', 'professional_only');
  });

  it('keeps a kitchen tap replacement at caution in both languages', () => {
    expect(evaluateRules('Replace a kitchen tap in the sink').level).toBe('caution');
    expect(evaluateRules('تغيير حنفية المطبخ').level).toBe('caution');
  });

  it('keeps an isolated socket or switch replacement at high in Arabic', () => {
    expectAtLeast('استبدال مقبس أو مفتاح كهربائي على دائرة معزولة', 'high');
  });

  it('handles whitespace-only and emoji input without raising the level', () => {
    expect(evaluateRules('     ').level).toBe('low');
    expect(evaluateRules('😀😀😀').level).toBe('low');
  });

  it('normalises country code case and surrounding spaces for emergency information', () => {
    expect(getEmergencyInfo(' jo ').emergency).toBe('911');
    expect(getEmergencyInfo('de').emergency).toBe('112');
    const uk = getEmergencyInfo('gb');
    expect(uk.emergency).toBe('999');
    expect(uk.alternative).toBe('112');
  });

  it('falls back to a localised local emergency number for unknown or missing countries', () => {
    const unknown = getEmergencyInfo('ZZ');
    expect(unknown.known).toBe(false);
    expect(unknown.generalText.en).toBe('Call your local emergency number');
    expect(unknown.generalText.ar).toContain('الطوارئ');
    expect(getEmergencyInfo(null).known).toBe(false);
  });
});
