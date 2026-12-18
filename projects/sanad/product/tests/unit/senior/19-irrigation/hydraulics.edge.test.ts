import { describe, expect, it } from 'vitest';
import {
  assessVelocity,
  christiansenF,
  getHazenWilliamsC,
  hazenWilliamsHeadLoss,
  pipeVelocity,
} from '@/lib/hydraulics/pipes';
import {
  hydraulicPowerKw,
  nextStandardMotorKw,
  recommendedMotorKw,
  shaftPowerKw,
  totalHeadBreakdown,
} from '@/lib/hydraulics/pumps';
import {
  cropWaterRequirement,
  dailyVolumeM3,
  etcMm,
  grossMm,
  isIrrigationMethod,
  methodEfficiency,
} from '@/lib/hydraulics/crop-water';
import {
  numberOfEmitters,
  operatingHours,
  totalEmitterFlowM3h,
  zonesNeeded,
} from '@/lib/hydraulics/emitters';
import { storageRequirement, storageVolumeM3 } from '@/lib/hydraulics/storage';
import {
  convertAreaToM2,
  convertFlowToM3h,
  convertLengthToM,
  convertPressureToKpa,
  convertVolumeToM3,
  dunumToM2,
  feetToMeters,
  gallonsToM3,
  parseMeasurement,
  parseNumber,
  psiToKpa,
  roundNumber,
} from '@/lib/hydraulics/units';

