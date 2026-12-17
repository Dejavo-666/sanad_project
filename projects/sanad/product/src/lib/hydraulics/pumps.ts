// Pure pump power, total dynamic head and standard motor selection helpers.
import { GRAVITY, kpaToMetersHead, m3hToM3s } from './units';

export const DEFAULT_PUMP_EFFICIENCY = 0.6;
export const MOTOR_SAFETY_FACTOR = 1.2;
export const DEFAULT_FILTER_LOSS_M = 5;
export const DEFAULT_FITTINGS_FACTOR = 1.1;
export const SUCTION_LIFT_WARNING_M = 6;

export const STANDARD_MOTOR_KW = [
  0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22,
] as const;

type NumberLike = number | string;

function num(value: NumberLike | undefined): number {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }
  return Number.NaN;
}

export type HydraulicPowerInput = {
  flowM3s?: number;
  flowM3h?: number;
  headM: number;
};

export function hydraulicPowerKw(flowM3s: number, headM: number): number;
export function hydraulicPowerKw(input: HydraulicPowerInput): number;
export function hydraulicPowerKw(
  flowOrInput: NumberLike | HydraulicPowerInput,
  headInput?: NumberLike,
): number {
  let flowM3s: number;
  let headM: number;
  if (typeof flowOrInput === 'object' && flowOrInput !== null) {
    headM = num(flowOrInput.headM);
    flowM3s =
      flowOrInput.flowM3s !== undefined
        ? num(flowOrInput.flowM3s)
        : flowOrInput.flowM3h !== undefined
          ? m3hToM3s(num(flowOrInput.flowM3h))
          : Number.NaN;
  } else {
    flowM3s = num(flowOrInput);
    headM = num(headInput);
  }
  if (
    !Number.isFinite(flowM3s) ||
    !Number.isFinite(headM) ||
    flowM3s < 0 ||
    headM < 0
  ) {
    return Number.NaN;
  }
  // 1000 * 9.80665 * Q * H / 1000 = 9.80665 * Q * H (kW)
  return (1000 * GRAVITY * flowM3s * headM) / 1000;
}

export function shaftPowerKw(
  hydraulicKw: number,
  efficiency: number = DEFAULT_PUMP_EFFICIENCY,
): number {
  if (
    !Number.isFinite(hydraulicKw) ||
    !Number.isFinite(efficiency) ||
    hydraulicKw < 0 ||
    efficiency <= 0 ||
    efficiency > 1
  ) {
    return Number.NaN;
  }
  return hydraulicKw / efficiency;
}

export function nextStandardMotorKw(requiredKw: number): number | null {
  if (!Number.isFinite(requiredKw) || requiredKw < 0) {
    return null;
  }
  for (const size of STANDARD_MOTOR_KW) {
    if (size > requiredKw + 1e-9) {
      return size;
    }
  }
  return null;
}

export function recommendedMotorKw(
  shaftPowerKwInput: number,
  safetyFactor: number = MOTOR_SAFETY_FACTOR,
): number | null {
  if (
    !Number.isFinite(shaftPowerKwInput) ||
    !Number.isFinite(safetyFactor) ||
    shaftPowerKwInput < 0 ||
    safetyFactor <= 0
  ) {
    return null;
  }
  return nextStandardMotorKw(shaftPowerKwInput * safetyFactor);
}

export function isSuctionLiftHigh(suctionLiftM: number): boolean {
  return Number.isFinite(suctionLiftM) && suctionLiftM > SUCTION_LIFT_WARNING_M;
}

export type TotalHeadInput = {
  heightDifferenceM?: number;
  suctionLiftM?: number;
  mainFrictionM?: number;
  submainFrictionM?: number;
  lateralFrictionM?: number;
  fittingsFactor?: number;
  filterLossM?: number;
  emitterPressureHeadM?: number;
  emitterPressureKpa?: number;
  pressureNeededKpa?: number;
};

export type TotalHeadBreakdown = {
  heightDifferenceM: number;
  suctionLiftM: number;
  pipeFrictionM: number;
  fittingsLossM: number;
  filterLossM: number;
  emitterPressureHeadM: number;
  totalHeadM: number;
  fittingsFactor: number;
  suctionLiftHigh: boolean;
};

