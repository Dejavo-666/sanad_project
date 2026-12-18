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

describe('senior farm fix attempt 2 checks', () => {
  it('preserves the entered area for an L-shape given width, area and a cut-out length', () => {
    const design = calculateDesign(
      oliveField({
        shape: 'l_shape',
        lengthM: undefined,
        widthM: 30,
        areaM2: 1000,
        land: { cutoutLengthM: 10 },
      }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.areaM2).toBeCloseTo(1000, 6);
  });

  it('preserves the entered area for an L-shape given width, area and a cut-out width', () => {
    const design = calculateDesign(
      oliveField({
        shape: 'l_shape',
        lengthM: undefined,
        widthM: 30,
        areaM2: 1000,
        land: { cutoutWidthM: 10 },
      }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.areaM2).toBeCloseTo(1000, 6);
  });

  it('flags an explicit grid connection when the text says it is not off-grid', () => {
    const design = calculateDesign(
      oliveField({ energySource: 'grid connection, not off-grid' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.gridConnection).toBe(true);
    expect(design.safety.flags).toContain('grid_connection');
  });

  it('does not treat feminine and attached Arabic off-grid wordings as a grid connection', () => {
    const phrases = [
      'غير متصلة بالشبكة',
      'منفصلة عن الشبكة',
      'لا توجد شبكة كهرباء',
    ];
    const flags = phrases.map((phrase) => {
      const design = calculateDesign(oliveField({ energySource: phrase }));
      expect(design.ok).toBe(true);
      if (!design.ok) return 'design_failed';
      return design.inputs.gridConnection;
    });
    expect(flags).toEqual([false, false, false]);
  });
});
