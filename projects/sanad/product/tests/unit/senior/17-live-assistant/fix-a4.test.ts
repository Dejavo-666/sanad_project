import { describe, expect, it } from 'vitest';
import { detectEmergencyActions } from '@/modules/assistant/service';
import { evaluateRules } from '@/modules/safety/rules';

describe('senior assistant fix attempt 4 edge checks', () => {
  it('does not raise gasSmell for a water pipe leaking on a gas appliance', () => {
    expect(
      detectEmergencyActions('The gas boiler water pipe is leaking.'),
    ).toEqual([]);
  });

  it('does not raise chemicalContact for protective or generic exposure wording near the connector window', () => {
    const safeTexts = [
      'Avoid contact between bleach and your eyes.',
      'Protect your eyes from bleach splashes.',
      'Exposure to bleach is harmful to your eyes.',
    ];
    const matched = safeTexts.filter(
      (text) => detectEmergencyActions(text).length > 0,
    );
    expect(matched).toEqual([]);
  });

  it('raises chemicalContact for the added exposure connector forms and window', () => {
    const cases = [
      'Bleach affected my skin.',
      'The chemical affected my eyes.',
      'تعرض جلدي للكلور.',
    ];
    const missed = cases.filter(
      (text) => !detectEmergencyActions(text).includes('chemicalContact'),
    );
    expect(missed).toEqual([]);
  });

  it('ignores the added possessive and Arabic fire alarm test forms in both detectors', () => {
    const cases = [
      'They checked their fire alarm yesterday.',
      'We inspected our fire alarms last week.',
      'اختبروا جرس الحريق أمس.',
      'فحصتم إنذار الحريق اليوم.',
      'جربنا إنذار الحريق.',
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
