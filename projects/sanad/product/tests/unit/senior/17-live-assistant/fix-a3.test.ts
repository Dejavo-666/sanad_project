import { describe, expect, it } from 'vitest';
import { detectEmergencyActions } from '@/modules/assistant/service';
import { evaluateRules } from '@/modules/safety/rules';

describe('senior assistant fix attempt 3 edge checks', () => {
  it('still raises gasSmell when a location or competing substance word sits between gas and leaking', () => {
    const cases = [
      'The gas pipe under the sink is leaking.',
      'The gas water heater is leaking.',
      'The gas pipe near the sink is leaking.',
      'أنبوب الغاز تحت الحوض فيه تسريب.',
    ];
    const missed = cases.filter(
      (text) => !detectEmergencyActions(text).includes('gasSmell'),
    );
    expect(missed).toEqual([]);
  });

  it('still raises chemicalContact when no contact connector sits between the substance and the body part', () => {
    const cases = [
      'My eyes were exposed to bleach.',
      'My eye hurts after bleach splashed in it.',
      'تعرضت عيني للكلور.',
    ];
    const missed = cases.filter(
      (text) => !detectEmergencyActions(text).includes('chemicalContact'),
    );
    expect(missed).toEqual([]);
  });

  it('ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms', () => {
    const cases = [
      'We tested the fire alarm today.',
      'We tested our fire alarm today.',
      'اختبرنا جرس الحريق أمس.',
    ];
    const problems: string[] = [];
    for (const text of cases) {
      const actions = detectEmergencyActions(text);
      if (actions.length > 0) {
        problems.push(`assistant: ${text} -> ${actions.join(', ')}`);
      }
      if (evaluateRules(text).matchedRuleIds.includes('fire_emergency')) {
        problems.push(`rules: ${text}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
