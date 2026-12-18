import { describe, expect, it } from 'vitest';
import { designAllowedNumbers, calculateDesign } from '@/modules/farm/design';
import { computeFieldPlan } from '@/modules/farm/layout';
import type { FarmDesignInput } from '@/modules/farm/types';
import { scanClaims } from '@/modules/claims/scan';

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

function lShapeInput(overrides: FarmDesignInput = {}): FarmDesignInput {
  return oliveField({
    shape: 'l_shape',
    lengthM: undefined,
    widthM: undefined,
    sidesM: [40, 20, 10, 10, 30, 30],
    ...overrides,
  });
}

function polygonArea(points: readonly { x: number; y: number }[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    if (!a || !b) continue;
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

function pointToSegmentDistance(
  point: { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }
  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq,
    ),
  );
  return Math.hypot(
    point.x - (start.x + t * dx),
    point.y - (start.y + t * dy),
  );
}

function distanceToPolyline(
  point: { x: number; y: number },
  points: readonly { x: number; y: number }[],
): number {
  let minimum = Number.POSITIVE_INFINITY;
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    if (!start || !end) continue;
    minimum = Math.min(minimum, pointToSegmentDistance(point, start, end));
  }
  return minimum;
}

describe('senior farm design edge cases', () => {
  it('accepts Arabic crop, source, soil, method and unit words', () => {
    const design = calculateDesign({
      shape: 'rectangle',
      lengthM: '١٠٠ م',
      widthM: '٥٠ م',
      heightDifferenceM: '٠ م',
      waterSource: 'بئر',
      availableFlowM3h: '٥ م³/ساعة',
      waterQuality: 'جيد',
      cropId: 'الزيتون',
      soilTexture: 'طميية متوازنة',
      method: 'تنقيط',
      hoursAvailablePerDay: '١٠',
      etoAssumption: 'معتدل',
      emitterFlowLph: '٤',
    });
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.areaM2).toBeCloseTo(5000, 6);
    expect(design.crop.cropId).toBe('olives');
    // ETo 5 (mild) x olive mid-season Kc 0.70 (FAO-56 Table 12).
    expect(design.crop.etcMm).toBeCloseTo(3.5, 9);
    expect(design.inputs.method).toBe('drip');
    expect(design.inputs.soilTexture).toBe('loam');
    expect(design.inputs.waterSource).toBe('well');
    expect(design.inputs.waterQuality).toBe('good');
    expect(design.emitters.emitterFlowLph).toBe(4);
  });

  it('accepts a closed 6-side L-shape with its measured area', () => {
    const design = calculateDesign(lShapeInput());
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.shape).toBe('l_shape');
    expect(design.land.areaM2).toBeCloseTo(1100, 6);
    expect(design.land.boundaryM).toHaveLength(6);
    expect(design.land.lengthM).toBeCloseTo(40, 6);
    expect(design.land.widthM).toBeCloseTo(30, 6);
  });

  it('accepts a three-corner custom polygon as the boundary', () => {
    const design = calculateDesign(
      oliveField({
        shape: 'custom',
        lengthM: undefined,
        widthM: undefined,
        corners: [
          { xM: 0, yM: 0 },
          { xM: 20, yM: 0 },
          { xM: 0, yM: 10 },
        ],
      }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.shape).toBe('custom');
    expect(design.land.areaM2).toBeCloseTo(100, 6);
    expect(design.land.boundaryM).toHaveLength(3);
  });

  it('explains a boundary with more than eight corners and names the limit', () => {
    const corners = Array.from({ length: 9 }, (_, index) => {
      const angle = (2 * Math.PI * index) / 9;
      return {
        xM: 10 + 10 * Math.cos(angle),
        yM: 10 + 10 * Math.sin(angle),
      };
    });
    const design = calculateDesign(
      oliveField({
        shape: 'custom',
        lengthM: undefined,
        widthM: undefined,
        corners,
      }),
    );
    expect(design.ok).toBe(false);
    if (design.ok) return;
    const error = design.errors.find((item) => item.code === 'too_many_corners');
    expect(error).toBeDefined();
    expect(error?.blockingValue).toBe(9);
    expect(error?.limit).toBe(8);
    expect(error?.unit).toBe('corners');
  });

  it('explains when the available flow would need more than 500 zones', () => {
    const design = calculateDesign(oliveField({ availableFlowM3h: 0.001 }));
    expect(design.ok).toBe(false);
    if (design.ok) return;
    const error = design.errors.find((item) => item.code === 'too_many_zones');
    expect(error).toBeDefined();
    expect(error?.limit).toBeCloseTo(((128 * 6 * 4) / 1000) / 500, 3);
    expect(error?.unit).toBe('m³/h');
    expect(error?.suggestions.length).toBeGreaterThan(0);
  });

  it('explains when no listed lateral pipe can carry the flow', () => {
    const design = calculateDesign(
      oliveField({ availableFlowM3h: 1e9, emitterFlowLph: 1e6 }),
    );
    expect(design.ok).toBe(false);
    if (design.ok) return;
    const error = design.errors.find((item) => item.code === 'no_lateral_pipe');
    expect(error).toBeDefined();
    expect(error?.suggestions.length).toBeGreaterThan(0);
  });

  it('uses loam typical values and an assumed source for an unknown soil, with a warning', () => {
    const design = calculateDesign(oliveField({ soilTexture: 'moon dust' }));
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.soil.textureId).toBe('loam');
    expect(design.warnings.some((item) => item.code === 'unknown_soil')).toBe(true);
    const assumption = design.assumptions.find((item) => item.key === 'soilTexture');
    expect(assumption?.source).toBe('assumed');
  });

  it('warns about low mains pressure and high salinity without blocking the design', () => {
    const design = calculateDesign(
      oliveField({ waterSource: 'mains', waterPressureKpa: 50, salinityPpm: 2500 }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const codes = design.warnings.map((item) => item.code);
    expect(codes).toContain('mains_pressure_low');
    expect(codes).toContain('salinity_high');
    expect(design.pump.motorKw).not.toBeNull();
  });

  it('draws L-shape zone polygons with the same total area as the land', () => {
    const design = calculateDesign(lShapeInput());
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const plan = computeFieldPlan({
      land: design.land,
      spacingM: design.crop.spacingM,
      rowSpacingM: design.crop.rowSpacingM,
      zoneCount: design.emitters.zoneCount,
      emitterCount: design.emitters.emitterCount,
      emitterFlowLph: design.emitters.emitterFlowLph,
      plants: design.crop.plants,
    });
    const totalZoneArea = plan.zones.reduce(
      (sum, zone) => sum + polygonArea(zone.polygonM),
      0,
    );
    expect(totalZoneArea).toBeCloseTo(design.land.areaM2, 6);
  });

  it('connects every submain to the main pipe in the drawing', () => {
    const design = calculateDesign(oliveField());
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const main = design.layout.pipes.find((pipe) => pipe.role === 'main');
    expect(main).toBeDefined();
    if (!main) return;
    const submains = design.layout.pipes.filter((pipe) => pipe.role === 'submain');
    expect(submains.length).toBeGreaterThan(0);
    for (const submain of submains) {
      const connected = submain.points.some(
        (point) => distanceToPolyline(point, main.points) <= 0.5,
      );
      expect(connected).toBe(true);
    }
  });

  it('groups drawn laterals to at most 40 segments and matches the reported group count', () => {
    const design = calculateDesign({
      shape: 'rectangle',
      lengthM: 50,
      widthM: 2,
      heightDifferenceM: 0,
      waterSource: 'well',
      availableFlowM3h: 2,
      waterQuality: 'good',
      cropId: 'lettuce',
      soilTexture: 'loam',
      method: 'drip',
      hoursAvailablePerDay: 24,
      etoAssumption: 'cool',
      spacingM: 1,
      rowSpacingM: 1,
      emittersPerPlant: 1,
      emitterFlowLph: 1000,
    });
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.layout.quantities.laterals).toBeGreaterThan(40);
    const grouped = design.layout.pipes.filter(
      (pipe) => pipe.role === 'lateral' && pipe.grouped,
    );
    expect(grouped.length).toBeLessThanOrEqual(40);
    expect(grouped.length).toBe(design.layout.quantities.lateralGroups);
  });

  it('does not buy a whole coil for a pipe whose drawing length is zero', () => {
    const design = calculateDesign(oliveField({ mainLengthM: 0 }));
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const zeroPipes = design.bom.items.filter(
      (item) => item.category === 'pipe' && (item.baseLengthM ?? 0) === 0,
    );
    for (const item of zeroPipes) {
      expect(item.purchaseLengthM ?? item.quantity).toBe(0);
    }
  });

  it('preserves the entered area for an L-shape given length and area', () => {
    const design = calculateDesign(
      oliveField({
        shape: 'l_shape',
        lengthM: 40,
        widthM: undefined,
        areaM2: 1000,
      }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.land.areaM2).toBeCloseTo(1000, 6);
  });

  it('rejects four side lengths that do not close into a rectangle', () => {
    const design = calculateDesign(
      oliveField({
        shape: 'rectangle',
        lengthM: undefined,
        widthM: undefined,
        sidesM: ['100', '50', '60', '40'],
      }),
    );
    expect(design.ok).toBe(false);
    if (design.ok) return;
    expect(design.errors.map((item) => item.code)).toContain(
      'invalid_land_sides',
    );
  });

  it('rejects a negative width even when an area is also supplied', () => {
    const design = calculateDesign(
      oliveField({ widthM: -50, areaM2: 5000 }),
    );
    expect(design.ok).toBe(false);
    if (!design.ok) {
      expect(design.errors.some((item) => item.code === 'invalid_area')).toBe(true);
    }
  });

  it('treats the English method answer "I do not know" as using the recommendation', () => {
    const design = calculateDesign(
      oliveField({ method: 'I do not know' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.method).toBe('drip');
  });

  it('recognizes a deep well written as "deep water well"', () => {
    const design = calculateDesign(
      oliveField({ waterSource: 'deep water well' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.waterSource).toBe('deep_well');
    expect(design.safety.flags).toContain('deep_well');
  });

  it('recognizes the Arabic deep well wording "بئر ماء عميق"', () => {
    const design = calculateDesign(
      oliveField({ waterSource: 'بئر ماء عميق' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.waterSource).toBe('deep_well');
    expect(design.safety.flags).toContain('deep_well');
  });

  it('does not treat off-grid solar as a grid connection', () => {
    const design = calculateDesign(
      oliveField({ energySource: 'off-grid solar' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.gridConnection).toBe(false);
    expect(design.safety.flags).not.toContain('grid_connection');
  });

  it('treats net metering as a grid connection', () => {
    const design = calculateDesign(
      oliveField({ energySource: 'net metering' }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.inputs.gridConnection).toBe(true);
    expect(design.safety.flags).toContain('grid_connection');
  });

  it('rejects a design when the real hours across unequal zones exceed the available hours', () => {
    const design = calculateDesign({
      shape: 'rectangle',
      lengthM: 4,
      widthM: 2,
      heightDifferenceM: 0,
      waterSource: 'well',
      availableFlowM3h: 0.012,
      waterQuality: 'good',
      cropId: 'lettuce',
      soilTexture: 'loam',
      method: 'drip',
      hoursAvailablePerDay: 3.4,
      etoAssumption: 'cool',
      spacingM: 1,
      rowSpacingM: 1,
      emittersPerPlant: 1,
      emitterFlowLph: 4,
    });
    expect(design.ok).toBe(false);
    if (!design.ok) {
      expect(design.errors.some((item) => item.code === 'hours_exceeded')).toBe(true);
    }
  });

  it('allows the measured mains pressure in guide and assistant claim checking', () => {
    const design = calculateDesign(
      oliveField({ waterSource: 'mains', waterPressureKpa: 250 }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const allowed = designAllowedNumbers(design);
    expect(allowed).toContainEqual({
      value: 250,
      unit: 'kPa',
      source: 'calculated',
    });
    expect(scanClaims('The mains pressure is 250 kPa.', allowed)).toEqual([]);
  });
});
