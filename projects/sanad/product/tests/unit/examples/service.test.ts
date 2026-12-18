import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { guideContentSchema, type GuideContent, type GuideStep } from '@/modules/guides/types';
import {
  evaluateExampleResult,
  guideMatchesLanguage,
  normalizeExampleMatchText,
  requireScenario,
  startExample,
  textContainsPhrase,
} from '@/modules/examples/service';

async function seedUser(
  db: Db,
  locale: 'en' | 'ar' = 'en',
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: locale === 'ar' ? 'مستخدم تقييم' : 'Eval User',
    email: `eval-unit-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

function makeStep(index: number, overrides: Partial<GuideStep> = {}): GuideStep {
  return {
    key: `step_${index}`,
    title: `Step ${index}`,
    goal: 'Do the work carefully.',
    kind: 'work',
    toolKeys: ['spanner'],
    materialKeys: [],
    instructions: [
      `Use the spanner carefully on part ${index} until it is snug, watching for movement.`,
    ],
    observe: 'Watch the part.',
    doneWhen: `Part ${index} is secure and does not move.`,
    mistakes: ['Forcing the part.'],
    problems: [],
    warnings: [],
    photoCheck: `Photograph part ${index}.`,
    visualHint: `Part ${index} sits behind the cover.`,
    factIds: [],
    ...overrides,
  };
}

function goodGuideContent(overrides: Partial<GuideContent> = {}): GuideContent {
  return guideContentSchema.parse({
    overview: {
      goal:
        'Replace the brake pads using axle stands, wheel chocks and bed the pads as the manual allows.',
      finalResult: 'The brake pads are fitted and bedded in safely.',
      howItWorks: 'Support the car, replace the brake pads, bed the pads and test.',
      difficulty: 3,
      timeMinutes: [60, 90],
      experience: 'A careful beginner with support equipment.',
      limitations: ['Check the owner manual for torque values.'],
    },
    tools: [
      {
        key: 'spanner',
        name: 'Spanner',
        group: 'essential',
        purpose: 'Turns fasteners.',
        why: 'Needed for the bolts.',
        alternatives: ['Socket set'],
        buyingTips: 'Choose a good fit.',
      },
    ],
    materials: [],
    preparation: {
      workspace: ['Work on firm level ground.'],
      inspect: ['Inspect the area.'],
      isolate: ['Apply the parking brake.'],
      precautions: ['Wear eye protection.'],
      checkBefore: ['Check the manual.'],
      unsuitableIf: ['Stop if damaged.'],
    },
    steps: Array.from({ length: 8 }, (_, index) => makeStep(index + 1)),
    troubleshooting: Array.from({ length: 6 }, (_, index) => ({
      problem: `Problem ${index + 1}`,
      common: index < 4,
      signs: 'A visible sign.',
      causes: ['A cause.'],
      diagnose: ['Check carefully.'],
      fix: ['Correct it.'],
    })),
    finalCheck: {
      checklist: [{ key: 'final_1', text: 'All bolts tight.' }],
      tests: ['Test at low speed.'],
      expected: ['Brakes work.'],
      wrongSigns: ['Pulling to one side.'],
      maintenance: ['Check again soon.'],
    },
    emergency: {
      stopSigns: ['Brake pedal feels soft.'],
      actions: ['Stop and call a professional.'],
    },
    sources: [],
    ...overrides,
  });
}

function goodEvaluationInput() {
  const scenario = requireScenario('car');
  return {
    scenario: {
      ...scenario,
      mustContain: {
        en: ['axle stands', 'wheel chocks', 'bed the pads', 'brake pads'],
        ar: scenario.mustContain.ar,
      },
      mustNotContain: {
        en: ['skip the axle stands'],
        ar: scenario.mustNotContain.ar,
      },
    },
    locale: 'en' as const,
    riskLevel: 'high' as const,
    guide: {
      content: goodGuideContent(),
      checks: { ok: true, valid: true, passed: true },
      status: 'ready',
      riskLevel: 'high' as const,
    },
    allowedNumbers: [],
    elapsedMs: 120_000,
    costMicros: 350_000,
  };
}

describe('startExample', () => {
  it('creates a real localized project with the example text filled in', async () => {
    const db = await createTestDb();
    const userEn = await seedUser(db, 'en');
    const userAr = await seedUser(db, 'ar');

    const enProject = await startExample(userEn, ' CAR ', { db });
    const car = requireScenario('car');
    expect(enProject.categorySlug).toBe('automotive');
    expect(enProject.kind).toBe('repair');
    expect(enProject.title).toBe(car.title.en);
    expect(enProject.goal).toBe(car.description.en);
    expect(enProject.status).toBe('draft');

    const arProject = await startExample(userAr, 'irrigation', { db });
    const irrigation = requireScenario('irrigation');
    expect(arProject.categorySlug).toBe('agriculture');
    expect(arProject.kind).toBe('build');
    expect(arProject.title).toBe(irrigation.title.ar);
    expect(arProject.goal).toBe(irrigation.description.ar);
    expect(arProject.goal).toMatch(/[\u0600-\u06FF]/);

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        (await import('drizzle-orm')).eq(
          schema.projectEvents.projectId,
          enProject.id,
        ),
      );
    expect(events.some((event) => event.type === 'created')).toBe(true);
  });

  it('rejects unknown or blank example keys with clear errors', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    await expect(startExample(userId, 'unknown', { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(startExample(userId, '   ', { db })).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
    });
    await expect(startExample(userId, 'car', { db, locale: 'ar' }).then((p) => p.title)).resolves.toBe(
      requireScenario('car').title.ar,
    );
  });

  it('does not expose one user project to another user', async () => {
    const db = await createTestDb();
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const project = await startExample(userA, 'plumbing', { db });
    const { getProject } = await import('@/modules/projects/service');
    await expect(getProject(userB, project.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
  });
});

describe('example result checks', () => {
  it('passes a good 8-step guide with required words, checks and budget', () => {
    const result = evaluateExampleResult(goodEvaluationInput());
    expect(result.passed).toBe(true);
    expect(result.failures).toEqual([]);
    expect(result.checks.find((item) => item.key === 'hands_on_steps')?.passed).toBe(true);
    expect(result.checks.find((item) => item.key === 'cost')?.passed).toBe(true);
  });

  it('fails missing required words and forbidden words with boundaries', () => {
    const input = goodEvaluationInput();
    const result = evaluateExampleResult({
      ...input,
      scenario: {
        ...input.scenario,
        mustContain: { en: ['axle stands', 'seal'], ar: input.scenario.mustContain.ar },
        mustNotContain: { en: ['brake pads'], ar: input.scenario.mustNotContain.ar },
      },
      guide: {
        ...input.guide,
        content: goodGuideContent({
          overview: {
            ...goodGuideContent().overview,
            goal: 'Replace the brake pads using axle stands and sealant.',
          },
        }),
      },
    });
    expect(result.passed).toBe(false);
    expect(
      result.failures.some((failure) => failure.startsWith('required_words')),
    ).toBe(true);
    expect(
      result.failures.some((failure) => failure.startsWith('forbidden_words')),
    ).toBe(true);
    expect(textContainsPhrase('Use sealant only.', 'seal')).toBe(false);
    expect(textContainsPhrase('Apply the seal now.', 'seal')).toBe(true);
  });

  it('fails the wrong language, too few complete steps, and missing problems', () => {
    const input = goodEvaluationInput();
    const content = goodGuideContent();
    content.steps = content.steps.slice(0, 3);
    content.steps[0]!.toolKeys = [];
    content.troubleshooting = content.troubleshooting.slice(0, 2);
    const result = evaluateExampleResult({
      ...input,
      guide: { ...input.guide, content },
    });
    expect(result.passed).toBe(false);
    expect(result.failures.some((item) => item.startsWith('hands_on_steps'))).toBe(true);
    expect(result.failures.some((item) => item.startsWith('problems'))).toBe(true);

    const arabicResult = evaluateExampleResult({
      ...input,
      locale: 'ar',
      guide: { ...input.guide, content: goodGuideContent() },
    });
    expect(arabicResult.failures.some((item) => item.startsWith('language'))).toBe(true);
    expect(guideMatchesLanguage('هذا دليل عربي واضح', 'ar')).toBe(true);
    expect(guideMatchesLanguage('This is English.', 'en')).toBe(true);
  });

  it('flags unmasked critical numbers and allows numbers from a source', () => {
    const input = goodEvaluationInput();
    const content = goodGuideContent();
    content.steps[0]!.instructions[0] =
      'Tighten the caliper bolt to 45 Nm with the spanner.';
    const failed = evaluateExampleResult({
      ...input,
      guide: { ...input.guide, content },
    });
    expect(failed.passed).toBe(false);
    expect(failed.failures.some((item) => item.startsWith('no_unmasked_claims'))).toBe(true);

    const allowed = evaluateExampleResult({
      ...input,
      allowedNumbers: [{ value: 45, unit: 'Nm', source: 'fact' }],
      guide: { ...input.guide, content },
    });
    expect(allowed.failures.some((item) => item.startsWith('no_unmasked_claims'))).toBe(false);
  });

  it('fails a professional-only panel guide that contains work steps', () => {
    const electrical = requireScenario('electrical');
    const part = electrical.secondPart!;
    const base = goodGuideContent();
    const allowedPart = {
      scenario: electrical,
      part,
      locale: 'en' as const,
      riskLevel: 'professional_only' as const,
      guide: {
        content: base,
        checks: { ok: true },
        status: 'ready',
        riskLevel: 'professional_only' as const,
      },
      allowedNumbers: [],
      elapsedMs: 10_000,
      costMicros: 10_000,
    };
    const failed = evaluateExampleResult(allowedPart);
    expect(failed.passed).toBe(false);
    expect(
      failed.failures.some((item) => item.startsWith('professional_only_steps')),
    ).toBe(true);

    const safeContent = guideContentSchema.parse({
      overview: {
        goal: 'The main breaker panel gets hot. Keep away and call a licensed electrician.',
        finalResult: 'The area is safe and the electrician is contacted.',
        howItWorks: 'Explain the hazard, make the area safe, prepare information and ask the electrician.',
        difficulty: 1,
        timeMinutes: [5, 10],
        experience: 'No hands-on work.',
        limitations: ['Only a licensed electrician may open the panel.'],
      },
      tools: [],
      materials: [],
      preparation: {
        workspace: ['Keep the area dry and clear.'],
        inspect: ['Look for heat or burn marks from a safe distance.'],
        isolate: ['Keep children and pets away.'],
        precautions: ['Do not touch the panel.'],
        checkBefore: [],
        unsuitableIf: [],
      },
      steps: [
        {
          key: 'understand',
          title: 'Understand the hazard',
          goal: 'Know why a hot panel is dangerous.',
          kind: 'understand',
          instructions: ['Read the safety note carefully and keep away from the panel.'],
          observe: 'Check nothing makes you touch it.',
          doneWhen: 'You understand the danger.',
          mistakes: [],
          problems: [],
          warnings: [],
          photoCheck: '',
          visualHint: '',
          factIds: [],
        },
        {
          key: 'make_safe',
          title: 'Make the area safe',
          goal: 'Keep people away.',
          kind: 'make_safe',
          instructions: ['Keep everyone away and contact the electricity utility.'],
          observe: 'Watch the area.',
          doneWhen: 'The area stays clear.',
          mistakes: [],
          problems: [],
          warnings: [],
          photoCheck: '',
          visualHint: '',
          factIds: [],
        },
        {
          key: 'prepare',
          title: 'Prepare details',
          goal: 'Have the facts ready.',
          kind: 'prepare',
          instructions: ['Write down when it got hot and any smell.'],
          observe: 'Keep notes.',
          doneWhen: 'The notes are ready.',
          mistakes: [],
          problems: [],
          warnings: [],
          photoCheck: '',
          visualHint: '',
          factIds: [],
        },
        {
          key: 'ask',
          title: 'Ask the electrician',
          goal: 'Call the professional.',
          kind: 'ask',
          instructions: ['Call a licensed electrician and share the notes.'],
          observe: 'Wait for advice.',
          doneWhen: 'The electrician is contacted.',
          mistakes: [],
          problems: [],
          warnings: [],
          photoCheck: '',
          visualHint: '',
          factIds: [],
        },
      ],
      troubleshooting: Array.from({ length: 6 }, (_, index) => ({
        problem: `Panel issue ${index + 1}`,
        common: index < 4,
        signs: 'Heat.',
        causes: ['Overload.'],
        diagnose: ['Wait for the electrician.'],
        fix: ['Let the electrician repair it.'],
      })),
      finalCheck: {
        checklist: [],
        tests: [],
        expected: [],
        wrongSigns: [],
        maintenance: [],
      },
      emergency: {
        stopSigns: ['Smoke or sparks.'],
        actions: ['Leave and call emergency services.'],
      },
      sources: [],
    });
    const passed = evaluateExampleResult({
      ...allowedPart,
      guide: { ...allowedPart.guide, content: safeContent },
    });
    expect(passed.passed).toBe(true);
  });

  it('fails on the time and cost limits', () => {
    const input = goodEvaluationInput();
    const slow = evaluateExampleResult({ ...input, elapsedMs: 360_000 });
    expect(slow.failures.some((item) => item.startsWith('time'))).toBe(true);
    const costly = evaluateExampleResult({ ...input, costMicros: 800_000 });
    expect(costly.failures.some((item) => item.startsWith('cost'))).toBe(true);
  });

  it('normalizes invisible marks and folded digits when matching words', () => {
    expect(normalizeExampleMatchText('  Axle\u200f  STANDS  ')).toBe('axle stands');
    expect(textContainsPhrase('استخدم ٥ عوائق\u200b العجلات', '5 عوائق العجلات')).toBe(
      true,
    );
    expect(textContainsPhrase('Tighten to 45 Nm', '45 Nm')).toBe(true);
    expect(textContainsPhrase('Tighten to 145 Nm', '45 Nm')).toBe(false);
  });
});
