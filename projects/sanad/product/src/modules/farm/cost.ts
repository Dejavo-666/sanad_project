// Pure farm cost sheet: user's own prices, quantities and yields.
import { parseNumber } from '@/lib/hydraulics/units';
import type {
  FarmCostSheetInput,
  FarmCostSheetItem,
  FarmCostSheetResult,
  FarmYieldLine,
} from './types';

function readNumber(value: unknown, fallback = 0): number | null {
  if (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return fallback;
  }
  const parsed = parseNumber(value);
  return parsed === null ? null : parsed;
}

export function calculateFarmCostSheet(
  input: FarmCostSheetInput,
): FarmCostSheetResult {
  const errors: string[] = [];
  const currency = (input.currency ?? '').trim() || 'JOD';
  const rawItems = Array.isArray(input.items) ? input.items : [];
  const rawYields = Array.isArray(input.yields)
    ? input.yields
    : input.yieldQuantity !== undefined
      ? [
          {
            name: 'yield',
            quantity: input.yieldQuantity,
            unit: 'unit',
            unitPrice: input.yieldUnitPrice ?? 0,
          },
        ]
      : [];
  const otherCosts = readNumber(input.otherCosts, 0);
  if (otherCosts === null || otherCosts < 0) {
    errors.push('Other costs must be zero or more.');
  }

  const parsedItems: Array<{
    index: number;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    unitCost: number;
    total: number;
  }> = [];
  rawItems.forEach((raw, index) => {
    const name = (raw.name ?? raw.nameKey ?? '').trim() || `Item ${index + 1}`;
    const quantity = readNumber(raw.quantity, 0);
    const unitCost = readNumber(raw.unitCost ?? raw.unitPrice, 0);
    if (quantity === null || quantity < 0) {
      errors.push(`Item "${name}" has an invalid quantity.`);
      return;
    }
    if (unitCost === null || unitCost < 0) {
      errors.push(`Item "${name}" has an invalid cost.`);
      return;
    }
    if (quantity === 0 && unitCost === 0 && !(raw.name ?? raw.nameKey ?? '').trim()) {
      return;
    }
    parsedItems.push({
      index,
      name,
      category: (raw.category ?? 'other').trim() || 'other',
      quantity,
      unit: (raw.unit ?? 'unit').trim() || 'unit',
      unitCost,
      total: quantity * unitCost,
    });
  });

  const totalCost =
    parsedItems.reduce((sum, item) => sum + item.total, 0) +
    (otherCosts !== null && otherCosts >= 0 ? otherCosts : 0);

  const items: FarmCostSheetItem[] = parsedItems.map((item) => ({
    index: item.index,
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    unit: item.unit,
    unitCost: item.unitCost,
    total: item.total,
    sharePercent: totalCost > 0 ? (item.total / totalCost) * 100 : 0,
  }));

  const yields: FarmYieldLine[] = [];
  rawYields.forEach((raw, index) => {
    const name = (raw.name ?? '').trim() || `Yield ${index + 1}`;
    const quantity = readNumber(raw.quantity, 0);
    const unitPrice = readNumber(raw.unitPrice ?? raw.pricePerUnit, 0);
    if (quantity === null || quantity < 0) {
      errors.push(`Yield "${name}" has an invalid quantity.`);
      return;
    }
    if (unitPrice === null || unitPrice < 0) {
      errors.push(`Yield "${name}" has an invalid price.`);
      return;
    }
    yields.push({
      name,
      quantity,
      unit: (raw.unit ?? 'unit').trim() || 'unit',
      unitPrice,
      revenue: quantity * unitPrice,
    });
  });

  const totalYieldQuantity = yields.reduce((sum, line) => sum + line.quantity, 0);
  const totalRevenue = yields.reduce((sum, line) => sum + line.revenue, 0);
  const costPerUnit =
    totalYieldQuantity > 0 ? totalCost / totalYieldQuantity : null;
  const breakEvenPricePerUnit = costPerUnit;
  const averagePrice =
    totalYieldQuantity > 0 ? totalRevenue / totalYieldQuantity : 0;
  const breakEvenQuantity =
    averagePrice > 0 ? totalCost / averagePrice : null;
  const costPerUnitByYield = yields.map((line) => ({
    name: line.name,
    unit: line.unit,
    costPerUnit: line.quantity > 0 ? totalCost / line.quantity : null,
  }));
  const breakEvenQuantityByYield = yields.map((line) => ({
    name: line.name,
    unit: line.unit,
    breakEvenQuantity:
      line.unitPrice > 0 ? totalCost / line.unitPrice : null,
  }));

  return {
    ok: errors.length === 0,
    currency,
    items,
    yields,
    totalCost,
    totalYieldQuantity,
    totalRevenue,
    costPerUnit,
    costPerUnitByYield,
    breakEvenQuantity,
    breakEvenQuantityByYield,
    breakEvenPricePerUnit,
    profit: totalRevenue - totalCost,
    errors,
  };
}
