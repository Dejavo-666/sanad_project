// Pure module usable in both browser and server; intentionally omits 'server-only'.

import {
  normalizeUnit,
  sameValue,
  type ClaimKind,
  type Quantity,
} from './units';

export type { ClaimKind, Quantity };

export type AllowedNumber = {
  value: number;
  unit: string;
  source: 'user' | 'calculated' | 'fact';
};

export type ClaimHit = {
  text: string;
  value: string;
  unit: string;
  kind: ClaimKind;
  start: number;
  end: number;
};

type IndexedNormalized = {
  norm: string;
  origStart: number[];
  origEnd: number[];
};

const ARABIC_STRIP_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/;

const IGNORED_STRIP_RE =
  /[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\u061C\uFEFF\u00AD\u180E]/;

const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;

function buildIndexedNormalized(text: string): IndexedNormalized {
  const chars: string[] = [];
  const origStart: number[] = [];
  const origEnd: number[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i] ?? '';
    if (ARABIC_STRIP_RE.test(ch) || IGNORED_STRIP_RE.test(ch)) {
      if (origEnd.length > 0) {
        origEnd[origEnd.length - 1] = i + 1;
      }
      continue;
    }

    const code = ch.charCodeAt(0);
    let mapped = ch;
    if (code >= 0x0660 && code <= 0x0669) {
      mapped = String(code - 0x0660);
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      mapped = String(code - 0x06f0);
    } else if (code >= 0xff10 && code <= 0xff19) {
      mapped = String(code - 0xff10);
    } else if (code === 0x066b || code === 0xff0e) {
      mapped = '.';
    } else if (code === 0xff0c) {
      mapped = ',';
    } else if (ch === '−' || ch === '–' || ch === '—') {
      mapped = '-';
    } else if (ch === 'º' || ch === '˚') {
      // Masculine ordinal and ring-above are often typed instead of the degree sign.
      mapped = '°';
    } else {
      // Fold Unicode look-alikes (full-width letters/units, compatibility forms).
      mapped = ch.normalize('NFKC');
    }

    for (const out of mapped) {
      chars.push(out);
      origStart.push(i);
      origEnd.push(i + 1);
    }
  }

  return {
    norm: chars.join(''),
    origStart,
    origEnd,
  };
}

type Span = { start: number; end: number };

function findProtectedTokenSpans(norm: string): Span[] {
  const spans: Span[] = [];
  let i = 0;
  while (i < norm.length - 1) {
    if (norm[i] === '{' && norm[i + 1] === '{') {
      const closeIdx = norm.indexOf('}}', i + 2);
      if (closeIdx !== -1) {
        spans.push({ start: i, end: closeIdx + 2 });
        i = closeIdx + 2;
        continue;
      }
    }
    i += 1;
  }
  return spans;
}

function overlapsAny(start: number, end: number, spans: readonly Span[]): boolean {
  for (const span of spans) {
    if (start < span.end && end > span.start) {
      return true;
    }
  }
  return false;
}

// Single-letter Arabic proclitics (and, with, so, like, for) are written
// attached to the next word, including numbers: "و٢٥", "ب٢٥".
const ARABIC_PROCLITIC_RE = /[وبفكل]/;

function hasStartBoundary(text: string, index: number): boolean {
  if (index <= 0) {
    return true;
  }
  const prev = text[index - 1] ?? '';
  if (!WORD_CHAR_RE.test(prev)) {
    return true;
  }
  if (ARABIC_PROCLITIC_RE.test(prev) && /[0-9]/.test(text[index] ?? '')) {
    const beforePrev = index >= 2 ? (text[index - 2] ?? '') : '';
    return index < 2 || !WORD_CHAR_RE.test(beforePrev);
  }
  return false;
}

function hasEndBoundary(text: string, index: number): boolean {
  if (index >= text.length) {
    return true;
  }
  const next = text[index] ?? '';
  return !WORD_CHAR_RE.test(next);
}

// Parse numbers including decimals, thousands commas (1,500), and fractions (1/2, 1-1/2).
function parseNumericExpression(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (cleaned.length === 0) {
    return null;
  }

  // Mixed fraction like 1-1/2
  const mixedMatch = /^([0-9]+)-([0-9]+)\/([0-9]+)$/.exec(cleaned);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (den === 0) {
      return null;
    }
    return whole + num / den;
  }

  // Simple fraction like 1/2, 3/4, 5/16
  const fracMatch = /^([0-9]+)\/([0-9]+)$/.exec(cleaned);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0) {
      return null;
    }
    return num / den;
  }

  // Thousands-separated integer/decimal like 1,500 or 1,500.5, or a decimal
  // comma like 45,5 (the same quantity as 45.5).
  const normalizedNum = /^-?[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\.[0-9]+)?$/.test(cleaned)
    ? cleaned.replace(/,/g, '')
    : /^-?[0-9]+,[0-9]+$/.test(cleaned)
      ? cleaned.replace(',', '.')
      : cleaned;

  const value = Number(normalizedNum);
  return Number.isFinite(value) ? value : null;
}

