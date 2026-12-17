import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  enforceGuideSafety,
  isVagueInstruction,
  stepIsHandsOn,
} from '@/modules/guides/checks';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import type { RiskAssessment } from '@/modules/safety/types';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function waterRisk(level: RiskAssessment['level'] = 'caution'): RiskAssessment {
  return {
    projectId: 'project-1',
    level,
    ruleLevel: level,
    aiLevel: 'low',
    aiAvailable: true,
    reasons: [],
    hazards: [],
    requirements: [
      {
        itemKey: 'safety:water_plumbing_caution:0',
        ruleId: 'water_plumbing_caution',
        text: {
          en: 'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.',
          ar: 'أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.',
        },
      },
    ],
    checklist: [],
    missingInformation: [],
    ruleIds: ['water_plumbing_caution'],
    matchedRuleIds: ['water_plumbing_caution'],
    professional: null,
    assessedAt: '2026-12-16T00:00:00.000Z',
  };
}

function handsOnOnlyContent(): GuideContent {
  const content = fixtureContent();
  content.steps = content.steps.map((step, index) => ({
    ...step,
    key: `handson-${index}`,
    kind: 'work',
    instructions: [
      'Unscrew the retaining nut with the adjustable spanner and remove the old cartridge from the tap body.',
    ],
    warnings: [],
  }));
  return content;
}

describe('senior guide vague and safety regressions', () => {
  it('detects a short Arabic vague instruction written with an unhamzated alef', () => {
    expect(isVagueInstruction('ازل الغطاء.')).toBe(true);
  });

  it('detects a short English vague instruction with a four-word object', () => {
    const text = 'Remove the old plastic tap cover.';
    expect(Array.from(text).length).toBeLessThan(40);
    expect(isVagueInstruction(text)).toBe(true);
  });

  it('detects a vague instruction written with NFKC full-width letters', () => {
    expect(isVagueInstruction('Ｒｅｍｏｖｅ　ｔｈｅ　ｃｏｖｅｒ．')).toBe(true);
  });

  it('removes an English take-off hands-on step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'take_off_valve',
      title: 'Understand the gas valve',
      goal: 'Know what the valve controls',
      kind: 'understand',
      instructions: ['Take off the old gas valve and set it aside.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('take_off_valve');
  });

  it('removes an Arabic take-out hands-on step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'take_out_valve',
      title: 'افهم صمام الغاز',
      goal: 'اعرف ما يتحكم فيه الصمام',
      kind: 'understand',
      instructions: ['أخرج صمام الغاز القديم من مكانه.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'ar',
    });
    expect(result.removedStepKeys).toContain('take_out_valve');
  });

  it('removes an unhamzated Arabic hands-on step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'remove_gas_cover',
      title: 'افهم صمام الغاز',
      goal: 'اعرف ما يتحكم فيه الصمام',
      kind: 'understand',
      instructions: ['ازل غطاء صمام الغاز.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'ar',
    });
    expect(result.removedStepKeys).toContain('remove_gas_cover');
  });

  it('does not keep a dangerous hands-on problem action in a professional_only step', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'understand_valve',
      title: 'Understand the gas valve',
      goal: 'Know what the valve controls',
      kind: 'understand',
      instructions: ['Read the label on the gas valve and note the model.'],
      observe: 'You can read the label.',
      doneWhen: 'You know the model.',
      mistakes: [],
      problems: [
        {
          sign: 'Gas smell',
          cause: 'Leaking seal',
          action: 'Unscrew the gas pipe fitting and replace the valve.',
          stop: true,
        },
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(JSON.stringify(result.content.steps)).not.toContain(
      'Unscrew the gas pipe fitting',
    );
  });

  it('does not count a negated turn-off inside a longer sentence as isolation', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'read_label',
      title: 'Read the warning label',
      goal: 'Know what is unsafe before starting',
      kind: 'prepare',
      instructions: [
        'Read the warning label and do not turn off the water supply until the heater is cool.',
      ],
      observe: 'Check that you understand the warning.',
      doneWhen: 'You know what the label says.',
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
  });

  it('does not count a make_safe step that isolates people from the area as water isolation', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'clear_area',
      title: 'Keep the work area clear',
      goal: 'Keep people away while you work',
      kind: 'make_safe',
      instructions: [
        'Keep children and pets isolated from the work area while you work.',
      ],
      observe: 'Check that nobody is in the work area.',
      doneWhen: 'The work area is clear.',
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
  });

  it('does not classify an isolation step mentioning loosening fittings as hands-on', () => {
    const content = fixtureContent();
    const step = {
      ...content.steps[0]!,
      key: 'isolate_supply',
      title: 'Isolate the water supply',
      goal: 'Stop the water before any work',
      kind: 'make_safe',
      instructions: [waterRisk().requirements[0]!.text.en],
      warnings: [],
    };
    expect(stepIsHandsOn(step)).toBe(false);
  });

  it('does not insert a second isolation step when the first one already satisfies the rule', () => {
    const first = enforceGuideSafety(handsOnOnlyContent(), {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(first.insertedIsolationStep).toBe(true);
    const second = enforceGuideSafety(first.content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(second.insertedIsolationStep).toBe(false);
    const isolationKeys = second.content.steps
      .map((step) => step.key)
      .filter((key) => key.startsWith('safety-isolation'));
    expect(isolationKeys).toHaveLength(1);
  });
});
