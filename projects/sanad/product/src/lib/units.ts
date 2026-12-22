// Pure money and unit formatting; usable in both browser and server.
import arRegions from '../../messages/ar/regions.json' with { type: 'json' };
import enRegions from '../../messages/en/regions.json' with { type: 'json' };
import type { LocaleCode, UnitsSystem } from '@/db/schema';
import currenciesData from '../../content/regions/currencies.json' with { type: 'json' };
import {
  UNIT_BY_ID,
  findUnit,
  unitChoose,
  type UnitDef,
} from './unit-defs';
import { parseValue, splitValueAndUnit } from './unit-parse';

export type FormatMeasureResult = {
  original: string;
  converted: string | null;
  text: string;
};

export type FormatMeasureOptions = {
  system?: UnitsSystem | string | null;
  locale?: LocaleCode | string | null;
};

type CurrencyEntry = {
  code: string;
  symbol: string;
  minorUnits: number;
  name: { en: string; ar: string };
};

const CURRENCIES = currenciesData as readonly CurrencyEntry[];

function getMinorUnits(currency: string): number {
  const code = typeof currency === 'string' ? currency.trim().toUpperCase() : '';
  const found = CURRENCIES.find((entry) => entry.code === code);
  return found ? found.minorUnits : 2;
}

/**
 * Format an amount held in the currency's smallest unit. Digits stay Latin in
 * both interface languages, with exactly the currency's decimal places.
 */
export function formatMoney(
  amountMinor: number,
  currency: string,
  locale: LocaleCode | string = 'en',
): string {
  void locale;
  const minorUnits = getMinorUnits(currency);
  const factor = 10 ** minorUnits;
  const major = Number.isFinite(amountMinor) ? amountMinor / factor : 0;
  return new Intl.NumberFormat('en-US-u-nu-latn', {
    minimumFractionDigits: minorUnits,
    maximumFractionDigits: minorUnits,
    useGrouping: true,
  }).format(major);
}


function unitsLanguage(locale: LocaleCode | string | null | undefined): 'en' | 'ar' {
  return locale === 'ar' ? 'ar' : 'en';
}

function unitLabel(def: UnitDef, locale: LocaleCode | string | null | undefined): string {
  const lang = unitsLanguage(locale);
  const source = lang === 'ar' ? arRegions.units : enRegions.units;
  const record = source as unknown as Record<string, string>;
  return record[def.key] ?? def.id;
}

