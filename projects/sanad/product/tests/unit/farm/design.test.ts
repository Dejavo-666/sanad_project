import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FARM_CROPS,
  FARM_SOILS,
  PRELIMINARY_NOTICE_EN,
  calculateDesign,
  designAllowedNumbers,
} from '@/modules/farm/design';
import type { FarmDesignInput } from '@/modules/farm/types';
import { scanClaims } from '@/modules/claims/scan';
import { computeFieldPlan } from '@/modules/farm/layout';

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

function collectKeys(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, keys);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      keys.push(key);
      collectKeys(item, keys);
    }
  }
  return keys;
}

describe('farm design calculator', () => {
  it('calculates an olive field design with assumptions, formulas, layout and materials', () => {
    const design = calculateDesign(oliveField());
    expect(design.ok).toBe(true);
    if (!design.ok) return;

    expect(design.trust).toBe('calculated');
    expect(design.preliminary).toBe(true);
    expect(design.requiresEngineerReview).toBe(true);
    expect(design.notice.en).toBe(PRELIMINARY_NOTICE_EN);
    expect(design.notice.ar.length).toBeGreaterThan(0);
    expect(design.land.areaM2).toBe(5000);
    expect(design.land.areaDunum).toBe(5);
    expect(design.crop.cropId).toBe('olives');
    expect(design.crop.kc).toBeCloseTo(0.7, 6);
    expect(design.crop.etcMm).toBeCloseTo(5 * 0.7, 6);
    expect(design.crop.grossMm).toBeCloseTo((5 * 0.7) / 0.9, 6);
    expect(design.crop.plants).toBeGreaterThan(0);
    expect(design.emitters.emitterCount).toBeGreaterThan(0);
    expect(design.emitters.zoneCount).toBeGreaterThanOrEqual(1);
    expect(design.emitters.fitsAvailableHours).toBe(true);
    expect(design.pipes.main.insideDiameterMm).toBeGreaterThan(0);
    expect(design.pipes.lateral.insideDiameterMm).toBeGreaterThan(0);
    expect(design.filter.type).toBe('disc');
    expect(design.filter.micron).toBe(130);
    expect(design.pump.motorKw).not.toBeNull();
    expect(design.layout.boundary.length).toBe(4);
    expect(design.layout.slope).toBeDefined();
    expect(design.layout.scaleBar.lengthM).toBeGreaterThan(0);
    expect(design.layout.quantities.emitters).toBe(design.emitters.emitterCount);
    expect(design.layout.quantities.groupedLaterals).toBe(false);

    expect(design.assumptions.length).toBeGreaterThan(5);
    for (const assumption of design.assumptions) {
      expect(['measured', 'assumed', 'typical']).toContain(assumption.source);
    }
    expect(design.formulas.map((formula) => formula.key)).toEqual(
      expect.arrayContaining(['etc', 'totalHead', 'pumpMotor', 'pumpShaft', 'pumpHydraulic']),
    );
    const forbiddenSetting = ['approved', 'For', 'Construction'].join('');
    expect(JSON.stringify(design)).not.toContain(forbiddenSetting);
    expect(collectKeys(design)).not.toContain(forbiddenSetting);
  });

  it('makes every drawing quantity equal the matching material-list quantity', () => {
    const design = calculateDesign(oliveField());
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const q = design.layout.quantities;
    const items = design.bom.items;
    const findQuantity = (key: string) =>
      items.find((item) => item.key === key)?.quantity ?? 0;

    expect(findQuantity('emitters')).toBe(q.emitters);
    expect(findQuantity('filter')).toBe(q.filters);
    expect(findQuantity('gauge')).toBe(q.gauges);
    expect(findQuantity('air-valve')).toBe(q.airValves);
    expect(findQuantity('pump')).toBe(q.pumps);
    expect(findQuantity('valve-main')).toBe(q.mainValves);
    expect(findQuantity('valve-zone')).toBe(q.zoneValves);
    expect(findQuantity('fitting-tee')).toBe(q.tees);
    expect(findQuantity('fitting-elbow')).toBe(q.elbows);
    expect(findQuantity('fitting-reducer')).toBe(q.reducers);
    expect(findQuantity('fitting-end-cap')).toBe(q.endCaps);
    expect(findQuantity('valve-main') + findQuantity('valve-zone')).toBe(q.valves);

    const bomPipeBase = items
      .filter((item) => item.category === 'pipe')
      .reduce((sum, item) => sum + (item.baseLengthM ?? 0), 0);
    expect(bomPipeBase).toBeCloseTo(q.pipeLengths.totalM, 6);
    expect(design.layout.table.pipeLengthM).toBeCloseTo(q.pipeLengths.totalM, 6);
    for (const item of items.filter((line) => line.category === 'pipe')) {
      expect(item.extraPercent).toBe(10);
      expect(item.withExtraLengthM).toBeCloseTo((item.baseLengthM ?? 0) * 1.1, 6);
      expect(item.purchaseLengthM).toBeGreaterThanOrEqual((item.withExtraLengthM ?? 0) - 1e-9);
      expect(item.purchaseLengthM).toBeCloseTo(
        (item.packages ?? 0) * (item.packageLengthM ?? 0),
        6,
      );
    }
  });

  it('groups laterals when there are more than 40 and adds north when given', () => {
    const plan = computeFieldPlan({
      land: {
        shape: 'rectangle',
        shapeRough: 'rectangle',
        lengthM: 10,
        widthM: 10,
        areaM2: 100,
        areaDunum: 0.1,
        areaHectare: 0.01,
        boundaryM: [
          { x: 0, y: 0 },
          { x: 10, y: 0 },
          { x: 10, y: 10 },
          { x: 0, y: 10 },
        ],
        sidesM: null,
        cornersM: null,
      },
      spacingM: 0.3,
      rowSpacingM: 0.2,
      zoneCount: 1,
      emitterCount: 1650,
      emitterFlowLph: 4,
    });
    expect(plan.rowCount).toBe(50);
    expect(plan.groupedLaterals).toBe(true);
    expect(plan.lateralGroups).toBeLessThanOrEqual(40);

    const design = calculateDesign({
      lengthM: 10,
      widthM: 10,
      availableFlowM3h: 20,
      cropId: 'lettuce',
      spacingM: 0.3,
      rowSpacingM: 0.2,
      method: 'drip',
      emitterFlowLph: 4,
      etoAssumption: 'cool',
      hoursAvailablePerDay: 24,
      waterSource: 'well',
      soilTexture: 'loam',
      northAngleDeg: 35,
    });
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.layout.quantities.groupedLaterals).toBe(true);
    expect(design.layout.pipes.some((pipe) => pipe.grouped)).toBe(true);
    expect(design.layout.north?.angleDeg).toBe(35);
    expect(design.layout.quantities.laterals).toBeGreaterThan(40);
  });

  it('uses sand filter for pond or canal water and warns above 6 m suction lift', () => {
    const design = calculateDesign(
      oliveField({
        waterSource: 'pond',
        waterDepthM: 8,
      }),
    );
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.filter.type).toBe('sand');
    expect(design.filter.sourceDependent).toBe(true);
    expect(design.pump.suctionLiftHigh).toBe(true);
    expect(design.warnings.some((warning) => warning.code === 'suction_lift_high')).toBe(true);

    const canal = calculateDesign(oliveField({ waterSource: 'canal' }));
    expect(canal.ok).toBe(true);
    if (canal.ok) expect(canal.filter.type).toBe('sand');
  });

  it('explains impossible inputs with the blocking number and what can change', () => {
    const noArea = calculateDesign(oliveField({ lengthM: 0, widthM: 0 }));
    expect(noArea.ok).toBe(false);
    if (!noArea.ok) {
      expect(noArea.errors.some((error) => error.code === 'invalid_area')).toBe(true);
      expect(noArea.problems).toEqual(noArea.errors);
      expect(noArea.errors[0]?.message).toMatch(/area/i);
    }

    const noFlow = calculateDesign(oliveField({ availableFlowM3h: 0 }));
    expect(noFlow.ok).toBe(false);
    if (!noFlow.ok) {
      expect(noFlow.errors.some((error) => error.code === 'invalid_flow')).toBe(true);
    }

    const shortHours = calculateDesign(oliveField({ hoursAvailablePerDay: 0.5 }));
    expect(shortHours.ok).toBe(false);
    if (!shortHours.ok) {
      const blocking = shortHours.errors.find((error) => error.code === 'hours_exceeded');
      expect(blocking).toBeDefined();
      expect(blocking?.blockingValue).toBeGreaterThan(0.5);
      expect(blocking?.limit).toBe(0.5);
      expect(blocking?.suggestions.length).toBeGreaterThan(0);
      expect(blocking?.message).toContain('0.5');
    }

    const unknownCrop = calculateDesign(oliveField({ cropId: 'not-a-crop' }));
    expect(unknownCrop.ok).toBe(false);
    if (!unknownCrop.ok) {
      expect(unknownCrop.errors.some((error) => error.code === 'unknown_crop')).toBe(true);
    }
  });

  it('accepts Arabic digits, decimal commas, dunums, feet and psi', () => {
    const design = calculateDesign({
      shape: 'rectangle',
      lengthM: '٣٢٨٫٠٨٤ ft',
      widthM: '١٦٤٫٠٤٢ ft',
      availableFlowM3h: '٥',
      waterQuality: 'good',
      cropId: 'olives',
      soilTexture: 'loam',
      method: 'drip',
      hoursAvailablePerDay: '١٠',
      etoAssumption: 'mild',
      waterSource: 'well',
      pressureBar: '٢,٥',
    });
    expect(design.ok).toBe(true);
    if (design.ok) {
      expect(design.land.areaM2).toBeCloseTo(5000, 0);
      expect(design.inputs.waterPressureKpa).toBeCloseTo(250, 6);
    }

    const area = calculateDesign({
      shape: 'rectangle',
      areaDunum: '٥',
      availableFlowM3h: '5',
      cropId: 'olives',
      soilTexture: 'loam',
      method: 'drip',
      hoursAvailablePerDay: 10,
      etoAssumption: 'mild',
      waterSource: 'well',
    });
    expect(area.ok).toBe(true);
    if (area.ok) expect(area.land.areaM2).toBe(5000);
  });
});

