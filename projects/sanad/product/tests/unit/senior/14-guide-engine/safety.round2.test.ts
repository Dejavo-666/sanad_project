import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { enforceGuideSafety } from '@/modules/guides/checks';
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

function safeProfessionalSteps(content: GuideContent): GuideContent {
  const base = content.steps[0]!;
  content.steps = [
    {
      ...base,
      key: 'understand_leak',
      title: 'Understand the leak',
      goal: 'Know what you will describe to the professional',
      kind: 'understand',
      toolKeys: [],
      materialKeys: [],
      instructions: ['Read the label on the tap and note the model.'],
      observe: 'You can read the label.',
      doneWhen: 'You know the model.',
      mistakes: [],
      problems: [],
      warnings: [],
      factIds: [],
    },
    {
      ...base,
      key: 'clear_area',
      title: 'Keep the work area clear',
      goal: 'Keep people away while you wait',
      kind: 'make_safe',
      toolKeys: [],
      materialKeys: [],
      instructions: ['Keep children and pets away from the sink area.'],
      observe: 'The area is clear.',
      doneWhen: 'Nobody is in the work area.',
      mistakes: [],
      problems: [],
      warnings: [],
      factIds: [],
    },
    {
      ...base,
      key: 'prepare_tools',
      title: 'Prepare a towel and bucket',
      goal: 'Collect what the professional may need',
      kind: 'prepare',
      toolKeys: [],
      materialKeys: [],
      instructions: ['Place a towel and a bucket beside the sink.'],
      observe: 'The area is tidy.',
      doneWhen: 'The towel and bucket are ready.',
      mistakes: [],
      problems: [],
      warnings: [],
      factIds: [],
    },
    {
      ...base,
      key: 'ask_professional',
      title: 'Ask a licensed plumber',
      goal: 'Know who to call',
      kind: 'ask',
      toolKeys: [],
      materialKeys: [],
      instructions: ['Call a licensed plumber and describe the leak.'],
      observe: 'You have the phone number.',
      doneWhen: 'A visit is booked.',
      mistakes: [],
      problems: [],
      warnings: [],
      factIds: [],
    },
  ];
  return content;
}

describe('senior guide round 2 safety edge cases', () => {
  it('does not treat a must-not turn-off instruction as an isolation step', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'read_label',
      title: 'Read the warning label',
      goal: 'Know what is unsafe before starting',
      kind: 'prepare',
      instructions: [
        'You must not turn off the water supply until the heater is cool.',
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

  it('does not count people isolated near a water heater as water isolation', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'clear_area',
      title: 'Keep the work area clear',
      goal: 'Keep people away while you work',
      kind: 'make_safe',
      instructions: [
        'Keep children and pets isolated from the work area near the water heater while you work.',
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

  it('recognizes a turn-the-water-off instruction as an existing isolation step', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'stop_water',
      title: 'Stop the water before work',
      goal: 'Stop the water flow before touching the tap',
      kind: 'make_safe',
      instructions: [
        'Turn the water off at the isolation valve under the sink.',
      ],
      observe: 'Check that the tap is dry.',
      doneWhen: 'No water flows from the tap.',
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(false);
  });

  it('removes an English take-the-valve-off hands-on step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'take_valve_off',
      title: 'Understand the gas valve',
      goal: 'Know what the valve controls',
      kind: 'understand',
      instructions: [
        'Take the old gas valve off the gas pipe and set it aside.',
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('take_valve_off');
  });

  it('removes an English hands-on step using undo and pull from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'undo_and_pull',
      title: 'Understand the gas connection',
      goal: 'Know what the connection is',
      kind: 'understand',
      instructions: [
        'Undo the compression nut on the gas pipe and pull the old valve off.',
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('undo_and_pull');
  });

  it('removes a hands-on step whose English verb contains a zero-width space', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'remove_with_mark',
      title: 'Understand the gas valve',
      goal: 'Know what the valve controls',
      kind: 'understand',
      instructions: ['Rem\u200Bove the old gas valve from the gas pipe.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('remove_with_mark');
  });

  it('removes a hands-on step written in NFKC full-width letters from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'unscrew_fullwidth',
      title: 'Understand the gas valve',
      goal: 'Know what the valve controls',
      kind: 'understand',
      instructions: ['Ｕｎｓｃｒｅｗ the old gas valve and set it aside.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('unscrew_fullwidth');
  });

  it('removes an Arabic remove-cover step phrased with the verbal noun izala from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'izala_cover',
      title: 'افهم صمام الغاز',
      goal: 'اعرف ما يتحكم فيه الصمام',
      kind: 'understand',
      instructions: ['قم بإزالة غطاء صمام الغاز.'],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'ar',
    });
    expect(result.removedStepKeys).toContain('izala_cover');
  });

  it('does not keep a hands-on problem action with undo in a professional_only step', () => {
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
          action: 'Undo the gas union and pull the valve off the pipe.',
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
      'Undo the gas union',
    );
  });

  it('removes a dangerous hands-on instruction from finalCheck tests in a professional_only guide', () => {
    const content = fixtureContent();
    content.finalCheck.tests = [
      'Unscrew the gas pipe fitting and replace the valve.',
    ];
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(JSON.stringify(result.content.finalCheck)).not.toContain(
      'Unscrew the gas pipe fitting',
    );
  });

  it('keeps an allowed understand step that tells the user not to remove a cover', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'warn_no_remove',
      title: 'Know what not to touch',
      goal: 'Stay safe until the professional arrives',
      kind: 'understand',
      instructions: [
        'You must not remove the gas valve cover; wait for the professional.',
      ],
      observe: 'You understand why.',
      doneWhen: 'You will not touch the cover.',
      mistakes: [],
      problems: [],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).not.toContain('warn_no_remove');
  });

  it('keeps a make_safe isolation step that mentions loosening fittings in a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'isolate_water',
      title: 'Isolate the water',
      goal: 'Stop the water before any work',
      kind: 'make_safe',
      instructions: [
        'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.',
      ],
      observe: 'The tap is dry.',
      doneWhen: 'No water flows.',
      mistakes: [],
      problems: [],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).not.toContain('isolate_water');
    expect(result.content.steps.some((step) => step.key === 'isolate_water')).toBe(
      true,
    );
  });

  it('does not reinsert an isolation step on a second professional_only safety pass', () => {
    const content = safeProfessionalSteps(fixtureContent());
    const risk = waterRisk('caution');
    const first = enforceGuideSafety(content, {
      risk,
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(first.insertedIsolationStep).toBe(true);
    const second = enforceGuideSafety(first.content, {
      risk,
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(second.insertedIsolationStep).toBe(false);
    expect(second.removedStepKeys).not.toContain('safety-isolation');
  });
});
