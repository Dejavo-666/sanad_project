import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanClaims } from '@/modules/claims/scan';
import {
  applyRepairPatches,
  canonicalGuidePath,
  checkGuideReferences,
  enforceGuideSafety,
  findVagueInstructions,
  isVagueInstruction,
  maskGuideClaimFindings,
  normalizeSafetyMatchText,
  scanGuideClaims,
  stepIsHandsOn,
  stepIsIsolation,
} from '@/modules/guides/checks';
import {
  guideContentSchema,
  type GuideContent,
  type GuideStep,
} from '@/modules/guides/types';
import type { RiskAssessment } from '@/modules/safety/types';

function loadContent(filePath: string): GuideContent {
  return guideContentSchema.parse(
    JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown,
  );
}

describe('guide checks and fixtures', () => {
  it('has five launch-industry guide fixtures (and Arabic where useful) that are valid GuideContent', () => {
    const dir = path.join(process.cwd(), 'tests', 'fixtures', 'guides');
    const files = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    expect(files).toEqual(
      expect.arrayContaining([
        'agriculture.en.json',
        'appliances.en.json',
        'automotive.en.json',
        'electrical.en.json',
        'plumbing.ar.json',
        'plumbing.en.json',
      ]),
    );
    for (const file of files) {
      const content = loadContent(path.join(dir, file));
      const refs = checkGuideReferences(content, {
        verifiedFactIds: [],
        riskLevel: 'caution',
      });
      expect(refs.ok, `${file}: ${refs.issues.map((issue) => issue.message).join('; ')}`).toBe(true);
      expect(content.steps.length).toBeGreaterThanOrEqual(4);
      expect(content.troubleshooting.length).toBeGreaterThanOrEqual(6);
      expect(content.troubleshooting.filter((item) => item.common).length).toBeGreaterThanOrEqual(2);
      expect(content.troubleshooting.filter((item) => !item.common).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('detects short vague instructions in English and Arabic', () => {
    expect(isVagueInstruction('Remove the cover.')).toBe(true);
    expect(isVagueInstruction('Connect the pipe')).toBe(true);
    expect(isVagueInstruction('أزل الغطاء.')).toBe(true);
    expect(isVagueInstruction('صل الأنبوب')).toBe(true);
    expect(
      isVagueInstruction(
        'Lift the small cap on the handle with the flat screwdriver, then unscrew the screw behind it.',
      ),
    ).toBe(false);

    const content = loadContent(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    );
    content.steps[0]!.instructions = ['Remove the cover.'];
    const findings = findVagueInstructions(content);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe('steps[0].instructions[0]');
  });

  it('scans tool sizes and material specifications for critical claims and masks them', () => {
    const content = loadContent(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    );
    content.tools[0]!.size = '21 mm';
    content.materials[0]!.spec = 'Rated to 10 bar';
    content.steps[0]!.instructions[0] = 'Tighten the nut to 45 Nm before testing the tap.';
    const findings = scanGuideClaims(content, []);
    const paths = findings.map((finding) => finding.path);
    expect(paths).toContain('tools[0].size');
    expect(paths).toContain('materials[0].spec');
    expect(paths).toContain('steps[0].instructions[0]');

    const masked = maskGuideClaimFindings(content, findings);
    expect(masked.maskedFields.length).toBeGreaterThanOrEqual(3);
    expect(masked.content.tools[0]!.size).toBe('{{check}}');
    expect(masked.content.materials[0]!.spec).toBe('Rated to {{check}}');
    expect(masked.content.steps[0]!.instructions[0]).toContain('{{check}}');
  });

  it('checks references, duplicate keys, tool use and verified fact tokens', () => {
    const content = loadContent(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    );
    content.steps[1]!.key = content.steps[0]!.key;
    content.steps[0]!.toolKeys.push('ghost-tool');
    content.steps[0]!.materialKeys.push('ghost-material');
    content.steps[0]!.factIds.push('ghost-fact');
    content.steps[0]!.instructions[0] = 'Use {{fact:ghost-fact}} here.';
    content.tools.push({
      key: 'unused-tool',
      name: 'Unused tool',
      group: 'essential',
      purpose: 'Nothing',
      why: 'Nothing',
      alternatives: [],
      buyingTips: 'None',
    });
    const result = checkGuideReferences(content, {
      verifiedFactIds: ['real-fact'],
      riskLevel: 'caution',
    });
    expect(result.ok).toBe(false);
    expect(result.duplicateStepKeys.length).toBeGreaterThan(0);
    expect(result.unknownToolKeys).toContain('ghost-tool');
    expect(result.unknownMaterialKeys).toContain('ghost-material');
    expect(result.unknownFactIds).toContain('ghost-fact');
    expect(result.invalidFactTokens.some((item) => item.factId === 'ghost-fact')).toBe(true);
    expect(result.unusedToolKeys).toContain('unused-tool');
  });

  it('filters hands-on steps for professional_only and inserts isolation from the rule text', () => {
    const content = loadContent(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    );
    const professional = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    for (const step of professional.content.steps) {
      expect(['understand', 'make_safe', 'prepare', 'ask']).toContain(step.kind);
    }
    expect(professional.removedHandsOnSteps.length).toBeGreaterThan(0);

    const risky = loadContent(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    );
    const risk = {
      projectId: 'p1',
      level: 'caution' as const,
      ruleLevel: 'caution' as const,
      aiLevel: 'low' as const,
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
      assessedAt: new Date().toISOString(),
    };
    risky.steps = risky.steps.map((step, index) => ({
      ...step,
      key: `handson-${index}`,
      kind: 'work',
      instructions: [
        'Unscrew the retaining nut with the spanner and remove the old cartridge from the tap body.',
      ],
    }));
    const inserted = enforceGuideSafety(risky, {
      risk,
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(inserted.insertedIsolationStep).toBe(true);
    expect(inserted.content.steps[0]?.kind).toBe('make_safe');
    expect(inserted.content.steps[0]?.instructions.join(' ')).toContain('isolation valve');
  });
});

function plumbing(name = 'plumbing.en.json'): GuideContent {
  return loadContent(path.join(process.cwd(), 'tests', 'fixtures', 'guides', name));
}

function waterRisk(level: RiskAssessment['level'] = 'caution'): RiskAssessment {
  return {
    projectId: 'p1',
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

function safeStep(
  base: GuideStep,
  key: string,
  kind: string,
  instruction: string,
  title = 'Step',
): GuideStep {
  return {
    ...base,
    key,
    kind,
    title,
    goal: title,
    toolKeys: [],
    materialKeys: [],
    instructions: [instruction],
    observe: title,
    doneWhen: title,
    mistakes: [],
    problems: [],
    warnings: [],
    factIds: [],
  };
}

describe('guide checks after review round 1', () => {
  it('reads a leading-zero decimal comma as a decimal, and 1,500 as thousands', () => {
    const text = 'Tighten the retaining nut to 0,125 Nm before refitting the cover.';
    expect(scanClaims(text, [{ value: 0.125, unit: 'Nm', source: 'user' }])).toEqual([]);
    const invented = scanClaims(text, [{ value: 125, unit: 'Nm', source: 'user' }]);
    expect(invented).toHaveLength(1);
    expect(invented[0]?.start).toBe(text.indexOf('0,125'));
    expect(
      scanClaims('The heater draws 1,500 W at full power.', [
        { value: 1500, unit: 'W', source: 'user' },
      ]),
    ).toEqual([]);
  });

  it('catches vague wording with long objects, invisible characters and Arabic feminine and plural forms', () => {
    expect(isVagueInstruction('Remove the old gas pipe valve top cap.')).toBe(true);
    expect(isVagueInstruction('Remove⁠ the old plastic tap cover.')).toBe(true);
    expect(isVagueInstruction('Remove᠎ the cover.')).toBe(true);
    expect(isVagueInstruction('أزيلي الغطاء.')).toBe(true);
    expect(isVagueInstruction('أزيلوا الغطاء.')).toBe(true);
    expect(isVagueInstruction('افتحي الغطاء.')).toBe(true);
    expect(isVagueInstruction('ازل الغطاء.')).toBe(true);
  });

  it('applies repair patches only to existing fields of the same shape', () => {
    const content = plumbing();
    const result = applyRepairPatches(content, [
      { path: 'overview.injectedField', value: 'injected' },
      { path: 'steps[0].instructions', value: 'not an array' },
      { path: 'overview.goal', value: ['not', 'a', 'string'] },
      { path: 'steps[0].title', value: 'A clearer title' },
    ]);
    expect(result.appliedFields).toEqual(['steps[0].title']);
    expect(Reflect.get(result.content.overview, 'injectedField')).toBeUndefined();
    expect(result.content.overview.goal).toBe(content.overview.goal);
    expect(result.content.steps[0]?.title).toBe('A clearer title');
    expect(canonicalGuidePath('steps[0].instructions[1]')).toBe(
      canonicalGuidePath('steps.0.instructions.1'),
    );
  });

  it('keeps safe Arabic professional_only steps whose words only contain hands-on stems', () => {
    const content = plumbing('plumbing.ar.json');
    const base = content.steps[0]!;
    content.steps = [
      safeStep(base, 'ask', 'ask', 'اتصل بفني غاز مرخص واشرح المشكلة.', 'اسأل الفني'),
      safeStep(base, 'understand', 'understand', 'اقرأ الملصق واكتب وصف المشكلة.', 'افهم المشكلة'),
      safeStep(base, 'prep', 'prepare', 'جهز رقم الهاتف ونصف ساعة من وقتك.', 'جهز المعلومات'),
      safeStep(base, 'safe', 'make_safe', 'أبعد الأطفال عن المكان.', 'اجعل المكان آمنا'),
    ];
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'ar',
    });
    expect(result.removedStepKeys).toEqual([]);
    expect(result.professionalOnlyFallback).toBe(false);
  });

  it('removes Arabic professional_only steps written with verbal nouns, prefixes or pipe disconnection', () => {
    for (const instruction of [
      'قم بإزالة غطاء صمام الغاز.',
      'وفك الصامولة عن الأنبوب.',
      'افصل الأنبوب عن الصمام.',
      'افصلي الأنبوب عن الصمام.',
      'افتحي غطاء الجهاز.',
      'أزيلي الغطاء القديم.',
    ]) {
      const content = plumbing('plumbing.ar.json');
      content.steps[0] = safeStep(content.steps[0]!, 'danger', 'understand', instruction);
      const result = enforceGuideSafety(content, {
        riskLevel: 'professional_only',
        locale: 'ar',
      });
      expect(result.removedStepKeys, instruction).toContain('danger');
    }
  });

  it('keeps make-safe isolation steps in professional_only guides in both languages', () => {
    for (const [instruction, locale] of [
      ['Disconnect the power at the main breaker.', 'en'],
      ['Close the nearest isolation valve and open the tap to release pressure before loosening fittings.', 'en'],
      ['Turn the water off at the isolation valve under the sink.', 'en'],
      ['افصل الكهرباء من القاطع الرئيسي.', 'ar'],
      ['أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.', 'ar'],
    ] as const) {
      const content = plumbing(locale === 'ar' ? 'plumbing.ar.json' : 'plumbing.en.json');
      content.steps[0] = safeStep(content.steps[0]!, 'isolate', 'make_safe', instruction);
      const result = enforceGuideSafety(content, {
        riskLevel: 'professional_only',
        locale,
      });
      expect(result.removedStepKeys, instruction).not.toContain('isolate');
      expect(result.content.steps.some((step) => step.key === 'isolate'), instruction).toBe(true);
    }
  });

  it('still removes a make-safe step that disconnects a pipe or adds hands-on work after isolating', () => {
    for (const instruction of [
      'Disconnect the supply pipe from the valve.',
      'Turn off the water. Before you start, unscrew the valve body.',
      'Turn off the gas, then take the regulator off the bottle.',
      'Isolate the power after removing the cover.',
    ]) {
      const content = plumbing();
      content.steps[0] = safeStep(content.steps[0]!, 'mixed', 'make_safe', instruction);
      const result = enforceGuideSafety(content, {
        riskLevel: 'professional_only',
        locale: 'en',
      });
      expect(result.removedStepKeys, instruction).toContain('mixed');
    }
  });

  it('treats an action after "Before you start," as hands-on', () => {
    const base = plumbing().steps[0]!;
    expect(
      stepIsHandsOn(
        safeStep(base, 's', 'make_safe', 'Turn off the water. Before you start, unscrew the valve body.'),
      ),
    ).toBe(true);
    expect(
      stepIsHandsOn(
        safeStep(base, 's', 'make_safe', 'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.'),
      ),
    ).toBe(false);
  });

  it('recognises isolation wording only when the target is what is isolated', () => {
    const base = plumbing().steps[0]!;
    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'Isolate the water supply at the stopcock.'))).toBe(true);
    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'The heater is now isolated.'))).toBe(true);
    expect(
      stepIsIsolation(
        safeStep(base, 's', 'make_safe', 'Keep children and pets isolated from the work area near the water heater while you work.'),
      ),
    ).toBe(false);
    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'Turn the water off at the isolation valve under the sink.'))).toBe(true);
    expect(stepIsIsolation(safeStep(base, 's', 'prepare', 'You must not turn off the water supply until the heater is cool.'))).toBe(false);
    expect(stepIsIsolation(safeStep(base, 's', 'prepare', 'اعرف مكان صمام العزل.'))).toBe(false);
  });

  it('keeps negated warnings and evacuation advice in professional_only guides', () => {
    for (const instruction of [
      'You must not remove the gas valve cover; wait for the professional.',
      "You shouldn't unscrew anything; call the gas engineer.",
      'There is no need to take the valve off yourself.',
      'Take everyone out of the house and call the emergency number.',
      'اخرج من المنزل فورا واتصل بالطوارئ.',
      'لا تفك أي شيء وانتظر الفني.',
    ]) {
      const content = plumbing();
      content.steps[0] = safeStep(content.steps[0]!, 'keep', 'understand', instruction);
      const result = enforceGuideSafety(content, {
        riskLevel: 'professional_only',
        locale: 'en',
      });
      expect(result.removedStepKeys, instruction).not.toContain('keep');
    }
  });

  it('removes English hands-on verbs in every form from professional_only steps', () => {
    for (const instruction of [
      'Take the old gas valve off the gas pipe and set it aside.',
      'Undo the compression nut on the gas pipe and pull the old valve off.',
      'Rem​ove the old gas valve from the gas pipe.',
      'Ｕｎｓｃｒｅｗ the old gas valve and set it aside.',
      'Unclip the burner cover.',
      'Screw it back in by hand.',
    ]) {
      const content = plumbing();
      content.steps[0] = safeStep(content.steps[0]!, 'danger', 'understand', instruction);
      const result = enforceGuideSafety(content, {
        riskLevel: 'professional_only',
        locale: 'en',
      });
      expect(result.removedStepKeys, instruction).toContain('danger');
    }
  });

  it('does not reinsert or remove the isolation step on a second professional_only pass', () => {
    const content = plumbing();
    const base = content.steps[0]!;
    content.steps = [
      safeStep(base, 'u', 'understand', 'Read the label on the tap and note the model.'),
      safeStep(base, 'm', 'make_safe', 'Keep children and pets away from the sink area.'),
      safeStep(base, 'p', 'prepare', 'Place a towel and a bucket beside the sink.'),
      safeStep(base, 'a', 'ask', 'Call a licensed plumber and describe the leak.'),
    ];
    const first = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(first.insertedIsolationStep).toBe(true);
    const second = enforceGuideSafety(first.content, {
      risk: waterRisk(),
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(second.insertedIsolationStep).toBe(false);
    expect(second.removedStepKeys).not.toContain('safety-isolation');
    expect(second.content.steps.filter((step) => step.key.startsWith('safety-isolation'))).toHaveLength(1);
  });

  it('scrubs hands-on text from every free-text list of a professional_only guide but keeps isolation', () => {
    const content = plumbing();
    content.finalCheck.tests = ['Unscrew the gas pipe fitting and replace the valve.', 'Smell near the meter.'];
    content.finalCheck.expected = ['Loosen the union nut slightly.', 'No smell of gas.'];
    content.finalCheck.maintenance = ['Tighten the regulator every year.', 'Book a yearly gas safety check.'];
    content.finalCheck.checklist = [
      { key: 'c1', text: 'Disconnect the hose from the regulator.' },
      { key: 'c2', text: 'The professional has signed the report.' },
    ];
    content.preparation.workspace = ['Remove the cooker from its housing.', 'Open the windows.'];
    content.preparation.isolate = ['Turn off the gas at the meter.', 'Cut the gas pipe below the valve.'];
    content.emergency.actions = ['Turn off the gas at the meter.', 'Unscrew the regulator.'];
    content.steps[0] = {
      ...safeStep(content.steps[0]!, 'u', 'understand', 'Read the label on the gas valve.'),
      warnings: ['Turn off the gas at the meter if you smell gas.', 'Never smoke near the meter.'],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    const saved = result.content;
    expect(saved.finalCheck.tests).toEqual(['Smell near the meter.']);
    expect(saved.finalCheck.expected).toEqual(['No smell of gas.']);
    expect(saved.finalCheck.maintenance).toEqual(['Book a yearly gas safety check.']);
    expect(saved.finalCheck.checklist.map((item) => item.key)).toEqual(['c2']);
    expect(saved.preparation.workspace).toEqual(['Open the windows.']);
    expect(saved.preparation.isolate).toEqual(['Turn off the gas at the meter.']);
    expect(saved.emergency.actions).toEqual(['Turn off the gas at the meter.']);
    const kept = saved.steps.find((step) => step.key === 'u');
    expect(kept?.warnings).toEqual([
      'Turn off the gas at the meter if you smell gas.',
      'Never smoke near the meter.',
    ]);
  });

  it('inserts the isolation step only once for every safety rule, in both languages and levels', () => {
    const rules = (
      JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'content', 'safety', 'rules.json'), 'utf8'),
      ) as { rules: Array<{ id: string; requirements: { en: string[]; ar: string[] } }> }
    ).rules;
    for (const level of ['caution', 'professional_only'] as const) {
      for (const locale of ['en', 'ar'] as const) {
        for (const rule of rules) {
          const risk: RiskAssessment = {
            ...waterRisk(level),
            ruleIds: [rule.id],
            matchedRuleIds: [rule.id],
            requirements: rule.requirements.en.map((en, index) => ({
              itemKey: `safety:${rule.id}:${index}`,
              ruleId: rule.id,
              text: { en, ar: rule.requirements.ar[index] ?? '' },
            })),
          };
          const content = plumbing();
          const base = content.steps[0]!;
          content.steps = [
            safeStep(base, 'u', 'understand', 'Read the label and note the model.'),
            safeStep(base, 'm', 'make_safe', 'Keep children and pets away.'),
            safeStep(base, 'p', 'prepare', 'Unscrew the cover and remove the old part.'),
            safeStep(base, 'a', 'ask', 'Call a licensed professional.'),
          ];
          const first = enforceGuideSafety(content, { risk, riskLevel: level, locale });
          const second = enforceGuideSafety(first.content, { risk, riskLevel: level, locale });
          const label = `${level} ${locale} ${rule.id}`;
          expect(second.insertedIsolationStep, label).toBe(false);
          expect(second.removedStepKeys, label).not.toContain('safety-isolation');
          expect(
            second.content.steps.filter((step) => step.key.startsWith('safety-isolation')).length,
            label,
          ).toBe(first.insertedIsolationStep ? 1 : 0);
        }
      }
    }
  });

  it('keeps a negation across the alternatives joined by "or"', () => {
    const content = plumbing();
    content.steps[0] = safeStep(
      content.steps[0]!,
      'keep',
      'understand',
      'Do not force a seized valve or old plastic fitting; stop if it cracks or leaks.',
    );
    const result = enforceGuideSafety(content, { riskLevel: 'professional_only', locale: 'en' });
    expect(result.removedStepKeys).not.toContain('keep');
  });
});