describe('farm reference data', () => {
  it('has 25 crops with FAO-56 Kc values, spacing and source notes', () => {
    expect(FARM_CROPS.length).toBe(25);
    const ids = new Set(FARM_CROPS.map((crop) => crop.id));
    for (const required of [
      'olives',
      'tomatoes',
      'cucumbers',
      'citrus',
      'date_palms',
      'wheat',
      'potatoes',
      'grapes',
    ]) {
      expect(ids.has(required), `Missing crop ${required}`).toBe(true);
    }
    for (const crop of FARM_CROPS) {
      expect(crop.kcEarly).toBeGreaterThan(0);
      expect(crop.kcMid).toBeGreaterThan(0);
      expect(crop.kcLate).toBeGreaterThan(0);
      expect(crop.spacingM).toBeGreaterThan(0);
      expect(crop.rowSpacingM).toBeGreaterThan(0);
      expect(crop.source).toMatch(/FAO Irrigation and Drainage Paper 56/i);
      expect(crop.name.en.trim().length).toBeGreaterThan(0);
      expect(crop.name.ar.trim().length).toBeGreaterThan(0);
    }
  });

  it('matches FAO-56 Table 12 for the main crops (initial, mid and end Kc)', () => {
    // FAO Irrigation and Drainage Paper 56, Table 12, rows as named in each crop's source note.
    const table: Record<string, [number, number, number]> = {
      olives: [0.65, 0.7, 0.7],
      citrus: [0.7, 0.65, 0.7],
      date_palms: [0.9, 0.95, 0.95],
      apples: [0.6, 0.95, 0.75],
      grapes: [0.3, 0.85, 0.45],
      tomatoes: [0.6, 1.15, 0.8],
      cucumbers: [0.6, 1.0, 0.75],
      potatoes: [0.5, 1.15, 0.75],
      wheat: [0.3, 1.15, 0.4],
    };
    for (const [id, [early, mid, late]] of Object.entries(table)) {
      const crop = FARM_CROPS.find((item) => item.id === id);
      expect(crop, `Missing crop ${id}`).toBeDefined();
      expect([crop?.kcEarly, crop?.kcMid, crop?.kcLate], id).toEqual([
        early,
        mid,
        late,
      ]);
    }
  });

  it('has PE and PVC pipe sizes with typical dimensions and a maker-table warning', () => {
    const filePath = path.join(process.cwd(), 'content', 'farm', 'pipes.json');
    const file = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
      note: string;
      pipes: Array<{
        id: string;
        material: string;
        outsideDiameterMm: number;
        insideDiameterMm: number;
        pressureClass: string;
        note: string;
      }>;
    };
    expect(file.note.toLowerCase()).toContain('check the maker');
    expect(file.pipes.some((pipe) => pipe.material === 'PE')).toBe(true);
    expect(file.pipes.some((pipe) => pipe.material === 'PVC')).toBe(true);
    for (const pipe of file.pipes) {
      expect(pipe.outsideDiameterMm).toBeGreaterThan(pipe.insideDiameterMm);
      expect(pipe.pressureClass.length).toBeGreaterThan(0);
      expect(pipe.note.toLowerCase()).toContain('typical');
      expect(pipe.note.toLowerCase()).toContain('check the maker');
    }
    expect(file.pipes.some((pipe) => pipe.insideDiameterMm === 57)).toBe(true);
    expect(file.pipes.some((pipe) => pipe.insideDiameterMm === 44)).toBe(true);
    expect(file.pipes.some((pipe) => pipe.insideDiameterMm === 81.4)).toBe(true);
  });

  it('has soils with infiltration rate, available water and hand-test notes', () => {
    expect(FARM_SOILS.length).toBeGreaterThanOrEqual(5);
    for (const soil of FARM_SOILS) {
      expect(soil.infiltrationRateMmH.min).toBeLessThanOrEqual(soil.infiltrationRateMmH.typical);
      expect(soil.infiltrationRateMmH.typical).toBeLessThanOrEqual(soil.infiltrationRateMmH.max);
      expect(soil.availableWaterMmPerM.min).toBeLessThanOrEqual(soil.availableWaterMmPerM.typical);
      expect(soil.availableWaterMmPerM.typical).toBeLessThanOrEqual(soil.availableWaterMmPerM.max);
      expect(soil.handTest.length).toBeGreaterThan(0);
    }
  });
});

describe('design allowed numbers', () => {
  it('allows calculated design values and still flags a number outside the design', () => {
    const design = calculateDesign(oliveField());
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const allowed = designAllowedNumbers(design);
    expect(allowed.length).toBeGreaterThan(5);
    expect(allowed.every((entry) => entry.source === 'calculated')).toBe(true);
    const mainOd = design.pipes.main.outsideDiameterMm;
    const motor = design.pump.motorKw;
    const text = `Use a ${mainOd} mm pipe and a ${motor} kW motor.`;
    expect(scanClaims(text, allowed)).toEqual([]);
    const wrong = scanClaims('Use a 333 mm pipe and a 99 kW motor.', allowed);
    expect(wrong.length).toBeGreaterThan(0);
  });
});
