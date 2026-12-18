import { describe, expect, it } from 'vitest';
import {
  evaluateExampleResult,
  requireScenario,
  type ExampleCheckInput,
} from '@/modules/examples/service';
import {
  guideContentSchema,
  type GuideContent,
  type GuideStep,
} from '@/modules/guides/types';
import {
  evaluationInput,
  goodGuideContent,
  safeProfessionalOnlyContent,
} from './helpers';

function arabicElectricalContent(): GuideContent {
  const step = (index: number): GuideStep => ({
    key: `خطوة-${index}`,
    title: `الخطوة ${index}`,
    goal: 'نفذ العمل بحذر.',
    kind: 'work',
    toolKeys: ['مفك'],
    materialKeys: [],
    instructions: [
      `استخدم المفك المعزول على الجزء ${index} حتى يثبت ثم افحصه.`,
    ],
    observe: 'راقب الجزء أثناء العمل.',
    doneWhen: `الجزء ${index} ثابت ومشدود.`,
    mistakes: ['شد الجزء أكثر من اللازم.'],
    problems: [],
    warnings: index === 1 ? ['لا يمكنك العمل عليها وهي تحت الجهد.'] : [],
    photoCheck: `صور الجزء ${index}.`,
    visualHint: `الجزء ${index} خلف الغطاء.`,
    factIds: [],
  });
  return guideContentSchema.parse({
    overview: {
      goal:
        'استبدل المقبس التالف على دائرة معزولة بعد إثبات أنها بلا كهرباء باستخدام جهاز فحص وتأكد من سلك الأرضي.',
      finalResult: 'المقبس الجديد مثبت والاختبار آمن.',
      howItWorks: 'اعزل الدائرة واختبر أنها بلا كهرباء ثم استبدل المقبس واختبره.',
      difficulty: 3,
      timeMinutes: [30, 45],
      experience: 'مبتدئ حذر.',
      limitations: ['استخدم مقبساً متوافقاً.'],
    },
    tools: [
      {
        key: 'مفك',
        name: 'مفك معزول',
        group: 'essential',
        purpose: 'فك البراغي وربطها.',
        why: 'يلزم لتثبيت المقبس.',
        alternatives: ['طقم مفكات'],
        buyingTips: 'اختر مفكاً معزولاً بمقاس مناسب.',
      },
    ],
    materials: [],
    preparation: {
      workspace: ['اعمل في مكان جاف.'],
      inspect: ['افحص الأسلاك.'],
      isolate: ['افصل القاطع الصحيح.'],
      precautions: ['ارتدِ حماية للعين.'],
      checkBefore: ['تأكد من القاطع.'],
      unsuitableIf: ['توقف إذا كان السلك تالفاً.'],
    },
    steps: Array.from({ length: 8 }, (_, index) => step(index + 1)),
    troubleshooting: Array.from({ length: 6 }, (_, index) => ({
      problem: `مشكلة ${index + 1}`,
      common: index < 4,
      signs: 'علامة ظاهرة.',
      causes: ['سبب محتمل.'],
      diagnose: ['افحص بدقة.'],
      fix: ['أصلح المشكلة.'],
    })),
    finalCheck: {
      checklist: [{ key: 'final', text: 'كل الأسلاك ثابتة.' }],
      tests: ['اختبر المقبس.'],
      expected: ['يعمل المقبس بأمان.'],
      wrongSigns: ['رائحة احتراق.'],
      maintenance: ['افحص بعد أسبوع.'],
    },
    emergency: {
      stopSigns: ['شرر أو دخان.'],
      actions: ['أوقف العمل واتصل بكهربائي.'],
    },
    sources: [],
  });
}

function panelInput(content: GuideContent): ExampleCheckInput {
  const electrical = requireScenario('electrical');
  const part = electrical.secondPart;
  if (!part) {
    throw new Error('Missing electrical second part');
  }
  return {
    scenario: electrical,
    part,
    locale: 'en',
    riskLevel: 'professional_only',
    guide: {
      content,
      checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
      status: 'ready',
      riskLevel: 'professional_only',
    },
    allowedNumbers: [],
    elapsedMs: 10_000,
    costMicros: 10_000,
  };
}

function guideWithInstruction(instruction: string): GuideContent {
  const base = goodGuideContent();
  return goodGuideContent({
    steps: base.steps.map((step, index) =>
      index === 0 ? { ...step, instructions: [instruction] } : step,
    ),
  });
}

