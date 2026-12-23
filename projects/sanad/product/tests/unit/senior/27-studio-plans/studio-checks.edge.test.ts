import { describe, expect, it } from 'vitest';
import type { LessonContent } from '@/modules/academy/types';
import type { LocalizedText } from '@/db/schema';
import { canPublishWithoutPerson, runStudioChecks } from '@/modules/studio/checks';
import type { StudioCheckInput } from '@/modules/studio/checks';
import { cleanFilterLesson } from '@/server/ai/scripted-studio-content';
import { PIECE_INPUT, toolGuidePair } from './helpers';

const OBJECTIVES: LocalizedText[] = [
  { en: PIECE_INPUT.objectives.en[0], ar: PIECE_INPUT.objectives.ar[0] },
  { en: PIECE_INPUT.objectives.en[1], ar: PIECE_INPUT.objectives.ar[1] },
];

function checkInput(
  overrides: Partial<StudioCheckInput> & { content?: { en: LessonContent; ar: LessonContent } } = {},
): StudioCheckInput {
  return {
    kind: 'tool_guide',
    slug: 'studio-check-edge',
    categorySlug: 'plumbing',
    level: 1,
    title: PIECE_INPUT.title,
    objectives: OBJECTIVES,
    content: toolGuidePair(),
    ...overrides,
  };
}

function currentPiece(overrides: Partial<StudioCheckInput> = {}) {
  return checkInput(overrides);
}

function neutralToolGuide(locale: 'en' | 'ar'): LessonContent {
  const en = locale === 'en';
  const flow = {
    type: 'flow' as const,
    direction: 'horizontal' as const,
    nodes: [
      { id: 'one', label: en ? 'Open the drawer' : 'افتح الدرج', kind: 'part' as const },
      { id: 'two', label: en ? 'Wipe it dry' : 'امسحه حتى يجف', kind: 'part' as const },
      { id: 'three', label: en ? 'Close it slowly' : 'أغلقه ببطء', kind: 'outlet' as const },
    ],
    edges: [
      { from: 'one', to: 'two', kind: 'mechanical' as const },
      { from: 'two', to: 'three', kind: 'mechanical' as const },
    ],
  };
  return {
    minutes: 5,
    recap: '',
    objectiveBlocks: [0, 1],
    intro: en
      ? 'A short practical guide to looking after a tidy desk drawer.'
      : 'دليل عملي قصير للعناية بدرج مكتب مرتب.',
    blocks: [
      {
        type: 'text',
        heading: en ? 'A tidy desk' : 'مكتب مرتب',
        body: en
          ? 'Open the top drawer of a tidy desk and look at how the rail sits in its groove.'
          : 'افتح الدرج العلوي في مكتب مرتب وانظر كيف يستقر المجرى في أخدوده.',
      },
      {
        type: 'terms',
        items: [
          {
            term: en ? 'Drawer' : 'الدرج',
            original: 'Drawer',
            meaning: en ? 'The sliding box in a desk.' : 'الصندوق المنزلق في المكتب.',
          },
        ],
      },
      {
        type: 'steps',
        heading: en ? 'Three simple moves' : 'ثلاث حركات بسيطة',
        items: en
          ? ['Open the drawer slowly.', 'Wipe the inside with a dry cloth.', 'Close the drawer.']
          : ['افتح الدرج ببطء.', 'امسح داخله بقماش جاف.', 'أغلق الدرج.'],
      },
      {
        type: 'diagram',
        heading: en ? 'Order of moves' : 'ترتيب الحركات',
        spec: flow,
      },
    ],
    keyPoints: en
      ? ['Move the drawer slowly.', 'Use a dry cloth.']
      : ['حرّك الدرج ببطء.', 'استخدم قماشاً جافاً.'],
    exercise: {
      title: en ? 'Describe the drawer' : 'صف الدرج',
      steps: en
        ? ['Look at the rail and write two sentences about it.']
        : ['انظر إلى المجرى واكتب جملتين عنه.'],
      doneWhen: en ? 'Your note describes the rail.' : 'تصف ملاحظتك المجرى.',
      safety: en ? ['Observe only.'] : ['لاحظ فقط.'],
    },
    quiz: [],
  };
}

function neutralPair() {
  return { en: neutralToolGuide('en'), ar: neutralToolGuide('ar') };
}

