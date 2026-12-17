// Pure module usable in both browser and server; intentionally omits 'server-only'.

export type ClaimKind =
  | 'torque'
  | 'pressure'
  | 'electrical'
  | 'fastener'
  | 'clearance'
  | 'pipe'
  | 'fluid'
  | 'chemical'
  | 'temperature';

export type Quantity = {
  value: number;
  unit: string;
};

export type UnitDimension =
  | 'torque'
  | 'pressure'
  | 'voltage'
  | 'current'
  | 'power'
  | 'resistance'
  | 'capacity'
  | 'wire_area'
  | 'length'
  | 'volume'
  | 'mass'
  | 'dose_mass_vol'
  | 'dose_vol_vol'
  | 'dose_mass_area'
  | 'dose_vol_area'
  | 'temperature'
  | 'nominal';

type UnitSpec = {
  canonical: string;
  dimension: UnitDimension;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
  aliases: readonly string[];
};

const linear = (factor: number) => ({
  toBase: (v: number) => v * factor,
  fromBase: (v: number) => v / factor,
});

const UNIT_SPECS: readonly UnitSpec[] = [
  // Torque (base: Nm)
  {
    canonical: 'Nm',
    dimension: 'torque',
    ...linear(1),
    aliases: [
      'nm',
      'n·m',
      'n.m',
      'n-m',
      'n m',
      'n*m',
      'newton-meter',
      'newton-metre',
      'newton meter',
      'newton metre',
      'newton-meters',
      'newton-metres',
      'newton meters',
      'newton metres',
      'نيوتن متر',
      'نيوتن.متر',
      'نيوتن·متر',
      'نيوتن-متر',
      'نيوتن/متر',
      'ن.م',
      'ن·م',
    ],
  },
  {
    canonical: 'kgf·m',
    dimension: 'torque',
    ...linear(9.80665),
    aliases: [
      'kgf·m',
      'kgf.m',
      'kgf-m',
      'kgf m',
      'kgfm',
      'kg·m',
      'kg.m',
      'kg-m',
      'kgm',
      'كجم متر',
      'كجم.متر',
      'كجم·متر',
      'كغ متر',
      'كغ.م',
      'كغ·م',
    ],
  },
  {
    canonical: 'ft-lb',
    dimension: 'torque',
    ...linear(1.3558179483314004),
    aliases: [
      'ft-lb',
      'ft-lbs',
      'ft·lb',
      'ft·lbs',
      'ft.lb',
      'ft.lbs',
      'ft lb',
      'ft lbs',
      'ftlb',
      'ftlbs',
      'lb-ft',
      'lbs-ft',
      'lb·ft',
      'lb.ft',
      'lb ft',
      'lbs ft',
      'lbft',
      'foot-pound',
      'foot-pounds',
      'foot pound',
      'foot pounds',
      'قدم رطل',
      'قدم-رطل',
      'رطل قدم',
      'رطل-قدم',
    ],
  },
  {
    canonical: 'in-lb',
    dimension: 'torque',
    ...linear(0.1129848290276167),
    aliases: [
      'in-lb',
      'in-lbs',
      'in·lb',
      'in·lbs',
      'in.lb',
      'in.lbs',
      'in lb',
      'in lbs',
      'inlb',
      'inlbs',
      'lb-in',
      'lbs-in',
      'lb·in',
      'lb.in',
      'lb in',
      'lbs in',
      'lbin',
      'inch-pound',
      'inch-pounds',
      'inch pound',
      'inch pounds',
      'بوصة رطل',
      'إنش رطل',
      'انش رطل',
    ],
  },

  // Pressure (base: kPa)
  {
    canonical: 'Pa',
    dimension: 'pressure',
    ...linear(0.001),
    aliases: ['pa', 'pascal', 'pascals', 'باسكال'],
  },
  {
    canonical: 'kPa',
    dimension: 'pressure',
    ...linear(1),
    aliases: ['kpa', 'kilopascal', 'kilopascals', 'كيلوباسكال', 'كيلو باسكال'],
  },
  {
    canonical: 'MPa',
    dimension: 'pressure',
    ...linear(1000),
    aliases: [
      'mpa',
      'megapascal',
      'megapascals',
      'ميغاباسكال',
      'ميجاباسكال',
      'ميغا باسكال',
      'ميجا باسكال',
    ],
  },
  {
    canonical: 'bar',
    dimension: 'pressure',
    ...linear(100),
    aliases: ['bar', 'bars', 'بار'],
  },
  {
    canonical: 'psi',
    dimension: 'pressure',
    ...linear(6.894757293168361),
    aliases: [
      'psi',
      'psig',
      'psia',
      'رطل/بوصة مربعة',
      'رطل لكل بوصة مربعة',
      'بي اس اي',
    ],
  },

  // Electrical: Voltage (base: V)
  {
    canonical: 'mV',
    dimension: 'voltage',
    ...linear(0.001),
    aliases: [
      'mv',
      'millivolt',
      'millivolts',
      'ملي فولت',
      'ميلي فولت',
      'ميللي فولت',
      'مللي فولت',
    ],
  },
  {
    canonical: 'V',
    dimension: 'voltage',
    ...linear(1),
    aliases: ['v', 'volt', 'volts', 'vac', 'vdc', 'v ac', 'v dc', 'فولت'],
  },
  {
    canonical: 'kV',
    dimension: 'voltage',
    ...linear(1000),
    aliases: ['kv', 'kilovolt', 'kilovolts', 'كيلوفولت', 'كيلو فولت'],
  },

  // Electrical: Current (base: A)
  {
    canonical: 'mA',
    dimension: 'current',
    ...linear(0.001),
    aliases: [
      'ma',
      'milliamp',
      'milliamps',
      'milliampere',
      'milliamperes',
      'ملي أمبير',
      'ملي امبير',
      'ميللي أمبير',
      'مللي أمبير',
      'مللي امبير',
    ],
  },
  {
    canonical: 'A',
    dimension: 'current',
    ...linear(1),
    aliases: ['a', 'amp', 'amps', 'ampere', 'amperes', 'أمبير', 'امبير'],
  },

  // Electrical: Power (base: W)
  {
    canonical: 'mW',
    dimension: 'power',
    ...linear(0.001),
    aliases: ['mw', 'milliwatt', 'milliwatts', 'ملي واط', 'ملي وات'],
  },
  {
    canonical: 'W',
    dimension: 'power',
    ...linear(1),
    aliases: ['w', 'watt', 'watts', 'واط', 'وات'],
  },
  {
    canonical: 'kW',
    dimension: 'power',
    ...linear(1000),
    aliases: [
      'kw',
      'kilowatt',
      'kilowatts',
      'كيلوواط',
      'كيلو واط',
      'كيلوات',
      'كيلووات',
      'كيلو وات',
    ],
  },

  // Electrical: Resistance (base: Ω)
  {
    canonical: 'Ω',
    dimension: 'resistance',
    ...linear(1),
    aliases: ['ω', 'ohm', 'ohms', 'أوم', 'اوم'],
  },
  {
    canonical: 'kΩ',
    dimension: 'resistance',
    ...linear(1000),
    aliases: ['kω', 'kohm', 'kohms', 'كيلو أوم', 'كيلوأوم', 'كيلو اوم'],
  },
  {
    canonical: 'MΩ',
    dimension: 'resistance',
    ...linear(1_000_000),
    aliases: ['mω', 'mohm', 'mohms', 'ميغا أوم', 'ميجا أوم', 'ميغا اوم'],
  },

  // Electrical: Capacity (base: Ah)
  {
    canonical: 'mAh',
    dimension: 'capacity',
    ...linear(0.001),
    aliases: ['mah', 'ملي أمبير ساعة', 'ملي امبير ساعة', 'مللي أمبير ساعة'],
  },
  {
    canonical: 'Ah',
    dimension: 'capacity',
    ...linear(1),
    aliases: [
      'ah',
      'amp-hour',
      'amp-hours',
      'amp hour',
      'amp hours',
      'أمبير ساعة',
      'امبير ساعة',
      'أمبير/ساعة',
    ],
  },

  // Electrical: Wire cross-section (base: mm²)
  {
    canonical: 'mm²',
    dimension: 'wire_area',
    ...linear(1),
    aliases: [
      'mm²',
      'mm2',
      'sq mm',
      'sqmm',
      'mm^2',
      'مم²',
      'مم2',
      'ملم²',
      'ملم2',
      'مليمتر مربع',
      'ملليمتر مربع',
    ],
  },
  {
    canonical: 'AWG',
    dimension: 'wire_area',
    toBase: (awg: number) => 0.012668 * Math.pow(92, (36 - awg) / 19.5),
    fromBase: (mm2: number) => {
      if (mm2 <= 0) {
        return Number.NaN;
      }
      return 36 - (19.5 * Math.log(mm2 / 0.012668)) / Math.log(92);
    },
    aliases: ['awg', 'gauge', 'wire gauge'],
  },

  // Length (base: mm)
  {
    canonical: 'µm',
    dimension: 'length',
    ...linear(0.001),
    aliases: ['µm', 'μm', 'um', 'micron', 'microns', 'ميكرون', 'ميكرومتر'],
  },
  {
    canonical: 'mil',
    dimension: 'length',
    ...linear(0.0254),
    aliases: ['mil', 'mils', 'thou'],
  },
  {
    canonical: 'mm',
    dimension: 'length',
    ...linear(1),
    aliases: [
      'mm',
      'millimeter',
      'millimeters',
      'millimetre',
      'millimetres',
      'مم',
      'ملم',
      'مليمتر',
      'ملليمتر',
    ],
  },
  {
    canonical: 'cm',
    dimension: 'length',
    ...linear(10),
    aliases: [
      'cm',
      'centimeter',
      'centimeters',
      'centimetre',
      'centimetres',
      'سم',
      'سنتيمتر',
    ],
  },
  {
    canonical: 'in',
    dimension: 'length',
    ...linear(25.4),
    aliases: ['in', '"', '″', 'inch', 'inches', 'بوصة', 'إنش', 'انش'],
  },
  {
    canonical: 'm',
    dimension: 'length',
    ...linear(1000),
    aliases: ['m', 'meter', 'meters', 'metre', 'metres', 'م', 'متر'],
  },

  // Volume / Fluid (base: mL)
  {
    canonical: 'mL',
    dimension: 'volume',
    ...linear(1),
    aliases: [
      'ml',
      'milliliter',
      'milliliters',
      'millilitre',
      'millilitres',
      'cc',
      'cm³',
      'cm3',
      'مل',
      'مليلتر',
      'ملليلتر',
      'سم³',
      'سم3',
    ],
  },
  {
    canonical: 'fl oz',
    dimension: 'volume',
    ...linear(29.5735295625),
    aliases: ['fl oz', 'fl. oz.', 'fl.oz', 'fluid ounce', 'fluid ounces'],
  },
  {
    canonical: 'qt',
    dimension: 'volume',
    ...linear(946.352946),
    aliases: ['qt', 'qts', 'quart', 'quarts', 'كوارت'],
  },
  {
    canonical: 'L',
    dimension: 'volume',
    ...linear(1000),
    aliases: ['l', 'liter', 'liters', 'litre', 'litres', 'لتر', 'لترات', 'ليتر'],
  },
  {
    canonical: 'gal',
    dimension: 'volume',
    ...linear(3785.411784),
    aliases: ['gal', 'gals', 'gallon', 'gallons', 'غالون', 'جالون'],
  },

  // Mass (base: g)
  {
    canonical: 'mg',
    dimension: 'mass',
    ...linear(0.001),
    aliases: ['mg', 'milligram', 'milligrams', 'ملغ', 'مليغرام', 'مليجرام'],
  },
  {
    canonical: 'g',
    dimension: 'mass',
    ...linear(1),
    aliases: ['g', 'gr', 'gram', 'grams', 'غرام', 'جرام', 'غم', 'جم'],
  },
  {
    canonical: 'oz',
    dimension: 'mass',
    ...linear(28.349523125),
    aliases: ['oz', 'ounce', 'ounces', 'أونصة', 'اونصة', 'أوقية'],
  },
  {
    canonical: 'lb',
    dimension: 'mass',
    ...linear(453.59237),
    aliases: ['lb', 'lbs', 'pound', 'pounds', 'رطل'],
  },
  {
    canonical: 'kg',
    dimension: 'mass',
    ...linear(1000),
    aliases: [
      'kg',
      'kgs',
      'kilogram',
      'kilograms',
      'كغ',
      'كجم',
      'كيلوغرام',
      'كيلوجرام',
      'كيلو',
    ],
  },

  // Chemical dose: mass/volume (base: g/L)
  {
    canonical: 'mg/L',
    dimension: 'dose_mass_vol',
    ...linear(0.001),
    aliases: [
      'mg/l',
      'mg per l',
      'mg per litre',
      'mg per liter',
      'ppm',
      'ملغ/لتر',
      'مليغرام/لتر',
      'ملغ لكل لتر',
      'مليغرام لكل لتر',
    ],
  },
  {
    canonical: 'g/L',
    dimension: 'dose_mass_vol',
    ...linear(1),
    aliases: [
      'g/l',
      'g per l',
      'g per litre',
      'g per liter',
      'gram per litre',
      'grams per litre',
      'gram per liter',
      'grams per liter',
      'غرام/لتر',
      'جرام/لتر',
      'غم/لتر',
      'غرام لكل لتر',
      'جرام لكل لتر',
      'غم لكل لتر',
      'غرام في اللتر',
      'جرام في اللتر',
    ],
  },
  {
    canonical: 'kg/L',
    dimension: 'dose_mass_vol',
    ...linear(1000),
    aliases: ['kg/l', 'kg per l', 'kg per litre', 'kg per liter', 'كغ/لتر', 'كجم/لتر'],
  },

  // Chemical dose: volume/volume (base: mL/L)
  {
    canonical: 'mL/L',
    dimension: 'dose_vol_vol',
    ...linear(1),
    aliases: [
      'ml/l',
      'ml per l',
      'ml per litre',
      'ml per liter',
      'cc/l',
      'cc per l',
      'cc per litre',
      'cc per liter',
      'مل/لتر',
      'مل لكل لتر',
      'مليلتر لكل لتر',
      'مل في اللتر',
      'سم³/لتر',
      'سم3/لتر',
    ],
  },
  {
    canonical: 'L/L',
    dimension: 'dose_vol_vol',
    ...linear(1000),
    aliases: ['l/l', 'l per l', 'l per litre', 'l per liter', 'لتر/لتر', 'لتر لكل لتر'],
  },

  // Chemical dose: mass/area (base: g/ha; 1 ha = 10 dunums = 10,000 m²)
  {
    canonical: 'g/ha',
    dimension: 'dose_mass_area',
    ...linear(1),
    aliases: [
      'g/ha',
      'g per ha',
      'g per hectare',
      'grams per hectare',
      'غرام/هكتار',
      'جرام/هكتار',
      'غرام لكل هكتار',
      'جرام لكل هكتار',
    ],
  },
  {
    canonical: 'g/dunum',
    dimension: 'dose_mass_area',
    ...linear(10),
    aliases: [
      'g/dunum',
      'g/donum',
      'g per dunum',
      'g per donum',
      'grams per dunum',
      'غرام/دونم',
      'جرام/دونم',
      'غرام لكل دونم',
      'جرام لكل دونم',
      'غم لكل دونم',
    ],
  },
  {
    canonical: 'kg/ha',
    dimension: 'dose_mass_area',
    ...linear(1000),
    aliases: [
      'kg/ha',
      'kg per ha',
      'kg per hectare',
      'كغ/هكتار',
      'كجم/هكتار',
      'كيلو/هكتار',
      'كغ لكل هكتار',
      'كجم لكل هكتار',
      'كيلوغرام لكل هكتار',
    ],
  },
  {
    canonical: 'kg/dunum',
    dimension: 'dose_mass_area',
    ...linear(10_000),
    aliases: [
      'kg/dunum',
      'kg/donum',
      'kg per dunum',
      'kg per donum',
      'كغ/دونم',
      'كجم/دونم',
      'كيلو/دونم',
      'كغ لكل دونم',
      'كجم لكل دونم',
      'كيلوغرام لكل دونم',
      'كيلو لكل دونم',
    ],
  },
  {
    canonical: 'g/m²',
    dimension: 'dose_mass_area',
    ...linear(10_000),
    aliases: ['g/m²', 'g/m2', 'g per m²', 'g per m2', 'غرام لكل متر مربع', 'جرام لكل متر مربع'],
  },

  // Chemical dose: volume/area (base: mL/ha)
  {
    canonical: 'mL/ha',
    dimension: 'dose_vol_area',
    ...linear(1),
    aliases: ['ml/ha', 'ml per ha', 'ml per hectare', 'مل/هكتار', 'مل لكل هكتار'],
  },
  {
    canonical: 'mL/dunum',
    dimension: 'dose_vol_area',
    ...linear(10),
    aliases: [
      'ml/dunum',
      'ml/donum',
      'ml per dunum',
      'ml per donum',
      'مل/دونم',
      'مل لكل دونم',
      'مليلتر لكل دونم',
    ],
  },
  {
    canonical: 'L/ha',
    dimension: 'dose_vol_area',
    ...linear(1000),
    aliases: ['l/ha', 'l per ha', 'l per hectare', 'litres per hectare', 'liters per hectare', 'لتر/هكتار', 'لتر لكل هكتار'],
  },
  {
    canonical: 'L/dunum',
    dimension: 'dose_vol_area',
    ...linear(10_000),
    aliases: [
      'l/dunum',
      'l/donum',
      'l per dunum',
      'l per donum',
      'litres per dunum',
      'liters per dunum',
      'لتر/دونم',
      'لتر لكل دونم',
    ],
  },

  // Temperature (base: °C)
  {
    canonical: '°C',
    dimension: 'temperature',
    toBase: (c: number) => c,
    fromBase: (c: number) => c,
    aliases: [
      '°c',
      '°',
      '℃',
      'deg',
      'degree',
      'degrees',
      'deg c',
      'degc',
      'degrees c',
      'degree c',
      'celsius',
      'degrees celsius',
      '°م',
      'م°',
      'درجة',
      'درجه',
      'درجات',
      'درجة مئوية',
      'درجات مئوية',
      'درجه مئويه',
      'مئوية',
      'سيلسيوس',
      'درجة سيلسيوس',
    ],
  },
  {
    canonical: '°F',
    dimension: 'temperature',
    toBase: (f: number) => ((f - 32) * 5) / 9,
    fromBase: (c: number) => (c * 9) / 5 + 32,
    aliases: [
      '°f',
      '℉',
      'deg f',
      'degf',
      'degrees f',
      'degree f',
      'fahrenheit',
      'degrees fahrenheit',
      '°ف',
      'ف°',
      'درجة فهرنهايت',
      'فهرنهايت',
    ],
  },
  {
    canonical: 'K',
    dimension: 'temperature',
    toBase: (k: number) => k - 273.15,
    fromBase: (c: number) => c + 273.15,
    aliases: ['kelvin', 'كلفن'],
  },

  // Nominal exact identifiers (non-convertible)
  {
    canonical: 'M',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['m-thread'],
  },
  {
    canonical: 'DN',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['dn'],
  },
  {
    canonical: 'PN',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['pn'],
  },
  {
    canonical: 'BSP',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['bsp', 'bspt', 'bspp'],
  },
  {
    canonical: 'NPT',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['npt', 'nptf'],
  },
  {
    canonical: 'Torx',
    dimension: 'nominal',
    ...linear(1),
    aliases: ['torx'],
  },
];