type CandidateMatch = {
  normStart: number;
  normEnd: number;
  kind: ClaimKind;
  valueLabel: string;
  unit: string;
  quantities: Quantity[];
  priority: number;
};

// Number pattern supporting integers, decimals, thousands commas, and pipe/wrench fractions.
const SINGLE_NUM =
  '(?:[0-9]+-[0-9]+\\/[0-9]+|[0-9]+\\/[0-9]+|[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\\.[0-9]+)?|[0-9]+,[0-9]+|[0-9]+(?:\\.[0-9]+)?)';
// "20-25", "20 to 25", "between 20 and 25", "20 or 25", "٢٠ إلى ٢٥", "٢٠ و٢٥" (Arabic "and" is attached).
const RANGE_SEP =
  '(?:\\s*(?:-|to|إلى|الى|حتى|±|\\+\\/-|\\+-)\\s*|\\s+(?:and|or|أو|او)\\s+|\\s+و\\s*)';
const NUM_OR_RANGE = `(${SINGLE_NUM})(?:${RANGE_SEP}(${SINGLE_NUM}))?`;

const AR_PREFIX = '(?:[وبفكل]?(?:ال)?|لل)?';

function extractWindowContext(
  norm: string,
  start: number,
  end: number,
  radius = 48,
): string {
  const left = Math.max(0, start - radius);
  const right = Math.min(norm.length, end + radius);
  return norm.slice(left, right).toLowerCase();
}

const FASTENER_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:socket|spanner|wrench|hex|allen|torx|bolt|bolts|nut|nuts|screw|screws|stud|studs|washer|washers|thread|threads|fastener|fasteners|drill|bit|head|drive|${AR_PREFIX}(?:مفتاح|مفاتيح|لقمة|لقم|بوكس|برغي|براغي|مسمار|مسامير|صامولة|صمولة|عزقة|سن|أسنان|ريشة|حبة))(?:$|[^\\p{L}])`,
  'u',
);

const CLEARANCE_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:gap|clearance|thickness|wear|tolerance|play|runout|lash|backlash|endplay|spark\\s*plug|rotor|disc|pad|pads|feeler|valve\\s*lash|min(?:imum)?\\s*(?:thickness|depth|limit)|${AR_PREFIX}(?:خلوص|فجوة|سماكة|سمك|تآكل|تفاوت|لعب|شمعة|بوجيه|فرامل|قرص|فحمات))(?:$|[^\\p{L}])`,
  'u',
);

const PIPE_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:pipe|pipes|piping|tubing|tube|hose|fitting|fittings|elbow|tee|valve|coupling|manifold|drain|trap|conduit|pvc|pex|cpvc|hdpe|copper|galvanized|diameter|bore|id|od|${AR_PREFIX}(?:أنبوب|أنابيب|انبوب|انابيب|ماسورة|مواسير|مواسر|قطر|صمام|محبس|كوع|قسام|وصلة|تصريف|خرطوم))(?:$|[^\\p{L}])`,
  'u',
);

const FLUID_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:oil|coolant|antifreeze|refrigerant|freon|fluid|brake\\s*fluid|transmission|gearbox|atf|hydraulic|power\\s*steering|lubricant|capacity|fill|refill|sump|crankcase|r134a|r410a|r32|r600a|r290|r1234yf|${AR_PREFIX}(?:زيت|سائل|تبريد|فرامل|مبرد|فريون|غاز\\s*التبريد|هيدروليك|ناقل\\s*الحركة|جير|قير|تعبئة|سعة|محرك))(?:$|[^\\p{L}])`,
  'u',
);

const REFRIGERANT_MASS_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:refrigerant|freon|charge|r134a|r410a|r32|r600a|r290|r1234yf|ac\\s*gas|${AR_PREFIX}(?:فريون|غاز\\s*التبريد|شحن|مبرد))(?:$|[^\\p{L}])`,
  'u',
);

const CABLE_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:wire|cable|conductor|breaker|fuse|circuit|gauge|${AR_PREFIX}(?:سلك|كابل|كيبل|مقطع|قاطع|فيوز))(?:$|[^\\p{L}])`,
  'u',
);

