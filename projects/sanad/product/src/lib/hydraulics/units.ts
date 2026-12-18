// Pure unit conversions and tolerant number parsing; usable in browser and server.
// Internal hydraulic calculations always use SI units (m, m², m³, m³/s, kPa).

export const FEET_TO_METERS = 0.3048;
export const INCHES_TO_MM = 25.4;
export const DUNUM_TO_M2 = 1000;
export const HECTARE_TO_M2 = 10_000;
export const ACRE_TO_M2 = 4046.8564224;
export const SQUARE_FOOT_TO_M2 = 0.09290304;
export const US_GALLON_TO_M3 = 0.003785411784;
export const US_GALLON_TO_LITERS = 3.785411784;
export const LITER_TO_M3 = 0.001;
export const PSI_TO_KPA = 6.894757293168361;
export const METER_WATER_TO_KPA = 9.80665;
export const GRAVITY = 9.80665;
export const M3H_TO_M3S = 1 / 3600;
export const M3H_TO_LPS = 1000 / 3600;
export const LPS_TO_M3H = 3.6;
export const GPM_TO_M3H = US_GALLON_TO_M3 * 60;

const ARABIC_STRIP_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
const INVISIBLE_RE =
  /[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\u061C\uFEFF\u00AD\u180E]/g;

export function normalizeNumericText(input: string): string {
  let out = '';
  for (const ch of input.normalize('NFKC')) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0660 && code <= 0x0669) {
      out += String(code - 0x0660);
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      out += String(code - 0x06f0);
    } else if (code >= 0xff10 && code <= 0xff19) {
      out += String(code - 0xff10);
    } else if (ch === '\u066b' || ch === '\u066c') {
      out += ch === '\u066b' ? '.' : ',';
    } else if (ch === '\u061f') {
      out += '?';
    } else if (ch === '\u060c') {
      out += ',';
    } else if (ch === '\u2212' || ch === '\u2010' || ch === '\u2011' || ch === '\u2012' || ch === '\u2013' || ch === '\u2014') {
      out += '-';
    } else {
      out += ch;
    }
  }
  return out
    .replace(ARABIC_STRIP_RE, '')
    .replace(INVISIBLE_RE, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
    .trim();
}

function normalizeDecimalSeparators(raw: string): string | null {
  let s = raw.trim();
  if (!s) {
    return null;
  }
  let sign = '';
  if (s.startsWith('+') || s.startsWith('-')) {
    sign = s[0] === '-' ? '-' : '';
    s = s.slice(1).trim();
  }
  s = s.replace(/\s+/g, '');

  if (s.includes(',') && s.includes('.')) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length === 2) {
      const [left, right] = parts;
      const looksThousands =
        right.length === 3 && left.length >= 1 && left !== '0' && !left.startsWith('0');
      s = looksThousands ? `${left}${right}` : `${left}.${right}`;
    } else if (parts.length > 2) {
      const allThousands =
        parts.slice(1).every((part) => part.length === 3) &&
        parts[0].length >= 1 &&
        parts[0].length <= 3;
      if (allThousands) {
        s = parts.join('');
      } else {
        const last = parts.pop() ?? '';
        s = `${parts.join('')}.${last}`;
      }
    }
  }
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) {
    return null;
  }
  return `${sign}${s}`;
}

export function parseNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const text = normalizeNumericText(value);
  if (!text) {
    return null;
  }

  const mixed = /^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(text);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return whole < 0 || mixed[1]?.startsWith('-')
      ? whole - num / den
      : whole + num / den;
  }

  const fraction = /^([+-]?\d+)\s*\/\s*(\d+)$/.exec(text);
  if (fraction) {
    const num = Number(fraction[1]);
    const den = Number(fraction[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return num / den;
  }

  const normalized = normalizeDecimalSeparators(text);
  if (normalized === null) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export const parseNumberInput = parseNumber;

export type ParsedMeasurement = {
  value: number;
  unit: string;
  numberText: string;
};

export function parseMeasurement(input: unknown): ParsedMeasurement | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? { value: input, unit: '', numberText: String(input) } : null;
  }
  if (typeof input !== 'string') {
    return null;
  }
  const text = normalizeNumericText(input);
  if (!text) {
    return null;
  }
  const mixed = /^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)\s*(.*)$/.exec(text);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (
      !Number.isFinite(whole) ||
      !Number.isFinite(num) ||
      !Number.isFinite(den) ||
      den === 0
    ) {
      return null;
    }
    const value =
      mixed[1]?.startsWith('-')
        ? whole - num / den
        : whole + num / den;
    return {
      value,
      unit: (mixed[4] ?? '').trim(),
      numberText: `${mixed[1]} ${mixed[2]}/${mixed[3]}`,
    };
  }
  const match = /^([+-]?(?:\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?|[.,]\d+))\s*(.*)$/.exec(text);
  if (!match) {
    return null;
  }
  const value = parseNumber(match[1] ?? '');
  if (value === null) {
    return null;
  }
  return {
    value,
    unit: (match[2] ?? '').trim(),
    numberText: match[1] ?? '',
  };
}