const ARABIC_DIACRITICS =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;

const INVISIBLE_UNIT_CHARS =
  /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;

export function normalizeDigits(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0x0660 && code <= 0x0669) {
      out += String(code - 0x0660);
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      out += String(code - 0x06f0);
    } else if (code === 0x066b) {
      out += '.';
    } else {
      out += text[i] ?? '';
    }
  }
  return out;
}

function cleanUnitKey(unit: string): string {
  return normalizeDigits(unit)
    .normalize('NFKC')
    .replace(INVISIBLE_UNIT_CHARS, '')
    .replace(ARABIC_DIACRITICS, '')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const SPEC_BY_ALIAS = new Map<string, UnitSpec>();
const SPEC_BY_CANONICAL = new Map<string, UnitSpec>();

for (const spec of UNIT_SPECS) {
  SPEC_BY_CANONICAL.set(spec.canonical, spec);
  SPEC_BY_ALIAS.set(cleanUnitKey(spec.canonical), spec);
  for (const alias of spec.aliases) {
    SPEC_BY_ALIAS.set(cleanUnitKey(alias), spec);
  }
}

// Preserve case sensitivity for units where case distinguishes scale:
// mW vs MW (milliwatt vs megawatt), MΩ vs mΩ, M (thread) vs m (metre).
function lookupUnitSpec(rawUnit: string): UnitSpec | null {
  const trimmed = rawUnit
    .normalize('NFKC')
    .replace(INVISIBLE_UNIT_CHARS, '')
    .trim();
  if (trimmed.length === 0) {
    return null;
  }

  if (trimmed === 'M') {
    return SPEC_BY_CANONICAL.get('M') ?? null;
  }
  if (trimmed === 'm') {
    return SPEC_BY_CANONICAL.get('m') ?? null;
  }
  if (trimmed === 'MΩ' || trimmed === 'MOhm' || trimmed === 'MOhms') {
    return SPEC_BY_CANONICAL.get('MΩ') ?? null;
  }
  if (trimmed === 'MPa') {
    return SPEC_BY_CANONICAL.get('MPa') ?? null;
  }
  if (trimmed === 'mV') {
    return SPEC_BY_CANONICAL.get('mV') ?? null;
  }
  if (trimmed === 'mA') {
    return SPEC_BY_CANONICAL.get('mA') ?? null;
  }
  if (trimmed === 'mW') {
    return SPEC_BY_CANONICAL.get('mW') ?? null;
  }
  if (trimmed === 'mAh') {
    return SPEC_BY_CANONICAL.get('mAh') ?? null;
  }
  if (trimmed === 'mL' || trimmed === 'ml') {
    return SPEC_BY_CANONICAL.get('mL') ?? null;
  }
  if (trimmed === 'K') {
    return SPEC_BY_CANONICAL.get('K') ?? null;
  }
  if (trimmed === 'C') {
    return SPEC_BY_CANONICAL.get('°C') ?? null;
  }
  if (trimmed === 'F') {
    return SPEC_BY_CANONICAL.get('°F') ?? null;
  }

  const key = cleanUnitKey(trimmed);
  return SPEC_BY_ALIAS.get(key) ?? null;
}

export function normalizeUnit(unit: string): string | null {
  const trimmed = unit
    .normalize('NFKC')
    .replace(INVISIBLE_UNIT_CHARS, '')
    .trim();
  if (/^M:[0-9]+(?:\.[0-9]+)?$/.test(trimmed)) {
    return trimmed;
  }
  const spec = lookupUnitSpec(trimmed);
  return spec ? spec.canonical : null;
}

export function getUnitDimension(unit: string): UnitDimension | null {
  if (/^M:[0-9]+(?:\.[0-9]+)?$/.test(unit.trim())) {
    return 'nominal';
  }
  return lookupUnitSpec(unit)?.dimension ?? null;
}

export function convert(
  value: number,
  fromUnit: string,
  toUnit: string,
): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const fromNorm = normalizeUnit(fromUnit);
  const toNorm = normalizeUnit(toUnit);
  if (!fromNorm || !toNorm) {
    return null;
  }

  if (fromNorm === toNorm) {
    return value;
  }

  const fromSpec = SPEC_BY_CANONICAL.get(fromNorm);
  const toSpec = SPEC_BY_CANONICAL.get(toNorm);
  if (!fromSpec || !toSpec) {
    return null;
  }

  if (
    fromSpec.dimension === 'nominal' ||
    toSpec.dimension === 'nominal' ||
    fromSpec.dimension !== toSpec.dimension
  ) {
    return null;
  }

  const baseValue = fromSpec.toBase(value);
  const converted = toSpec.fromBase(baseValue);
  if (!Number.isFinite(converted)) {
    return null;
  }
  return converted;
}

