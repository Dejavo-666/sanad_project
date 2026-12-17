// Pure crop water requirement formulas (FAO-56 Kc method).
// Units: ETo and ETc in mm/day, area in m², gross depth in mm/day, volume in m³/day.

export const METHOD_EFFICIENCY = {
  drip: 0.9,
  sprinkler: 0.75,
  surface: 0.6,
} as const;

export type IrrigationMethod = keyof typeof METHOD_EFFICIENCY;

export function isIrrigationMethod(value: unknown): value is IrrigationMethod {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(METHOD_EFFICIENCY, value)
  );
}

export function methodEfficiency(method: string): number {
  return isIrrigationMethod(method) ? METHOD_EFFICIENCY[method] : Number.NaN;
}

export function etcMm(etoMmPerDay: number, kc: number): number {
  if (
    !Number.isFinite(etoMmPerDay) ||
    !Number.isFinite(kc) ||
    etoMmPerDay < 0 ||
    kc < 0
  ) {
    return Number.NaN;
  }
  return etoMmPerDay * kc;
}

export function grossMm(
  etcInputMm: number,
  efficiencyOrMethod: number | string,
): number {
  const efficiency =
    typeof efficiencyOrMethod === 'string'
      ? methodEfficiency(efficiencyOrMethod)
      : efficiencyOrMethod;
  if (
    !Number.isFinite(etcInputMm) ||
    !Number.isFinite(efficiency) ||
    etcInputMm < 0 ||
    efficiency <= 0 ||
    efficiency > 1
  ) {
    return Number.NaN;
  }
  return etcInputMm / efficiency;
}

export function dailyVolumeM3(grossDepthMm: number, areaM2: number): number {
  if (
    !Number.isFinite(grossDepthMm) ||
    !Number.isFinite(areaM2) ||
    grossDepthMm < 0 ||
    areaM2 < 0
  ) {
    return Number.NaN;
  }
  return (grossDepthMm * areaM2) / 1000;
}

export type CropWaterInput = {
  etoMmPerDay: number;
  kc: number;
  areaM2: number;
  method?: string;
  efficiency?: number;
};

export type CropWaterResult = {
  etcMm: number;
  grossMm: number;
  dailyVolumeM3: number;
  efficiency: number;
};

export function cropWaterRequirement(input: CropWaterInput): CropWaterResult {
  const efficiency =
    input.efficiency !== undefined
      ? input.efficiency
      : input.method !== undefined
        ? methodEfficiency(input.method)
        : 1;
  const etc = etcMm(input.etoMmPerDay, input.kc);
  const gross = grossMm(etc, efficiency);
  const daily = dailyVolumeM3(gross, input.areaM2);
  return {
    etcMm: etc,
    grossMm: gross,
    dailyVolumeM3: daily,
    efficiency,
  };
}

export const cropEvapotranspirationMm = etcMm;
export const grossIrrigationMm = grossMm;
export const cropDailyVolumeM3 = dailyVolumeM3;