const CHEMICAL_PPM_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:fertilizer|pesticide|fungicide|herbicide|insecticide|chlorine|bleach|chemical|nutrient|solution|spray|dose|dosage|dilution|mix|${AR_PREFIX}(?:سماد|أسمدة|مبيد|مبيدات|كلور|محلول|رش|جرعة|تركيز|تخفيف))(?:$|[^\\p{L}])`,
  'u',
);

const ELECTRICAL_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:volts?|voltage|battery|batteries|power|supply|adapter|charger|motor|circuit|outlet|socket|mains|breaker|fuse|wire|cable|dc|ac|panel|inverter|solar|relay|switch|coil|heater|pump|lamp|led|terminal|multimeter|electrical|electric|${AR_PREFIX}(?:فولت|جهد|بطارية|بطاريات|كهرباء|كهربائي|كهربائية|طاقة|محول|شاحن|محرك|موتور|دائرة|مقبس|بريز|قاطع|فيوز|سلك|كابل|كيبل|لوحة|إنفرتر|شمسي|شمسية|مرحل|مفتاح|ملف|سخان|مضخة|مصباح|أفوميتر|ملتيميتر))(?:$|[^\\p{L}])`,
  'u',
);

const TEMPERATURE_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|cool(?:s|ed|ing|er)?|coolant|radiator|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية|يبرد|تبرد)(?:$|[^\\p{L}])`,
  'u',
);

const ANGLE_CONTEXT_RE = new RegExp(
  `(?:^|[^\\p{L}])(?:angles?|angled|turn(?:s|ed|ing)?|rotat(?:e|ed|es|ing|ion)|twist(?:ed|ing)?|bend(?:ing)?|bent|tilt(?:ed|ing)?|incline|slope|pitch|clockwise|counterclockwise|anticlockwise|quarter[-\\s]?turn|elbow|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|زوايا|دوران|ميل|انحناء|ثني|كوع|عقارب)|أدر|ادر|يدار|لف|اثن|اثني)(?:$|[^\\p{L}])`,
  'u',
);

// An angle noun right after the number: "90° angle", "45° elbow", "٩٠° باتجاه عقارب الساعة".
const ANGLE_AFTER_RE = new RegExp(
  `^[\\s)]*(?:angles?|bends?|elbows?|turns?|rotations?|clockwise|counterclockwise|anticlockwise|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|انحناء|كوع|دوران)|باتجاه|عكس)(?:$|[^\\p{L}])`,
  'u',
);

// Clause breaks: an angle word before one of these belongs to another instruction.
const CLAUSE_BREAK_RE =
  /[.!?;,،؛:\n]|\s(?:and|then|until|before|after|while|when|so|but|ثم|حتى|قبل|بعد|عندما|لكن)\s|\sو/gu;

// A bare degree sign is read as an angle only when an angle word is in the same
// instruction just before the number, or an angle noun follows it, and no
// temperature word is near. Values over 360 are never treated as angles.
function looksLikeAngle(
  norm: string,
  start: number,
  end: number,
  values: readonly number[],
): boolean {
  if (values.some((v) => v < 0 || v > 360)) {
    return false;
  }
  if (TEMPERATURE_CONTEXT_RE.test(extractWindowContext(norm, start, end))) {
    return false;
  }
  let left = norm.slice(Math.max(0, start - 48), start).toLowerCase();
  let cut = 0;
  for (const m of left.matchAll(CLAUSE_BREAK_RE)) {
    cut = (m.index ?? 0) + m[0].length;
  }
  left = left.slice(cut);
  if (ANGLE_CONTEXT_RE.test(left)) {
    return true;
  }
  return ANGLE_AFTER_RE.test(norm.slice(end, end + 24).toLowerCase());
}

// Unitless temperatures named by a word before the number:
// "درجة حرارة ١٨٠", "على حرارة ١٨٠", "a temperature of 180".
const TEMPERATURE_LEAD_WORD = `(?:${AR_PREFIX}(?:درجة|درجه)\\s+${AR_PREFIX}(?:حرارة|حراره)|${AR_PREFIX}(?:حرارة|حراره)|temperatures?|temps?)`;
const TEMPERATURE_LEAD_CONNECTOR =
  '(?:of|to|at|is|are|be|should|must|needs?|has|have|reach(?:es)?|stays?|remains?|kept|set|over|above|below|under|least|most|max(?:imum)?|min(?:imum)?|approx(?:imately)?|roughly|exactly|not|exceed|=|:|~|≈|<|>|≤|≥|around|about|between|from|on|على|إلى|الى|عند|بين|من|حوالي|حوالى|نحو|تبلغ|هي|المطلوبة|المطلوبه|المناسبة|المناسبه|المثالية|المثاليه|الداخلية|الداخليه|القصوى|الدنيا|يجب|أن|ان|تكون|يكون|تصل|يصل|تبقى|لا|تتجاوز|تزيد|تقل|عن|أقل|اقل|أعلى|اعلى|أكثر|اكثر|فوق|تحت|تقريبا|بحدود)';
const NOT_TEMPERATURE_FOLLOWER =
  '(?:%|٪|percent|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|times|steps?|دقيقة|دقيقه|دقائق|ساعة|ساعه|ساعات|ثانية|ثانيه|ثوان|ثواني|يوم|يوما|أيام|ايام|أسبوع|اسبوع|أسابيع|شهر|أشهر|مرة|مره|مرات|بالمئة|بالمائة|في\\s*المئة|points?|readings?|places?|locations?|spots?|sensors?|zones?|probes?|people|persons?|نقاط|نقطة|قراءات|قراءة|أماكن|اماكن|مواضع|حساسات|أشخاص|اشخاص)';

type PatternRule = {
  regex: RegExp;
  kind: ClaimKind;
  priority: number;
  resolve: (
    match: RegExpExecArray,
    norm: string,
  ) => {
    normStart: number;
    normEnd: number;
    valueLabel: string;
    unit: string;
    quantities: Quantity[];
  } | null;
};

function makeRangeQuantities(
  rawFirst: string,
  rawSecond: string | undefined,
  canonicalUnit: string,
): { valueLabel: string; quantities: Quantity[] } | null {
  const firstVal = parseNumericExpression(rawFirst);
  if (firstVal === null) {
    return null;
  }
  if (rawSecond !== undefined && rawSecond.length > 0) {
    const secondVal = parseNumericExpression(rawSecond);
    if (secondVal === null) {
      return null;
    }
    return {
      valueLabel: `${rawFirst}-${rawSecond}`,
      quantities: [
        { value: firstVal, unit: canonicalUnit },
        { value: secondVal, unit: canonicalUnit },
      ],
    };
  }
  return {
    valueLabel: rawFirst,
    quantities: [{ value: firstVal, unit: canonicalUnit }],
  };
}

function buildPatternRules(): PatternRule[] {
  const rules: PatternRule[] = [];

  // 1. Chemical dose (highest priority so "20 ml per litre" wins over "20 ml")
  rules.push({
    kind: 'chemical',
    priority: 100,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(mg|g|kg|ml|cc|l|litres?|liters?|grams?|غرام|جرام|غم|جم|كغ|كجم|كيلوغرام|كيلوجرام|كيلو|مل|مليلتر|لتر|سم³|سم3)\\s*(?:\\/|per\\s+|لكل\\s+|في\\s+ال|بال)(litre|liter|l|hectare|ha|dunum|donum|m²|m2|لتر|هكتار|دونم|متر\\s*مربع)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const numUnitRaw = (match[3] ?? '').trim();
      const denUnitRaw = (match[4] ?? '').trim().replace(/\s+/g, ' ');
      const numCanonical = normalizeUnit(numUnitRaw);
      const denKey = denUnitRaw.toLowerCase();
      let denCanonical: string | null = null;
      if (denKey === 'l' || denKey === 'litre' || denKey === 'liter' || denKey === 'لتر') {
        denCanonical = 'L';
      } else if (denKey === 'ha' || denKey === 'hectare' || denKey === 'هكتار') {
        denCanonical = 'ha';
      } else if (denKey === 'dunum' || denKey === 'donum' || denKey === 'دونم') {
        denCanonical = 'dunum';
      } else if (denKey === 'm²' || denKey === 'm2' || denKey === 'متر مربع') {
        denCanonical = 'm²';
      }
      if (!numCanonical || !denCanonical) {
        return null;
      }
      const combinedUnit = normalizeUnit(`${numCanonical}/${denCanonical}`);
      if (!combinedUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], combinedUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: combinedUnit, ...parsed };
    },
  });

  // Chemical dose: ppm in chemical context
  rules.push({
    kind: 'chemical',
    priority: 95,
    regex: new RegExp(`${NUM_OR_RANGE}\\s*(ppm)`, 'giu'),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!CHEMICAL_PPM_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'mg/L');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: 'mg/L', ...parsed };
    },
  });

  // 2. Torque (always critical)
  rules.push({
    kind: 'torque',
    priority: 90,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(n\\s*[·.*-]\\s*m|n\\s+m|nm|kgf\\s*[·.*-]\\s*m|kgf\\s+m|kgfm|kg\\s*[·.-]\\s*m|ft\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*ft|in\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*in|newton[-\\s]?met(?:er|re)s?|foot[-\\s]?pounds?|inch[-\\s]?pounds?|نيوتن\\s*[·.-]?\\s*متر|ن\\s*[·.]\\s*م|كجم\\s*[·.]?\\s*متر|كغ\\s*[·.]\\s*م|قدم\\s*-?\\s*رطل|رطل\\s*-?\\s*قدم|بوصة\\s*رطل|إنش\\s*رطل)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const rawUnit = (match[3] ?? '').trim();
      const canonicalUnit = normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // 3. Pressure (always critical)
  rules.push({
    kind: 'pressure',
    priority: 90,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(MPa|kPa|bars?|psig?|psia|بار|كيلو\\s*باسكال|ميغا\\s*باسكال|ميجا\\s*باسكال|رطل\\s*(?:\\/|لكل\\s+)بوصة\\s*مربعة)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const rawUnit = (match[3] ?? '').trim();
      const canonicalUnit = normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // 4. Electrical: multi-char & symbol units (case-insensitive safe) + wire gauge mm² / AWG
  rules.push({
    kind: 'electrical',
    priority: 90,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(mV|kV|volts?|VAC|VDC|mA|amps?|amperes?|kW|mW|watts?|kΩ|MΩ|Ω|kOhms?|MOhms?|ohms?|mAh|Ah|amp[-\\s]?hours?|mm²|mm2|sq\\s*mm|AWG|فولت|كيلو\\s*فولت|ملي\\s*فولت|أمبير\\s*ساعة|امبير\\s*ساعة|ملي\\s*أمبير\\s*ساعة|ملي\\s*أمبير|ملي\\s*امبير|أمبير|امبير|كيلو\\s*واط|كيلو\\s*وات|كيلوات|واط|وات|كيلو\\s*أوم|ميغا\\s*أوم|ميجا\\s*أوم|أوم|اوم|مم²|مم2|ملم²|ملم2|مليمتر\\s*مربع|ملليمتر\\s*مربع)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const rawUnit = (match[3] ?? '').trim();
      const canonicalUnit = normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // Electrical: single-letter uppercase V, A, W (case-sensitive so lowercase "a" is never matched!)
  rules.push({
    kind: 'electrical',
    priority: 85,
    regex: new RegExp(`${NUM_OR_RANGE}\\s*(V|A|W)(?!-[0-9])`, 'gu'),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const rawUnit = match[3] ?? '';
      const canonicalUnit = normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // Electrical: lowercase 'v' (e.g. "12v battery", "230v mains") when an electrical word is near
  rules.push({
    kind: 'electrical',
    priority: 82,
    regex: new RegExp(`${NUM_OR_RANGE}\\s*(v)(?!-[0-9])`, 'gu'),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!ELECTRICAL_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'V');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: 'V', ...parsed };
    },
  });

  // Electrical: cable gauge like "14 gauge wire" / "gauge 14"
  rules.push({
    kind: 'electrical',
    priority: 80,
    regex: new RegExp(`${NUM_OR_RANGE}\\s*gauge`, 'giu'),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!CABLE_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'AWG');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: 'AWG', ...parsed };
    },
  });

  // 5a. Temperature with explicit scale symbol or name (always critical — including food & plant care)
  rules.push({
    kind: 'temperature',
    priority: 90,
    regex: new RegExp(
      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(°\\s*[CF]|℃|℉|deg(?:rees?)?\\s*[CF]|(?:degrees?\\s+)?(?:celsius|fahrenheit)|°\\s*[مف]|[مف]°|درجات\\s*مئوية|درجة\\s*مئوية|درجه\\s*مئويه|درجة\\s*سيلسيوس|درجة\\s*فهرنهايت|مئوية|سيلسيوس|فهرنهايت)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const rawUnit = (match[3] ?? '').replace(/\s+/g, ' ').trim();
      const canonicalUnit =
        normalizeUnit(rawUnit.replace(/°\s+/, '°')) ?? normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // 5b. Temperature with bare degree sign (e.g. "اخبز على حرارة 180°.")
  rules.push({
    kind: 'temperature',
    priority: 84,
    regex: new RegExp(
      `(-?${SINGLE_NUM})°?(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*°`,
      'gu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
      if (!parsed) {
        return null;
      }
      if (
        looksLikeAngle(
          norm,
          start,
          end,
          parsed.quantities.map((q) => q.value),
        )
      ) {
        // "Turn the knob 90°" is an angle, not a temperature.
        return null;
      }
      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
    },
  });

  // 5c. Temperature with bare degrees/deg/درجة/درجات when a temperature word is near
  rules.push({
    kind: 'temperature',
    priority: 82,
    regex: new RegExp(
      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(degrees?|deg|درجات|درجة|درجه)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
    },
  });

  // 5d. Temperature with capital C/F (e.g. "Set the iron to 350 C.") when a temperature word is near
  rules.push({
    kind: 'temperature',
    priority: 82,
    regex: new RegExp(
      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(C|F)(?!-[0-9])`,
      'gu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const canonicalUnit = match[3] === 'F' ? '°F' : '°C';
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // 5e. Temperature named before a bare number: "درجة حرارة ١٨٠", "a temperature of 180".
  // Only the number (or range) is the hit; explicit-unit rules above win on overlap.
  rules.push({
    kind: 'temperature',
    priority: 80,
    regex: new RegExp(
      `(?<![\\p{L}])(${TEMPERATURE_LEAD_WORD}\\s*(?:${TEMPERATURE_LEAD_CONNECTOR}\\s*){0,4})(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?(?!\\s*${NOT_TEMPERATURE_FOLLOWER})(?!${RANGE_SEP}-?${SINGLE_NUM}\\s*${NOT_TEMPERATURE_FOLLOWER})`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index + (match[1] ?? '').length;
      const end = match.index + match[0].length;
      if (!hasEndBoundary(norm, end)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[2] ?? '', match[3], '°C');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
    },
  });

  // 6. Fastener threads: M8, M10x1.25, M12×1.75 (case-sensitive M)
  rules.push({
    kind: 'fastener',
    priority: 88,
    regex: /M([1-9][0-9]?)(?:\s*[x×]\s*([0-9]+(?:\.[0-9]+)?))?/gu,
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const diameter = Number(match[1]);
      if (!Number.isFinite(diameter) || diameter < 1 || diameter > 68) {
        return null;
      }
      const pitch = match[2];
      if (pitch) {
        const pitchNum = Number(pitch);
        if (!Number.isFinite(pitchNum) || pitchNum <= 0) {
          return null;
        }
        const unit = `M:${pitchNum}`;
        return {
          normStart: start,
          normEnd: end,
          valueLabel: `${diameter}x${pitch}`,
          unit,
          quantities: [{ value: diameter, unit }],
        };
      }
      return {
        normStart: start,
        normEnd: end,
        valueLabel: String(diameter),
        unit: 'M',
        quantities: [{ value: diameter, unit: 'M' }],
      };
    },
  });

  // Fastener / pipe thread standards: 1/2" BSP, 3/4" NPT, 1/2 inch BSP
  rules.push({
    kind: 'fastener',
    priority: 88,
    regex: new RegExp(
      `(${SINGLE_NUM})\\s*(?:"|″|in(?:ch(?:es)?)?|بوصة|إنش|انش)?\\s*(BSP[TP]?|NPTF?)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const val = parseNumericExpression(match[1] ?? '');
      const canonicalUnit = normalizeUnit(match[2] ?? '');
      if (val === null || !canonicalUnit) {
        return null;
      }
      return {
        normStart: start,
        normEnd: end,
        valueLabel: match[1] ?? '',
        unit: canonicalUnit,
        quantities: [{ value: val, unit: canonicalUnit }],
      };
    },
  });

  // 7. Pipe nominal sizes: DN25, DN 25, PN16, PN 16
  rules.push({
    kind: 'pipe',
    priority: 88,
    regex: /(DN|PN)\s*([0-9]+(?:\.[0-9]+)?)/giu,
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const canonicalUnit = (match[1] ?? '').toUpperCase();
      const val = Number(match[2]);
      if (!Number.isFinite(val)) {
        return null;
      }
      return {
        normStart: start,
        normEnd: end,
        valueLabel: match[2] ?? '',
        unit: canonicalUnit,
        quantities: [{ value: val, unit: canonicalUnit }],
      };
    },
  });

  // 8. Clearance: 0.x mm (always critical even without keywords!) and µm / mil / thou
  rules.push({
    kind: 'clearance',
    priority: 82,
    regex: new RegExp(
      `(0\\.[0-9]+)(?:${RANGE_SEP}(0\\.[0-9]+))?\\s*(mm|millimet(?:er|re)s?|مم|ملم|مليمتر|ملليمتر)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'mm');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: 'mm', ...parsed };
    },
  });

  // 9. Context-dependent dimensions: mm, in, ", µm, mil (fastener / clearance / pipe)
  rules.push({
    kind: 'fastener', // resolved dynamically based on context
    priority: 75,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(mm|millimet(?:er|re)s?|µm|μm|microns?|mils?|thou|in(?:ch(?:es)?)?|"|″|مم|ملم|مليمتر|ملليمتر|بوصة|إنش|انش)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      const rawUnit = (match[3] ?? '').trim();
      if (!hasStartBoundary(norm, start)) {
        return null;
      }
      // Symbols " and ″ don't need a letter boundary after, but word units do.
      if (rawUnit !== '"' && rawUnit !== '″' && !hasEndBoundary(norm, end)) {
        return null;
      }
      // Avoid matching the English preposition "in" (e.g. "wait 2 in the room").
      if (rawUnit.toLowerCase() === 'in') {
        const after = norm.slice(end, end + 15).toLowerCase();
        if (/^\s+(?:the|a|an|this|that|your|my|front|back|place|order)\b/.test(after)) {
          return null;
        }
      }

      const canonicalUnit = normalizeUnit(rawUnit);
      if (!canonicalUnit) {
        return null;
      }

      const ctx = extractWindowContext(norm, start, end);
      const isClearance =
        canonicalUnit === 'µm' ||
        canonicalUnit === 'mil' ||
        CLEARANCE_CONTEXT_RE.test(ctx);
      const isFastener = FASTENER_CONTEXT_RE.test(ctx);
      const isPipe = PIPE_CONTEXT_RE.test(ctx);

      if (!isClearance && !isFastener && !isPipe) {
        return null;
      }

      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }

      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // 10. Fluid amounts: L, mL, qt, gal near fluid keywords; g/kg/oz near refrigerant keywords
  rules.push({
    kind: 'fluid',
    priority: 75,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(litres?|liters?|mL|ml|millilit(?:er|re)s?|quarts?|qts?|gallons?|gals?|لتر|لترات|ليتر|مل|مليلتر|ملليلتر|كوارت|غالون|جالون)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!FLUID_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const canonicalUnit = normalizeUnit(match[3] ?? '');
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  // Single-letter uppercase L near fluid keywords
  rules.push({
    kind: 'fluid',
    priority: 74,
    regex: new RegExp(`${NUM_OR_RANGE}\\s*(L)`, 'gu'),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!FLUID_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'L');
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: 'L', ...parsed };
    },
  });

  // Grams / kg / oz near refrigerant keywords
  rules.push({
    kind: 'fluid',
    priority: 74,
    regex: new RegExp(
      `${NUM_OR_RANGE}\\s*(grams?|g|kg|oz|ounces?|غرام|جرام|غم|جم|كغ|كجم|أونصة)`,
      'giu',
    ),
    resolve: (match, norm) => {
      const start = match.index;
      const end = start + match[0].length;
      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
        return null;
      }
      const ctx = extractWindowContext(norm, start, end);
      if (!REFRIGERANT_MASS_CONTEXT_RE.test(ctx)) {
        return null;
      }
      const canonicalUnit = normalizeUnit(match[3] ?? '');
      if (!canonicalUnit) {
        return null;
      }
      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
      if (!parsed) {
        return null;
      }
      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
    },
  });

  return rules;
}

