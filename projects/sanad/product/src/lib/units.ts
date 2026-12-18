// Pure money and unit formatting; usable in both browser and server.
import arRegions from '../../messages/ar/regions.json';
import enRegions from '../../messages/en/regions.json';
import type { LocaleCode, UnitsSystem } from '@/db/schema';
import currenciesData from '../../content/regions/currencies.json';
import {
  ACRE_TO_M2,
  DUNUM_TO_M2,
  INCHES_TO_MM,
  PSI_TO_KPA,
  US_GALLON_TO_LITERS,
  normalizeNumericText,
  parseNumber,
} from './hydraulics/units';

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

type UnitCategory =
  | 'length'
  | 'area'
  | 'volume'
  | 'flow'
  | 'pressure'
  | 'torque'
  | 'temperature'
  | 'power'
  | 'mass';

type UnitSystemKind = 'metric' | 'imperial' | 'regional';

type UnitDef = {
  id: string;
  key: string;
  category: UnitCategory;
  system: UnitSystemKind;
  factor: number;
  offset?: number;
};

const UNIT_DEFS: readonly UnitDef[] = [
  // length, base metre
  { id: 'mm', key: 'mm', category: 'length', system: 'metric', factor: 0.001 },
  { id: 'cm', key: 'cm', category: 'length', system: 'metric', factor: 0.01 },
  { id: 'm', key: 'm', category: 'length', system: 'metric', factor: 1 },
  { id: 'km', key: 'km', category: 'length', system: 'metric', factor: 1000 },
  { id: 'in', key: 'in', category: 'length', system: 'imperial', factor: INCHES_TO_MM / 1000 },
  { id: 'ft', key: 'ft', category: 'length', system: 'imperial', factor: 0.3048 },
  { id: 'yd', key: 'yd', category: 'length', system: 'imperial', factor: 0.9144 },
  // area, base square metre
  { id: 'mm2', key: 'areaMm2', category: 'area', system: 'metric', factor: 0.000001 },
  { id: 'm2', key: 'areaM2', category: 'area', system: 'metric', factor: 1 },
  { id: 'dunum', key: 'areaDunum', category: 'area', system: 'regional', factor: DUNUM_TO_M2 },
  { id: 'acre', key: 'areaAcre', category: 'area', system: 'imperial', factor: ACRE_TO_M2 },
  { id: 'ha', key: 'areaHa', category: 'area', system: 'metric', factor: 10_000 },
  { id: 'ft2', key: 'areaFt2', category: 'area', system: 'imperial', factor: 0.09290304 },
  // volume, base litre
  { id: 'ml', key: 'volumeMl', category: 'volume', system: 'metric', factor: 0.001 },
  { id: 'l', key: 'volumeL', category: 'volume', system: 'metric', factor: 1 },
  { id: 'm3', key: 'volumeM3', category: 'volume', system: 'metric', factor: 1000 },
  { id: 'gal', key: 'volumeGal', category: 'volume', system: 'imperial', factor: US_GALLON_TO_LITERS },
  { id: 'ft3', key: 'volumeM3', category: 'volume', system: 'imperial', factor: 28.316846592 },
  // flow, base litre per minute
  { id: 'lmin', key: 'flowLmin', category: 'flow', system: 'metric', factor: 1 },
  { id: 'lps', key: 'flowLps', category: 'flow', system: 'metric', factor: 60 },
  { id: 'm3h', key: 'flowM3h', category: 'flow', system: 'metric', factor: 1000 / 60 },
  { id: 'gpm', key: 'flowGpm', category: 'flow', system: 'imperial', factor: US_GALLON_TO_LITERS },
  // pressure, base kPa
  { id: 'pa', key: 'pressurePa', category: 'pressure', system: 'metric', factor: 0.001 },
  { id: 'kpa', key: 'pressureKpa', category: 'pressure', system: 'metric', factor: 1 },
  { id: 'mpa', key: 'pressureMpa', category: 'pressure', system: 'metric', factor: 1000 },
  { id: 'bar', key: 'pressureBar', category: 'pressure', system: 'metric', factor: 100 },
  { id: 'psi', key: 'pressurePsi', category: 'pressure', system: 'imperial', factor: PSI_TO_KPA },
  // torque, base N·m
  { id: 'nm', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1 },
  { id: 'nmk', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1000 },
  { id: 'lbfft', key: 'torqueLbfft', category: 'torque', system: 'imperial', factor: 1.3558179483314 },
  { id: 'lbfin', key: 'torqueLbfin', category: 'torque', system: 'imperial', factor: 1.3558179483314 / 12 },
  // temperature, base Celsius (affine)
  { id: 'c', key: 'tempC', category: 'temperature', system: 'metric', factor: 1 },
  { id: 'f', key: 'tempF', category: 'temperature', system: 'imperial', factor: 5 / 9, offset: -32 },
  // power, base watt
  { id: 'w', key: 'powerW', category: 'power', system: 'metric', factor: 1 },
  { id: 'kw', key: 'powerKw', category: 'power', system: 'metric', factor: 1000 },
  { id: 'hp', key: 'powerHp', category: 'power', system: 'imperial', factor: 745.6998715822702 },
  // mass, base gram
  { id: 'g', key: 'massG', category: 'mass', system: 'metric', factor: 1 },
  { id: 'kg', key: 'massKg', category: 'mass', system: 'metric', factor: 1000 },
  { id: 'lb', key: 'massLb', category: 'mass', system: 'imperial', factor: 453.59237 },
  { id: 'oz', key: 'massOz', category: 'mass', system: 'imperial', factor: 28.349523125 },
];

