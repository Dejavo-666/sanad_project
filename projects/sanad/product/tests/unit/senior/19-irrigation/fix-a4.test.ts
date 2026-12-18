import { describe, expect, it } from 'vitest';
import { calculateDesign, farmSafetySummaryFromRaw } from '@/modules/farm/design';
import type { FarmDesignInput } from '@/modules/farm/types';

function oliveField(overrides: FarmDesignInput = {}): FarmDesignInput {
  return {
    shape: 'rectangle',
    lengthM: 100,
    widthM: 50,
    heightDifferenceM: 0,
    waterSource: 'well',
    availableFlowM3h: 5,
    waterQuality: 'good',
    cropId: 'olives',
    soilTexture: 'loam',
    method: 'auto',
    hoursAvailablePerDay: 10,
    etoAssumption: 'mild',
    ...overrides,
  };
}

function gridConnectionFor(energySource: string): boolean {
  const design = calculateDesign(oliveField({ energySource }));
  expect(design.ok).toBe(true);
  if (!design.ok) {
    return false;
  }
  expect(design.safety.flags.includes('grid_connection')).toBe(
    design.inputs.gridConnection,
  );
  return design.inputs.gridConnection;
}

describe('senior farm fix attempt 4 checks', () => {
  it('applies the fixed grid detection at the raw safety summary call site too', () => {
    const cases: Array<[string, boolean]> = [
      ['غير منفصل عن الشبكة', true],
      ['ليست هناك شبكة كهرباء', false],
      ['not connected to the main grid', false],
      ['grid connection, not actually off-grid', true],
    ];
    for (const [energySource, expected] of cases) {
      const summary = farmSafetySummaryFromRaw({
        waterSource: 'well',
        energySource,
      });
      expect(summary.flags.includes('grid_connection')).toBe(expected);
    }
  });

  it('recognizes feminine, plural and attached Arabic double-negation wordings as connected', () => {
    const phrases = [
      'وليست منفصلة عن الشبكة',
      'المزرعة غير منفصلة عن شبكة الكهرباء',
      'غير منفصلين عن الشبكة',
    ];
    expect(phrases.map(gridConnectionFor)).toEqual([true, true, true]);
  });

  it('keeps standalone Arabic disconnected wordings off-grid after they left the negated-connected pattern', () => {
    const phrases = [
      'منفصل عن الشبكة',
      'مفصول من الشبكة',
      'بعيد عن الشبكة',
      'مستقل عن الشبكة',
    ];
    expect(phrases.map(gridConnectionFor)).toEqual([false, false, false, false]);
  });

  it('uses the new English linking words for both negated grid and negated off-grid wording', () => {
    const cases: Array<[string, boolean]> = [
      ['the pump is not actually connected to the grid', false],
      ['it is not connected to the main grid', false],
      ['grid connection is not actually off-grid', true],
    ];
    expect(cases.map(([phrase]) => gridConnectionFor(phrase))).toEqual(
      cases.map(([, expected]) => expected),
    );
  });
});
