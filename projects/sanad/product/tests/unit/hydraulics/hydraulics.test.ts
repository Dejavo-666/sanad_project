import { describe, expect, it } from 'vitest';
import {
  assessVelocity,
  christiansenF,
  hazenWilliamsHeadLoss,
  pipeVelocity,
} from '@/lib/hydraulics/pipes';
import {
  hydraulicPowerKw,
  recommendedMotorKw,
  shaftPowerKw,
  totalHeadM,
} from '@/lib/hydraulics/pumps';
import {
  cropWaterRequirement,
  dailyVolumeM3,
  etcMm,
  grossMm,
} from '@/lib/hydraulics/crop-water';
import {
  operatingHours,
  totalEmitterFlowM3h,
  zonesNeeded,
} from '@/lib/hydraulics/emitters';
import { storageVolumeM3 } from '@/lib/hydraulics/storage';
import {
  convertAreaToM2,
  convertLengthToM,
  convertPressureToKpa,
  convertVolumeToM3,
  dunumToM2,
  feetToMeters,
  gallonsToM3,
  m2ToDunum,
  m3ToGallons,
  metersToFeet,
  parseMeasurement,
  parseNumber,
  psiToKpa,
} from '@/lib/hydraulics/units';

function expectWithinPercent(actual: number, expected: number, percent = 0.5) {
  expect(actual).toBeGreaterThan(expected * (1 - percent / 100));
  expect(actual).toBeLessThan(expected * (1 + percent / 100));
}

describe('hydraulic reference values', () => {
  it('reproduces the three Hazen-Williams and velocity reference cases within 0.5%', () => {
    const firstLoss = hazenWilliamsHeadLoss({
      lengthM: 100,
      flowM3h: 10,
      diameterMm: 57,
      c: 150,
    });
    const firstVelocity = pipeVelocity({ flowM3h: 10, diameterMm: 57 });
    expectWithinPercent(firstLoss, 2.105);
    expectWithinPercent(firstVelocity, 1.089);

    const secondLoss = hazenWilliamsHeadLoss({
      lengthM: 60,
      flowM3h: 5,
      diameterMm: 44,
      c: 150,
    });
    const secondVelocity = pipeVelocity({ flowM3h: 5, diameterMm: 44 });
    expectWithinPercent(secondLoss, 1.234);
    expectWithinPercent(secondVelocity, 0.913);

    const thirdLoss = hazenWilliamsHeadLoss({
      lengthM: 250,
      flowM3h: 20,
      diameterMm: 81.4,
      c: 140,
    });
    const thirdVelocity = pipeVelocity({ flowM3h: 20, diameterMm: 81.4 });
    expectWithinPercent(thirdLoss, 3.805);
    expectWithinPercent(thirdVelocity, 1.068);
  });

  it('reproduces the pump power references within 0.5%', () => {
    const hydraulic = hydraulicPowerKw({ flowM3h: 10, headM: 35 });
    const shaft = shaftPowerKw(hydraulic, 0.6);
    expectWithinPercent(hydraulic, 0.953);
    expectWithinPercent(shaft, 1.589);
    expect(recommendedMotorKw(shaft)).toBe(2.2);
    expect(recommendedMotorKw(100)).toBeNull();
  });

  it('reproduces Christiansen F for 5, 10, 20 outlets and 1 outlet', () => {
    expectWithinPercent(christiansenF(5), 0.4568, 0.05);
    expectWithinPercent(christiansenF(10), 0.4022, 0.05);
    expectWithinPercent(christiansenF(20), 0.3760, 0.05);
    expect(christiansenF(1)).toBe(1);
  });

  it('reproduces the crop water reference values within 0.5%', () => {
    const etc = etcMm(6.5, 0.85);
    const gross = grossMm(etc, 'drip');
    const daily = dailyVolumeM3(gross, 5000);
    expectWithinPercent(etc, 5.525);
    expectWithinPercent(gross, 6.139);
    expectWithinPercent(daily, 30.69);
    const result = cropWaterRequirement({
      etoMmPerDay: 6.5,
      kc: 0.85,
      areaM2: 5000,
      method: 'drip',
    });
    expectWithinPercent(result.dailyVolumeM3, 30.69);
  });

  it('calculates total head, storage, zones and hours with tested formulas', () => {
    const head = totalHeadM({
      heightDifferenceM: 10,
      suctionLiftM: 3,
      mainFrictionM: 1,
      submainFrictionM: 0.5,
      fittingsFactor: 1.1,
      filterLossM: 5,
      emitterPressureKpa: 100,
    });
    expect(head).toBeCloseTo(10 + 3 + (1 + 0.5) * 1.1 + 5 + 100 / 9.80665, 6);
    expect(storageVolumeM3({ dailyVolumeM3: 10, reserveDays: 2, continuousSupplyM3PerDay: 4 })).toBe(12);
    expect(storageVolumeM3({ dailyVolumeM3: 10, reserveDays: 2, continuousSupplyM3PerDay: 8 })).toBe(4);
    expect(storageVolumeM3({ dailyVolumeM3: 10, reserveDays: 2, continuousSupplyM3: 20 })).toBe(0);
    expect(zonesNeeded(7.5, 2)).toBe(4);
    expect(zonesNeeded(1, 5)).toBe(1);
    const hours = operatingHours({
      dailyVolumeM3: 10,
      totalEmitterFlowM3h: 4,
      availableFlowM3h: 1,
      availableHoursPerDay: 12,
    });
    expect(hours.zoneCount).toBe(4);
    expect(hours.flowPerZoneM3h).toBe(1);
    expect(hours.totalHoursAllZones).toBeCloseTo(10, 6);
    expect(hours.fitsAvailableHours).toBe(true);
    expect(totalEmitterFlowM3h(100, 4)).toBe(0.4);
  });
});

