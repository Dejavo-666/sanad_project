import { describe, expect, it } from 'vitest';
import {
  collectTranslatableFields,
  extractTranslationNumbers,
  extractTranslationTokens,
  getValueAtPath,
  isWarningPath,
  setValueAtPath,
  validateGuideTranslationStructure,
  validateTranslatedField,
} from '@/modules/regions/translation-checks';
import {
  getGuideUntranslatedPaths,
  selectGuideFromState,
  stepHasUntranslatedParts,
} from '@/modules/guides/display';
import {
  guideContentSchema,
  type GuideContent,
  type GuideView,
} from '@/modules/guides/types';
import plumbingEn from '../../../fixtures/guides/plumbing.en.json';
import plumbingAr from '../../../fixtures/guides/plumbing.ar.json';

function fixtureContent(): GuideContent {
  return guideContentSchema.parse(plumbingEn);
}

function guideView(id: string, locale: 'en' | 'ar', version = 1): GuideView {
  return {
    id,
    projectId: 'project-1',
    version,
    locale,
    content: fixtureContent(),
    riskLevel: 'low',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-18T10:00:00.000Z',
  };
}

describe('senior translation token and number checks', () => {
  it('accepts tokens with changed spacing but rejects lost, extra or renamed tokens', () => {
    expect(
      extractTranslationTokens(
        'Use {{ fact:abc }} and {{check}} and again {{fact:abc}}.',
      ),
    ).toEqual(['{{check}}', '{{fact:abc}}', '{{fact:abc}}']);

    expect(
      validateTranslatedField(
        'Tighten {{ fact:abc }} and {{check}}.',
        'أحكم {{fact:abc}} وتحقق من {{ check }}.',
      ).ok,
    ).toBe(true);
    expect(
      validateTranslatedField(
        'Tighten {{fact:abc}} and {{check}}.',
        'أحكم {{fact:abc}}.',
      ).ok,
    ).toBe(false);
    expect(
      validateTranslatedField(
        'Tighten {{fact:abc}} and {{check}}.',
        'أحكم {{fact:abc}} ونفذ {{check}} و{{check}}.',
      ).ok,
    ).toBe(false);
    expect(
      validateTranslatedField(
        'Tighten {{fact:abc}}.',
        'أحكم {{fact:abd}}.',
      ).ok,
    ).toBe(false);
  });

  it('normalises Arabic/Persian digits, decimal commas, thousands and zero-width marks', () => {
    const extracted = extractTranslationNumbers(
      'Use ٢٫٥ bar, 2,5 bar, ۱٬۰۰۰ mm, 1,000 mm and 10–12 Nm.',
    );
    expect([...extracted].sort()).toEqual(
      ['2.5', '2.5', '1000', '1000', '10', '12'].sort(),
    );
    expect(extractTranslationNumbers('Value 2\u200b5 and ２５')).toEqual([
      '25',
      '25',
    ]);
    expect(
      validateTranslatedField(
        'Use 2,5 bar and 1,000 mm.',
        'استخدم 2.5 بار و1000 مم.',
      ).ok,
    ).toBe(true);
    expect(
      validateTranslatedField('Value 25 Nm', 'القيمة ٢٥ نيوتن').ok,
    ).toBe(true);
  });

  it('rejects lost numbers, changed numbers, added numbers and numbers written as words', () => {
    const source = 'Use 10 Nm and 20 bar.';
    expect(validateTranslatedField(source, 'استخدم نيوتن وبار.').ok).toBe(false);
    expect(validateTranslatedField(source, 'استخدم 11 نيوتن و20 بار.').ok).toBe(
      false,
    );
    expect(
      validateTranslatedField(source, 'استخدم 10 نيوتن و20 بار و30.').ok,
    ).toBe(false);
    expect(
      validateTranslatedField('Value 10 Nm', 'القيمة عشرة نيوتن').ok,
    ).toBe(false);
  });

  it('enforces the 60 percent warning length boundary and allows short non-warnings', () => {
    const source = 'a'.repeat(100);
    expect(
      validateTranslatedField(source, 'ب'.repeat(60), { isWarning: true }).ok,
    ).toBe(true);
    expect(
      validateTranslatedField(source, 'ب'.repeat(59), { isWarning: true }).ok,
    ).toBe(false);
    expect(
      validateTranslatedField(source, 'ب'.repeat(20), { isWarning: false }).ok,
    ).toBe(true);
    expect(validateTranslatedField(source, '   ').ok).toBe(false);
  });

  it('extracts both numbers from ranges when the unit is repeated after the dash', () => {
    expect(extractTranslationNumbers('Tighten 10 Nm–12 Nm.')).toEqual([
      '10',
      '12',
    ]);
    expect(extractTranslationNumbers('Keep water at 5°C–10°C.')).toEqual([
      '10',
      '5',
    ]);
  });

  it('accepts a faithful translation of a range whose unit is repeated on both ends', () => {
    const result = validateTranslatedField(
      'Tighten 10 Nm–12 Nm.',
      'أحكم من 10 إلى 12 نيوتن·متر.',
    );
    expect(result.ok).toBe(true);
  });

  it('extracts both numbers from simple ranges and accepts translated ranges', () => {
    expect(extractTranslationNumbers('Use 10–12 Nm')).toEqual(['10', '12']);
    expect(
      validateTranslatedField(
        'Use 10–12 bar',
        'استخدم من 10 إلى 12 بار',
      ).ok,
    ).toBe(true);
  });
});