function normalizeUnitText(unit: string): string {
  return unit
    .toLowerCase()
    .replace(/µ/g, 'u')
    .replace(/μ/g, 'u')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/[._]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractValueAndUnit(value: unknown, unit?: string): { value: number; unit: string } | null {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return null;
    }
    return { value, unit: unit ?? '' };
  }
  if (typeof value !== 'string') {
    return null;
  }
  const parsed = parseMeasurement(value);
  if (!parsed) {
    return null;
  }
  return { value: parsed.value, unit: unit && unit.trim().length > 0 ? unit : parsed.unit };
}

export const feetToMeters = (feet: number): number => feet * FEET_TO_METERS;
export const metersToFeet = (meters: number): number => meters / FEET_TO_METERS;
export const inchesToMm = (inches: number): number => inches * INCHES_TO_MM;
export const mmToInches = (mm: number): number => mm / INCHES_TO_MM;
export const centimetersToMeters = (cm: number): number => cm / 100;
export const metersToCentimeters = (m: number): number => m * 100;
export const dunumToM2 = (dunums: number): number => dunums * DUNUM_TO_M2;
export const m2ToDunum = (m2: number): number => m2 / DUNUM_TO_M2;
export const hectaresToM2 = (hectares: number): number => hectares * HECTARE_TO_M2;
export const m2ToHectares = (m2: number): number => m2 / HECTARE_TO_M2;
export const acresToM2 = (acres: number): number => acres * ACRE_TO_M2;
export const m2ToAcres = (m2: number): number => m2 / ACRE_TO_M2;
export const squareFeetToM2 = (squareFeet: number): number => squareFeet * SQUARE_FOOT_TO_M2;
export const m2ToSquareFeet = (m2: number): number => m2 / SQUARE_FOOT_TO_M2;
export const gallonsToM3 = (gallons: number): number => gallons * US_GALLON_TO_M3;
export const m3ToGallons = (m3: number): number => m3 / US_GALLON_TO_M3;
export const gallonsToLiters = (gallons: number): number => gallons * US_GALLON_TO_LITERS;
export const litersToGallons = (liters: number): number => liters / US_GALLON_TO_LITERS;
export const litersToM3 = (liters: number): number => liters * LITER_TO_M3;
export const m3ToLiters = (m3: number): number => m3 / LITER_TO_M3;
export const psiToKpa = (psi: number): number => psi * PSI_TO_KPA;
export const kpaToPsi = (kpa: number): number => kpa / PSI_TO_KPA;
export const kpaToBar = (kpa: number): number => kpa / 100;
export const barToKpa = (bar: number): number => bar * 100;
export const kpaToMetersHead = (kpa: number): number => kpa / METER_WATER_TO_KPA;
export const metersHeadToKpa = (meters: number): number => meters * METER_WATER_TO_KPA;
export const psiToMetersHead = (psi: number): number => kpaToMetersHead(psiToKpa(psi));
export const metersHeadToPsi = (meters: number): number => kpaToPsi(metersHeadToKpa(meters));
export const m3hToM3s = (m3h: number): number => m3h * M3H_TO_M3S;
export const m3sToM3h = (m3s: number): number => m3s / M3H_TO_M3S;
export const m3hToLps = (m3h: number): number => m3h * M3H_TO_LPS;
export const lpsToM3h = (lps: number): number => lps / M3H_TO_LPS;
export const lphToM3h = (lph: number): number => lph / 1000;
export const m3hToLph = (m3h: number): number => m3h * 1000;
export const gpmToM3h = (gpm: number): number => gpm * GPM_TO_M3H;
export const m3hToGpm = (m3h: number): number => m3h / GPM_TO_M3H;

export const feetToM = feetToMeters;
export const mToFeet = metersToFeet;
export const dunumToSquareMeters = dunumToM2;
export const squareMetersToDunum = m2ToDunum;
export const hectareToM2 = hectaresToM2;
export const m2ToHectare = m2ToHectares;
export const psiToKPa = psiToKpa;
export const kPaToPsi = kpaToPsi;
export const kPaToMetersHead = kpaToMetersHead;
export const metersHeadToKPa = metersHeadToKpa;
export const m3ToGallonsUS = m3ToGallons;
export const gallonsUSToM3 = gallonsToM3;

