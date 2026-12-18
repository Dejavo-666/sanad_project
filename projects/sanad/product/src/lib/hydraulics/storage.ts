// Pure storage sizing: daily volume × reserve days, less continuous supply.

export type StorageInput = {
  dailyVolumeM3: number;
  reserveDays: number;
  continuousSupplyM3PerDay?: number;
  continuousSupplyM3?: number;
};

export function storageVolumeM3(input: StorageInput): number {
  const {
    dailyVolumeM3,
    reserveDays,
    continuousSupplyM3PerDay = 0,
    continuousSupplyM3,
  } = input;
  if (
    !Number.isFinite(dailyVolumeM3) ||
    !Number.isFinite(reserveDays) ||
    !Number.isFinite(continuousSupplyM3PerDay) ||
    dailyVolumeM3 < 0 ||
    reserveDays < 0 ||
    continuousSupplyM3PerDay < 0
  ) {
    return Number.NaN;
  }
  const continuousTotal =
    continuousSupplyM3 !== undefined && Number.isFinite(continuousSupplyM3)
      ? Math.max(0, continuousSupplyM3)
      : continuousSupplyM3PerDay * reserveDays;
  return Math.max(0, dailyVolumeM3 * reserveDays - continuousTotal);
}

export function tankStorageM3(
  dailyVolumeM3: number,
  reserveDays: number,
  continuousSupplyM3PerDay = 0,
): number {
  return storageVolumeM3({
    dailyVolumeM3,
    reserveDays,
    continuousSupplyM3PerDay,
  });
}

export type StorageResult = {
  dailyVolumeM3: number;
  reserveDays: number;
  continuousSupplyM3PerDay: number;
  continuousSupplyTotalM3: number;
  grossStorageM3: number;
  storageVolumeM3: number;
};

export function storageRequirement(input: StorageInput): StorageResult {
  const daily = input.dailyVolumeM3;
  const days = input.reserveDays;
  const continuousPerDay = input.continuousSupplyM3PerDay ?? 0;
  const gross = daily * days;
  const continuousTotal =
    input.continuousSupplyM3 ?? continuousPerDay * days;
  return {
    dailyVolumeM3: daily,
    reserveDays: days,
    continuousSupplyM3PerDay: continuousPerDay,
    continuousSupplyTotalM3: continuousTotal,
    grossStorageM3: gross,
    storageVolumeM3: storageVolumeM3(input),
  };
}

export const tankVolumeM3 = storageVolumeM3;
export const storageSizeM3 = storageVolumeM3;