describe('senior translation structure and path checks', () => {
  it('validates structure, array lengths, step order and schema shape', () => {
    const source = fixtureContent();
    const valid = structuredClone(source);
    valid.steps[0]!.title = 'عنوان عربي';
    expect(validateGuideTranslationStructure(source, valid).ok).toBe(true);

    const missingStep = structuredClone(source);
    missingStep.steps.pop();
    expect(validateGuideTranslationStructure(source, missingStep).ok).toBe(false);

    const reordered = structuredClone(source);
    const first = reordered.steps[0]!;
    reordered.steps[0] = reordered.steps[1]!;
    reordered.steps[1] = first;
    const reorderedResult = validateGuideTranslationStructure(source, reordered);
    expect(reorderedResult.ok).toBe(false);
    expect(reorderedResult.issues).toContain('step_order_mismatch');

    const shorterTools = structuredClone(source);
    shorterTools.tools[0]!.alternatives = ['one'];
    expect(
      validateGuideTranslationStructure(source, shorterTools).issues,
    ).toContain('array_length_mismatch:tools[0].alternatives');

    expect(
      validateGuideTranslationStructure(source, { overview: {} }).ok,
    ).toBe(false);
  });

  it('has an Arabic plumbing fixture value for every translatable field that passes every field check', () => {
    const en = fixtureContent();
    const ar = guideContentSchema.parse(plumbingAr);

    const fields = collectTranslatableFields(en);
    expect(fields.length).toBeGreaterThan(50);
    for (const field of fields) {
      const translated = getValueAtPath(ar, field.path);
      expect(typeof translated, field.path).toBe('string');
      const result = validateTranslatedField(
        field.value,
        String(translated),
        { isWarning: field.isWarning },
      );
      expect(result.ok, `${field.path}: ${result.errors.join(', ')}`).toBe(true);
    }
  });

  it('collects every translatable field and keeps structural fields and plain numeric quantities', () => {
    const content = fixtureContent();
    const fields = collectTranslatableFields(content);
    const paths = fields.map((field) => field.path);
    expect(paths).toContain('overview.goal');
    expect(paths).toContain('overview.limitations[0]');
    expect(paths).toContain('tools[0].name');
    expect(paths).toContain('tools[0].purpose');
    expect(paths).toContain('tools[0].why');
    expect(paths).toContain('tools[0].alternatives[0]');
    expect(paths).toContain('tools[0].buyingTips');
    expect(paths).toContain('materials[0].name');
    expect(paths).toContain('materials[0].compatibility');
    expect(paths).toContain('materials[0].note');
    expect(paths).toContain('preparation.workspace[0]');
    expect(paths).toContain('preparation.unsuitableIf[0]');
    expect(paths).toContain('steps[3].title');
    expect(paths).toContain('steps[3].warnings[0]');
    expect(paths).toContain('steps[3].problems[0].action');
    expect(paths).toContain('troubleshooting[0].problem');
    expect(paths).toContain('troubleshooting[5].professionalWhen');
    expect(paths).toContain('finalCheck.checklist[0].text');
    expect(paths).toContain('finalCheck.professionalInspection');
    expect(paths).toContain('emergency.actions[0]');
    expect(paths.some((path) => path.endsWith('.key'))).toBe(false);
    expect(paths).not.toContain('tools[0].originalName');
    expect(paths.some((path) => path.endsWith('.size'))).toBe(false);
    expect(paths.some((path) => path.endsWith('.unit'))).toBe(false);
    expect(paths).not.toContain('materials[0].quantity');

    const nonNumeric = fixtureContent();
    nonNumeric.materials[0]!.quantity = 'as needed';
    expect(
      collectTranslatableFields(nonNumeric).map((field) => field.path),
    ).toContain('materials[0].quantity');
  });

  it('flags exactly the warning paths from the brief', () => {
    const content = fixtureContent();
    expect(isWarningPath('overview.limitations[0]', content)).toBe(true);
    expect(isWarningPath('preparation.isolate[0]', content)).toBe(true);
    expect(isWarningPath('preparation.precautions[0]', content)).toBe(true);
    expect(isWarningPath('preparation.unsuitableIf[0]', content)).toBe(true);
    expect(isWarningPath('steps[0].warnings[0]', content)).toBe(true);
    expect(isWarningPath('steps[0].problems[0].action', content)).toBe(true);
    expect(isWarningPath('steps[2].problems[0].action', content)).toBe(false);
    expect(isWarningPath('troubleshooting[5].professionalWhen', content)).toBe(
      true,
    );
    expect(isWarningPath('finalCheck.professionalInspection', content)).toBe(
      true,
    );
    expect(isWarningPath('emergency.actions[0]', content)).toBe(true);
    expect(isWarningPath('steps[0].title', content)).toBe(false);
  });

  it('protects path helpers from prototype pollution and out-of-range indexes', () => {
    const content = fixtureContent();
    expect(getValueAtPath(content, 'overview.goal')).toBe(content.overview.goal);
    expect(getValueAtPath(content, 'steps[999].title')).toBeUndefined();
    expect(getValueAtPath(content, '__proto__.polluted')).toBeUndefined();

    const target = { overview: { goal: 'old' } };
    expect(setValueAtPath(target, 'overview.goal', 'new')).toBe(true);
    expect(target.overview.goal).toBe('new');
    expect(setValueAtPath(target, '__proto__.polluted', 'x')).toBe(false);
    expect(setValueAtPath(target, 'overview.goal', 'y')).toBe(true);
  });
});

