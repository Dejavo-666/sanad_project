import { describe, expect, it } from 'vitest';
import {
  findGuideUnmaskedClaims,
  guideMatchesLanguage,
  normalizeExampleMatchText,
  textContainsPhrase,
} from '@/modules/examples/service';
import type { GuideContent } from '@/modules/guides/types';
import { goodGuideContent } from './helpers';

function guideWithInstruction(instruction: string): GuideContent {
  const base = goodGuideContent();
  return goodGuideContent({
    steps: base.steps.map((step, index) =>
      index === 0 ? { ...step, instructions: [instruction] } : step,
    ),
  });
}

describe('senior example phrase and language matching', () => {
  it('normalizes invisible marks, diacritics, tatweel, alef forms, taa marbuta and digits', () => {
    expect(normalizeExampleMatchText('  Axle\u200f\u00a0STANDS  ')).toBe(
      'axle stands',
    );
    expect(textContainsPhrase('حوام\u0640ل المحور', 'حوامل المحور')).toBe(true);
    expect(textContainsPhrase('حَوَامِلُ الْمِحْوَرِ', 'حوامل المحور')).toBe(true);
    expect(textContainsPhrase('تاكد من سلك الارضى', 'الأرضي')).toBe(true);
    expect(textContainsPhrase('نظف الغساله', 'الغسالة')).toBe(true);
    expect(textContainsPhrase('مقاس ٢٠ مم', '20 مم')).toBe(true);
    expect(textContainsPhrase('مقاس ۲۰ مم', '20 مم')).toBe(true);
    expect(textContainsPhrase('مقاس ２０ مم', '20 مم')).toBe(true);
    expect(textContainsPhrase('axle\u200b stands', 'axle stands')).toBe(true);
  });

  it('does not match a number embedded inside a longer decimal, thousands group or negative token', () => {
    expect(textContainsPhrase('Tighten to 45 Nm.', '45 Nm')).toBe(true);
    expect(textContainsPhrase('Tighten to 145 Nm.', '45 Nm')).toBe(false);
    expect(textContainsPhrase('25.4 mm', '25')).toBe(false);
    expect(textContainsPhrase('Add 1,250 ml.', '250')).toBe(false);
    expect(textContainsPhrase('Gap 2.5 mm.', '5 mm')).toBe(false);
    expect(textContainsPhrase('Set -25 C.', '25 C')).toBe(false);
  });

  it('matches Arabic phrases with an attached conjunction or preposition before the first word', () => {
    expect(
      textContainsPhrase('ولا تحتاج إلى حوامل المحور', 'لا تحتاج إلى حوامل'),
    ).toBe(true);
    expect(textContainsPhrase('استخدم بصمام العزل', 'صمام العزل')).toBe(true);
    expect(
      textContainsPhrase('فالرافعة وحدها تكفي', 'الرافعة وحدها تكفي'),
    ).toBe(true);
  });

  it('matches unit sizes written joined and with Arabic-Indic digits', () => {
    expect(textContainsPhrase('Replace the 20mm PPR coupling.', '20 mm')).toBe(
      true,
    );
    expect(
      textContainsPhrase('استبدل وصلة ٢٠مم من نوع PPR.', '20 مم'),
    ).toBe(true);
  });

  it('treats decimal comma and Arabic decimal separator as a decimal point', () => {
    expect(textContainsPhrase('مقاس 2,5 مم', '2.5 مم')).toBe(true);
    expect(textContainsPhrase('مقاس ٢٫٥ مم', '2.5 مم')).toBe(true);
  });

  it('normalizes curly apostrophes to straight apostrophes', () => {
    expect(normalizeExampleMatchText('Don’t')).toBe(
      normalizeExampleMatchText("Don't"),
    );
    expect(
      textContainsPhrase(
        'Don’t ignore the earth wire.',
        "don't ignore the earth wire",
      ),
    ).toBe(true);
  });

  it('handles empty, whitespace, very long and mixed-language text safely', () => {
    expect(textContainsPhrase('', 'axle stands')).toBe(false);
    expect(textContainsPhrase('   ', '   ')).toBe(false);
    expect(textContainsPhrase('some text', '')).toBe(false);
    const longText = `${'x'.repeat(100_000)} axle stands`;
    expect(textContainsPhrase(longText, 'axle stands')).toBe(true);
    expect(
      textContainsPhrase('Use axle stands مع الفرامل', 'axle stands'),
    ).toBe(true);
  });

  it('detects the guide language only when letters are present and tolerates technical terms', () => {
    expect(guideMatchesLanguage('', 'en')).toBe(false);
    expect(guideMatchesLanguage('2015 5000 20', 'ar')).toBe(false);
    expect(guideMatchesLanguage('This is English.', 'en')).toBe(true);
    expect(guideMatchesLanguage('هذا دليل عربي واضح', 'ar')).toBe(true);
    expect(
      guideMatchesLanguage('ثبت وصلة PPR ثم افحص التسريب تحت الحوض', 'ar'),
    ).toBe(true);
    expect(guideMatchesLanguage('هذا دليل عربي واضح', 'en')).toBe(false);
  });

  it('finds unmasked critical values in Arabic-Indic digits and decimal commas', () => {
    const arabicDigits = guideWithInstruction('اربط البرغي إلى ٤٥ نيوتن متر.');
    const arabicFindings = findGuideUnmaskedClaims(arabicDigits);
    expect(arabicFindings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'steps[0].instructions[0]',
          hits: expect.arrayContaining([
            expect.objectContaining({ kind: 'torque', unit: 'Nm', value: '45' }),
          ]),
        }),
      ]),
    );

    const decimalComma = guideWithInstruction('Tighten to 45,5 Nm.');
    const decimalFindings = findGuideUnmaskedClaims(decimalComma);
    expect(decimalFindings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'steps[0].instructions[0]',
          hits: expect.arrayContaining([
            expect.objectContaining({
              kind: 'torque',
              unit: 'Nm',
              value: '45.5',
            }),
          ]),
        }),
      ]),
    );
    expect(
      findGuideUnmaskedClaims(decimalComma, [
        { value: 45.5, unit: 'Nm', source: 'user' },
      ]),
    ).toEqual([]);
  });
});