const UNIT_BY_ID = new Map<string, UnitDef>(UNIT_DEFS.map((def) => [def.id, def]));

function normalizeUnitKey(raw: string): string {
  return raw
    .trim()
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[°º˚]/g, 'deg')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/[µμ]/g, 'u')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '');
}

const UNIT_ALIASES: Record<string, string> = {
  mm: 'mm',
  millimetre: 'mm',
  millimetres: 'mm',
  millimeter: 'mm',
  millimeters: 'mm',
  مم: 'mm',
  مليمتر: 'mm',
  ملم: 'mm',
  cm: 'cm',
  centimetre: 'cm',
  centimetres: 'cm',
  centimeter: 'cm',
  centimeters: 'cm',
  سم: 'cm',
  سنتيمتر: 'cm',
  m: 'm',
  metre: 'm',
  metres: 'm',
  meter: 'm',
  meters: 'm',
  متر: 'm',
  امتار: 'm',
  km: 'km',
  kilometre: 'km',
  kilometres: 'km',
  kilometer: 'km',
  kilometers: 'km',
  كم: 'km',
  كلم: 'km',
  in: 'in',
  inch: 'in',
  inches: 'in',
  inch2: 'in',
  بوصة: 'in',
  انش: 'in',
  إنش: 'in',
  '"': 'in',
  ft: 'ft',
  foot: 'ft',
  feet: 'ft',
  قدم: 'ft',
  اقدام: 'ft',
  yd: 'yd',
  yard: 'yd',
  yards: 'yd',
  ياردة: 'yd',
  mm2: 'mm2',
  sqmm: 'mm2',
  squaremillimetre: 'mm2',
  squaremillimetres: 'mm2',
  squaremillimeter: 'mm2',
  squaremillimeters: 'mm2',
  مم2: 'mm2',
  مممربع: 'mm2',
  ملممربع: 'mm2',
  مليمترمربع: 'mm2',
  m2: 'm2',
  sqm: 'm2',
  squaremetre: 'm2',
  squaremetres: 'm2',
  squaremeter: 'm2',
  squaremeters: 'm2',
  مترمربع: 'm2',
  م2: 'm2',
  dunum: 'dunum',
  dunums: 'dunum',
  donum: 'dunum',
  donums: 'dunum',
  دونم: 'dunum',
  دونوم: 'dunum',
  دونمات: 'dunum',
  acre: 'acre',
  acres: 'acre',
  فدان: 'acre',
  افدنة: 'acre',
  أكر: 'acre',
  ha: 'ha',
  hectare: 'ha',
  hectares: 'ha',
  هكتار: 'ha',
  هكتارات: 'ha',
  ft2: 'ft2',
  sqft: 'ft2',
  squarefoot: 'ft2',
  squarefeet: 'ft2',
  قدممربع: 'ft2',
  ml: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  مل: 'ml',
  مليلتر: 'ml',
  l: 'l',
  liter: 'l',
  liters: 'l',
  litre: 'l',
  litres: 'l',
  لتر: 'l',
  لترات: 'l',
  ليتر: 'l',
  m3: 'm3',
  cubicmetre: 'm3',
  cubicmetres: 'm3',
  cubicmeter: 'm3',
  cubicmeters: 'm3',
  مترمكعب: 'm3',
  م3: 'm3',
  gal: 'gal',
  gallon: 'gal',
  gallons: 'gal',
  غالون: 'gal',
  جالون: 'gal',
  ft3: 'ft3',
  cubicfoot: 'ft3',
  cubicfeet: 'ft3',
  lmin: 'lmin',
  lpm: 'lmin',
  literperminute: 'lmin',
  litersperminute: 'lmin',
  litreperminute: 'lmin',
  litresperminute: 'lmin',
  لتردقيقة: 'lmin',
  للدقيقة: 'lmin',
  lps: 'lps',
  ls: 'lps',
  literpersecond: 'lps',
  literspersecond: 'lps',
  litreperminute2: 'lps',
  لترثانية: 'lps',
  m3h: 'm3h',
  m3hr: 'm3h',
  cubicmetreperhour: 'm3h',
  cubicmeterperhour: 'm3h',
  مترمكعسالساعة: 'm3h',
  مترمكعبساعة: 'm3h',
  م3ساعة: 'm3h',
  gpm: 'gpm',
  galmin: 'gpm',
  gallonperminute: 'gpm',
  gallonsperminute: 'gpm',
  غالونالدقيقة: 'gpm',
  pa: 'pa',
  pascal: 'pa',
  pascals: 'pa',
  باسكال: 'pa',
  kpa: 'kpa',
  kilopascal: 'kpa',
  kilopascals: 'kpa',
  كيلوباسكال: 'kpa',
  كيلوباسكال2: 'kpa',
  mpa: 'mpa',
  megapascal: 'mpa',
  megapascals: 'mpa',
  ميغاباسكال: 'mpa',
  ميجاباسكال: 'mpa',
  bar: 'bar',
  bars: 'bar',
  بار: 'bar',
  psi: 'psi',
  psig: 'psi',
  psia: 'psi',
  رطلبوصةمربعة: 'psi',
  رطللكلبوصةمربعة: 'psi',
  nm: 'nm',
  newtonmetre: 'nm',
  newtonmetres: 'nm',
  newtonmeter: 'nm',
  newtonmeters: 'nm',
  نيوتنمتر: 'nm',
  'ن م': 'nm',
  نم: 'nm',
  nmk: 'nmk',
  knm: 'nmk',
  lbfft: 'lbfft',
  lbft: 'lbfft',
  ftlbf: 'lbfft',
  ftlb: 'lbfft',
  ftlbs: 'lbfft',
  poundfoot: 'lbfft',
  poundfeet: 'lbfft',
  رطلفدم: 'lbfft',
  رطلقدم: 'lbfft',
  lbfin: 'lbfin',
  inlb: 'lbfin',
  inchpound: 'lbfin',
  رطلبوصة: 'lbfin',
  c: 'c',
  degc: 'c',
  celsius: 'c',
  centigrade: 'c',
  مئوية: 'c',
  درجةمئوية: 'c',
  f: 'f',
  degf: 'f',
  fahrenheit: 'f',
  فهرنهايت: 'f',
  درجةفهرنهايت: 'f',
  w: 'w',
  watt: 'w',
  watts: 'w',
  واط: 'w',
  وات: 'w',
  kw: 'kw',
  kilowatt: 'kw',
  kilowatts: 'kw',
  كيلوواط: 'kw',
  كيلووات: 'kw',
  hp: 'hp',
  horsepower: 'hp',
  حصان: 'hp',
  mg: 'mg',
  milligram: 'mg',
  milligrams: 'mg',
  g: 'g',
  gram: 'g',
  grams: 'g',
  غرام: 'g',
  جم: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  كجم: 'kg',
  كغ: 'kg',
  كيلوغرام: 'kg',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  رطل: 'lb',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  أونصة: 'oz',
  اونصة: 'oz',
};