export function sameValue(
  a: Quantity,
  b: Quantity,
  tolerance = 0.01,
): boolean {
  if (
    !Number.isFinite(a.value) ||
    !Number.isFinite(b.value) ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  ) {
    return false;
  }

  const normA = normalizeUnit(a.unit);
  const normB = normalizeUnit(b.unit);
  if (!normA || !normB) {
    return false;
  }

  // Exact match for pitched metric thread tokens like M:1.25
  if (normA.startsWith('M:') || normB.startsWith('M:')) {
    if (normA !== normB) {
      return false;
    }
    return numbersWithinTolerance(a.value, b.value, tolerance);
  }

  const specA = SPEC_BY_CANONICAL.get(normA);
  const specB = SPEC_BY_CANONICAL.get(normB);
  if (!specA || !specB) {
    return false;
  }

  if (specA.dimension === 'nominal' || specB.dimension === 'nominal') {
    if (specA.canonical !== specB.canonical) {
      return false;
    }
    return numbersWithinTolerance(a.value, b.value, tolerance);
  }

  if (specA.dimension !== specB.dimension) {
    return false;
  }

  const baseA = specA.toBase(a.value);
  const baseB = specB.toBase(b.value);
  if (!Number.isFinite(baseA) || !Number.isFinite(baseB)) {
    return false;
  }

  return numbersWithinTolerance(baseA, baseB, tolerance);
}

function numbersWithinTolerance(
  a: number,
  b: number,
  tolerance: number,
): boolean {
  const diff = Math.abs(a - b);
  if (diff <= 1e-9) {
    return true;
  }
  const scale = Math.max(Math.abs(a), Math.abs(b));
  if (scale === 0) {
    return diff === 0;
  }
  return diff / scale <= tolerance;
}