export function convertLengthToM(value: unknown, unit?: string): number | null {
  const parsed = extractValueAndUnit(value, unit);
  if (!parsed) {
    return null;
  }
  const u = normalizeUnitText(parsed.unit);
  if (u === '' || u === 'm' || u === 'meter' || u === 'meters' || u === 'metre' || u === 'metres' || u === 'م' || u === 'متر' || u === 'امتار' || u === 'أمتار') {
    return parsed.value;
  }
  if (u === 'ft' || u === 'foot' || u === 'feet' || u === 'قدم' || u === 'اقدام' || u === 'أقدام') {
    return feetToMeters(parsed.value);
  }
  if (u === 'in' || u === 'inch' || u === 'inches' || u === '"' || u === 'بوصة' || u === 'انش' || u === 'إنش') {
    return inchesToMm(parsed.value) / 1000;
  }
  if (u === 'cm' || u === 'centimeter' || u === 'centimeters' || u === 'centimetre' || u === 'centimetres' || u === 'سم' || u === 'سنتيمتر') {
    return parsed.value / 100;
  }
  if (u === 'mm' || u === 'millimeter' || u === 'millimeters' || u === 'millimetre' || u === 'millimetres' || u === 'مم' || u === 'ملم' || u === 'مليمتر') {
    return parsed.value / 1000;
  }
  if (u === 'km' || u === 'kilometer' || u === 'kilometers' || u === 'كلم' || u === 'كم') {
    return parsed.value * 1000;
  }
  if (u === 'yd' || u === 'yard' || u === 'yards' || u === 'ياردة') {
    return parsed.value * 0.9144;
  }
  return null;
}

export function convertAreaToM2(value: unknown, unit?: string): number | null {
  const parsed = extractValueAndUnit(value, unit);
  if (!parsed) {
    return null;
  }
  const u = normalizeUnitText(parsed.unit);
  if (u === '' || u === 'm2' || u === 'sqm' || u === 'square meter' || u === 'square meters' || u === 'square metre' || u === 'square metres' || u === 'م2' || u === 'متر مربع' || u === 'مترمربع') {
    return parsed.value;
  }
  if (u === 'dunum' || u === 'dunums' || u === 'donum' || u === 'donums' || u === 'دونم' || u === 'دونوم' || u === 'دونمات') {
    return dunumToM2(parsed.value);
  }
  if (u === 'ha' || u === 'hectare' || u === 'hectares' || u === 'هكتار' || u === 'هكتارات') {
    return hectaresToM2(parsed.value);
  }
  if (u === 'ft2' || u === 'sqft' || u === 'square foot' || u === 'square feet' || u === 'قدم مربع' || u === 'اقدام مربعة') {
    return squareFeetToM2(parsed.value);
  }
  if (u === 'acre' || u === 'acres' || u === 'فدان' || u === 'افدنة') {
    return acresToM2(parsed.value);
  }
  if (u === 'km2' || u === 'square kilometer' || u === 'square kilometers' || u === 'كم2') {
    return parsed.value * 1_000_000;
  }
  return null;
}

export function convertVolumeToM3(value: unknown, unit?: string): number | null {
  const parsed = extractValueAndUnit(value, unit);
  if (!parsed) {
    return null;
  }
  const u = normalizeUnitText(parsed.unit);
  if (u === '' || u === 'm3' || u === 'cubic meter' || u === 'cubic meters' || u === 'cubic metre' || u === 'cubic metres' || u === 'م3' || u === 'متر مكعب') {
    return parsed.value;
  }
  if (u === 'l' || u === 'liter' || u === 'liters' || u === 'litre' || u === 'litres' || u === 'لتر' || u === 'لترات' || u === 'ليتر') {
    return litersToM3(parsed.value);
  }
  if (u === 'ml' || u === 'milliliter' || u === 'milliliters' || u === 'millilitre' || u === 'مل' || u === 'مليلتر') {
    return litersToM3(parsed.value / 1000);
  }
  if (u === 'gal' || u === 'gallon' || u === 'gallons' || u === 'غالون' || u === 'جالون') {
    return gallonsToM3(parsed.value);
  }
  if (u === 'ft3' || u === 'cubic foot' || u === 'cubic feet' || u === 'قدم مكعب') {
    return parsed.value * 0.028316846592;
  }
  return null;
}