const PATTERN_RULES = buildPatternRules();

function classifyContextDimensionKind(
  norm: string,
  start: number,
  end: number,
  unit: string,
): ClaimKind {
  const ctx = extractWindowContext(norm, start, end);
  if (unit === 'µm' || unit === 'mil' || CLEARANCE_CONTEXT_RE.test(ctx)) {
    return 'clearance';
  }
  if (FASTENER_CONTEXT_RE.test(ctx)) {
    return 'fastener';
  }
  return 'pipe';
}

function isQuantityAllowed(
  quantity: Quantity,
  allowed: readonly AllowedNumber[],
): boolean {
  for (const entry of allowed) {
    if (sameValue(quantity, { value: entry.value, unit: entry.unit })) {
      return true;
    }
  }
  return false;
}

function areAllQuantitiesAllowed(
  quantities: readonly Quantity[],
  allowed: readonly AllowedNumber[],
): boolean {
  if (quantities.length === 0) {
    return false;
  }
  return quantities.every((q) => isQuantityAllowed(q, allowed));
}

export function scanClaims(
  text: string,
  allowed: AllowedNumber[] = [],
): ClaimHit[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const indexed = buildIndexedNormalized(text);
  const { norm, origStart, origEnd } = indexed;
  const protectedSpans = findProtectedTokenSpans(norm);

  const candidates: CandidateMatch[] = [];

  for (const rule of PATTERN_RULES) {
    rule.regex.lastIndex = 0;
    let match: RegExpExecArray | null = rule.regex.exec(norm);
    while (match !== null) {
      const resolved = rule.resolve(match, norm);
      if (
        resolved &&
        !overlapsAny(resolved.normStart, resolved.normEnd, protectedSpans)
      ) {
        const kind =
          rule.priority === 75 &&
          (resolved.unit === 'mm' ||
            resolved.unit === 'in' ||
            resolved.unit === 'µm' ||
            resolved.unit === 'mil')
            ? classifyContextDimensionKind(
                norm,
                resolved.normStart,
                resolved.normEnd,
                resolved.unit,
              )
            : rule.kind;

        candidates.push({
          normStart: resolved.normStart,
          normEnd: resolved.normEnd,
          kind,
          valueLabel: resolved.valueLabel,
          unit: resolved.unit,
          quantities: resolved.quantities,
          priority: rule.priority,
        });
      }
      if (match[0].length === 0) {
        rule.regex.lastIndex += 1;
      }
      match = rule.regex.exec(norm);
    }
  }

  // Prefer higher priority, then longer match, then earlier start.
  candidates.sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    const lenDiff = b.normEnd - b.normStart - (a.normEnd - a.normStart);
    if (lenDiff !== 0) {
      return lenDiff;
    }
    return a.normStart - b.normStart;
  });

  const acceptedSpans: Span[] = [];
  const accepted: CandidateMatch[] = [];

  for (const candidate of candidates) {
    if (overlapsAny(candidate.normStart, candidate.normEnd, acceptedSpans)) {
      continue;
    }
    acceptedSpans.push({ start: candidate.normStart, end: candidate.normEnd });
    accepted.push(candidate);
  }

  accepted.sort((a, b) => a.normStart - b.normStart);

  const hits: ClaimHit[] = [];
  for (const item of accepted) {
    if (areAllQuantitiesAllowed(item.quantities, allowed)) {
      continue;
    }

    const start = origStart[item.normStart] ?? 0;
    const end = origEnd[item.normEnd - 1] ?? text.length;
    hits.push({
      text: text.slice(start, end),
      value: item.valueLabel,
      unit: item.unit,
      kind: item.kind,
      start,
      end,
    });
  }

  return hits;
}

