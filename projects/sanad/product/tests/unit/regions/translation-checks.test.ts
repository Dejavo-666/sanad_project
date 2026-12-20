import { describe, expect, it } from 'vitest';
import {
  collectTranslatableFields,
  extractTranslationNumbers,
  extractTranslationTokens,
  isWarningPath,
  validateGuideTranslationStructure,
  validateTranslatedField,
} from '@/modules/regions/translation-checks';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';
import plumbingEn from '../../fixtures/guides/plumbing.en.json';

function fixtureContent(): GuideContent {
  return guideContentSchema.parse(plumbingEn);
}

describe('guide translation checks', () => {
  it('collects translatable paths and keeps structural fields', () => {
    const content = fixtureContent();
    const fields = collectTranslatableFields(content);
    const paths = fields.map((field) => field.path);
    expect(paths).toContain('overview.goal');
    expect(paths).toContain('tools[0].name');
    expect(paths).toContain('materials[0].name');
    expect(paths).toContain('steps[3].warnings[0]');
    expect(paths).toContain('steps[0].problems[0].action');
    expect(paths).toContain('troubleshooting[0].problem');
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

    expect(isWarningPath('overview.limitations[0]', content)).toBe(true);
    expect(isWarningPath('preparation.isolate[0]', content)).toBe(true);
    expect(isWarningPath('preparation.precautions[0]', content)).toBe(true);
    expect(isWarningPath('preparation.unsuitableIf[0]', content)).toBe(true);
    expect(isWarningPath('steps[0].warnings[0]', content)).toBe(true);
    expect(isWarningPath('steps[0].problems[0].action', content)).toBe(true);
    expect(isWarningPath('steps[2].problems[0].action', content)).toBe(false);
    expect(isWarningPath('finalCheck.professionalInspection', content)).toBe(
      true,
    );
    expect(isWarningPath('troubleshooting[5].professionalWhen', content)).toBe(
      true,
    );
  });

  it('checks tokens and numbers with Arabic digits, decimal commas, thousands and ranges', () => {
    expect(extractTranslationTokens('Use {{ fact:f1 }} and {{check}}.')).toEqual([
      '{{check}}',
      '{{fact:f1}}',
    ]);
    expect(extractTranslationNumbers('Use ٢٫٥ bar, 2,5 bar, 1,000 mm, 10–12 Nm')).toEqual(
      ['10', '1000', '12', '2.5', '2.5'].sort(),
    );
    expect(extractTranslationNumbers('2\u200b5')).toEqual(['25']);
    expect(extractTranslationNumbers('1,000.50')).toEqual(['1000.5']);
    expect(extractTranslationNumbers('Set 10 - 12 bar')).toEqual(['10', '12']);
    expect(extractTranslationNumbers('Between -5 and -10 °C')).toEqual(['-10', '-5']);

    const goodNumbers = validateTranslatedField(
      'Use 2,5 bar, 1,000 mm and 10–12 Nm.',
      'استخدم 2.5 بار و1000 مم و10-12 نيوتن·متر.',
    );
    expect(goodNumbers.ok).toBe(true);

    const arabicDigits = validateTranslatedField('Value 25 Nm', 'القيمة ٢٥ نيوتن');
    expect(arabicDigits.ok).toBe(true);

    const lostNumber = validateTranslatedField('Value 25 Nm', 'القيمة نيوتن');
    expect(lostNumber.ok).toBe(false);

    const changedNumber = validateTranslatedField('Value 25 Nm', 'القيمة 26 نيوتن');
    expect(changedNumber.ok).toBe(false);

    const wordNumber = validateTranslatedField('Value 10 Nm', 'القيمة عشرة نيوتن');
    expect(wordNumber.ok).toBe(false);

    const lostToken = validateTranslatedField(
      'Tighten {{fact:f1}} and {{check}}.',
      'Tighten this.',
    );
    expect(lostToken.ok).toBe(false);
    const spacedToken = validateTranslatedField(
      'Tighten {{ fact:f1 }}.',
      'أحكم {{fact:f1}}.',
    );
    expect(spacedToken.ok).toBe(true);
  });

  it('rejects shortened warnings below 60 percent of the source length', () => {
    const source =
      'Do not force a seized valve; stop if the pipe cracks or water sprays.';
    const tooShort = validateTranslatedField(source, 'Stop.', {
      isWarning: true,
    });
    expect(tooShort.ok).toBe(false);
    const longEnough = validateTranslatedField(
      source,
      'لا تجبر الصمام إذا كان ملتصقاً، وتوقف إذا تشقق الأنبوب أو تطاير الماء.',
      { isWarning: true },
    );
    expect(longEnough.ok).toBe(true);
    const notWarning = validateTranslatedField(source, 'Stop.', {
      isWarning: false,
    });
    expect(notWarning.ok).toBe(true);
  });

  it('checks structure: missing or reordered steps fail', () => {
    const source = fixtureContent();
    const valid = structuredClone(source);
    valid.steps[0]!.title = 'عنوان عربي';
    expect(validateGuideTranslationStructure(source, valid).ok).toBe(true);

    const missing = structuredClone(source);
    missing.steps.pop();
    const missingResult = validateGuideTranslationStructure(source, missing);
    expect(missingResult.ok).toBe(false);

    const reordered = structuredClone(source);
    const first = reordered.steps[0]!;
    reordered.steps[0] = reordered.steps[1]!;
    reordered.steps[1] = first;
    const reorderedResult = validateGuideTranslationStructure(source, reordered);
    expect(reorderedResult.ok).toBe(false);
    expect(reorderedResult.issues).toContain('step_order_mismatch');

    expect(
      validateGuideTranslationStructure(source, { overview: {} }).ok,
    ).toBe(false);
  });
});
