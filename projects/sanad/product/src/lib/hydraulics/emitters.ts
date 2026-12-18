// Pure emitter, zoning and operating-hours helpers.

export function numberOfEmitters(
  plants: number,
  emittersPerPlant = 1,
): number {
  if (
    !Number.isFinite(plants) ||
    !Number.isFinite(emittersPerPlant) ||
    plants < 0 ||
    emittersPerPlant < 0
  ) {
    return Number.NaN;
  }
  return Math.round(plants * emittersPerPlant);
}

export function emitterFlowPerPlantLph(
  emitterFlowLph: number,
  emittersPerPlant = 1,
): number {
  if (
    !Number.isFinite(emitterFlowLph) ||
    !Number.isFinite(emittersPerPlant) ||
    emitterFlowLph < 0 ||
    emittersPerPlant < 0
  ) {
    return Number.NaN;
  }
  return emitterFlowLph * emittersPerPlant;
}

export function totalEmitterFlowM3h(
  emitterCount: number,
  emitterFlowLph: number,
): number {
  if (
    !Number.isFinite(emitterCount) ||
    !Number.isFinite(emitterFlowLph) ||
    emitterCount < 0 ||
    emitterFlowLph < 0
  ) {
    return Number.NaN;
  }
  return (emitterCount * emitterFlowLph) / 1000;
}

export function zonesNeeded(
  neededFlowM3h: number,
  availableFlowM3h: number,
): number {
  if (
    !Number.isFinite(neededFlowM3h) ||
    !Number.isFinite(availableFlowM3h) ||
    neededFlowM3h <= 0 ||
    availableFlowM3h <= 0
  ) {
    return Number.NaN;
  }
  return Math.max(1, Math.ceil(neededFlowM3h / availableFlowM3h - 1e-9));
}

export type HoursResult = {
  zoneCount: number;
  flowPerZoneM3h: number;
  hoursPerZone: number;
  totalHoursAllZones: number;
  fitsAvailableHours: boolean;
};

export function operatingHours(input: {
  dailyVolumeM3: number;
  totalEmitterFlowM3h: number;
  availableFlowM3h: number;
  availableHoursPerDay: number;
  zoneCount?: number;
  zoneFlowsM3h?: readonly number[];
}): HoursResult {
  const {
    dailyVolumeM3,
    totalEmitterFlowM3h,
    availableFlowM3h,
    availableHoursPerDay,
  } = input;
  if (
    !Number.isFinite(dailyVolumeM3) ||
    !Number.isFinite(totalEmitterFlowM3h) ||
    !Number.isFinite(availableFlowM3h) ||
    !Number.isFinite(availableHoursPerDay) ||
    dailyVolumeM3 < 0 ||
    totalEmitterFlowM3h <= 0 ||
    availableFlowM3h <= 0 ||
    availableHoursPerDay <= 0
  ) {
    return {
      zoneCount: Number.NaN,
      flowPerZoneM3h: Number.NaN,
      hoursPerZone: Number.NaN,
      totalHoursAllZones: Number.NaN,
      fitsAvailableHours: false,
    };
  }
  const zoneCount =
    input.zoneCount && Number.isFinite(input.zoneCount) && input.zoneCount >= 1
      ? Math.max(1, Math.round(input.zoneCount))
      : zonesNeeded(totalEmitterFlowM3h, availableFlowM3h);
  const flowPerZoneM3h = totalEmitterFlowM3h / zoneCount;
  const zoneFlows =
    input.zoneFlowsM3h && input.zoneFlowsM3h.length === zoneCount
      ? input.zoneFlowsM3h
      : null;
  if (zoneFlows) {
    const zoneVolumeM3 = dailyVolumeM3 / zoneCount;
    const zoneHours = zoneFlows.map((flow) =>
      flow > 0 ? zoneVolumeM3 / flow : Number.POSITIVE_INFINITY,
    );
    const totalHoursAllZones = zoneHours.reduce((sum, hours) => sum + hours, 0);
    const hoursPerZone =
      zoneHours.length > 0 ? Math.max(...zoneHours) : Number.NaN;
    return {
      zoneCount,
      flowPerZoneM3h,
      hoursPerZone,
      totalHoursAllZones,
      fitsAvailableHours:
        Number.isFinite(totalHoursAllZones) &&
        totalHoursAllZones <= availableHoursPerDay + 1e-9,
    };
  }
  const hoursPerZone = dailyVolumeM3 / zoneCount / flowPerZoneM3h;
  const totalHoursAllZones = hoursPerZone * zoneCount;
  return {
    zoneCount,
    flowPerZoneM3h,
    hoursPerZone,
    totalHoursAllZones,
    fitsAvailableHours: totalHoursAllZones <= availableHoursPerDay + 1e-9,
  };
}

export function hoursPerDay(input: {
  dailyVolumeM3: number;
  totalEmitterFlowM3h: number;
  zoneCount: number;
}): number {
  if (
    !Number.isFinite(input.dailyVolumeM3) ||
    !Number.isFinite(input.totalEmitterFlowM3h) ||
    !Number.isFinite(input.zoneCount) ||
    input.dailyVolumeM3 < 0 ||
    input.totalEmitterFlowM3h <= 0 ||
    input.zoneCount <= 0
  ) {
    return Number.NaN;
  }
  const zoneFlow = input.totalEmitterFlowM3h / input.zoneCount;
  return input.dailyVolumeM3 / zoneFlow;
}

export const emitterCountForPlants = numberOfEmitters;
export const emitterFlowTotalM3h = totalEmitterFlowM3h;
export const zonesRequired = zonesNeeded;
export const irrigationHours = operatingHours;