describe('senior hydraulics edge cases', () => {
  it('returns zero loss for zero length or zero flow and NaN for invalid inputs', () => {
    expect(hazenWilliamsHeadLoss(0, 10, 0.057, 150)).toBe(0);
    expect(hazenWilliamsHeadLoss(100, 0, 0.057, 150)).toBe(0);
    expect(Number.isNaN(hazenWilliamsHeadLoss(-1, 10, 0.057, 150))).toBe(true);
    expect(Number.isNaN(hazenWilliamsHeadLoss(100, -10, 0.057, 150))).toBe(true);
    expect(Number.isNaN(hazenWilliamsHeadLoss(100, 10, 0, 150))).toBe(true);
    expect(pipeVelocity(0, 0.057)).toBe(0);
    expect(Number.isNaN(pipeVelocity(-1, 0.057))).toBe(true);
    expect(getHazenWilliamsC('old_steel')).toBe(100);
    expect(getHazenWilliamsC('new steel')).toBe(140);
    expect(getHazenWilliamsC('PVC')).toBe(150);
  });

  it('classifies velocity boundaries exactly as the brief states', () => {
    expect(assessVelocity(0.6).status).toBe('ok');
    expect(assessVelocity(1.5).status).toBe('ok');
    expect(assessVelocity(2).status).toBe('warning');
    expect(assessVelocity(2).refused).toBe(false);
    expect(assessVelocity(2.0001).status).toBe('refused');
    expect(assessVelocity(0.59).warning).toBe(true);
    expect(assessVelocity(0.59).belowDesignRange).toBe(true);
    expect(assessVelocity(-1).refused).toBe(true);
    expect(assessVelocity(Number.NaN).refused).toBe(true);
  });

  it('handles Christiansen factor boundary and invalid outlet counts', () => {
    expect(christiansenF(1)).toBe(1);
    expect(christiansenF(0)).toBeNaN();
    expect(christiansenF(-5)).toBeNaN();
    expect(Number.isNaN(christiansenF(Number.NaN))).toBe(true);
    expect(christiansenF(10, 2)).toBeCloseTo(1 / 3 + 1 / 20 + 1 / 600, 9);
  });

  it('uses pump defaults and strict next-size motor selection', () => {
    expect(hydraulicPowerKw({ flowM3h: 0, headM: 10 })).toBe(0);
    expect(Number.isNaN(hydraulicPowerKw({ flowM3h: -1, headM: 10 }))).toBe(true);
    expect(shaftPowerKw(1)).toBeCloseTo(1 / 0.6, 9);
    expect(Number.isNaN(shaftPowerKw(1, 0))).toBe(true);
    expect(Number.isNaN(shaftPowerKw(1, 1.2))).toBe(true);
    expect(nextStandardMotorKw(3)).toBe(4);
    expect(nextStandardMotorKw(22)).toBeNull();
    expect(recommendedMotorKw(2.5)).toBe(4);

    const breakdown = totalHeadBreakdown({
      heightDifferenceM: 2,
      suctionLiftM: 3,
      mainFrictionM: 1,
      submainFrictionM: 1,
      emitterPressureKpa: 98.0665,
    });
    expect(breakdown.fittingsFactor).toBe(1.1);
    expect(breakdown.filterLossM).toBe(5);
    expect(breakdown.totalHeadM).toBeCloseTo(2 + 3 + 2 * 1.1 + 5 + 10, 6);
    expect(breakdown.suctionLiftHigh).toBe(false);
    expect(
      totalHeadBreakdown({ heightDifferenceM: 0, suctionLiftM: 6 })
        .suctionLiftHigh,
    ).toBe(false);
    expect(
      totalHeadBreakdown({ heightDifferenceM: 0, suctionLiftM: 6.01 })
        .suctionLiftHigh,
    ).toBe(true);
  });

  it('handles crop water boundaries and unknown methods', () => {
    expect(etcMm(6.5, 0.85)).toBeCloseTo(5.525, 9);
    expect(grossMm(5.525, 'sprinkler')).toBeCloseTo(5.525 / 0.75, 9);
    expect(dailyVolumeM3(6, 5000)).toBeCloseTo(30, 9);
    expect(Number.isNaN(etcMm(-1, 0.85))).toBe(true);
    expect(Number.isNaN(grossMm(5, 0))).toBe(true);
    expect(isIrrigationMethod('drip')).toBe(true);
    expect(isIrrigationMethod('surface')).toBe(true);
    expect(isIrrigationMethod('unknown')).toBe(false);
    const unknown = cropWaterRequirement({
      etoMmPerDay: 5,
      kc: 0.8,
      areaM2: 1000,
      method: 'not-a-method',
    });
    expect(Number.isNaN(unknown.dailyVolumeM3)).toBe(true);
  });

  it('does not treat inherited object keys as irrigation methods', () => {
    expect(isIrrigationMethod('toString' as unknown as string)).toBe(false);
    expect(isIrrigationMethod('constructor' as unknown as string)).toBe(false);
    expect(Number.isNaN(methodEfficiency('toString'))).toBe(true);
  });

  it('handles emitter zoning and exact hour limits', () => {
    expect(numberOfEmitters(3, 2)).toBe(6);
    expect(Number.isNaN(numberOfEmitters(-1, 2))).toBe(true);
    expect(totalEmitterFlowM3h(100, 4)).toBeCloseTo(0.4, 9);
    expect(zonesNeeded(6, 2)).toBe(3);
    expect(zonesNeeded(1, 5)).toBe(1);
    expect(Number.isNaN(zonesNeeded(0, 2))).toBe(true);
    expect(Number.isNaN(zonesNeeded(1, 0))).toBe(true);

    const exact = operatingHours({
      dailyVolumeM3: 10,
      totalEmitterFlowM3h: 4,
      availableFlowM3h: 1,
      availableHoursPerDay: 10,
    });
    expect(exact.totalHoursAllZones).toBeCloseTo(10, 9);
    expect(exact.fitsAvailableHours).toBe(true);
    const over = operatingHours({
      dailyVolumeM3: 10,
      totalEmitterFlowM3h: 4,
      availableFlowM3h: 1,
      availableHoursPerDay: 9.9,
    });
    expect(over.fitsAvailableHours).toBe(false);
  });

  it('handles storage reserve days, continuous supply and clamping at zero', () => {
    expect(
      storageVolumeM3({
        dailyVolumeM3: 10,
        reserveDays: 2,
        continuousSupplyM3PerDay: 4,
      }),
    ).toBe(12);
    expect(
      storageVolumeM3({
        dailyVolumeM3: 10,
        reserveDays: 2,
        continuousSupplyM3PerDay: 8,
      }),
    ).toBe(4);
    expect(
      storageVolumeM3({
        dailyVolumeM3: 10,
        reserveDays: 2,
        continuousSupplyM3PerDay: 20,
      }),
    ).toBe(0);
    expect(
      storageVolumeM3({
        dailyVolumeM3: 10,
        reserveDays: 2,
        continuousSupplyM3: 5,
      }),
    ).toBe(15);
    expect(
      storageVolumeM3({ dailyVolumeM3: 10, reserveDays: 0 }),
    ).toBe(0);
    expect(
      Number.isNaN(
        storageVolumeM3({ dailyVolumeM3: -1, reserveDays: 1 }),
      ),
    ).toBe(true);
    const requirement = storageRequirement({
      dailyVolumeM3: 10,
      reserveDays: 2,
      continuousSupplyM3PerDay: 4,
    });
    expect(requirement.grossStorageM3).toBe(20);
    expect(requirement.continuousSupplyTotalM3).toBe(8);
    expect(requirement.storageVolumeM3).toBe(12);
  });

  it('parses Arabic, Persian, full-width, hidden and mixed number forms', () => {
    expect(parseNumber('٢٥٫٤')).toBeCloseTo(25.4, 9);
    expect(parseNumber('۱۲۳,۴۵')).toBeCloseTo(123.45, 9);
    expect(parseNumber('１２３４')).toBe(1234);
    expect(parseNumber('١٢3٫٥')).toBeCloseTo(123.5, 9);
    expect(parseNumber('1٬000')).toBe(1000);
    expect(parseNumber('2\u00a0\u200b5')).toBe(25);
    expect(parseNumber('1.234,5')).toBeCloseTo(1234.5, 9);
    expect(parseNumber('1,234,567')).toBe(1234567);
    expect(parseNumber('-1 1/2')).toBeCloseTo(-1.5, 9);
    expect(parseNumber('1/2')).toBeCloseTo(0.5, 9);
    expect(parseNumber('10-12')).toBeNull();
    expect(parseNumber('25 م')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('   ')).toBeNull();
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber(Number.POSITIVE_INFINITY)).toBeNull();
    expect(roundNumber(1.23456, 2)).toBe(1.23);
  });

  it('rejects a mixed fraction with a zero denominator', () => {
    expect(parseMeasurement('1 1/0 m')).toBeNull();
  });

  it('converts units written with Arabic words and decimal commas', () => {
    expect(dunumToM2(1)).toBe(1000);
    expect(feetToMeters(10)).toBeCloseTo(3.048, 9);
    expect(gallonsToM3(10)).toBeCloseTo(0.03785411784, 12);
    expect(psiToKpa(10)).toBeCloseTo(68.94757293, 6);
    expect(convertAreaToM2('٢ دونم')).toBe(2000);
    expect(convertAreaToM2('0,5 hectare')).toBe(5000);
    expect(convertLengthToM('٢٣٠ سم')).toBeCloseTo(2.3, 9);
    expect(convertLengthToM('2,5 m')).toBeCloseTo(2.5, 9);
    expect(convertLengthToM('50 ft')).toBeCloseTo(15.24, 9);
    expect(convertFlowToM3h('2 لتر/ث')).toBeCloseTo(7.2, 9);
    expect(convertFlowToM3h('٣٦٠٠ لتر/ساعة')).toBeCloseTo(3.6, 9);
    expect(convertFlowToM3h('5 م³/ساعة')).toBe(5);
    expect(convertVolumeToM3('10 gal')).toBeCloseTo(0.03785411784, 12);
    expect(convertPressureToKpa('12 psi')).toBeCloseTo(82.7370875, 5);
    expect(convertPressureToKpa('٢ بار')).toBe(200);
    expect(convertLengthToM('50 watts')).toBeNull();
    expect(convertLengthToM(' m')).toBeNull();
    const parsed = parseMeasurement('٢٥٫٤ م');
    expect(parsed?.value).toBeCloseTo(25.4, 9);
    expect(parsed?.unit).toBe('م');
  });
});