describe('guide checks after review round 2', () => {
  function professionalOnly(
    kind: string,
    instruction: string,
    locale: 'en' | 'ar' = 'en',
  ): string[] {
    const content = plumbing(locale === 'ar' ? 'plumbing.ar.json' : 'plumbing.en.json');
    content.steps[0] = safeStep(content.steps[0]!, 'target', kind, instruction);
    return enforceGuideSafety(content, { riskLevel: 'professional_only', locale }).removedStepKeys;
  }

  function rulesRisk(ruleIds: string[]): RiskAssessment {
    const rules = (
      JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'content', 'safety', 'rules.json'), 'utf8'),
      ) as { rules: Array<{ id: string; requirements: { en: string[]; ar: string[] } }> }
    ).rules.filter((rule) => ruleIds.includes(rule.id));
    expect(rules.map((rule) => rule.id).sort()).toEqual([...ruleIds].sort());
    return {
      ...waterRisk('professional_only'),
      ruleIds,
      matchedRuleIds: ruleIds,
      requirements: rules.flatMap((rule) =>
        rule.requirements.en.map((en, index) => ({
          itemKey: `safety:${rule.id}:${index}`,
          ruleId: rule.id,
          text: { en, ar: rule.requirements.ar[index] ?? '' },
        })),
      ),
    };
  }

  it('treats capacitor discharge as hands-on in professional_only steps', () => {
    for (const [instruction, locale] of [
      ['Discharge the capacitor with an insulated screwdriver.', 'en'],
      ['Unplug the microwave and discharge the capacitor.', 'en'],
      ['فرّغ المكثف بمفك معزول.', 'ar'],
    ] as const) {
      expect(professionalOnly('make_safe', instruction, locale), instruction).toContain('target');
    }
    expect(professionalOnly('understand', 'Never discharge the capacitor yourself.')).not.toContain('target');
  });

  it('never inserts capacitor discharge as the isolation step of a professional_only guide', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = plumbing();
      const base = content.steps[0]!;
      content.steps = [
        safeStep(base, 'u', 'understand', 'Read the label and note the model.'),
        safeStep(base, 'm', 'make_safe', 'Keep children and pets away.'),
        safeStep(base, 'p', 'prepare', 'Unscrew the cover and remove the old part.'),
        safeStep(base, 'a', 'ask', 'Call a licensed professional.'),
      ];
      const result = enforceGuideSafety(content, {
        risk: rulesRisk(['microwave_inside', 'capacitors']),
        riskLevel: 'professional_only',
        locale,
      });
      expect(result.insertedIsolationStep, locale).toBe(true);
      const inserted = result.content.steps.find((step) => step.key.startsWith('safety-isolation'));
      const text = inserted?.instructions.join('\n') ?? '';
      if (locale === 'en') {
        expect(text).toContain('Unplug the oven and stop using it');
      } else {
        expect(text).toContain('افصل الفرن عن الكهرباء وتوقف عن استخدامه');
      }
      expect(text).not.toMatch(/discharg/i);
      expect(text).not.toContain('فرّغ');
      expect(text).not.toContain('فرغ');
    }
  });

  it('scrubs capacitor discharge from the free-text lists of a professional_only guide', () => {
    const content = plumbing();
    content.preparation.isolate = ['Unplug the microwave and discharge the capacitor.', 'Unplug the microwave.'];
    content.finalCheck.checklist = [
      { key: 'c1', text: 'The capacitor has been discharged.' },
      { key: 'c2', text: 'The technician has signed the report.' },
    ];
    content.troubleshooting[0] = {
      ...content.troubleshooting[0]!,
      fix: ['Discharge the capacitor before touching anything.', 'Keep the microwave unplugged.'],
    };
    content.steps[0] = {
      ...safeStep(content.steps[0]!, 'u', 'understand', 'Read the label on the microwave.'),
      problems: [
        {
          sign: 'The microwave hums.',
          cause: 'A charged capacitor.',
          action: 'Discharge the capacitor with a resistor.',
          stop: false,
        },
      ],
    };
    const result = enforceGuideSafety(content, { riskLevel: 'professional_only', locale: 'en' });
    expect(result.content.preparation.isolate).toEqual(['Unplug the microwave.']);
    expect(result.content.finalCheck.checklist.map((item) => item.key)).toEqual(['c2']);
    const kept = result.content.steps.find((step) => step.key === 'u');
    expect(result.content.troubleshooting[0]?.fix).toEqual(['Keep the microwave unplugged.']);
    expect(kept?.problems).toEqual([]);
  });

  it('treats cutting or disconnecting a supply pipe, line or regulator as hands-on', () => {
    for (const instruction of [
      'Cut the gas supply line below the valve.',
      'Cut the water supply pipe below the valve.',
      'Turn off the gas. Cut the gas supply pipe.',
      'Disconnect the heater supply pipe.',
      'Disconnect the appliance from the gas pipe.',
    ]) {
      expect(professionalOnly('make_safe', instruction), instruction).toContain('target');
    }
    for (const instruction of [
      'Disconnect the power at the main breaker.',
      'Cut off the gas supply at the meter.',
    ]) {
      expect(professionalOnly('make_safe', instruction), instruction).not.toContain('target');
    }
  });

  it('treats Arabic disconnection as isolation only for power, water, gas or a whole device', () => {
    for (const instruction of [
      'افصل المنظم عن الأسطوانة.',
      'افصل الصمام عن أنبوب الغاز.',
      'افصل خط الغاز عن الجهاز.',
    ]) {
      for (const kind of ['understand', 'make_safe']) {
        expect(professionalOnly(kind, instruction, 'ar'), `${kind} ${instruction}`).toContain('target');
      }
    }
    for (const instruction of [
      'افصل الكهرباء من القاطع الرئيسي.',
      'افصلي الكهرباء من القاطع.',
      'افصل الفرن عن الكهرباء.',
    ]) {
      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).not.toContain('target');
    }
    const base = plumbing('plumbing.ar.json').steps[0]!;
    for (const instruction of [
      'أطفئ الجهاز وافصله ثم ارتد القفازات.',
      'أطفئ وافصل قبل لمس أي جزء.',
    ]) {
      expect(stepIsIsolation(safeStep(base, 's', 'make_safe', instruction)), instruction).toBe(true);
      expect(stepIsHandsOn(safeStep(base, 's', 'make_safe', instruction)), instruction).toBe(false);
    }
  });

  it('treats Arabic disconnection from a gas line, pipe or hose as hands-on', () => {
    for (const instruction of [
      'افصل الجهاز عن خط الغاز.',
      'افصل السخان عن أنبوب الغاز.',
      'افصل الفرن عن خرطوم الغاز.',
      'افصله عن أنبوب الغاز.',
      'أطفئ الطباخ وافصله عن وصلة الغاز.',
    ]) {
      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).toContain('target');
    }
    for (const instruction of [
      'افصل الكهرباء من القاطع الرئيسي.',
      'افصلي الكهرباء من القاطع.',
      'افصل الفرن عن الكهرباء.',
      'افصل الجهاز عن الكهرباء قبل تنظيفه.',
      'أطفئ الجهاز وافصله ثم انتظر.',
    ]) {
      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).not.toContain('target');
    }
  });

  it('exempts people, flames and flammable things only when the phrase ends there', () => {
    for (const instruction of [
      'Take the flame failure device out of the burner.',
      'Remove the flame sensor.',
      'Remove the ignition source cover.',
      'Remove the combustible gas detector housing.',
      'Remove any flammable gas fittings from the cooker.',
    ]) {
      expect(professionalOnly('understand', instruction), instruction).toContain('target');
    }
    for (const instruction of [
      'Take everyone out of the house.',
      'Remove flammable materials from the area.',
      'Remove all ignition sources.',
      'Remove the children from the room.',
    ]) {
      expect(professionalOnly('understand', instruction), instruction).not.toContain('target');
    }
  });

  it('ends a negated clause at a colon or a dash', () => {
    for (const instruction of [
      'Never touch the wires: unscrew the fuse holder instead.',
      'You cannot skip this: unscrew the valve.',
      'Do not panic — unscrew the valve.',
      'Do not panic – unscrew the valve.',
    ]) {
      expect(professionalOnly('understand', instruction), instruction).toContain('target');
    }
  });

  it('does not let a negation inside a condition hide the action after it', () => {
    expect(
      professionalOnly('understand', 'If the nut cannot be turned by hand use a wrench to undo it.'),
    ).toContain('target');
    expect(
      professionalOnly('understand', 'When the valve does not move never unscrew the body.'),
    ).not.toContain('target');
    expect(professionalOnly('understand', 'Never loosen the nut to remove the cap.')).not.toContain('target');
    const base = plumbing().steps[0]!;
    expect(
      stepIsIsolation(safeStep(base, 's', 'make_safe', 'If you cannot turn off the water call a plumber.')),
    ).toBe(false);
  });

  it('keeps Arabic-Indic digits when it strips invisible characters and diacritics', () => {
    expect(normalizeSafetyMatchText('٠١٢٣٤٥٦٧٨٩٪')).toBe('٠١٢٣٤٥٦٧٨٩٪');
    expect(normalizeSafetyMatchText('شُدّ ١٢ نيوتن')).toBe('شد ١٢ نيوتن');
  });
});