export function convertFlowToM3h(value: unknown, unit?: string): number | null {
  const parsed = extractValueAndUnit(value, unit);
  if (!parsed) {
    return null;
  }
  const u = normalizeUnitText(parsed.unit);
  if (u === '' || u === 'm3/h' || u === 'm3h' || u === 'm3/hr' || u === 'm3 per h' || u === 'm3 per hour' || u === 'cubic meter per hour' || u === 'cubic meters per hour' || u === 'م3/س' || u === 'م3/ساعة' || u === 'متر مكعب في الساعة') {
    return parsed.value;
  }
  if (u === 'm3/s' || u === 'm3s' || u === 'cubic meter per second' || u === 'م3/ث' || u === 'م3/ثانية') {
    return m3sToM3h(parsed.value);
  }
  if (u === 'l/s' || u === 'ls' || u === 'liter per second' || u === 'liters per second' || u === 'litre per second' || u === 'لتر/ث' || u === 'لتر/ثانية' || u === 'ل/ث') {
    return lpsToM3h(parsed.value);
  }
  if (u === 'l/min' || u === 'lpm' || u === 'liter per minute' || u === 'liters per minute' || u === 'لتر/دقيقة' || u === 'ل/د') {
    return (parsed.value * 60) / 1000;
  }
  if (u === 'l/h' || u === 'lph' || u === 'liter per hour' || u === 'liters per hour' || u === 'litre per hour' || u === 'لتر/ساعة' || u === 'ل/س') {
    return lphToM3h(parsed.value);
  }
  if (u === 'gpm' || u === 'gal/min' || u === 'gallon per minute' || u === 'gallons per minute' || u === 'غالون/دقيقة') {
    return gpmToM3h(parsed.value);
  }
  if (u === 'm3/day' || u === 'm3/d' || u === 'cubic meter per day' || u === 'م3/يوم') {
    return parsed.value / 24;
  }
  return null;
}

export function convertPressureToKpa(value: unknown, unit?: string): number | null {
  const parsed = extractValueAndUnit(value, unit);
  if (!parsed) {
    return null;
  }
  const u = normalizeUnitText(parsed.unit);
  if (u === '' || u === 'kpa' || u === 'kilopascal' || u === 'kilopascals' || u === 'كيلوباسكال' || u === 'كيلو باسكال') {
    return parsed.value;
  }
  if (u === 'pa' || u === 'pascal' || u === 'pascals' || u === 'باسكال') {
    return parsed.value / 1000;
  }
  if (u === 'mpa' || u === 'megapascal' || u === 'megapascals' || u === 'ميغاباسكال' || u === 'ميجاباسكال') {
    return parsed.value * 1000;
  }
  if (u === 'bar' || u === 'bars' || u === 'بار') {
    return barToKpa(parsed.value);
  }
  if (u === 'psi' || u === 'psig' || u === 'psia' || u === 'رطل/بوصة مربعة' || u === 'بي اس اي') {
    return psiToKpa(parsed.value);
  }
  if (u === 'm' || u === 'mh2o' || u === 'm water' || u === 'meter head' || u === 'meters head' || u === 'متر ماء' || u === 'ماء') {
    return metersHeadToKpa(parsed.value);
  }
  if (u === 'cm' || u === 'cmh2o' || u === 'cm water') {
    return metersHeadToKpa(parsed.value / 100);
  }
  return null;
}

export function parseLengthM(value: unknown, unit?: string): number | null {
  return convertLengthToM(value, unit);
}

export function parseAreaM2(value: unknown, unit?: string): number | null {
  return convertAreaToM2(value, unit);
}

export function parseFlowM3h(value: unknown, unit?: string): number | null {
  return convertFlowToM3h(value, unit);
}

export function parsePressureKpa(value: unknown, unit?: string): number | null {
  return convertPressureToKpa(value, unit);
}

export function parseVolumeM3(value: unknown, unit?: string): number | null {
  return convertVolumeToM3(value, unit);
}

export function roundNumber(value: number, decimals = 3): number {
  if (!Number.isFinite(value)) {
    return value;
  }
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export const dunumToSqm = dunumToM2;
export const sqmToDunum = m2ToDunum;
export const dunumsToM2 = dunumToM2;
export const squareMetersToDunums = m2ToDunum;
export const feetToMetres = feetToMeters;
export const metresToFeet = metersToFeet;
export const gallonToM3 = gallonsToM3;
export const m3ToGallon = m3ToGallons;
export const gallonToLiters = gallonsToLiters;
export const litersToGallon = litersToGallons;