export function maskClaims(text: string, hits: ClaimHit[]): string {
  if (!text || hits.length === 0) {
    return text;
  }

  const ordered = [...hits]
    .filter(
      (hit) =>
        Number.isInteger(hit.start) &&
        Number.isInteger(hit.end) &&
        hit.start >= 0 &&
        hit.end > hit.start &&
        hit.end <= text.length,
    )
    .sort((a, b) => a.start - b.start || b.end - a.end);

  if (ordered.length === 0) {
    return text;
  }

  const parts: string[] = [];
  let cursor = 0;

  for (const hit of ordered) {
    if (hit.start < cursor) {
      continue;
    }
    parts.push(text.slice(cursor, hit.start));
    parts.push('{{check}}');
    cursor = hit.end;
  }

  parts.push(text.slice(cursor));
  return parts.join('');
}

// Bare measurement extractor for user-provided messages so replies like "13 mm"
// or "4.5 L" are recognized as user-supplied numbers even without repeating
// surrounding keywords like "socket" or "oil".
const USER_BARE_UNIT_RE = new RegExp(
  `${NUM_OR_RANGE}\\s*(mm|cm|in(?:ch(?:es)?)?|"|″|µm|μm|mils?|thou|mL|ml|L|litres?|liters?|quarts?|qts?|gallons?|gals?|g|grams?|kg|oz|lb|lbs|مم|ملم|سم|بوصة|إنش|انش|مل|لتر|غرام|جرام|كغ|كجم)`,
  'giu',
);