describe('senior untranslated display helpers', () => {
  it('filters malformed untranslated paths and reports per-step notices by step key', () => {
    expect(getGuideUntranslatedPaths({ checks: {} })).toEqual([]);
    expect(
      getGuideUntranslatedPaths({
        checks: {
          translation: {
            untranslatedPaths: ['steps[1].warnings[0]', 5, null, 'tools[0].why'],
          },
        },
      }),
    ).toEqual(['steps[1].warnings[0]', 'tools[0].why']);

    const guide: Pick<GuideView, 'checks' | 'content'> = {
      checks: {
        translation: {
          sourceGuideId: 'en-1',
          untranslatedPaths: [
            'steps[1].warnings[0]',
            'steps[3].title',
            'tools[0].name',
          ],
        },
      },
      content: fixtureContent(),
    };
    expect(stepHasUntranslatedParts(guide, 'remove_cartridge')).toBe(true);
    expect(stepHasUntranslatedParts(guide, 'test_tap')).toBe(true);
    expect(stepHasUntranslatedParts(guide, 'isolate_water')).toBe(false);
    expect(stepHasUntranslatedParts(guide, 'missing_step')).toBe(false);
  });

  it('selects the active guide locale when a version exists in both languages', () => {
    const en = guideView('en-1', 'en');
    const ar = guideView('ar-1', 'ar');
    const enV2 = guideView('en-2', 'en', 2);

    const whileArabic = selectGuideFromState(
      { activeGuide: ar, guides: [enV2, ar, en] },
      { version: '1' },
    );
    expect(whileArabic.guide?.id).toBe('ar-1');
    expect(whileArabic.isActive).toBe(true);

    const whileEnglish = selectGuideFromState(
      { activeGuide: enV2, guides: [enV2, ar, en] },
      { version: '1' },
    );
    expect(whileEnglish.guide?.id).toBe('en-1');
    expect(whileEnglish.isActive).toBe(false);

    expect(
      selectGuideFromState(
        { activeGuide: enV2, guides: [enV2, ar, en] },
        { guideId: 'ar-1' },
      ).guide?.id,
    ).toBe('ar-1');
    expect(
      selectGuideFromState({ activeGuide: ar, guides: [ar] }, { guideId: 'x' })
        .notFound,
    ).toBe(true);
    expect(
      selectGuideFromState({ activeGuide: ar, guides: [ar] }, { version: '99' })
        .notFound,
    ).toBe(true);
  });
});