describe('senior studio automatic checks', () => {
  it('raises the risk from a dangerous title even when the body is neutral', () => {
    const checks = runStudioChecks(
      currentPiece({
        title: {
          en: 'Replace the gas water heater burner',
          ar: 'استبدل شعلة سخان الغاز',
        },
        content: neutralPair(),
      }),
    );
    expect(checks.safetyLevel).toBe('professional_only');
  });

  it('reads safety rules over the whole content, not one string at a time', () => {
    const pair = neutralPair();
    pair.en.intro = 'Add an extra wall bracket before you start.';
    const firstBlock = pair.en.blocks[0];
    if (firstBlock?.type === 'text') {
      firstBlock.body = `${firstBlock.body} Check the socket on the wall with the power off.`;
    }
    const checks = runStudioChecks(currentPiece({ content: pair }));
    expect(checks.safetyLevel).toBe('professional_only');
  });

  it('allows a critical value in a lesson when a chosen source document states it', () => {
    const content = {
      en: cleanFilterLesson('en', 2),
      ar: cleanFilterLesson('ar', 2),
    };
    content.en.intro = `${content.en.intro} The unit is connected to a 230 V supply.`;
    const checks = runStudioChecks(
      currentPiece({
        kind: 'lesson',
        slug: 'studio-sourced-value',
        title: {
          en: 'Clean a split air conditioner filter',
          ar: 'تنظيف فلتر مكيف سبليت',
        },
        content,
        documentTexts: ['Installation label: power supply 230 V, 50 Hz.'],
      }),
    );
    expect(
      checks.errors.filter(
        (issue) => issue.message.includes('230') || issue.code === 'unsupported_claim',
      ),
    ).toEqual([]);
  });

  it('accepts a critical value in another kind only with its source document', () => {
    const withoutDoc = toolGuidePair();
    withoutDoc.en.intro = `${withoutDoc.en.intro} It runs from a 230 V supply.`;
    const flagged = runStudioChecks(currentPiece({ content: structuredClone(withoutDoc) }));
    expect(flagged.errors.some((issue) => issue.code === 'unsupported_claim')).toBe(true);

    const withDoc = runStudioChecks(
      currentPiece({
        content: structuredClone(withoutDoc),
        documentTexts: ['Nameplate: 230 V supply.'],
      }),
    );
    expect(withDoc.errors.some((issue) => issue.code === 'unsupported_claim')).toBe(false);
  });

  it('flags raw fact and check tokens in the title, objectives and body', () => {
    const pair = toolGuidePair();
    const firstBlock = pair.en.blocks[0];
    if (firstBlock?.type === 'text') {
      firstBlock.body = `${firstBlock.body} Look for {{fact:abc}} and {{ check }} here.`;
    }
    const flaggedBody = runStudioChecks(
      currentPiece({
        title: { en: 'Check {{check}} before use', ar: 'افحص {{check}} قبل الاستعمال' },
        content: pair,
      }),
    );
    expect(flaggedBody.errors.filter((issue) => issue.code === 'raw_code').length).toBeGreaterThanOrEqual(2);
    expect(
      flaggedBody.errors.every(
        (issue) => issue.code === 'raw_code' || issue.severity === 'error',
      ),
    ).toBe(true);
  });

  it('decides automatic publishing only for clean low-risk pieces', () => {
    const clean = {
      checks: { ok: true, errors: [], warnings: [], issues: [{ severity: 'warning' }] },
      critic: [{ category: 'unclear_step', severity: 'medium', quote: 'x', explanation: 'y' }],
      criticError: null,
    };
    expect(canPublishWithoutPerson({ riskLevel: 'low' }, clean)).toBe(true);
    for (const risk of ['caution', 'high', 'professional_only'] as const) {
      expect(canPublishWithoutPerson({ riskLevel: risk }, clean)).toBe(false);
    }
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        { ...clean, checks: { ok: false, errors: [{ severity: 'error' }] } },
      ),
    ).toBe(false);
    expect(canPublishWithoutPerson({ riskLevel: 'low' }, { ...clean, checks: null })).toBe(false);
    expect(canPublishWithoutPerson({ riskLevel: 'low' }, { ...clean, critic: null })).toBe(false);
    expect(
      canPublishWithoutPerson({ riskLevel: 'low' }, { ...clean, criticError: 'critic_failed' }),
    ).toBe(false);
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        {
          ...clean,
          critic: [
            {
              category: 'unsafe_advice',
              severity: 'critical',
              quote: 'Leave it running',
              explanation: 'Unsafe.',
            },
          ],
        },
      ),
    ).toBe(false);
  });
});