function formatSignificant(value: number, significant = 3): string {
  if (!Number.isFinite(value)) {
    return '';
  }
  const negative = value < 0;
  const abs = Math.abs(value);
  if (abs === 0) {
    return '0';
  }
  const exponent = Math.floor(Math.log10(abs));
  const factor = 10 ** (significant - 1 - exponent);
  const rounded = Math.round(abs * factor + Number.EPSILON) / factor;
  const roundedExponent = Math.floor(Math.log10(rounded));
  const decimals = Math.max(0, significant - 1 - roundedExponent);
  const fixed = rounded.toFixed(decimals);
  const [integerPart, fractionPart] = fixed.split('.');
  const grouped = (integerPart ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const result = fractionPart ? `${grouped}.${fractionPart}` : grouped;
  return negative ? `-${result}` : result;
}

function toBase(value: number, def: UnitDef): number {
  if (def.category === 'temperature') {
    return def.id === 'f' ? (value - 32) * (5 / 9) : value;
  }
  return value * def.factor;
}

function fromBase(value: number, def: UnitDef): number {
  if (def.category === 'temperature') {
    return def.id === 'f' ? value * (9 / 5) + 32 : value;
  }
  return value / def.factor;
}

function chooseTargetUnit(
  source: UnitDef,
  baseValue: number,
  targetSystem: UnitsSystem,
): UnitDef | null {
  if (source.category === 'area') {
    if (targetSystem === 'metric') {
      if (source.id === 'dunum') {
        return UNIT_BY_ID.get('m2') ?? null;
      }
      if (source.id === 'acre') {
        return UNIT_BY_ID.get('dunum') ?? null;
      }
      if (source.system === 'metric') {
        return null;
      }
      return UNIT_BY_ID.get('m2') ?? null;
    }
    if (source.system === 'imperial') {
      return null;
    }
    if (source.id === 'dunum') {
      return UNIT_BY_ID.get('acre') ?? null;
    }
    return UNIT_BY_ID.get('ft2') ?? null;
  }

  if (source.system === targetSystem) {
    return null;
  }

  switch (source.category) {
    case 'length': {
      if (targetSystem === 'metric') {
        if (baseValue >= 1000) return UNIT_BY_ID.get('km') ?? null;
        if (baseValue >= 1) return UNIT_BY_ID.get('m') ?? null;
        return UNIT_BY_ID.get('mm') ?? null;
      }
      return unitChoose(baseValue < 0.3048 ? 'in' : 'ft');
    }
    case 'volume':
      return unitChoose(targetSystem === 'metric' ? 'l' : 'gal');
    case 'flow':
      return unitChoose(targetSystem === 'metric' ? 'lmin' : 'gpm');
    case 'pressure':
      return unitChoose(targetSystem === 'metric' ? 'bar' : 'psi');
    case 'torque':
      return unitChoose(targetSystem === 'metric' ? 'nm' : 'lbfft');
    case 'temperature':
      return unitChoose(targetSystem === 'metric' ? 'c' : 'f');
    case 'power': {
      if (targetSystem === 'metric') {
        return unitChoose(baseValue >= 1000 ? 'kw' : 'w');
      }
      return unitChoose('hp');
    }
    case 'mass': {
      if (targetSystem === 'metric') {
        return unitChoose(baseValue >= 1000 ? 'kg' : 'g');
      }
      return unitChoose(baseValue >= 453.59237 ? 'lb' : 'oz');
    }
    default:
      return null;
  }
}


export function formatMeasure(
  value: string | number,
  unit?: string | null,
  options: FormatMeasureOptions = {},
): FormatMeasureResult {
  const targetSystem: UnitsSystem = options.system === 'imperial' ? 'imperial' : 'metric';
  const locale = options.locale === 'ar' ? 'ar' : 'en';
  const { valueText, unitText, original } = splitValueAndUnit(value, unit);
  const def = findUnit(unitText);
  if (!def) {
    return { original, converted: null, text: original };
  }
  const parsed = parseValue(valueText);
  if (!parsed) {
    return { original, converted: null, text: original };
  }

  const targetFor = (sampleValue: number): UnitDef | null => {
    const baseValue = toBase(sampleValue, def);
    return chooseTargetUnit(def, baseValue, targetSystem);
  };
  let sampleValue = parsed.kind === 'single' ? parsed.value : parsed.firstValue;
  if (parsed.kind === 'range') {
    const firstBase = toBase(parsed.firstValue, def);
    const secondBase = toBase(parsed.secondValue, def);
    sampleValue =
      Math.abs(secondBase) >= Math.abs(firstBase)
        ? parsed.secondValue
        : parsed.firstValue;
  }
  const target = targetFor(sampleValue);
  if (!target) {
    return { original, converted: null, text: original };
  }

  const convertedUnitText = unitLabel(target, locale);
  const originalUnitText = unitLabel(def, locale);
  const displayOriginal =
    locale === 'ar' ? `${valueText} ${originalUnitText}` : original;

  const toTargetDisplay = (number: number, to: UnitDef): string => {
    if (def.category === 'temperature') {
      return formatSignificant(
        def.id === 'f' && to.id !== 'f'
          ? (number - 32) * (5 / 9)
          : to.id === 'f' && def.id !== 'f'
            ? number * (9 / 5) + 32
            : number,
      );
    }
    return formatSignificant(fromBase(toBase(number, def), to));
  };

  if (parsed.kind === 'range') {
    const firstOut = toTargetDisplay(parsed.firstValue, target);
    const secondOut = toTargetDisplay(parsed.secondValue, target);
    const joiner = parsed.separator === 'إلى' ? ' إلى ' : parsed.separator;
    const converted = `${firstOut}${joiner}${secondOut} ${convertedUnitText}`;
    const phrase = locale === 'ar' ? 'محوّلة' : 'converted';
    const comma = locale === 'ar' ? '،' : ',';
    return {
      original,
      converted,
      text: `${displayOriginal} (≈ ${converted}${comma} ${phrase})`,
    };
  }

  const convertedDisplay = toTargetDisplay(parsed.value, target);
  const converted = `${convertedDisplay} ${convertedUnitText}`;
  const phrase = locale === 'ar' ? 'محوّلة' : 'converted';
  const comma = locale === 'ar' ? '،' : ',';
  return {
    original,
    converted,
    text: `${displayOriginal} (≈ ${converted}${comma} ${phrase})`,
  };
}

export const convertMeasurement = formatMeasure;
export type { CurrencyEntry };