// Normalize the alias table keys too, so keys such as "N·m" and Arabic
// spacing variants all resolve through the same lookup.
const NORMALIZED_ALIASES = new Map<string, string>();
for (const [alias, id] of Object.entries(UNIT_ALIASES)) {
  NORMALIZED_ALIASES.set(normalizeUnitKey(alias), id);
}
NORMALIZED_ALIASES.set('دونم', 'dunum');
NORMALIZED_ALIASES.set('مترمربع', 'm2');
NORMALIZED_ALIASES.set('نيوتنمتر', 'nm');
NORMALIZED_ALIASES.set('رطلقدم', 'lbfft');

function findUnit(raw: string | null | undefined): UnitDef | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed === '"') {
    return UNIT_BY_ID.get('in') ?? null;
  }
  const key = normalizeUnitKey(trimmed);
  const id = NORMALIZED_ALIASES.get(key) ?? NORMALIZED_ALIASES.get(trimmed.toLowerCase());
  if (!id) {
    return null;
  }
  return UNIT_BY_ID.get(id) ?? null;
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

function unitChoose(id: string): UnitDef | null {
  return UNIT_BY_ID.get(id) ?? null;
}

type ParsedValue =
  | { kind: 'single'; text: string; value: number }
  | { kind: 'range'; first: string; second: string; firstValue: number; secondValue: number; separator: string };

