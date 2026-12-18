import { describe, expect, it } from 'vitest';
import {
  extractTranslationNumbers,
  validateTranslatedField,
} from '@/modules/regions/translation-checks';

describe('senior translation number check regressions after fix attempt 2', () => {
  it('keeps the sign of a negative number after a word', () => {
    expect(extractTranslationNumbers('Keep the freezer at -5°C.')).toEqual([
      '-5',
    ]);
    expect(extractTranslationNumbers('Cool it to -10 °C for 2 hours.')).toEqual(
      ['-10', '2'],
    );
    expect(
      extractTranslationNumbers('احفظ المجمد عند -5 درجة مئوية.'),
    ).toEqual(['-5']);
  });

  it('rejects a translation that drops the minus sign from a negative value', () => {
    expect(
      validateTranslatedField(
        'Keep the freezer at -5°C.',
        'احفظ المجمد عند 5 درجة مئوية.',
      ).ok,
    ).toBe(false);
  });
});