describe('hydraulic properties', () => {
  it('increases friction loss with more flow and reduces it with a larger pipe', () => {
    const base = hazenWilliamsHeadLoss({
      lengthM: 100,
      flowM3h: 5,
      diameterMm: 44,
      c: 150,
    });
    const moreFlow = hazenWilliamsHeadLoss({
      lengthM: 100,
      flowM3h: 10,
      diameterMm: 44,
      c: 150,
    });
    const largerPipe = hazenWilliamsHeadLoss({
      lengthM: 100,
      flowM3h: 5,
      diameterMm: 57,
      c: 150,
    });
    expect(moreFlow).toBeGreaterThan(base);
    expect(largerPipe).toBeLessThan(base);
    expect(pipeVelocity({ flowM3h: 5, diameterMm: 57 })).toBeLessThan(
      pipeVelocity({ flowM3h: 5, diameterMm: 44 }),
    );
  });

  it('classifies velocity warning above 1.5 and refusal above 2.0 m/s', () => {
    expect(assessVelocity(1).status).toBe('ok');
    expect(assessVelocity(1.6).warning).toBe(true);
    expect(assessVelocity(1.6).status).toBe('warning');
    expect(assessVelocity(2.1).refused).toBe(true);
    expect(assessVelocity(2.1).status).toBe('refused');
  });
});

describe('unit conversions and tolerant number parsing', () => {
  it('converts dunums, feet, psi and gallons', () => {
    expect(dunumToM2(1)).toBe(1000);
    expect(m2ToDunum(5000)).toBe(5);
    expect(feetToMeters(100)).toBeCloseTo(30.48, 6);
    expect(metersToFeet(30.48)).toBeCloseTo(100, 6);
    expect(psiToKpa(1)).toBeCloseTo(6.894757293, 6);
    expect(gallonsToM3(1)).toBeCloseTo(0.003785411784, 9);
    expect(m3ToGallons(1)).toBeCloseTo(264.172052, 4);
    expect(convertAreaToM2('2 dunum')).toBe(2000);
    expect(convertLengthToM('50 ft')).toBeCloseTo(15.24, 6);
    expect(convertPressureToKpa('30 psi')).toBeCloseTo(206.8427, 3);
    expect(convertVolumeToM3('100 gallons')).toBeCloseTo(0.378541, 5);
  });

  it('parses Arabic and Persian digits, decimal commas and fractions', () => {
    expect(parseNumber('٢٥٫٤')).toBeCloseTo(25.4, 6);
    expect(parseNumber('۲۵,۴')).toBeCloseTo(25.4, 6);
    expect(parseNumber('1,000')).toBe(1000);
    expect(parseNumber('1,500.5')).toBe(1500.5);
    expect(parseNumber('1/2')).toBe(0.5);
    expect(parseNumber('1 1/2')).toBe(1.5);
    expect(parseNumber('  ª ')).toBeNull();
    const parsed = parseMeasurement('٣/٤ inch');
    expect(parsed?.value).toBe(0.75);
    expect(parsed?.unit).toBe('inch');
  });
});
