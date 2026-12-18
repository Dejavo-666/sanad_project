import { describe, expect, it } from 'vitest';
import {
  filterCriticFindings,
  normalizeCriticText,
  quoteExistsInLesson,
} from '@/modules/academy/critic';

describe('senior academy critic quote normalisation', () => {
  it('matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms', () => {
    const cases: Array<{ lesson: string; quote: string }> = [
      {
        lesson: 'أغلق محبس الماء الرئيسي قبل فحص الأنبوب.',
        quote: 'اغلق محبس الماء الرئيسي قبل فحص الانبوب',
      },
      {
        lesson: 'نظّف الأسطوانة ثم أعد تركيبها.',
        quote: 'نظف الاسطوانه ثم اعد تركيبها',
      },
      {
        lesson: 'تأكد من الفتحة على الحافة.',
        quote: 'تاكد من الفتحه علي الحافه',
      },
    ];

    for (const item of cases) {
      expect(
        quoteExistsInLesson(item.quote, { intro: item.lesson }),
        `${item.quote} should match ${item.lesson}`,
      ).toBe(true);
    }
  });

  it('matches a quote when a decimal comma and a decimal point differ', () => {
    const lesson = 'اضبط الخلوص على 2,5 مم ثم أعد القياس.';
    expect(
      quoteExistsInLesson('اضبط الخلوص على 2.5 مم', { intro: lesson }),
    ).toBe(true);
  });

  it('matches a quote with a straight inch mark against a double prime in the lesson', () => {
    const lesson = 'Fit a 3/4″ pipe and seal the joint.';
    expect(
      quoteExistsInLesson('Fit a 3/4" pipe and seal the joint', {
        intro: lesson,
      }),
    ).toBe(true);
  });

  it('matches a quote with a Latin x against a multiplication sign in the lesson', () => {
    const lesson = 'Use an M8×1.25 bolt here.';
    expect(
      quoteExistsInLesson('Use an M8x1.25 bolt here', { intro: lesson }),
    ).toBe(true);
  });

  it('joins words hyphenated at a line end when checking a quote', () => {
    const lesson = 'After the repair, check the tight-\nening of every bolt.';
    expect(
      quoteExistsInLesson('check the tightening of every bolt', {
        intro: lesson,
      }),
    ).toBe(true);
  });

  it('normalises critic text the same way as the claim scanner', () => {
    expect(normalizeCriticText('أغلق الأسطوانة على الحافة')).toBe(
      'اغلق الاسطوانه علي الحافه',
    );
    expect(normalizeCriticText('2,5 M8×1.25 3/4″')).toBe('2.5 m8x1.25 3/4"');
    expect(normalizeCriticText('tight-\nening')).toBe('tightening');
  });

  it('still finds Arabic digits and hidden marks, and drops absent or cross-field quotes', () => {
    const lesson = { intro: 'اضبط \u200fالخلوص على ٢٥ مم ثم اتركه.' };
    expect(quoteExistsInLesson('اضبط الخلوص على 25 مم', lesson)).toBe(true);
    expect(quoteExistsInLesson('اضبط الخلوص على 30 مم', lesson)).toBe(false);
    expect(
      quoteExistsInLesson('Hello world', { heading: 'Hello', body: 'world' }),
    ).toBe(false);
    expect(
      filterCriticFindings(
        [
          {
            category: 'factual_error',
            severity: 'high',
            quote: 'اضبط الخلوص على 25 مم',
            explanation: 'Real quote.',
          },
          {
            category: 'unsafe_advice',
            severity: 'high',
            quote: 'A quote that is not in the lesson.',
            explanation: 'Should be filtered.',
          },
        ],
        lesson,
      ),
    ).toHaveLength(1);
  });
});
