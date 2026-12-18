import crypto from 'node:crypto';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  requireScenario,
  type ExampleCheckInput,
} from '@/modules/examples/service';
import type { FarmDesignInput } from '@/modules/farm/types';
import {
  guideContentSchema,
  type GuideContent,
  type GuideStep,
} from '@/modules/guides/types';

export async function seedUser(
  db: Db,
  locale: 'en' | 'ar' = 'en',
  withProfile = true,
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: locale === 'ar' ? 'مستخدم تجريبي' : 'Example Tester',
    email: `senior-examples-${userId.slice(0, 8)}@example.com`,
  });
  if (withProfile) {
    await db.insert(schema.userProfiles).values({
      userId,
      locale,
      units: 'metric',
      experience: 'beginner',
    });
  }
  return userId;
}

export const OLIVE_FIELD: FarmDesignInput = {
  shape: 'rectangle',
  lengthM: 100,
  widthM: 50,
  heightDifferenceM: 0,
  waterSource: 'well',
  availableFlowM3h: 5,
  waterQuality: 'good',
  cropId: 'olives',
  soilTexture: 'loam',
  method: 'drip',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

export function makeStep(
  index: number,
  overrides: Partial<GuideStep> = {},
): GuideStep {
  return {
    key: `step_${index}`,
    title: `Step ${index}`,
    goal: 'Do the work carefully.',
    kind: 'work',
    toolKeys: ['spanner'],
    materialKeys: [],
    instructions: [
      `Use the spanner on part ${index} until it is snug, then check it by hand.`,
    ],
    observe: 'Watch the part while you turn.',
    doneWhen: `Part ${index} is tight and does not move.`,
    mistakes: ['Over-tightening the part.'],
    problems: [],
    warnings: [],
    photoCheck: `Photograph part ${index}.`,
    visualHint: `Part ${index} sits behind the cover.`,
    factIds: [],
    ...overrides,
  };
}

export function goodGuideContent(
  overrides: Partial<GuideContent> = {},
): GuideContent {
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

export function evaluationInput(
  overrides: Partial<ExampleCheckInput> = {},
): ExampleCheckInput {
  const scenario = requireScenario('car');
  const base: ExampleCheckInput = {
    scenario,
    locale: 'en',
    riskLevel: 'high',
    guide: {
      content: goodGuideContent(),
      checks: { ok: true, valid: true, passed: true, unresolvedReferenceErrors: [] },
      status: 'ready',
      riskLevel: 'high',
    },
    allowedNumbers: [],
    elapsedMs: 120_000,
    costMicros: 350_000,
  };
  return { ...base, ...overrides };
}

export function safeProfessionalOnlyContent(): GuideContent {
  return guideContentSchema.parse({
    overview: {
      goal:
        'The main breaker panel gets hot. Keep away and call a licensed electrician.',
      finalResult: 'The area is safe and the electrician is contacted.',
      howItWorks:
        'Explain the hazard, make the area safe, prepare information and ask the electrician.',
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
        toolKeys: [],
        materialKeys: [],
        instructions: [
          'Read the safety note carefully and keep away from the panel.',
        ],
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
        toolKeys: [],
        materialKeys: [],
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
        toolKeys: [],
        materialKeys: [],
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
        toolKeys: [],
        materialKeys: [],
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
}