export function extractAllowedNumbers(
  text: string,
  source: AllowedNumber['source'] = 'user',
): AllowedNumber[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const results: AllowedNumber[] = [];
  const seen = new Set<string>();

  const pushUnique = (value: number, unit: string) => {
    const canonical = normalizeUnit(unit);
    if (!canonical || !Number.isFinite(value)) {
      return;
    }
    const key = `${canonical}:${value}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push({ value, unit: canonical, source });
    }
  };

  // 1. All critical hits found in the text (split ranges into both endpoints).
  const indexed = buildIndexedNormalized(text);
  const hits = scanClaims(text, []);
  for (const hit of hits) {
    if (hit.unit.startsWith('M:')) {
      const mParts = hit.value.split('x');
      const diameter = Number(mParts[0]);
      if (Number.isFinite(diameter)) {
        pushUnique(diameter, hit.unit);
        pushUnique(diameter, 'M');
      }
      continue;
    }

    const negRangeMatch =
      /^(-?[0-9]+(?:\.[0-9]+)?)-(-?[0-9]+(?:\.[0-9]+)?)$/.exec(hit.value);
    if (negRangeMatch && negRangeMatch[1] && negRangeMatch[2]) {
      const v1 = parseNumericExpression(negRangeMatch[1]);
      const v2 = parseNumericExpression(negRangeMatch[2]);
      if (v1 !== null) {
        pushUnique(v1, hit.unit);
      }
      if (v2 !== null) {
        pushUnique(v2, hit.unit);
      }
      continue;
    }

    const rangeParts = hit.value.split('-');
    if (
      rangeParts.length === 2 &&
      !hit.value.includes('/') &&
      rangeParts[0] &&
      rangeParts[1]
    ) {
      const v1 = parseNumericExpression(rangeParts[0]);
      const v2 = parseNumericExpression(rangeParts[1]);
      if (v1 !== null) {
        pushUnique(v1, hit.unit);
      }
      if (v2 !== null) {
        pushUnique(v2, hit.unit);
      }
      continue;
    }

    const single = parseNumericExpression(hit.value);
    if (single !== null) {
      pushUnique(single, hit.unit);
    }
  }

  // 2. Also capture bare measurements the user typed directly (e.g. "13 mm", "3/4 inch", "4.5 L").
  USER_BARE_UNIT_RE.lastIndex = 0;
  let match: RegExpExecArray | null = USER_BARE_UNIT_RE.exec(indexed.norm);
  while (match !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const rawUnit = (match[3] ?? '').trim();
    const okBoundary =
      hasStartBoundary(indexed.norm, start) &&
      (rawUnit === '"' || rawUnit === '″' || hasEndBoundary(indexed.norm, end));

    if (okBoundary) {
      const canonical = normalizeUnit(rawUnit);
      if (canonical) {
        const v1 = parseNumericExpression(match[1] ?? '');
        if (v1 !== null) {
          pushUnique(v1, canonical);
        }
        if (match[2]) {
          const v2 = parseNumericExpression(match[2]);
          if (v2 !== null) {
            pushUnique(v2, canonical);
          }
        }
      }
    }
    match = USER_BARE_UNIT_RE.exec(indexed.norm);
  }

  return results;
}
