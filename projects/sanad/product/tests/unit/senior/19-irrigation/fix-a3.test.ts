import { describe, expect, it } from 'vitest';
import { calculateDesign } from '@/modules/farm/design';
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

describe('senior farm fix attempt 3 checks', () => {
  it('keeps the grid connection flag for Arabic wording that is not disconnected from the grid', () => {
    const phrases = [
      'غير منفصل عن الشبكة',
      'ليست منفصلة عن الشبكة',
      'مش منفصل عن الشبكة',
    ];
    const results = phrases.map((phrase) => {
      const design = calculateDesign(oliveField({ energySource: phrase }));
      expect(design.ok).toBe(true);
      if (!design.ok) {
        return { phrase, gridConnection: null, hasFlag: false };
      }
      return {
        phrase,
        gridConnection: design.inputs.gridConnection,
        hasFlag: design.safety.flags.includes('grid_connection'),
      };
    });
    expect(results.map((item) => item.gridConnection)).toEqual([true, true, true]);
    expect(results.map((item) => item.hasFlag)).toEqual([true, true, true]);
  });

  it('treats feminine Arabic no-grid wordings as off-grid', () => {
    const phrases = [
      'ليست هناك شبكة كهرباء',
      'ليست هناك أي شبكة كهرباء',
      'ما فيها شبكة كهرباء',
    ];
    const results = phrases.map((phrase) => {
      const design = calculateDesign(oliveField({ energySource: phrase }));
      expect(design.ok).toBe(true);
      if (!design.ok) {
        return { phrase, gridConnection: null, hasFlag: true };
      }
      return {
        phrase,
        gridConnection: design.inputs.gridConnection,
        hasFlag: design.safety.flags.includes('grid_connection'),
      };
    });
    expect(results.map((item) => item.gridConnection)).toEqual([false, false, false]);
    expect(results.map((item) => item.hasFlag)).toEqual([false, false, false]);
  });

  it('treats "not connected to the main grid" as off-grid', () => {
    const design = calculateDesign(
      oliveField({ energySource: 'not connected to the main grid' }),
    );
    expect(design.ok).toBe(true);
    if (design.ok) {
      expect(design.inputs.gridConnection).toBe(false);
      expect(design.safety.flags).not.toContain('grid_connection');
    }
  });

  it('flags "grid connection, not actually off-grid" as a grid connection', () => {
    const design = calculateDesign(
      oliveField({ energySource: 'grid connection, not actually off-grid' }),
    );
    expect(design.ok).toBe(true);
    if (design.ok) {
      expect(design.inputs.gridConnection).toBe(true);
      expect(design.safety.flags).toContain('grid_connection');
    }
  });
});