function parseSingleNumber(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) {
    return null;
  }
  // parseNumber handles Arabic-Indic and Persian digits, decimal commas and
  // Arabic decimal separators through normalizeNumericText.
  const normalized = normalizeNumericText(cleaned);
  if (/^-?\d+(?:[.,]\d+)?$/.test(normalized)) {
    return parseNumber(normalized);
  }
  return null;
}

function parseValue(raw: string): ParsedValue | null {
  const text = raw.trim();
  if (!text) {
    return null;
  }
  const rangeMatch =
    /^(.+?)\s*(–|—|−|-|\bto\b|(?<![\p{L}])إلى(?![\p{L}]))\s*(.+)$/iu.exec(
      text,
    );
  if (rangeMatch) {
    const first = (rangeMatch[1] ?? '').trim();
    const separator = (rangeMatch[2] ?? '–').trim();
    const second = (rangeMatch[3] ?? '').trim();
    const firstValue = parseSingleNumber(first);
    const secondValue = parseSingleNumber(second);
    if (firstValue !== null && secondValue !== null) {
      return {
        kind: 'range',
        first,
        second,
        firstValue,
        secondValue,
        separator: separator.toLowerCase() === 'to' ? '–' : separator,
      };
    }
  }
  const value = parseSingleNumber(text);
  if (value === null) {
    return null;
  }
  return { kind: 'single', text, value };
}

function splitValueAndUnit(
  value: string | number,
  unit: string | null | undefined,
): { valueText: string; unitText: string; original: string; unitWasSeparate: boolean } {
  const rawValue = typeof value === 'number' ? String(value) : String(value ?? '').trim();
  const rawUnit = typeof unit === 'string' ? unit.trim() : '';
  if (rawUnit.length > 0) {
    return {
      valueText: rawValue,
      unitText: rawUnit,
      original: `${rawValue} ${rawUnit}`,
      unitWasSeparate: true,
    };
  }
  for (let index = rawValue.length - 1; index > 0; index -= 1) {
    const candidateValue = rawValue.slice(0, index).trim();
    const candidateUnit = rawValue.slice(index).trim();
    if (!candidateValue || !candidateUnit) {
      continue;
    }
    if (findUnit(candidateUnit) && parseValue(candidateValue)) {
      return {
        valueText: candidateValue,
        unitText: candidateUnit,
        original: rawValue,
        unitWasSeparate: false,
      };
    }
  }
  return {
    valueText: rawValue,
    unitText: '',
    original: rawValue,
    unitWasSeparate: false,
  };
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