export function totalHeadBreakdown(input: TotalHeadInput): TotalHeadBreakdown {
  const heightDifferenceM = input.heightDifferenceM ?? 0;
  const suctionLiftM = input.suctionLiftM ?? 0;
  const mainFrictionM = input.mainFrictionM ?? 0;
  const submainFrictionM = input.submainFrictionM ?? 0;
  const lateralFrictionM = input.lateralFrictionM ?? 0;
  const fittingsFactor = input.fittingsFactor ?? DEFAULT_FITTINGS_FACTOR;
  const filterLossM = input.filterLossM ?? DEFAULT_FILTER_LOSS_M;
  const emitterPressureKpa =
    input.emitterPressureHeadM !== undefined
      ? undefined
      : input.emitterPressureKpa ?? input.pressureNeededKpa;
  const emitterPressureHeadM =
    input.emitterPressureHeadM !== undefined
      ? input.emitterPressureHeadM
      : emitterPressureKpa !== undefined
        ? kpaToMetersHead(emitterPressureKpa)
        : 0;
  const values = [
    heightDifferenceM,
    suctionLiftM,
    mainFrictionM,
    submainFrictionM,
    lateralFrictionM,
    fittingsFactor,
    filterLossM,
    emitterPressureHeadM,
  ];
  if (values.some((value) => !Number.isFinite(value))) {
    return {
      heightDifferenceM: Number.NaN,
      suctionLiftM: Number.NaN,
      pipeFrictionM: Number.NaN,
      fittingsLossM: Number.NaN,
      filterLossM: Number.NaN,
      emitterPressureHeadM: Number.NaN,
      totalHeadM: Number.NaN,
      fittingsFactor: Number.NaN,
      suctionLiftHigh: false,
    };
  }
  const pipeFrictionM = mainFrictionM + submainFrictionM + lateralFrictionM;
  const fittingsLossM = (mainFrictionM + submainFrictionM) * (fittingsFactor - 1);
  // Brief formula: elevation + suction + (main + submain) x fitting factor
  // + filter loss + pressure needed at emitters.
  const totalHeadM =
    heightDifferenceM +
    suctionLiftM +
    (mainFrictionM + submainFrictionM) * fittingsFactor +
    filterLossM +
    emitterPressureHeadM;
  return {
    heightDifferenceM,
    suctionLiftM,
    pipeFrictionM,
    fittingsLossM,
    filterLossM,
    emitterPressureHeadM,
    totalHeadM,
    fittingsFactor,
    suctionLiftHigh: isSuctionLiftHigh(suctionLiftM),
  };
}

export function totalHeadM(input: TotalHeadInput): number {
  return totalHeadBreakdown(input).totalHeadM;
}

export type PumpSelectionInput = TotalHeadInput & {
  flowM3h: number;
  efficiency?: number;
  motorSafetyFactor?: number;
};

export type PumpSelection = {
  flowM3h: number;
  totalHeadM: number;
  breakdown: TotalHeadBreakdown;
  hydraulicKw: number;
  shaftPowerKw: number;
  efficiency: number;
  motorKw: number | null;
  suctionLiftHigh: boolean;
};

export function selectPump(input: PumpSelectionInput): PumpSelection {
  const efficiency = input.efficiency ?? DEFAULT_PUMP_EFFICIENCY;
  const breakdown = totalHeadBreakdown(input);
  const hydraulicKw = hydraulicPowerKw({
    flowM3h: input.flowM3h,
    headM: breakdown.totalHeadM,
  });
  const shaft = shaftPowerKw(hydraulicKw, efficiency);
  const motorKw = recommendedMotorKw(
    shaft,
    input.motorSafetyFactor ?? MOTOR_SAFETY_FACTOR,
  );
  return {
    flowM3h: input.flowM3h,
    totalHeadM: breakdown.totalHeadM,
    breakdown,
    hydraulicKw,
    shaftPowerKw: shaft,
    efficiency,
    motorKw,
    suctionLiftHigh: breakdown.suctionLiftHigh,
  };
}

export const pumpHydraulicPowerKw = hydraulicPowerKw;
export const pumpShaftPowerKw = shaftPowerKw;
export const pumpMotorKw = recommendedMotorKw;
export const totalDynamicHeadM = totalHeadM;