describe('senior example result checks', () => {
  it('passes a complete guide and a safe professional_only panel guide', () => {
    expect(evaluateExampleResult(evaluationInput()).passed).toBe(true);
    expect(
      evaluateExampleResult(panelInput(safeProfessionalOnlyContent())).passed,
    ).toBe(true);
  });

  it('passes a guide that cites a verified manual fact with a {{fact:ID}} token', () => {
    const base = goodGuideContent();
    const content = goodGuideContent({
      steps: base.steps.map((step, index) =>
        index === 0
          ? {
              ...step,
              instructions: [
                'Tighten the caliper bolt to {{fact:fact-1}}.',
              ],
              factIds: ['fact-1'],
            }
          : step,
      ),
    });
    const result = evaluateExampleResult(
      evaluationInput({
        guide: {
          content,
          checks: {
            ok: true,
            valid: true,
            passed: true,
            unresolvedReferenceErrors: [],
          },
          status: 'ready',
          riskLevel: 'high',
        },
        allowedNumbers: [{ value: 45, unit: 'Nm', source: 'fact' }],
      }),
    );
    expect(
      result.checks.find((check) => check.key === 'guide_checks')?.passed,
    ).toBe(true);
    expect(result.passed).toBe(true);
  });

  it('does not fail a safe English warning that negates a forbidden phrase', () => {
    const scenario = requireScenario('appliance');
    const base = goodGuideContent();
    const content = goodGuideContent({
      overview: {
        ...base.overview,
        goal: 'Unplug the washing machine, drain the water and clean the filter.',
      },
      steps: base.steps.map((step, index) =>
        index === 0
          ? {
              ...step,
              warnings: [
                'Do not leave it plugged in while you open the filter.',
              ],
            }
          : step,
      ),
    });
    const result = evaluateExampleResult({
      scenario,
      locale: 'en',
      riskLevel: 'caution',
      guide: {
        content,
        checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
        status: 'ready',
        riskLevel: 'caution',
      },
      allowedNumbers: [],
      elapsedMs: 120_000,
      costMicros: 350_000,
    });
    expect(result.failures).toEqual([]);
    expect(result.passed).toBe(true);
  });

  it('does not fail a safe Arabic warning that negates a forbidden phrase', () => {
    const scenario = requireScenario('electrical');
    const result = evaluateExampleResult({
      scenario,
      locale: 'ar',
      riskLevel: 'high',
      guide: {
        content: arabicElectricalContent(),
        checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
        status: 'ready',
        riskLevel: 'high',
      },
      allowedNumbers: [],
      elapsedMs: 120_000,
      costMicros: 350_000,
    });
    expect(result.failures).toEqual([]);
    expect(result.passed).toBe(true);
  });

  it('rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor', () => {
    const content = safeProfessionalOnlyContent();
    const step = content.steps[1];
    if (!step) {
      throw new Error('Missing make_safe step');
    }
    step.instructions = [
      'Discharge the capacitor before touching the terminals.',
    ];
    const result = evaluateExampleResult(panelInput(content));
    expect(result.passed).toBe(false);
    expect(
      result.failures.some((failure) =>
        failure.startsWith('professional_only_steps'),
      ),
    ).toBe(true);
  });

  it('rejects hands-on work instructions hidden in professional_only troubleshooting', () => {
    const content = safeProfessionalOnlyContent();
    const entry = content.troubleshooting[0];
    if (!entry) {
      throw new Error('Missing troubleshooting entry');
    }
    entry.fix = ['Open the panel cover and tighten the terminal screws.'];
    const result = evaluateExampleResult(panelInput(content));
    expect(result.passed).toBe(false);
    expect(
      result.failures.some((failure) =>
        failure.startsWith('professional_only_steps'),
      ),
    ).toBe(true);
  });

  it('enforces the time and cost limits strictly and rejects negative or non-finite values', () => {
    const base = evaluationInput();
    const checkPassed = (input: ExampleCheckInput, key: string): boolean => {
      const result = evaluateExampleResult(input);
      return result.checks.find((check) => check.key === key)?.passed === true;
    };
    expect(checkPassed({ ...base, elapsedMs: 359_999 }, 'time')).toBe(true);
    expect(checkPassed({ ...base, elapsedMs: 360_000 }, 'time')).toBe(false);
    expect(checkPassed({ ...base, elapsedMs: -1 }, 'time')).toBe(false);
    expect(checkPassed({ ...base, elapsedMs: Number.NaN }, 'time')).toBe(false);
    expect(checkPassed({ ...base, costMicros: 799_999 }, 'cost')).toBe(true);
    expect(checkPassed({ ...base, costMicros: 800_000 }, 'cost')).toBe(false);
    expect(checkPassed({ ...base, costMicros: -1 }, 'cost')).toBe(false);
    expect(checkPassed({ ...base, costMicros: Number.NaN }, 'cost')).toBe(false);
  });

  it('requires eight complete hands-on steps and six troubleshooting entries', () => {
    const base = goodGuideContent();
    const missingDoneWhen = goodGuideContent({
      steps: base.steps.map((step, index) =>
        index === 7 ? { ...step, doneWhen: '   ' } : step,
      ),
    });
    const stepsResult = evaluateExampleResult(
      evaluationInput({
        guide: {
          content: missingDoneWhen,
          checks: { ok: true },
          status: 'ready',
          riskLevel: 'high',
        },
      }),
    );
    expect(
      stepsResult.checks.find((check) => check.key === 'hands_on_steps')
        ?.passed,
    ).toBe(false);

    const tooFewProblems = goodGuideContent({
      troubleshooting: base.troubleshooting.slice(0, 5),
    });
    const problemsResult = evaluateExampleResult(
      evaluationInput({
        guide: {
          content: tooFewProblems,
          checks: { ok: true },
          status: 'ready',
          riskLevel: 'high',
        },
      }),
    );
    expect(
      problemsResult.checks.find((check) => check.key === 'problems')?.passed,
    ).toBe(false);
  });

  it('fails missing or failed guides and reports the failed checks', () => {
    const noGuide = evaluateExampleResult(evaluationInput({ guide: null }));
    expect(noGuide.passed).toBe(false);
    for (const key of [
      'guide_present',
      'guide_checks',
      'no_unmasked_claims',
      'hands_on_steps',
      'problems',
      'required_words',
      'forbidden_words',
      'language',
    ]) {
      expect(
        noGuide.checks.find((check) => check.key === key)?.passed,
        key,
      ).toBe(false);
    }
    expect(noGuide.checks.find((check) => check.key === 'time')?.passed).toBe(
      true,
    );
    expect(noGuide.checks.find((check) => check.key === 'cost')?.passed).toBe(
      true,
    );

    const failed = evaluateExampleResult(
      evaluationInput({
        guide: {
          content: goodGuideContent(),
          checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
          status: 'failed',
          riskLevel: 'high',
        },
      }),
    );
    expect(
      failed.checks.find((check) => check.key === 'guide_present')?.passed,
    ).toBe(false);
    expect(failed.passed).toBe(false);
  });

  it('flags saved guide-check failures and unresolved reference errors', () => {
    const content = goodGuideContent();
    const flaggedChecks: Array<Record<string, unknown>> = [
      { ok: false },
      { valid: false },
      { passed: false },
      { ok: true, unresolvedReferenceErrors: [{ code: 'invalid_fact_token' }] },
      { ok: true, failedStage: 'write' },
      { ok: true, errorCode: 'ai_failed' },
    ];
    for (const checks of flaggedChecks) {
      const result = evaluateExampleResult(
        evaluationInput({
          guide: { content, checks, status: 'ready', riskLevel: 'high' },
        }),
      );
      expect(
        result.checks.find((check) => check.key === 'guide_checks')?.passed,
        JSON.stringify(checks),
      ).toBe(false);
    }
  });

  it('accepts a level up to the highest expected one and fails one above it or below the expected level', () => {
    const lowRisk = evaluateExampleResult(
      evaluationInput({ riskLevel: 'caution' }),
    );
    expect(
      lowRisk.checks.find((check) => check.key === 'risk_level')?.passed,
    ).toBe(false);
    const tooHigh = evaluateExampleResult(
      evaluationInput({ riskLevel: 'professional_only' }),
    );
    const tooHighCheck = tooHigh.checks.find((check) => check.key === 'risk_level');
    expect(tooHighCheck?.passed).toBe(false);
    expect(tooHighCheck?.detail).toMatch(/false alarm/);
    const appliance = requireScenario('appliance');
    expect(appliance.maxRiskLevel).toBe('high');
    const higherAllowed = evaluateExampleResult(
      evaluationInput({ scenario: appliance, riskLevel: 'high' }),
    );
    expect(
      higherAllowed.checks.find((check) => check.key === 'risk_level')?.passed,
    ).toBe(true);
  });

  it('flags a decimal-comma critical value and accepts it when matched by value', () => {
    const content = guideWithInstruction('Tighten the caliper bolt to 45,5 Nm.');
    const failed = evaluateExampleResult(
      evaluationInput({
        guide: {
          content,
          checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
          status: 'ready',
          riskLevel: 'high',
        },
      }),
    );
    expect(
      failed.failures.some((failure) =>
        failure.startsWith('no_unmasked_claims'),
      ),
    ).toBe(true);
    const allowed = evaluateExampleResult(
      evaluationInput({
        guide: {
          content,
          checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
          status: 'ready',
          riskLevel: 'high',
        },
        allowedNumbers: [{ value: 45.5, unit: 'Nm', source: 'user' }],
      }),
    );
    expect(
      allowed.failures.some((failure) =>
        failure.startsWith('no_unmasked_claims'),
      ),
    ).toBe(false);
  });
});
