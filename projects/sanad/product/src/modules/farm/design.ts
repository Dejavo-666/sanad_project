// Pure irrigation design calculator. All internal calculations use SI units and
// tested formulas; every result exposes its inputs, assumptions and formulas.
import cropsJson from '../../../content/farm/crops.json' with { type: 'json' };
import soilsJson from '../../../content/farm/soils.json' with { type: 'json' };
import {
  christiansenF,
  assessVelocity,
  selectPipeForDuty,
  getHazenWilliamsC,
  hazenWilliamsHeadLoss,
  pipeVelocity,
  PIPE_CATALOG as FARM_PIPE_CATALOG,
} from '@/lib/hydraulics/pipes';
import {
  cropWaterRequirement,
} from '@/lib/hydraulics/crop-water';
import {
  operatingHours,
  totalEmitterFlowM3h,
  zonesNeeded,
} from '@/lib/hydraulics/emitters';
import {
  DEFAULT_FILTER_LOSS_M,
  DEFAULT_FITTINGS_FACTOR,
  DEFAULT_PUMP_EFFICIENCY,
  MOTOR_SAFETY_FACTOR,
  hydraulicPowerKw,
  recommendedMotorKw,
  shaftPowerKw,
  totalHeadBreakdown,
} from '@/lib/hydraulics/pumps';
import { storageRequirement } from '@/lib/hydraulics/storage';
import {
  FARM_ETO_ASSUMPTIONS,
  FARM_METHOD_EFFICIENCY,
  FARM_WATER_QUALITIES,
  FARM_WATER_SOURCES,
  PRELIMINARY_NOTICE_AR,
  PRELIMINARY_NOTICE_EN,
  FARM_DESIGN_SCHEMA_VERSION,
  FARM_TRUST,
  type DesignAssumption,
  type DesignFormula,
  type DesignPoint,
  type DesignProblem,
  type DesignWarning,
  type FarmCropEntry,
  type FarmDesignFailure,
  type FarmDesignInput,
  type FarmDesignResult,
  type FarmDesignSuccess,
  type FarmEtoAssumption,
  type FarmLandInput,
  type FarmMethod,
  type FarmSafetySummary,
  type FarmSoilEntry,
  type FarmWaterQuality,
  type FarmWaterSource,
  type FilterSelection,
  type InputSource,
  type NormalizedFarmInput,
  type NormalizedFarmLand,
  type PipeSelection,
  type PumpSelectionView,
} from './types';
import { computeFieldPlan, buildLayout } from './layout';
import { buildBom } from './bom';
import {
  kpaToMetersHead,
  m3hToM3s,
  normalizeNumericText,
  parseAreaM2,
  parseFlowM3h,
  parseLengthM,
  parseNumber,
  parsePressureKpa,
} from '@/lib/hydraulics/units';

type CropsFile = {
  source: string;
  note: string;
  crops: FarmCropEntry[];
};
type SoilsFile = {
  source: string;
  note: string;
  soils: FarmSoilEntry[];
};

const CROPS_FILE = cropsJson as unknown as CropsFile;
const SOILS_FILE = soilsJson as unknown as SoilsFile;

export const FARM_CROPS: readonly FarmCropEntry[] = CROPS_FILE.crops;
export const FARM_SOILS: readonly FarmSoilEntry[] = SOILS_FILE.soils;
export const CROPS_SOURCE = CROPS_FILE.source;
export const SOILS_SOURCE = SOILS_FILE.source;
export { PRELIMINARY_NOTICE_EN, PRELIMINARY_NOTICE_AR };

const NOTICE = {
  key: 'result.preliminaryNotice',
  en: PRELIMINARY_NOTICE_EN,
  ar: PRELIMINARY_NOTICE_AR,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return '';
}

function readBool(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  if (typeof value === 'string') {
    const t = normalizeNumericText(value).toLowerCase();
    return ['true', '1', 'yes', 'on', 'y', 'نعم', 'اجل', 'أجل'].includes(t);
  }
  return false;
}

function normKey(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\s_-]+/g, '_')
    .trim();
}

function findCrop(value: string): FarmCropEntry | null {
  const key = normKey(value);
  if (!key) {
    return null;
  }
  for (const crop of FARM_CROPS) {
    if (
      normKey(crop.id) === key ||
      normKey(crop.name.en) === key ||
      normKey(crop.name.ar) === key
    ) {
      return crop;
    }
  }
  for (const crop of FARM_CROPS) {
    if (
      normKey(crop.id).includes(key) ||
      normKey(crop.name.en).includes(key) ||
      normKey(crop.name.ar).includes(key)
    ) {
      return crop;
    }
  }
  return null;
}

function findSoil(value: string): FarmSoilEntry | null {
  const key = normKey(value);
  if (!key) {
    return null;
  }
  for (const soil of SOILS_FILE.soils) {
    if (
      normKey(soil.id) === key ||
      normKey(soil.texture.en) === key ||
      normKey(soil.texture.ar) === key
    ) {
      return soil;
    }
  }
  return null;
}

function normalizeWaterSource(value: string): FarmWaterSource {
  const raw = normalizeNumericText(value).toLowerCase();
  if (!raw) {
    return 'well';
  }
  const text = raw
    .replace(/[_-]+/g, ' ')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
  const notDeep = /\bshallow\b|غير\s*عميق|ليس\s*عميق|مش\s*عميق/.test(text);
  const deepWell =
    !notDeep &&
    (/\bdeep\b[\s\S]{0,40}\b(?:well|borehole)\b/.test(text) ||
      /\b(?:well|borehole)\b[\s\S]{0,40}\bdeep\b/.test(text) ||
      /(?:بئر|بور|حفره)[\s\S]{0,25}عمي[ققةه]/.test(text) ||
      /عمي[ققةه][\s\S]{0,25}(?:بئر|بور)/.test(text));
  if (deepWell) {
    return 'deep_well';
  }
  if (/(borehole|well|بئر|مضخ[هة]\s*البئر)/.test(text)) {
    return 'well';
  }
  if (/(mains|municipal|city\s*water|tap|grid\s*water|شبكه|بلدية|مياه\s*البلدية)/.test(text)) {
    return 'mains';
  }
  if (/(pond|lake|بركه|بحيرة)/.test(text)) {
    return 'pond';
  }
  if (/(canal|channel|stream|ترعة|قناة|قناه)/.test(text)) {
    return 'canal';
  }
  if (/(tank|storage|cistern|خزان|خزانات)/.test(text)) {
    return 'tank';
  }
  if (/(rain|rainwater|مطر|امطار)/.test(text)) {
    return 'rain';
  }
  if (FARM_WATER_SOURCES.includes(raw as FarmWaterSource)) {
    return raw as FarmWaterSource;
  }
  return 'other';
}

const ARABIC_PARTICIPLE_SUFFIX = '(?:ه|ان|تان|ون|ين|ات)?';
const ARABIC_GRID_WORD = String.raw`(?<![\u0600-\u06FF])(?:[وف])?(?:(?:[بلك])?(?:ال)?|ل(?:ل|ال))شبك${ARABIC_PARTICIPLE_SUFFIX}(?![\u0600-\u06FF])`;
const ARABIC_GRID_PATTERN = new RegExp(ARABIC_GRID_WORD, 'u');
// "غير منفصل عن الشبكة" ("not disconnected from the grid") is a double
// negation: the farm IS connected to the grid, so it is not off-grid.
const ARABIC_NEGATED_DISCONNECT_PATTERN = new RegExp(
  String.raw`(?:غير|ليس(?:ت)?|مش)\s+(?:ال)?(?:منفصل|مفصول|منقطع|بعيد|مستقل)${ARABIC_PARTICIPLE_SUFFIX}\s+(?:عن|من)\s+${ARABIC_GRID_WORD}`,
  'u',
);
const ARABIC_OFF_GRID_PATTERNS: readonly RegExp[] = [
  new RegExp(
    String.raw`(?:غير|ليس(?:ت)?|مش)\s+(?:ال)?(?:متصل|موصول|مربوط|مرتبط)${ARABIC_PARTICIPLE_SUFFIX}\s+(?:(?:ب|مع|على|في|عن|من)\s+)?${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`(?:منفصل|مفصول|منقطع|بعيد|مستقل)${ARABIC_PARTICIPLE_SUFFIX}\s+(?:عن|من)\s+${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`${ARABIC_GRID_WORD}\s+(?:غير\s+(?:ال)?(?:متصل|موصول|مربوط|مرتبط)${ARABIC_PARTICIPLE_SUFFIX}|(?:منفصل|مفصول|منقطع|مستقل)${ARABIC_PARTICIPLE_SUFFIX})`,
    'u',
  ),
  new RegExp(String.raw`بمعزل\s+عن\s+${ARABIC_GRID_WORD}`, 'u'),
  new RegExp(
    String.raw`خارج(?:ا)?\s+(?:عن\s+)?${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`(?:بدون|دون|بلا)\s+(?:(?:ربط|اتصال|توصيل|استخدام)\s+)?${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`لا\s+(?:يوجد|توجد)\s+(?:اي\s+)?(?:(?:اتصال|ربط|توصيل|وصول)\s+)?${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`لا\s+(?!(?:يوجد|توجد)\s)${ARABIC_GRID_WORD}`,
    'u',
  ),
  new RegExp(
    String.raw`(?:ما\s+(?:في|فيه|فيها|يوجد|توجد)|مفيش|ماكو|ليس(?:ت)?\s+(?:هناك|في|فيها|يوجد|توجد))\s+(?:اي\s+)?(?:(?:اتصال|ربط|توصيل)\s+)?${ARABIC_GRID_WORD}`,
    'u',
  ),
];

const ENGLISH_NEGATIONS = new Set([
  'not',
  'no',
  'never',
  'without',
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "don't",
  "doesn't",
  "didn't",
  'cannot',
  "can't",
  'non',
]);
const ENGLISH_LINKING_WORDS = new Set([
  'actually',
  'is',
  'are',
  'was',
  'were',
  'a',
  'an',
  'the',
  'any',
  'connected',
  'connect',
  'connection',
  'connections',
  'tied',
  'tie',
  'linked',
  'link',
  'main',
  'hooked',
  'plugged',
  'attached',
  'joined',
  'fed',
  'feeding',
  'on',
  'to',
  'into',
  'in',
  'with',
  'from',
]);
const ENGLISH_AFTER_NEGATIONS = new Set([
  'not',
  'unavailable',
  'absent',
  'none',
  'missing',
  'disconnected',
]);

function englishTokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[’]/g, "'")
    .split(/[^a-z']+/)
    .filter((token) => token.length > 0);
}

function isNegatedBeforeEnglish(text: string, index: number): boolean {
  const tokens = englishTokens(text.slice(Math.max(0, index - 80), index));
  for (let i = tokens.length - 1; i >= 0 && i >= tokens.length - 5; i -= 1) {
    const token = tokens[i];
    if (!token) {
      continue;
    }
    if (ENGLISH_NEGATIONS.has(token)) {
      return true;
    }
    if (!ENGLISH_LINKING_WORDS.has(token)) {
      return false;
    }
  }
  return false;
}

function isNegatedAfterEnglish(text: string, endIndex: number): boolean {
  const tokens = englishTokens(text.slice(endIndex, endIndex + 60));
  let cursor = 0;
  if (tokens[cursor] === 'connection' || tokens[cursor] === 'access') {
    cursor += 1;
  }
  if (
    tokens[cursor] === 'is' ||
    tokens[cursor] === 'are' ||
    tokens[cursor] === 'was' ||
    tokens[cursor] === 'were'
  ) {
    cursor += 1;
  }
  const next = tokens[cursor];
  return next !== undefined && ENGLISH_AFTER_NEGATIONS.has(next);
}

function removeSpans(
  text: string,
  spans: readonly { start: number; end: number }[],
): string {
  if (spans.length === 0) {
    return text;
  }
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  let result = '';
  let cursor = 0;
  for (const span of sorted) {
    if (span.start < cursor) {
      continue;
    }
    result += `${text.slice(cursor, span.start)} `;
    cursor = span.end;
  }
  result += text.slice(cursor);
  return result.replace(/\s+/g, ' ').trim();
}

function detectGridConnection(value: unknown): boolean {
  const raw = normalizeNumericText(readText(value)).toLowerCase();
  if (!raw) {
    return false;
  }
  const arabic = raw
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (ARABIC_NEGATED_DISCONNECT_PATTERN.test(arabic)) {
    return true;
  }
  if (ARABIC_OFF_GRID_PATTERNS.some((pattern) => pattern.test(arabic))) {
    return false;
  }

  const text = raw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const offGridRegex =
    /\boff\s*(?:the\s*)?grid\b|\boffgrid\b|\b(?:disconnected|separate[d]?|independent|standalone|stand\s*alone|islanded|isolated)\s+(?:from|of|off)\s+(?:the\s+)?grid\b/g;
  const offGridMatches = [...text.matchAll(offGridRegex)];
  const removals: Array<{ start: number; end: number }> = [];
  let sawNegatedOffGrid = false;
  for (const match of offGridMatches) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (!isNegatedBeforeEnglish(text, start)) {
      return false;
    }
    sawNegatedOffGrid = true;
    const negatedPrefix =
      /(?:^|[^a-z])(?:is\s+not|are\s+not|was\s+not|were\s+not|isn'?t|aren'?t|wasn'?t|weren'?t|not|no|never|without)(?:\s+(?:an?|the|any))?\s*$/i.exec(
        text.slice(0, start),
      );
    removals.push({
      start: negatedPrefix ? start - negatedPrefix[0].length : start,
      end,
    });
  }
  const textWithoutOffGrid = removeSpans(text, removals);

  const positiveRegex =
    /\bnet\s*meter(?:ing|ed)?\b|\bgrid\b|\bfeed\s*in\s*tariff\b|\butility\s+connection\b/g;
  for (const match of textWithoutOffGrid.matchAll(positiveRegex)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (
      !isNegatedBeforeEnglish(textWithoutOffGrid, start) &&
      !isNegatedAfterEnglish(textWithoutOffGrid, end)
    ) {
      return true;
    }
  }
  return (
    sawNegatedOffGrid ||
    ARABIC_GRID_PATTERN.test(arabic) ||
    /نتو\s*ميترينج|صافي\s*القياس/.test(arabic)
  );
}

function normalizeWaterQuality(value: string): FarmWaterQuality {
  const raw = normalizeNumericText(value).toLowerCase();
  if (!raw) {
    return 'unknown';
  }
  if (/(good|clean|fresh|جيد|جيدة|عذب|حلو)/iu.test(raw)) {
    return 'good';
  }
  if (/(salt|saline|brackish|مالح|مالحة|ملحي)/iu.test(raw)) {
    return 'salty';
  }
  if (/(unknown|don.?t know|not sure|لا\s*أعرف|لا\s*اعرف|غير\s*معروف)/iu.test(raw)) {
    return 'unknown';
  }
  if (FARM_WATER_QUALITIES.includes(raw as FarmWaterQuality)) {
    return raw as FarmWaterQuality;
  }
  return 'other';
}

function isMethodNotKnown(value: string): boolean {
  const raw = normalizeNumericText(value).toLowerCase();
  if (!raw) {
    return true;
  }
  const text = raw
    .replace(/[’']/g, "'")
    .replace(/[_-]+/g, ' ')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
  if (
    text === 'auto' ||
    text === 'recommend' ||
    text === 'unknown' ||
    text === 'i dont know' ||
    text === 'i do not know' ||
    text === 'idontknow'
  ) {
    return true;
  }
  if (
    /(?:^|\s)(?:i\s*(?:do\s*not|don'?t|dont)|we\s*(?:do\s*not|don'?t))\s*know(?:\s|$)/.test(text) ||
    /(?:^|\s)(?:don'?t|dont|not\s+sure|no\s+idea|unknown)(?:\s|$)/.test(text)
  ) {
    return true;
  }
  return /(?:^|\s)(?:لا|ما)\s*(?:اعرف|اعلم|بعرف)|غير\s*معروف/.test(text);
}

function normalizeMethod(value: string): FarmMethod | null {
  const raw = normalizeNumericText(value).toLowerCase();
  if (isMethodNotKnown(raw)) {
    return null;
  }
  const text = raw
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
  if (/(drip|تنقيط|قطر|بالتنقيط|ري\s*بالقطر)/iu.test(text)) {
    return 'drip';
  }
  if (/(sprinkler|spray|رش|بالرش)/iu.test(text)) {
    return 'sprinkler';
  }
  if (/(surface|furrow|flood|gravity|غمر|سطح|اخاديد)/iu.test(text)) {
    return 'surface';
  }
  return null;
}

type MethodRecommendation = {
  method: FarmMethod;
  reasonKey: string;
};

export function recommendMethod(input: {
  cropCategory?: string | null;
  soilId?: string | null;
  waterQuality?: string | null;
  waterSource?: string | null;
}): MethodRecommendation {
  const category = (input.cropCategory ?? '').toLowerCase();
  if (category === 'tree' || category === 'vine') {
    return { method: 'drip', reasonKey: 'recommendation.treeDrip' };
  }
  if (category === 'vegetable') {
    return { method: 'drip', reasonKey: 'recommendation.vegetableDrip' };
  }
  if (category === 'field' || category === 'forage') {
    if (input.soilId === 'clay' || input.soilId === 'silty_clay') {
      return { method: 'sprinkler', reasonKey: 'recommendation.fieldSprinkler' };
    }
    return { method: 'sprinkler', reasonKey: 'recommendation.fieldSprinkler' };
  }
  return { method: 'drip', reasonKey: 'recommendation.defaultDrip' };
}

function parseLengthField(value: unknown, unit?: string): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parseLengthM(value, unit);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
}

function parseAreaField(value: unknown, unit?: string): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parseAreaM2(value, unit);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
}

function parseFlowField(value: unknown, unit?: string): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parseFlowM3h(value, unit);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
}

function parsePressureField(value: unknown, unit?: string): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parsePressureKpa(value, unit);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
}

function parseNumberField(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parseNumber(value);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
}

function valueProvided(value: unknown): boolean {
  return (
    value !== undefined &&
    value !== null &&
    !(typeof value === 'string' && value.trim() === '')
  );
}

function polygonArea(points: readonly DesignPoint[]): number {
  if (points.length < 3) {
    return 0;
  }
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if (!a || !b) {
      continue;
    }
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

function rectangleBoundary(lengthM: number, widthM: number): DesignPoint[] {
  return [
    { x: 0, y: 0 },
    { x: lengthM, y: 0 },
    { x: lengthM, y: widthM },
    { x: 0, y: widthM },
  ];
}

function normalizeCorners(raw: unknown): DesignPoint[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const points: DesignPoint[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    const x = parseLengthField(item.xM ?? item.x);
    const y = parseLengthField(item.yM ?? item.y);
    if (x === null || y === null) {
      return null;
    }
    points.push({ x, y });
  }
  if (points.length < 3) {
    return null;
  }
  const minX = Math.min(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  return points.map((point) => ({ x: point.x - minX, y: point.y - minY }));
}

function parseSides(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }
  const sides: number[] = [];
  for (const item of raw) {
    const n = parseLengthField(item);
    if (n === null || n <= 0) {
      return null;
    }
    sides.push(n);
  }
  return sides;
}

function sidesToPolygon(sides: number[]): DesignPoint[] | null {
  if (sides.length === 4) {
    const [a, b, c, d] = sides;
    if (!a || !b || !c || !d || a <= 0 || b <= 0 || c <= 0 || d <= 0) {
      return null;
    }
    const tolerance = Math.max(0.01, Math.max(...sides) * 0.02);
    if (Math.abs(a - c) > tolerance || Math.abs(b - d) > tolerance) {
      return null;
    }
    return rectangleBoundary(a, b);
  }
  if (sides.length === 6) {
    const [s0, s1, s2, s3, s4, s5] = sides;
    if (
      s0 === undefined ||
      s1 === undefined ||
      s2 === undefined ||
      s3 === undefined ||
      s4 === undefined ||
      s5 === undefined
    ) {
      return null;
    }
    const tolerance = Math.max(0.01, Math.max(...sides) * 0.02);
    if (Math.abs(s0 - (s2 + s4)) > tolerance || Math.abs(s5 - (s1 + s3)) > tolerance) {
      return null;
    }
    const cutW = s2;
    const cutH = s3;
    const L = s0;
    const W = s1 + s3;
    return [
      { x: 0, y: 0 },
      { x: L, y: 0 },
      { x: L, y: W - cutH },
      { x: L - cutW, y: W - cutH },
      { x: L - cutW, y: W },
      { x: 0, y: W },
    ];
  }
  return null;
}

function regularPolygon(sides: number, areaM2: number): DesignPoint[] | null {
  if (sides < 3 || sides > 8 || areaM2 <= 0) {
    return null;
  }
  const points: DesignPoint[] = [];
  // Build a regular polygon then scale it to the requested area.
  const rawPoints: DesignPoint[] = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = (2 * Math.PI * i) / sides;
    rawPoints.push({ x: Math.cos(angle), y: Math.sin(angle) });
  }
  const rawArea = polygonArea(rawPoints);
  if (rawArea <= 0) {
    return null;
  }
  const scale = Math.sqrt(areaM2 / rawArea);
  for (const point of rawPoints) {
    points.push({ x: (point.x + 1) * scale, y: (point.y + 1) * scale });
  }
  const minX = Math.min(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));
  return points.map((p) => ({ x: p.x - minX, y: p.y - minY }));
}

type NormalizedResult = {
  input: NormalizedFarmInput;
  errors: DesignProblem[];
  warnings: DesignWarning[];
};

function makeProblem(
  code: string,
  field: string,
  message: string,
  messageKey: string,
  params: Record<string, string | number>,
  suggestionKeys: string[],
  extra: { blockingValue?: number; limit?: number; unit?: string } = {},
): DesignProblem {
  return {
    code,
    field,
    message,
    messageKey,
    params,
    suggestions: suggestionKeys,
    suggestionKeys,
    ...extra,
  };
}

function sourceOr(
  raw: Record<string, unknown>,
  key: string,
  fallback: InputSource,
): InputSource {
  const map = isRecord(raw.sources) ? raw.sources : null;
  const given = map?.[key];
  if (given === 'measured' || given === 'assumed' || given === 'typical') {
    return given;
  }
  const unknown = Array.isArray(raw.unknownFields)
    ? raw.unknownFields.map((item) => readText(item))
    : [];
  if (unknown.includes(key)) {
    return 'assumed';
  }
  return fallback;
}

function normalizeInput(rawInput: unknown): NormalizedResult {
  const errors: DesignProblem[] = [];
  const warnings: DesignWarning[] = [];
  const raw: Record<string, unknown> = isRecord(rawInput) ? rawInput : {};
  if (!isRecord(rawInput)) {
    errors.push(
      makeProblem(
        'invalid_input',
        'input',
        'No design inputs were received. Describe the land, water and crop to calculate a design.',
        'errors.invalidInput',
        {},
        ['suggestions.checkInputs'],
      ),
    );
  }
  const landRaw: farmLandRecord = isRecord(raw.land) ? (raw.land as FarmLandInput) : {};
  const waterRaw: Record<string, unknown> = isRecord(raw.water) ? raw.water : {};
  const cropNested: Record<string, unknown> | null = isRecord(raw.crop) ? raw.crop : null;
  const soilNested: Record<string, unknown> | null = isRecord(raw.soil) ? raw.soil : null;

  // --- Land -----------------------------------------------------------------
  const shapeText = readText(landRaw.shape ?? raw.shape).toLowerCase();
  let shape: NormalizedFarmLand['shape'] = 'rectangle';
  if (/(^|[^a-z])l([^a-z]|$)|l[_-]?shape|ell|زاوية|شكل\s*ل/.test(shapeText)) {
    shape = 'l_shape';
  } else if (
    /custom|polygon|corner|irregular|مضلع|مخصص|زوايا|اضلاع|أضلاع/.test(shapeText)
  ) {
    shape = 'custom';
  }
  const shapeRough = shapeText || 'rectangle';

  const lengthUnit = readText(landRaw.lengthUnit ?? raw.lengthUnit) || undefined;
  const widthUnit = readText(landRaw.widthUnit ?? raw.widthUnit) || undefined;
  const areaUnit = readText(landRaw.areaUnit ?? raw.landAreaUnit) || undefined;

  const lengthInputRaw = landRaw.lengthM ?? raw.lengthM;
  const widthInputRaw = landRaw.widthM ?? raw.widthM;
  const parsedLength = parseLengthField(lengthInputRaw, lengthUnit);
  const parsedWidth = parseLengthField(widthInputRaw, widthUnit);
  const lengthProvided = valueProvided(lengthInputRaw);
  const widthProvided = valueProvided(widthInputRaw);
  let invalidDimensionInput = false;
  if (
    lengthProvided &&
    (parsedLength === null ||
      !Number.isFinite(parsedLength) ||
      parsedLength <= 0)
  ) {
    invalidDimensionInput = true;
  }
  if (
    widthProvided &&
    (parsedWidth === null ||
      !Number.isFinite(parsedWidth) ||
      parsedWidth <= 0)
  ) {
    invalidDimensionInput = true;
  }
  let lengthM = parsedLength ?? Number.NaN;
  let widthM = parsedWidth ?? Number.NaN;
  const areaInput =
    parseAreaField(landRaw.areaM2 ?? raw.areaM2, areaUnit) ??
    (parseNumberField(landRaw.areaDunum ?? raw.areaDunum) !== null
      ? (parseNumberField(landRaw.areaDunum ?? raw.areaDunum) as number) * 1000
      : null) ??
    (parseNumberField(landRaw.areaHectare ?? raw.areaHectare) !== null
      ? (parseNumberField(landRaw.areaHectare ?? raw.areaHectare) as number) * 10000
      : null);

  const cornersInput =
    (landRaw.corners ?? landRaw.pointsM ?? raw.corners ?? raw.pointsM) as
      | unknown
      | undefined;
  const corners = normalizeCorners(cornersInput);
  if (Array.isArray(cornersInput) && cornersInput.length > 8) {
    errors.push(
      makeProblem(
        'too_many_corners',
        'land.corners',
        'A boundary can have up to 8 corners. Simplify the shape or enter its area and rough shape.',
        'errors.tooManyCorners',
        { count: cornersInput.length, limit: 8 },
        ['suggestions.useAreaShape'],
        { blockingValue: cornersInput.length, limit: 8, unit: 'corners' },
      ),
    );
  }
  const sidesInput = parseSides(landRaw.sidesM ?? raw.sidesM);
  if (Array.isArray(landRaw.sidesM ?? raw.sidesM)) {
    const arr = (landRaw.sidesM ?? raw.sidesM) as unknown[];
    if (arr.length > 8) {
      errors.push(
        makeProblem(
          'too_many_corners',
          'land.sidesM',
          'A boundary can have up to 8 sides. Simplify the shape or enter its area.',
          'errors.tooManyCorners',
          { count: arr.length, limit: 8 },
          ['suggestions.useAreaShape'],
          { blockingValue: arr.length, limit: 8, unit: 'sides' },
        ),
      );
    }
  }

  let boundaryM: DesignPoint[] = [];
  let areaM2 = areaInput ?? Number.NaN;
  let sidesM: number[] | null = null;
  let cornersM: DesignPoint[] | null = null;

  if (corners && (shape === 'custom' || !sidesInput)) {
    cornersM = corners;
    boundaryM = corners;
    const computed = polygonArea(corners);
    if (computed > 0) {
      areaM2 = computed;
    }
    lengthM = Math.max(...corners.map((point) => point.x));
    widthM = Math.max(...corners.map((point) => point.y));
    if (!shapeText) {
      shape = 'custom';
    }
  } else if (sidesInput && (shape === 'custom' || shape === 'l_shape' || shape === 'rectangle')) {
    sidesM = sidesInput;
    const polygon = sidesToPolygon(sidesInput);
    if (polygon) {
      boundaryM = polygon;
      const computed = polygonArea(polygon);
      if (computed > 0) {
        areaM2 = computed;
      }
      lengthM = Math.max(...polygon.map((point) => point.x));
      widthM = Math.max(...polygon.map((point) => point.y));
      shape = sidesInput.length === 6 ? 'l_shape' : 'rectangle';
    } else if (
      sidesInput.length >= 3 &&
      sidesInput.length <= 8 &&
      sidesInput.length !== 4 &&
      areaInput &&
      areaInput > 0
    ) {
      const polygon2 = regularPolygon(sidesInput.length, areaInput);
      if (polygon2) {
        boundaryM = polygon2;
        areaM2 = areaInput;
        lengthM = Math.max(...polygon2.map((point) => point.x));
        widthM = Math.max(...polygon2.map((point) => point.y));
        shape = 'custom';
      }
    } else {
      errors.push(
        makeProblem(
          'invalid_land_sides',
          'land.sidesM',
          'The side lengths do not close into a rectangle or L-shape. Enter corner coordinates, a valid closed shape, or length, width or area.',
          'errors.invalidLandSides',
          {},
          ['suggestions.useAreaShape', 'suggestions.checkSides'],
        ),
      );
    }
  } else if (shape === 'l_shape') {
    if (Number.isFinite(lengthM) || Number.isFinite(widthM)) {
      const cutL = parseLengthField(landRaw.cutoutLengthM ?? raw.cutoutLengthM);
      const cutW = parseLengthField(landRaw.cutoutWidthM ?? raw.cutoutWidthM);
      const cutLValid =
        cutL !== null && Number.isFinite(cutL) && cutL > 0;
      const cutWValid =
        cutW !== null && Number.isFinite(cutW) && cutW > 0;
      const areaProvided =
        areaInput !== null && Number.isFinite(areaInput) && areaInput > 0;
      if (
        !Number.isFinite(lengthM) &&
        Number.isFinite(widthM) &&
        widthM > 0 &&
        areaProvided
      ) {
        if (cutLValid && cutWValid) {
          lengthM = (areaInput + cutL * cutW) / widthM;
        } else if (cutLValid) {
          lengthM = areaInput / widthM + cutL / 2;
        } else if (cutWValid) {
          const denominator = widthM - cutW / 2;
          lengthM =
            denominator > 0 ? areaInput / denominator : Number.NaN;
        } else {
          lengthM = areaInput / (0.75 * widthM);
        }
      }
      if (
        !Number.isFinite(widthM) &&
        Number.isFinite(lengthM) &&
        lengthM > 0 &&
        areaProvided
      ) {
        if (cutLValid && cutWValid) {
          widthM = (areaInput + cutL * cutW) / lengthM;
        } else if (cutLValid) {
          const denominator = lengthM - cutL / 2;
          widthM =
            denominator > 0 ? areaInput / denominator : Number.NaN;
        } else if (cutWValid) {
          widthM = areaInput / lengthM + cutW / 2;
        } else {
          widthM = areaInput / (0.75 * lengthM);
        }
      }
      if (Number.isFinite(lengthM) && Number.isFinite(widthM) && lengthM > 0 && widthM > 0) {
        let cl =
          cutLValid && cutL !== null && cutL < lengthM ? cutL : lengthM / 2;
        let cw =
          cutWValid && cutW !== null && cutW < widthM ? cutW : widthM / 2;
        if (areaProvided && !cutLValid && !cutWValid) {
          const outerArea = lengthM * widthM;
          const cutArea = outerArea - areaInput;
          if (cutArea >= 0 && cutArea < outerArea) {
            const candidateCl = lengthM / 2;
            const candidateCw =
              candidateCl > 0 ? cutArea / candidateCl : Number.NaN;
            if (
              Number.isFinite(candidateCw) &&
              candidateCw > 0 &&
              candidateCw < widthM
            ) {
              cl = candidateCl;
              cw = candidateCw;
            } else if (cutArea === 0) {
              cl = lengthM / 2;
              cw = 0;
            }
          }
        }
        boundaryM = [
          { x: 0, y: 0 },
          { x: lengthM, y: 0 },
          { x: lengthM, y: widthM - cw },
          { x: lengthM - cl, y: widthM - cw },
          { x: lengthM - cl, y: widthM },
          { x: 0, y: widthM },
        ];
        const computed = polygonArea(boundaryM);
        if (computed > 0) {
          areaM2 = computed;
        }
      }
    }
  }

  if (boundaryM.length === 0) {
    if (Number.isFinite(lengthM) && Number.isFinite(widthM) && lengthM > 0 && widthM > 0) {
      boundaryM = rectangleBoundary(lengthM, widthM);
      areaM2 = lengthM * widthM;
    } else if (Number.isFinite(lengthM) && lengthM > 0 && Number.isFinite(areaM2) && areaM2 > 0) {
      widthM = areaM2 / lengthM;
      boundaryM = rectangleBoundary(lengthM, widthM);
    } else if (Number.isFinite(widthM) && widthM > 0 && Number.isFinite(areaM2) && areaM2 > 0) {
      lengthM = areaM2 / widthM;
      boundaryM = rectangleBoundary(lengthM, widthM);
    } else if (Number.isFinite(areaM2) && areaM2 > 0) {
      const side = Math.sqrt(areaM2);
      lengthM = side;
      widthM = side;
      boundaryM = rectangleBoundary(lengthM, widthM);
    }
  }

  if (
    invalidDimensionInput ||
    !Number.isFinite(areaM2) ||
    areaM2 <= 0 ||
    !Number.isFinite(lengthM) ||
    !Number.isFinite(widthM) ||
    lengthM <= 0 ||
    widthM <= 0 ||
    boundaryM.length < 3
  ) {
    errors.push(
      makeProblem(
        'invalid_area',
        'land.areaM2',
        'Land size is missing or invalid. Enter positive length and width, a positive area, or 3 to 8 boundary corners.',
        'errors.invalidArea',
        {},
        ['suggestions.enterDimensions', 'suggestions.useAreaShape'],
      ),
    );
    areaM2 = Number.isFinite(areaM2) && areaM2 > 0 ? areaM2 : 1;
    lengthM = Number.isFinite(lengthM) && lengthM > 0 ? lengthM : 1;
    widthM = Number.isFinite(widthM) && widthM > 0 ? widthM : 1;
    boundaryM = rectangleBoundary(lengthM, widthM);
  }
  if (areaM2 > 100_000_000) {
    errors.push(
      makeProblem(
        'area_too_large',
        'land.areaM2',
        'This land area is too large for the planner (maximum 100,000,000 m²).',
        'errors.areaTooLarge',
        { value: areaM2, limit: 100_000_000 },
        ['suggestions.splitField'],
        { blockingValue: areaM2, limit: 100_000_000, unit: 'm²' },
      ),
    );
  }

  const land: NormalizedFarmLand = {
    shape,
    shapeRough,
    lengthM,
    widthM,
    areaM2,
    areaDunum: areaM2 / 1000,
    areaHectare: areaM2 / 10000,
    boundaryM,
    sidesM,
    cornersM,
  };

  const sources: Record<string, InputSource> = {};
  const source = (key: string, fallback: InputSource): InputSource => {
    const result = sourceOr(raw, key, fallback);
    sources[key] = result;
    return result;
  };
  sources['land.lengthM'] = sourceOr(
    raw,
    'land.lengthM',
    lengthProvided ? 'measured' : 'assumed',
  );
  sources['land.widthM'] = sourceOr(
    raw,
    'land.widthM',
    widthProvided ? 'measured' : 'assumed',
  );
  sources['land.areaM2'] = sourceOr(
    raw,
    'land.areaM2',
    areaInput !== null || (lengthProvided && widthProvided)
      ? 'measured'
      : 'assumed',
  );

  // --- Height and orientation ----------------------------------------------
  let heightDifferenceM = parseLengthField(raw.heightDifferenceM);
  let heightProvided = heightDifferenceM !== null;
  if (!heightProvided) {
    const slopePercent = parseNumberField(raw.slopePercent);
    if (slopePercent !== null) {
      heightDifferenceM = (slopePercent / 100) * land.lengthM;
      heightProvided = true;
    }
  }
  if (heightDifferenceM === null) {
    heightDifferenceM = 0;
  }
  source('heightDifferenceM', heightProvided ? 'measured' : 'assumed');

  const northRaw = raw.northAngleDeg ?? raw.northDegrees;
  const northAngleDeg = parseNumberField(northRaw);
  if (northAngleDeg !== null) {
    source('northAngleDeg', 'measured');
  }

  // --- Water source and flow -----------------------------------------------
  const waterSourceText = readText(
    raw.waterSource ?? waterRaw.source ?? waterRaw.waterSource,
  );
  const waterSource = normalizeWaterSource(waterSourceText);
  if (!waterSourceText || waterSourceText.toLowerCase() === 'unknown') {
    source('waterSource', 'assumed');
  } else {
    source('waterSource', 'measured');
  }

  const bucket = isRecord(raw.bucket) ? raw.bucket : null;
  const bucketVolumeL = parseNumberField(bucket?.volumeL ?? raw.bucketVolumeL);
  const bucketTimeS = parseNumberField(bucket?.timeS ?? raw.bucketTimeS);
  const directFlow = parseFlowField(
    raw.availableFlowM3h ??
      raw.flowM3h ??
      raw.waterFlowM3h ??
      waterRaw.availableFlowM3h ??
      waterRaw.flowM3h,
  );
  let availableFlowM3h: number | null = directFlow;
  let flowFromBucket = false;
  if (availableFlowM3h === null && bucketVolumeL !== null && bucketTimeS !== null && bucketVolumeL > 0 && bucketTimeS > 0) {
    availableFlowM3h = (bucketVolumeL / bucketTimeS) * 3.6;
    flowFromBucket = true;
  }
  if (availableFlowM3h === null || availableFlowM3h <= 0) {
    errors.push(
      makeProblem(
        'invalid_flow',
        'availableFlowM3h',
        'Available water flow is missing or must be greater than 0 m³/h. Measure it with a bucket and stopwatch or enter the supply flow.',
        'errors.invalidFlow',
        { value: availableFlowM3h ?? 0 },
        ['suggestions.measureFlow', 'suggestions.checkFlow'],
        { blockingValue: availableFlowM3h ?? 0, limit: 0, unit: 'm³/h' },
      ),
    );
    availableFlowM3h = 1;
  } else {
    source('availableFlowM3h', flowFromBucket ? 'measured' : 'measured');
  }

  const pressureBar = raw.pressureBar ?? waterRaw.pressureBar;
  const pressurePsi = raw.pressurePsi ?? waterRaw.pressurePsi;
  let waterPressureKpa: number | null =
    parsePressureField(
      raw.waterPressureKpa ?? raw.pressureKpa ?? waterRaw.pressureKpa ?? waterRaw.waterPressureKpa,
    ) ??
    (parseNumberField(pressureBar) !== null
      ? (parseNumberField(pressureBar) as number) * 100
      : null) ??
    (parseNumberField(pressurePsi) !== null
      ? (parseNumberField(pressurePsi) as number) * 6.894757293168361
      : null);
  if (waterPressureKpa !== null && waterPressureKpa < 0) {
    waterPressureKpa = null;
  }
  if (waterPressureKpa !== null) {
    source('waterPressureKpa', 'measured');
  }
  const waterDepthM = parseLengthField(
    raw.waterDepthM ?? waterRaw.depthM ?? waterRaw.waterDepthM,
  );
  const suctionRaw = parseLengthField(raw.suctionLiftM);
  const defaultSuction =
    waterSource === 'well' || waterSource === 'deep_well' ? 3 : 0;
  let suctionLiftM = suctionRaw ?? waterDepthM ?? defaultSuction;
  if (!Number.isFinite(suctionLiftM) || suctionLiftM < 0) {
    errors.push(
      makeProblem(
        'invalid_suction_lift',
        'suctionLiftM',
        'Suction lift depth cannot be negative.',
        'errors.invalidSuctionLift',
        {},
        ['suggestions.checkDepth'],
      ),
    );
    suctionLiftM = 0;
  }
  source(
    'suctionLiftM',
    suctionRaw !== null
      ? 'measured'
      : waterDepthM !== null
        ? 'measured'
        : 'assumed',
  );
  if (waterDepthM !== null) {
    source('waterDepthM', 'measured');
  }

  const qualityText = readText(
    raw.waterQuality ?? waterRaw.quality ?? waterRaw.waterQuality,
  );
  const waterQuality = normalizeWaterQuality(qualityText);
  source('waterQuality', qualityText ? 'measured' : 'assumed');
  const salinityPpm = parseNumberField(raw.salinityPpm ?? waterRaw.salinityPpm);
  if (salinityPpm !== null) {
    source('salinityPpm', 'measured');
  }

  let continuousSupplyM3PerDay = parseNumberField(
    raw.continuousSupplyM3PerDay ?? waterRaw.continuousSupplyM3PerDay,
  );
  let continuousProvided = continuousSupplyM3PerDay !== null;
  if (!continuousProvided) {
    const perHour = parseNumberField(
      raw.continuousSupplyM3h ?? waterRaw.continuousSupplyM3h,
    );
    if (perHour !== null) {
      continuousSupplyM3PerDay = perHour * 24;
      continuousProvided = true;
    }
  }
  if (continuousSupplyM3PerDay === null) {
    continuousSupplyM3PerDay = 0;
  }
  if (continuousSupplyM3PerDay < 0) {
    errors.push(
      makeProblem(
        'invalid_continuous_supply',
        'continuousSupplyM3PerDay',
        'Continuous supply cannot be negative.',
        'errors.invalidContinuousSupply',
        {},
        ['suggestions.checkFlow'],
      ),
    );
    continuousSupplyM3PerDay = 0;
  }
  source('continuousSupplyM3PerDay', continuousProvided ? 'measured' : 'assumed');

  const usesChemicals =
    readBool(raw.usesChemicals) ||
    readBool(raw.chemicalUse) ||
    readBool(raw.chemicals);
  const tankEntry = readBool(raw.tankEntry);
  const deepWell = waterSource === 'deep_well' || readBool(raw.deepWell);
  const energySourceRaw = readText(raw.energySource);
  const energySourceText = energySourceRaw.toLowerCase();
  const gridConnection =
    readBool(raw.gridConnection) ||
    detectGridConnection(energySourceRaw);
  const energySource = energySourceText || 'unspecified';

  // --- Crop, spacing, method ------------------------------------------------
  const cropRaw = readText(
    raw.cropId ??
      (typeof raw.crop === 'string' ? raw.crop : undefined) ??
      raw.cropName ??
      cropNested?.id ??
      cropNested?.cropId ??
      cropNested?.name,
  );
  const cropEntry = findCrop(cropRaw);
  const customCrop = isRecord(raw.customCrop)
    ? raw.customCrop
    : cropNested;
  const hasCustomKc =
    parseNumberField(raw.kc ?? customCrop?.kcMid ?? customCrop?.kc) !== null;
  const cropId = cropEntry?.id ?? 'custom';
  const cropName: { en: string; ar: string } = cropEntry?.name ?? {
    en: readText(customCrop?.name) || cropRaw || 'Custom crop',
    ar: readText(customCrop?.name) || cropRaw || 'محصول مخصص',
  };
  let kcFromCrop = false;
  let spacingFromCrop = false;
  let emittersFromCrop = false;
  if (!cropRaw && !hasCustomKc) {
    errors.push(
      makeProblem(
        'missing_crop',
        'cropId',
        'Choose a crop or provide its crop coefficient (Kc) and spacing.',
        'errors.missingCrop',
        {},
        ['suggestions.chooseCrop'],
      ),
    );
  } else if (cropRaw && !cropEntry && !hasCustomKc) {
    errors.push(
      makeProblem(
        'unknown_crop',
        'cropId',
        `The crop "${cropRaw}" is not in the crop table. Choose a listed crop or enter a custom Kc and spacing.`,
        'errors.unknownCrop',
        { crop: cropRaw },
        ['suggestions.chooseCrop'],
      ),
    );
  }
  if (cropEntry) {
    source('cropId', 'typical');
  } else if (cropRaw || hasCustomKc) {
    source('cropId', 'measured');
  }
  const stageRaw = readText(raw.kcStage).toLowerCase();
  const kcStage: 'early' | 'mid' | 'late' = /early|ini|بدا/.test(stageRaw)
    ? 'early'
    : /late|end|نها/.test(stageRaw)
      ? 'late'
      : 'mid';
  let kc: number;
  if (hasCustomKc) {
    kc = parseNumberField(raw.kc ?? customCrop?.kcMid ?? customCrop?.kc) as number;
    kcFromCrop = false;
    source('kc', 'measured');
  } else if (cropEntry) {
    kc =
      kcStage === 'early'
        ? cropEntry.kcEarly
        : kcStage === 'late'
          ? cropEntry.kcLate
          : cropEntry.kcMid;
    kcFromCrop = true;
    source('kc', 'typical');
  } else {
    kc = 1;
    source('kc', 'assumed');
  }
  if (!Number.isFinite(kc) || kc <= 0 || kc > 2.5) {
    errors.push(
      makeProblem(
        'invalid_kc',
        'kc',
        'The crop coefficient Kc must be between 0 and 2.5.',
        'errors.invalidKc',
        { value: Number.isFinite(kc) ? kc : 0 },
        ['suggestions.chooseCrop'],
      ),
    );
    kc = 1;
  }

  const spacingInput = parseLengthField(
    raw.spacingM ?? raw.plantSpacingM ?? customCrop?.spacingM ?? cropNested?.spacingM,
  );
  let spacingM = spacingInput ?? cropEntry?.spacingM ?? 1;
  if (spacingInput !== null) {
    spacingFromCrop = false;
    source('spacingM', 'measured');
  } else if (cropEntry) {
    spacingFromCrop = true;
    source('spacingM', 'typical');
  } else {
    source('spacingM', 'assumed');
  }
  if (!Number.isFinite(spacingM) || spacingM <= 0) {
    errors.push(
      makeProblem(
        'invalid_spacing',
        'spacingM',
        'Plant spacing must be greater than 0 m.',
        'errors.invalidSpacing',
        { value: spacingM },
        ['suggestions.checkSpacing'],
      ),
    );
    spacingM = 1;
  }
  const rowSpacingInput = parseLengthField(
    raw.rowSpacingM ?? customCrop?.rowSpacingM ?? cropNested?.rowSpacingM,
  );
  let rowSpacingM = rowSpacingInput ?? cropEntry?.rowSpacingM ?? spacingM;
  if (rowSpacingInput !== null) {
    source('rowSpacingM', 'measured');
  } else if (cropEntry) {
    source('rowSpacingM', 'typical');
  } else {
    source('rowSpacingM', 'assumed');
  }
  if (!Number.isFinite(rowSpacingM) || rowSpacingM <= 0) {
    errors.push(
      makeProblem(
        'invalid_spacing',
        'rowSpacingM',
        'Row spacing must be greater than 0 m.',
        'errors.invalidSpacing',
        { value: rowSpacingM },
        ['suggestions.checkSpacing'],
      ),
    );
    rowSpacingM = spacingM;
  }

  const soilRaw = readText(
    raw.soilTexture ??
      (typeof raw.soil === 'string' ? raw.soil : undefined) ??
      soilNested?.id ??
      soilNested?.texture ??
      soilNested?.name,
  );
  const soilEntry = findSoil(soilRaw);
  let soil = soilEntry;
  if (!soil) {
    soil = SOILS_FILE.soils.find((item) => item.id === 'loam') ?? SOILS_FILE.soils[0] ?? null;
    if (soilRaw && soil) {
      warnings.push({
        code: 'unknown_soil',
        field: 'soilTexture',
        message: `Soil "${soilRaw}" is not in the soil table; using loam typical values.`,
        messageKey: 'warnings.unknownSoil',
        params: { soil: soilRaw },
      });
    }
  }
  if (!soil) {
    errors.push(
      makeProblem(
        'no_soil_data',
        'soilTexture',
        'No soil data is available.',
        'errors.noSoilData',
        {},
        ['suggestions.checkInputs'],
      ),
    );
    soil = {
      id: 'loam',
      texture: { en: 'Loam', ar: 'طميية متوازنة' },
      infiltrationRateMmH: { min: 8, max: 25, typical: 15 },
      availableWaterMmPerM: { min: 140, max: 200, typical: 170 },
      handTest: '',
    };
  }
  source('soilTexture', soilEntry ? 'typical' : 'assumed');

  const recommended = recommendMethod({
    cropCategory: cropEntry?.category ?? null,
    soilId: soil.id,
    waterQuality,
    waterSource,
  });
  const methodText = readText(raw.method);
  const methodChoice = normalizeMethod(methodText);
  const methodNotKnown = isMethodNotKnown(methodText);
  const method: FarmMethod = methodChoice ?? recommended.method;
  if (methodText && !methodChoice && !methodNotKnown) {
    errors.push(
      makeProblem(
        'invalid_method',
        'method',
        'Choose drip, sprinkler, surface, or leave the method to the recommendation.',
        'errors.invalidMethod',
        { method: methodText },
        ['suggestions.chooseMethod'],
      ),
    );
  }
  source(
    'method',
    methodChoice && !methodNotKnown ? 'measured' : 'typical',
  );
  const efficiencyInput = parseNumberField(raw.efficiency);
  let efficiency = efficiencyInput;
  if (efficiency !== null && efficiency > 1 && efficiency <= 100) {
    efficiency /= 100;
  }
  if (efficiency === null) {
    efficiency = FARM_METHOD_EFFICIENCY[method];
    source('efficiency', 'typical');
  } else {
    source('efficiency', 'measured');
  }
  if (!Number.isFinite(efficiency) || efficiency <= 0 || efficiency > 1) {
    errors.push(
      makeProblem(
        'invalid_efficiency',
        'efficiency',
        'Irrigation efficiency must be between 0 and 1 (or 0 and 100 percent).',
        'errors.invalidEfficiency',
        { value: Number.isFinite(efficiency) ? efficiency : 0 },
        ['suggestions.chooseMethod'],
      ),
    );
    efficiency = FARM_METHOD_EFFICIENCY[method];
  }

  const emitterFlowInput = parseNumberField(
    raw.emitterFlowLph ?? waterRaw.emitterFlowLph,
  );
  const defaultEmitterFlow =
    method === 'drip' ? 4 : method === 'sprinkler' ? 100 : 200;
  const emitterFlowLph = emitterFlowInput ?? defaultEmitterFlow;
  source('emitterFlowLph', emitterFlowInput !== null ? 'measured' : 'typical');
  if (!Number.isFinite(emitterFlowLph) || emitterFlowLph <= 0) {
    errors.push(
      makeProblem(
        'invalid_emitter_flow',
        'emitterFlowLph',
        'Emitter flow must be greater than 0 litres per hour.',
        'errors.invalidEmitterFlow',
        { value: Number.isFinite(emitterFlowLph) ? emitterFlowLph : 0 },
        ['suggestions.checkEmitter'],
      ),
    );
  }
  const emittersInput = parseNumberField(
    raw.emittersPerPlant ??
      customCrop?.emittersPerPlant ??
      cropNested?.emittersPerPlant,
  );
  const emittersPerPlant =
    emittersInput ??
    cropEntry?.defaultEmittersPerPlant ??
    (method === 'drip' ? 1 : 1);
  if (emittersInput !== null) {
    source('emittersPerPlant', 'measured');
  } else if (cropEntry?.defaultEmittersPerPlant !== undefined) {
    emittersFromCrop = true;
    source('emittersPerPlant', 'typical');
  } else {
    source('emittersPerPlant', 'assumed');
  }
  if (!Number.isFinite(emittersPerPlant) || emittersPerPlant <= 0) {
    errors.push(
      makeProblem(
        'invalid_emitters_per_plant',
        'emittersPerPlant',
        'Emitters per plant must be greater than 0.',
        'errors.invalidEmittersPerPlant',
        { value: Number.isFinite(emittersPerPlant) ? emittersPerPlant : 0 },
        ['suggestions.checkEmitter'],
      ),
    );
  }

  let pressureNeededKpa =
    parsePressureField(raw.pressureNeededKpa ?? raw.emitterPressureKpa) ??
    (parseNumberField(raw.emitterPressureBar) !== null
      ? (parseNumberField(raw.emitterPressureBar) as number) * 100
      : null);
  let pressureFromDefault = false;
  if (pressureNeededKpa === null) {
    pressureNeededKpa =
      method === 'drip' ? 100 : method === 'sprinkler' ? 200 : 50;
    pressureFromDefault = true;
  }
  source('pressureNeededKpa', pressureFromDefault ? 'typical' : 'measured');
  if (!Number.isFinite(pressureNeededKpa) || pressureNeededKpa <= 0) {
    errors.push(
      makeProblem(
        'invalid_pressure',
        'pressureNeededKpa',
        'Pressure needed at the emitters must be greater than 0 kPa.',
        'errors.invalidPressure',
        { value: Number.isFinite(pressureNeededKpa) ? pressureNeededKpa : 0 },
        ['suggestions.checkEmitter'],
      ),
    );
    pressureNeededKpa = 100;
  }

  // --- Timing, ETo, storage and other assumptions --------------------------
  const hoursInput = parseNumberField(
    raw.hoursAvailablePerDay ?? raw.availableHoursPerDay,
  );
  let hoursAvailablePerDay = hoursInput ?? 12;
  source('hoursAvailablePerDay', hoursInput !== null ? 'measured' : 'assumed');
  if (!Number.isFinite(hoursAvailablePerDay) || hoursAvailablePerDay <= 0 || hoursAvailablePerDay > 24) {
    errors.push(
      makeProblem(
        'invalid_hours',
        'hoursAvailablePerDay',
        'Available hours per day must be greater than 0 and no more than 24.',
        'errors.invalidHours',
        { value: Number.isFinite(hoursAvailablePerDay) ? hoursAvailablePerDay : 0, limit: 24 },
        ['suggestions.checkHours'],
      ),
    );
    hoursAvailablePerDay = 12;
  }

  const etoExplicit = parseNumberField(raw.etoMmPerDay ?? raw.eto);
  let etoMmPerDay: number;
  let etoAssumption: NormalizedFarmInput['etoAssumption'] = 'typed';
  if (etoExplicit !== null) {
    etoMmPerDay = etoExplicit;
    etoAssumption = 'typed';
    source('etoMmPerDay', 'measured');
  } else {
    const assumptionRaw = readText(raw.etoAssumption).toLowerCase();
    let key: FarmEtoAssumption = 'mild';
    if (/(hot|dry|حار|جاف|صيف)/iu.test(assumptionRaw)) {
      key = 'hot_dry';
    } else if (/(cool|بارد|معتدل\s*بارد)/iu.test(assumptionRaw)) {
      key = 'cool';
    }
    etoMmPerDay = FARM_ETO_ASSUMPTIONS[key];
    etoAssumption = key;
    source('etoMmPerDay', 'assumed');
  }
  if (!Number.isFinite(etoMmPerDay) || etoMmPerDay <= 0 || etoMmPerDay > 30) {
    errors.push(
      makeProblem(
        'invalid_eto',
        'etoMmPerDay',
        'Local ETo must be greater than 0 and no more than 30 mm per day.',
        'errors.invalidEto',
        { value: Number.isFinite(etoMmPerDay) ? etoMmPerDay : 0, limit: 30 },
        ['suggestions.checkEto'],
      ),
    );
    etoMmPerDay = 5;
  }

  const reserveInput = parseNumberField(raw.storageReserveDays ?? raw.reserveDays);
  let storageReserveDays = reserveInput ?? 1;
  source('storageReserveDays', reserveInput !== null ? 'measured' : 'assumed');
  if (!Number.isFinite(storageReserveDays) || storageReserveDays < 0) {
    errors.push(
      makeProblem(
        'invalid_reserve_days',
        'storageReserveDays',
        'Storage reserve days cannot be negative.',
        'errors.invalidReserveDays',
        { value: storageReserveDays },
        ['suggestions.checkReserve'],
      ),
    );
    storageReserveDays = 1;
  }

  const filterLossInput = parseNumberField(raw.filterLossM);
  let filterLossM = filterLossInput ?? DEFAULT_FILTER_LOSS_M;
  source('filterLossM', filterLossInput !== null ? 'measured' : 'typical');
  if (!Number.isFinite(filterLossM) || filterLossM < 0) {
    errors.push(
      makeProblem(
        'invalid_filter_loss',
        'filterLossM',
        'Filter loss cannot be negative.',
        'errors.invalidFilterLoss',
        { value: filterLossM },
        ['suggestions.checkInputs'],
      ),
    );
    filterLossM = DEFAULT_FILTER_LOSS_M;
  }
  const pumpEffInput = parseNumberField(raw.pumpEfficiency);
  let pumpEfficiency = pumpEffInput ?? DEFAULT_PUMP_EFFICIENCY;
  if (pumpEfficiency > 1 && pumpEfficiency <= 100) {
    pumpEfficiency /= 100;
  }
  source('pumpEfficiency', pumpEffInput !== null ? 'measured' : 'typical');
  if (!Number.isFinite(pumpEfficiency) || pumpEfficiency <= 0 || pumpEfficiency > 1) {
    errors.push(
      makeProblem(
        'invalid_pump_efficiency',
        'pumpEfficiency',
        'Pump efficiency must be between 0 and 1 (or 0 and 100 percent).',
        'errors.invalidPumpEfficiency',
        { value: Number.isFinite(pumpEfficiency) ? pumpEfficiency : 0 },
        ['suggestions.checkInputs'],
      ),
    );
    pumpEfficiency = DEFAULT_PUMP_EFFICIENCY;
  }

  const mainLengthInput = parseLengthField(raw.mainLengthM);
  let mainLengthM = mainLengthInput ?? 30;
  source('mainLengthM', mainLengthInput !== null ? 'measured' : 'assumed');
  if (!Number.isFinite(mainLengthM) || mainLengthM < 0) {
    errors.push(
      makeProblem(
        'invalid_main_length',
        'mainLengthM',
        'Main pipe length cannot be negative.',
        'errors.invalidMainLength',
        { value: mainLengthM },
        ['suggestions.checkInputs'],
      ),
    );
    mainLengthM = 30;
  }
  const submainLengthM = parseLengthField(raw.submainLengthM);
  if (submainLengthM !== null) {
    source('submainLengthM', 'measured');
  }
  const lateralLengthM = parseLengthField(raw.lateralLengthM);
  if (lateralLengthM !== null) {
    source('lateralLengthM', 'measured');
  }

  const explicitPlants = parseNumberField(raw.plants);
  let plants = 0;
  if (explicitPlants !== null && explicitPlants > 0) {
    plants = Math.round(explicitPlants);
    source('plants', 'measured');
  } else {
    const rowCount = Math.max(1, Math.floor(widthM / rowSpacingM + 1e-9));
    const plantsPerRow = Math.max(1, Math.floor(lengthM / spacingM + 1e-9));
    plants =
      shape === 'rectangle'
        ? rowCount * plantsPerRow
        : Math.max(1, Math.floor(areaM2 / (spacingM * rowSpacingM) + 1e-9));
  }

  void kcFromCrop;
  void spacingFromCrop;
  void emittersFromCrop;

  return {
    input: {
      land,
      heightDifferenceM,
      northAngleDeg,
      waterSource,
      availableFlowM3h,
      waterPressureKpa,
      waterDepthM,
      suctionLiftM,
      waterQuality,
      salinityPpm,
      continuousSupplyM3PerDay,
      cropId,
      cropName,
      kcStage,
      kc,
      spacingM,
      rowSpacingM,
      plants,
      emittersPerPlant,
      emitterFlowLph,
      pressureNeededKpa,
      method,
      recommendedMethod: recommended.method,
      efficiency,
      soilTexture: soil.id,
      soilInfiltrationMmH: soil.infiltrationRateMmH.typical,
      soilAvailableWaterMmPerM: soil.availableWaterMmPerM.typical,
      hoursAvailablePerDay,
      etoMmPerDay,
      etoAssumption,
      storageReserveDays,
      filterLossM,
      pumpEfficiency,
      mainLengthM,
      submainLengthM,
      lateralLengthM,
      usesChemicals,
      tankEntry,
      deepWell,
      gridConnection,
      energySource,
      sources,
      unknownFields: Array.isArray(raw.unknownFields)
        ? raw.unknownFields.map((item) => readText(item)).filter(Boolean)
        : [],
      raw,
    },
    errors,
    warnings,
  };
}

type farmLandRecord = FarmLandInput;

function buildAssumptions(input: NormalizedFarmInput): DesignAssumption[] {
  const s = (key: string, fallback: InputSource): InputSource =>
    input.sources[key] ?? fallback;
  return [
    {
      key: 'land.areaM2',
      labelKey: 'assumptions.landArea',
      value: input.land.areaM2,
      unit: 'm²',
      source: s('land.areaM2', 'measured'),
    },
    {
      key: 'land.lengthM',
      labelKey: 'assumptions.landLength',
      value: input.land.lengthM,
      unit: 'm',
      source: s('land.lengthM', 'measured'),
    },
    {
      key: 'land.widthM',
      labelKey: 'assumptions.landWidth',
      value: input.land.widthM,
      unit: 'm',
      source: s('land.widthM', 'measured'),
    },
    {
      key: 'heightDifferenceM',
      labelKey: 'assumptions.heightDifference',
      value: input.heightDifferenceM,
      unit: 'm',
      source: s('heightDifferenceM', 'assumed'),
    },
    {
      key: 'waterSource',
      labelKey: 'assumptions.waterSource',
      value: input.waterSource,
      unit: '',
      source: s('waterSource', 'assumed'),
    },
    {
      key: 'availableFlowM3h',
      labelKey: 'assumptions.availableFlow',
      value: input.availableFlowM3h,
      unit: 'm³/h',
      source: s('availableFlowM3h', 'measured'),
    },
    {
      key: 'suctionLiftM',
      labelKey: 'assumptions.suctionLift',
      value: input.suctionLiftM,
      unit: 'm',
      source: s('suctionLiftM', 'assumed'),
    },
    {
      key: 'waterQuality',
      labelKey: 'assumptions.waterQuality',
      value: input.waterQuality,
      unit: '',
      source: s('waterQuality', 'assumed'),
    },
    {
      key: 'cropId',
      labelKey: 'assumptions.crop',
      value: `${input.cropName.en} (${input.cropId})`,
      unit: '',
      source: s('cropId', 'typical'),
    },
    {
      key: 'kc',
      labelKey: 'assumptions.kc',
      value: input.kc,
      unit: '',
      source: s('kc', 'typical'),
    },
    {
      key: 'spacingM',
      labelKey: 'assumptions.spacing',
      value: input.spacingM,
      unit: 'm',
      source: s('spacingM', 'typical'),
    },
    {
      key: 'rowSpacingM',
      labelKey: 'assumptions.rowSpacing',
      value: input.rowSpacingM,
      unit: 'm',
      source: s('rowSpacingM', 'typical'),
    },
    {
      key: 'soilTexture',
      labelKey: 'assumptions.soil',
      value: input.soilTexture,
      unit: '',
      source: s('soilTexture', 'typical'),
    },
    {
      key: 'soilInfiltrationMmH',
      labelKey: 'assumptions.infiltration',
      value: input.soilInfiltrationMmH,
      unit: 'mm/h',
      source: 'typical',
    },
    {
      key: 'soilAvailableWaterMmPerM',
      labelKey: 'assumptions.availableWater',
      value: input.soilAvailableWaterMmPerM,
      unit: 'mm/m',
      source: 'typical',
    },
    {
      key: 'method',
      labelKey: 'assumptions.method',
      value: input.method,
      unit: '',
      source: s('method', 'typical'),
    },
    {
      key: 'efficiency',
      labelKey: 'assumptions.efficiency',
      value: input.efficiency,
      unit: '',
      source: s('efficiency', 'typical'),
    },
    {
      key: 'emitterFlowLph',
      labelKey: 'assumptions.emitterFlow',
      value: input.emitterFlowLph,
      unit: 'L/h',
      source: s('emitterFlowLph', 'typical'),
    },
    {
      key: 'emittersPerPlant',
      labelKey: 'assumptions.emittersPerPlant',
      value: input.emittersPerPlant,
      unit: '',
      source: s('emittersPerPlant', 'typical'),
    },
    {
      key: 'pressureNeededKpa',
      labelKey: 'assumptions.emitterPressure',
      value: input.pressureNeededKpa,
      unit: 'kPa',
      source: s('pressureNeededKpa', 'typical'),
    },
    {
      key: 'hoursAvailablePerDay',
      labelKey: 'assumptions.hoursAvailable',
      value: input.hoursAvailablePerDay,
      unit: 'h/day',
      source: s('hoursAvailablePerDay', 'assumed'),
    },
    {
      key: 'etoMmPerDay',
      labelKey: 'assumptions.eto',
      value: input.etoMmPerDay,
      unit: 'mm/day',
      source: s('etoMmPerDay', 'assumed'),
    },
    {
      key: 'storageReserveDays',
      labelKey: 'assumptions.reserveDays',
      value: input.storageReserveDays,
      unit: 'day',
      source: s('storageReserveDays', 'assumed'),
    },
    {
      key: 'continuousSupplyM3PerDay',
      labelKey: 'assumptions.continuousSupply',
      value: input.continuousSupplyM3PerDay,
      unit: 'm³/day',
      source: s('continuousSupplyM3PerDay', 'assumed'),
    },
    {
      key: 'filterLossM',
      labelKey: 'assumptions.filterLoss',
      value: input.filterLossM,
      unit: 'm',
      source: s('filterLossM', 'typical'),
    },
    {
      key: 'pumpEfficiency',
      labelKey: 'assumptions.pumpEfficiency',
      value: input.pumpEfficiency,
      unit: '',
      source: s('pumpEfficiency', 'typical'),
    },
    {
      key: 'mainLengthM',
      labelKey: 'assumptions.mainLength',
      value: input.mainLengthM,
      unit: 'm',
      source: s('mainLengthM', 'assumed'),
    },
  ];
}

function failureResult(
  raw: Record<string, unknown>,
  errors: DesignProblem[],
  warnings: DesignWarning[],
  assumptions: DesignAssumption[] = [],
  formulas: DesignFormula[] = [],
  partialInputs: Partial<NormalizedFarmInput> = {},
): FarmDesignFailure {
  return {
    ok: false,
    feasible: false,
    trust: FARM_TRUST,
    preliminary: true,
    requiresEngineerReview: true,
    schemaVersion: FARM_DESIGN_SCHEMA_VERSION,
    notice: NOTICE,
    inputs: { ...partialInputs, raw },
    errors,
    problems: errors,
    warnings,
    assumptions,
    formulas,
  };
}

function chooseFilter(input: NormalizedFarmInput): FilterSelection {
  const dirty = input.waterSource === 'pond' || input.waterSource === 'canal';
  if (dirty) {
    return {
      type: 'sand',
      typeKey: 'filter.types.sand',
      ratingKey: 'filter.ratings.sand',
      micron: null,
      mesh: null,
      secondary: input.method === 'drip' ? 'disc_130_micron' : null,
      reasonKey: 'filter.reasons.sand',
      noteKey: 'filter.notes.sand',
      sourceDependent: true,
    };
  }
  if (input.method === 'drip') {
    return {
      type: 'disc',
      typeKey: 'filter.types.disc',
      ratingKey: 'filter.ratings.disc130',
      micron: 130,
      mesh: '120 mesh',
      secondary: null,
      reasonKey: 'filter.reasons.drip',
      noteKey: 'filter.notes.drip',
      sourceDependent: true,
    };
  }
  if (input.method === 'sprinkler') {
    return {
      type: 'screen',
      typeKey: 'filter.types.screen',
      ratingKey: 'filter.ratings.screen40',
      micron: 400,
      mesh: '40 mesh',
      secondary: null,
      reasonKey: 'filter.reasons.sprinkler',
      noteKey: 'filter.notes.screen',
      sourceDependent: true,
    };
  }
  return {
    type: 'screen',
    typeKey: 'filter.types.screen',
    ratingKey: 'filter.ratings.screen30',
    micron: 600,
    mesh: '30 mesh',
    secondary: null,
    reasonKey: 'filter.reasons.surface',
    noteKey: 'filter.notes.screen',
    sourceDependent: true,
  };
}

function makePipeSelection(params: {
  role: PipeSelection['role'];
  pipe: {
    id: string;
    material: string;
    outsideDiameterMm: number;
    insideDiameterMm: number;
    pressureClass: string;
    supplyLengthM: number;
    supplyUnit: string;
    note: string;
  };
  flowM3h: number;
  lengthM: number;
  headLossM: number;
  fullHeadLossM: number;
  multipleOutletFactor: number;
  lossLimitM: number | null;
  withinLimits: boolean;
  c: number;
}): PipeSelection {
  const velocityMs = pipeVelocity({
    flowM3h: params.flowM3h,
    diameterMm: params.pipe.insideDiameterMm,
  });
  const vStatus = assessVelocity(velocityMs);
  return {
    role: params.role,
    pipeId: params.pipe.id,
    material: params.pipe.material,
    outsideDiameterMm: params.pipe.outsideDiameterMm,
    insideDiameterMm: params.pipe.insideDiameterMm,
    pressureClass: params.pipe.pressureClass,
    supplyLengthM: params.pipe.supplyLengthM,
    supplyUnit: params.pipe.supplyUnit,
    flowM3h: params.flowM3h,
    flowM3s: m3hToM3s(params.flowM3h),
    lengthM: params.lengthM,
    velocityMs,
    velocityStatus: vStatus.status,
    headLossM: params.headLossM,
    fullHeadLossM: params.fullHeadLossM,
    multipleOutletFactor: params.multipleOutletFactor,
    lossLimitM: params.lossLimitM,
    withinLimits: params.withinLimits,
    hazenWilliamsC: params.c,
    note: params.pipe.note,
  };
}

function buildSafetySummary(
  input: Pick<
    NormalizedFarmInput,
    'deepWell' | 'tankEntry' | 'waterSource' | 'gridConnection' | 'usesChemicals'
  >,
): FarmSafetySummary {
  const flags: string[] = [];
  const parts: string[] = [];
  if (input.deepWell) {
    flags.push('deep_well');
    parts.push('deep water well borehole');
  }
  if (input.tankEntry) {
    flags.push('tank_entry');
    parts.push('inside the tank water tank confined space');
  }
  if (input.gridConnection) {
    flags.push('grid_connection');
    parts.push('grid connection connect to the grid');
  }
  if (input.usesChemicals) {
    flags.push('chemicals');
    parts.push('pesticide chemical spray');
  }
  return {
    flags,
    extraRiskText: parts.join('. '),
    requiresProfessional: flags.length > 0,
  };
}

export function farmSafetySummaryFromRaw(rawInput: unknown): FarmSafetySummary {
  const raw = isRecord(rawInput) ? rawInput : {};
  const waterRaw = isRecord(raw.water) ? raw.water : {};
  const waterSourceText = readText(
    raw.waterSource ?? waterRaw.source ?? waterRaw.waterSource,
  );
  const waterSource = normalizeWaterSource(waterSourceText);
  const deepWell = waterSource === 'deep_well' || readBool(raw.deepWell);
  const tankEntry = readBool(raw.tankEntry);
  const gridConnection =
    readBool(raw.gridConnection) || detectGridConnection(raw.energySource);
  const usesChemicals =
    readBool(raw.usesChemicals) ||
    readBool(raw.chemicalUse) ||
    readBool(raw.chemicals);
  return buildSafetySummary({
    deepWell,
    tankEntry,
    waterSource,
    gridConnection,
    usesChemicals,
  });
}

export function calculateDesign(inputs: FarmDesignInput | Record<string, unknown>): FarmDesignResult {
  const normalized = normalizeInput(inputs);
  const assumptions = buildAssumptions(normalized.input);
  if (normalized.errors.length > 0) {
    return failureResult(
      normalized.input.raw,
      normalized.errors,
      normalized.warnings,
      assumptions,
      [],
      normalized.input,
    );
  }
  const input = normalized.input;
  const errors: DesignProblem[] = [];
  const warnings: DesignWarning[] = [...normalized.warnings];
  const formulas: DesignFormula[] = [];

  // Crop water requirement.
  const cropWater = cropWaterRequirement({
    etoMmPerDay: input.etoMmPerDay,
    kc: input.kc,
    areaM2: input.land.areaM2,
    method: input.method,
    efficiency: input.efficiency,
  });
  if (!Number.isFinite(cropWater.dailyVolumeM3) || cropWater.dailyVolumeM3 < 0) {
    errors.push(
      makeProblem(
        'invalid_crop_water',
        'cropId',
        'The crop water requirement could not be calculated from the given ETo, Kc and area.',
        'errors.invalidCropWater',
        {},
        ['suggestions.checkInputs'],
      ),
    );
  }
  formulas.push({
    key: 'etc',
    labelKey: 'formulas.etc',
    value: cropWater.etcMm,
    unit: 'mm/day',
    inputs: { etoMmPerDay: input.etoMmPerDay, kc: input.kc },
  });
  formulas.push({
    key: 'grossWater',
    labelKey: 'formulas.grossWater',
    value: cropWater.grossMm,
    unit: 'mm/day',
    inputs: { etcMm: cropWater.etcMm, efficiency: cropWater.efficiency },
  });
  formulas.push({
    key: 'dailyVolume',
    labelKey: 'formulas.dailyVolume',
    value: cropWater.dailyVolumeM3,
    unit: 'm³/day',
    inputs: { grossMm: cropWater.grossMm, areaM2: input.land.areaM2 },
  });

  const emitterCount = Math.max(
    1,
    Math.round(input.plants * input.emittersPerPlant),
  );
  const flowPerPlantLph = input.emitterFlowLph * input.emittersPerPlant;
  const totalFlowM3h = totalEmitterFlowM3h(emitterCount, input.emitterFlowLph);
  if (!Number.isFinite(totalFlowM3h) || totalFlowM3h <= 0) {
    errors.push(
      makeProblem(
        'invalid_emitter_flow',
        'emitterFlowLph',
        'The total emitter flow is zero or invalid. Check emitter flow and emitters per plant.',
        'errors.invalidEmitterFlow',
        { value: input.emitterFlowLph },
        ['suggestions.checkEmitter'],
      ),
    );
  }
  formulas.push({
    key: 'emitterCount',
    labelKey: 'formulas.emitterCount',
    value: emitterCount,
    unit: 'piece',
    inputs: {
      plants: input.plants,
      emittersPerPlant: input.emittersPerPlant,
    },
  });
  formulas.push({
    key: 'totalFlow',
    labelKey: 'formulas.totalFlow',
    value: totalFlowM3h,
    unit: 'm³/h',
    inputs: { emitterCount, emitterFlowLph: input.emitterFlowLph },
  });

  const calculatedZoneCount = zonesNeeded(totalFlowM3h, input.availableFlowM3h);
  const zoneCount =
    Number.isFinite(calculatedZoneCount) && calculatedZoneCount >= 1
      ? calculatedZoneCount
      : 1;
  if (Number.isFinite(calculatedZoneCount) && calculatedZoneCount > 500) {
    errors.push(
      makeProblem(
        'too_many_zones',
        'availableFlowM3h',
        `The available flow (${input.availableFlowM3h} m³/h) is too small for this field: it would need ${calculatedZoneCount} zones (maximum 500). Increase the flow to at least ${(totalFlowM3h / 500).toFixed(3)} m³/h or split the field into smaller parts.`,
        'errors.tooManyZones',
        {
          availableFlowM3h: input.availableFlowM3h,
          zones: calculatedZoneCount,
          minFlowM3h: totalFlowM3h / 500,
        },
        ['suggestions.increaseFlow', 'suggestions.splitField'],
        {
          blockingValue: input.availableFlowM3h,
          limit: totalFlowM3h / 500,
          unit: 'm³/h',
        },
      ),
    );
    return failureResult(input.raw, errors, warnings, assumptions, formulas, input);
  }
  const estimatedRows = Math.max(
    1,
    Math.floor(input.land.widthM / input.rowSpacingM + 1e-9),
  );
  const estimatedLaterals = estimatedRows * zoneCount;
  if (estimatedLaterals > 20_000) {
    errors.push(
      makeProblem(
        'too_many_laterals',
        'rowSpacingM',
        `This field needs ${estimatedLaterals} laterals (maximum 20,000). Increase the row spacing or split the field into smaller parts.`,
        'errors.tooManyLaterals',
        { laterals: estimatedLaterals, limit: 20_000 },
        ['suggestions.checkSpacing', 'suggestions.splitField'],
        {
          blockingValue: estimatedLaterals,
          limit: 20_000,
          unit: 'piece',
        },
      ),
    );
    return failureResult(input.raw, errors, warnings, assumptions, formulas, input);
  }
  const plan = computeFieldPlan({
    land: input.land,
    spacingM: input.spacingM,
    rowSpacingM: input.rowSpacingM,
    zoneCount,
    emitterCount,
    emitterFlowLph: input.emitterFlowLph,
    plants: input.plants,
    lateralLengthM: input.lateralLengthM,
    submainLengthM: input.submainLengthM,
  });
  const flowPerZoneM3h = totalFlowM3h / zoneCount;
  const hours = operatingHours({
    dailyVolumeM3: cropWater.dailyVolumeM3,
    totalEmitterFlowM3h: totalFlowM3h,
    availableFlowM3h: input.availableFlowM3h,
    availableHoursPerDay: input.hoursAvailablePerDay,
    zoneCount,
    zoneFlowsM3h: plan.zones.map((zone) => zone.flowM3h),
  });
  formulas.push({
    key: 'zones',
    labelKey: 'formulas.zones',
    value: zoneCount,
    unit: 'zone',
    inputs: {
      totalFlowM3h,
      availableFlowM3h: input.availableFlowM3h,
    },
  });
  formulas.push({
    key: 'hours',
    labelKey: 'formulas.hours',
    value: hours.totalHoursAllZones,
    unit: 'h/day',
    inputs: {
      dailyVolumeM3: cropWater.dailyVolumeM3,
      totalFlowM3h,
      zoneCount,
    },
  });

  if (!hours.fitsAvailableHours) {
    errors.push(
      makeProblem(
        'hours_exceeded',
        'hoursAvailablePerDay',
        `Water needed (${cropWater.dailyVolumeM3.toFixed(2)} m³/day) needs ${hours.totalHoursAllZones.toFixed(2)} hours with ${zoneCount} zone(s), more than the ${input.hoursAvailablePerDay} hours available per day. Increase daily hours to at least ${hours.totalHoursAllZones.toFixed(2)}, reduce the planted area, or choose a more efficient method.`,
        'errors.hoursExceeded',
        {
          hoursNeeded: hours.totalHoursAllZones,
          hoursAvailable: input.hoursAvailablePerDay,
          dailyVolumeM3: cropWater.dailyVolumeM3,
          zones: zoneCount,
        },
        [
          'suggestions.increaseHours',
          'suggestions.reduceArea',
          'suggestions.chooseEfficientMethod',
        ],
        {
          blockingValue: hours.totalHoursAllZones,
          limit: input.hoursAvailablePerDay,
          unit: 'h/day',
        },
      ),
    );
  }

  const storage = storageRequirement({
    dailyVolumeM3: cropWater.dailyVolumeM3,
    reserveDays: input.storageReserveDays,
    continuousSupplyM3PerDay: input.continuousSupplyM3PerDay,
  });
  formulas.push({
    key: 'storage',
    labelKey: 'formulas.storage',
    value: storage.storageVolumeM3,
    unit: 'm³',
    inputs: {
      dailyVolumeM3: cropWater.dailyVolumeM3,
      reserveDays: input.storageReserveDays,
      continuousSupplyM3PerDay: input.continuousSupplyM3PerDay,
    },
  });

  const emitterPressureHeadM = kpaToMetersHead(input.pressureNeededKpa);
  const lateralLengthM = plan.lateralLengthM;
  const lateralFlowM3h =
    plan.lateralCount > 0 ? totalFlowM3h / plan.lateralCount : totalFlowM3h;
  const emittersPerLateral = Math.max(
    1,
    Math.round(emitterCount / Math.max(1, plan.lateralCount)),
  );
  const lateralF = christiansenF(emittersPerLateral);
  const lateralLossLimitM = 0.2 * emitterPressureHeadM;
  const lateralSelection = selectPipeForDuty(lateralFlowM3h, {
    material: 'PE',
    maxVelocityMs: 1.5,
    lengthM: lateralLengthM,
    c: getHazenWilliamsC('PE'),
    headLossLimitM: lateralLossLimitM,
    multipleOutletFactor: lateralF,
  });
  let lateralPipe: PipeSelection | null = null;
  if (!lateralSelection) {
    errors.push(
      makeProblem(
        'no_lateral_pipe',
        'pipes.lateral',
        `No listed pipe keeps the lateral velocity at or below 1.5 m/s and loss within 20% of emitter pressure (${lateralLossLimitM.toFixed(2)} m) for ${lateralFlowM3h.toFixed(3)} m³/h over ${lateralLengthM.toFixed(1)} m.`,
        'errors.noLateralPipe',
        {
          flowM3h: lateralFlowM3h,
          lengthM: lateralLengthM,
          lossLimitM: lateralLossLimitM,
          maxVelocityMs: 1.5,
        },
        [
          'suggestions.splitLaterals',
          'suggestions.reduceEmitterFlow',
          'suggestions.increaseEmitterPressure',
        ],
        {
          blockingValue: lateralFlowM3h,
          limit: 1.5,
          unit: 'm³/h',
        },
      ),
    );
  } else {
    lateralPipe = makePipeSelection({
      role: 'lateral',
      pipe: lateralSelection.pipe,
      flowM3h: lateralFlowM3h,
      lengthM: lateralLengthM,
      headLossM: lateralSelection.headLossM,
      fullHeadLossM: lateralSelection.fullHeadLossM,
      multipleOutletFactor: lateralF,
      lossLimitM: lateralLossLimitM,
      withinLimits: true,
      c: getHazenWilliamsC('PE'),
    });
  }

  // Main and submain selection. Both must keep velocity at or below 1.5 m/s
  // and each friction loss at or below 10% of total head.
  const submainLengthPerZone = plan.submainLengthM;
  const selectDistributionPipes = (): {
    main: PipeSelection | null;
    submain: PipeSelection | null;
    mainProblem: DesignProblem | null;
    submainProblem: DesignProblem | null;
  } => {
    const baseHead =
      input.heightDifferenceM +
      input.suctionLiftM +
      input.filterLossM +
      emitterPressureHeadM;
    const pipes = FARM_PIPE_CATALOG.filter(
      (pipe) => pipe.material.toUpperCase() === 'PE' && pipe.insideDiameterMm > 0,
    ).sort((a, b) => a.insideDiameterMm - b.insideDiameterMm);
    const c = getHazenWilliamsC('PE');
    let submainIndex = 0;
    let mainIndex = -1;
    const headFor = (mainLoss: number, submainLoss: number) =>
      baseHead +
      (mainLoss + submainLoss) * DEFAULT_FITTINGS_FACTOR;
    const submainLossFor = (index: number) => {
      const pipe = pipes[index];
      if (!pipe) {
        return Number.NaN;
      }
      return hazenWilliamsHeadLoss({
        lengthM: submainLengthPerZone,
        flowM3h: flowPerZoneM3h,
        diameterMm: pipe.insideDiameterMm,
        c,
      });
    };
    const mainLossFor = (index: number) => {
      const pipe = pipes[index];
      if (!pipe) {
        return Number.NaN;
      }
      return hazenWilliamsHeadLoss({
        lengthM: input.mainLengthM,
        flowM3h: flowPerZoneM3h,
        diameterMm: pipe.insideDiameterMm,
        c,
      });
    };
    for (let iter = 0; iter < 40; iter += 1) {
      let chosenMain = -1;
      for (let index = 0; index < pipes.length; index += 1) {
        const pipe = pipes[index];
        if (!pipe) {
          continue;
        }
        const velocityMs = pipeVelocity({
          flowM3h: flowPerZoneM3h,
          diameterMm: pipe.insideDiameterMm,
        });
        if (!Number.isFinite(velocityMs) || velocityMs > 1.5 + 1e-9) {
          continue;
        }
        const mainLoss = mainLossFor(index);
        const subLoss = submainLossFor(submainIndex);
        const total = headFor(mainLoss, subLoss);
        if (total > 0 && mainLoss <= 0.1 * total + 1e-9) {
          chosenMain = index;
          break;
        }
      }
      if (chosenMain < 0) {
        break;
      }
      let chosenSub = -1;
      for (let index = 0; index < pipes.length; index += 1) {
        const pipe = pipes[index];
        if (!pipe) {
          continue;
        }
        const velocityMs = pipeVelocity({
          flowM3h: flowPerZoneM3h,
          diameterMm: pipe.insideDiameterMm,
        });
        if (!Number.isFinite(velocityMs) || velocityMs > 1.5 + 1e-9) {
          continue;
        }
        const subLoss = submainLossFor(index);
        const mainLoss = mainLossFor(chosenMain);
        const total = headFor(mainLoss, subLoss);
        if (total > 0 && subLoss <= 0.1 * total + 1e-9) {
          chosenSub = index;
          break;
        }
      }
      if (chosenSub < 0) {
        break;
      }
      if (chosenMain === mainIndex && chosenSub === submainIndex) {
        break;
      }
      mainIndex = chosenMain;
      submainIndex = chosenSub;
    }
    if (mainIndex < 0) {
      return {
        main: null,
        submain: null,
        mainProblem: makeProblem(
          'no_main_pipe',
          'pipes.main',
          `No listed pipe keeps the main velocity at or below 1.5 m/s and main loss at or below 10% of total head for ${flowPerZoneM3h.toFixed(3)} m³/h over ${input.mainLengthM.toFixed(1)} m.`,
          'errors.noMainPipe',
          {
            flowM3h: flowPerZoneM3h,
            lengthM: input.mainLengthM,
            maxVelocityMs: 1.5,
            lossPercent: 10,
          },
          [
            'suggestions.useMoreZones',
            'suggestions.reduceFlow',
            'suggestions.checkPipeTable',
          ],
          {
            blockingValue: flowPerZoneM3h,
            limit: 1.5,
            unit: 'm³/h',
          },
        ),
        submainProblem: null,
      };
    }
    const mainPipeEntry = pipes[mainIndex];
    const subPipeEntry = pipes[submainIndex];
    if (!mainPipeEntry || !subPipeEntry) {
      return {
        main: null,
        submain: null,
        mainProblem: makeProblem(
          'no_main_pipe',
          'pipes.main',
          'No suitable main pipe was found in the pipe table.',
          'errors.noMainPipe',
          { flowM3h: flowPerZoneM3h, lengthM: input.mainLengthM },
          ['suggestions.checkPipeTable'],
        ),
        submainProblem: null,
      };
    }
    const mainLoss = mainLossFor(mainIndex);
    const subLoss = submainLossFor(submainIndex);
    const totalHead = headFor(mainLoss, subLoss);
    if (totalHead <= 0) {
      return {
        main: null,
        submain: null,
        mainProblem: makeProblem(
          'non_positive_head',
          'heightDifferenceM',
          'The total head is zero or negative. Check the height difference and suction lift.',
          'errors.nonPositiveHead',
          { totalHeadM: totalHead },
          ['suggestions.checkHeights'],
        ),
        submainProblem: null,
      };
    }
    const mainSelection = makePipeSelection({
      role: 'main',
      pipe: mainPipeEntry,
      flowM3h: flowPerZoneM3h,
      lengthM: input.mainLengthM,
      headLossM: mainLoss,
      fullHeadLossM: mainLoss,
      multipleOutletFactor: 1,
      lossLimitM: 0.1 * totalHead,
      withinLimits: mainLoss <= 0.1 * totalHead + 1e-9,
      c,
    });
    const submainSelection = makePipeSelection({
      role: 'submain',
      pipe: subPipeEntry,
      flowM3h: flowPerZoneM3h,
      lengthM: submainLengthPerZone,
      headLossM: subLoss,
      fullHeadLossM: subLoss,
      multipleOutletFactor: 1,
      lossLimitM: 0.1 * totalHead,
      withinLimits: subLoss <= 0.1 * totalHead + 1e-9,
      c,
    });
    return {
      main: mainSelection,
      submain: submainSelection,
      mainProblem: null,
      submainProblem: null,
    };
  };

  const distribution = selectDistributionPipes();
  if (distribution.mainProblem) {
    errors.push(distribution.mainProblem);
  }
  if (distribution.submainProblem) {
    errors.push(distribution.submainProblem);
  }

  const filter = chooseFilter(input);

  if (errors.length > 0 || !lateralPipe || !distribution.main || !distribution.submain) {
    return failureResult(
      input.raw,
      errors,
      warnings,
      assumptions,
      formulas,
      input,
    );
  }

  const mainPipe = distribution.main;
  const submainPipe = distribution.submain;

  const headBreakdown = totalHeadBreakdown({
    heightDifferenceM: input.heightDifferenceM,
    suctionLiftM: input.suctionLiftM,
    mainFrictionM: mainPipe.headLossM,
    submainFrictionM: submainPipe.headLossM,
    fittingsFactor: DEFAULT_FITTINGS_FACTOR,
    filterLossM: input.filterLossM,
    emitterPressureHeadM,
  });
  if (!Number.isFinite(headBreakdown.totalHeadM) || headBreakdown.totalHeadM <= 0) {
    errors.push(
      makeProblem(
        'non_positive_head',
        'heightDifferenceM',
        'The total head is zero or negative. Check the height difference and suction lift.',
        'errors.nonPositiveHead',
        { totalHeadM: headBreakdown.totalHeadM },
        ['suggestions.checkHeights'],
      ),
    );
    return failureResult(input.raw, errors, warnings, assumptions, formulas, input);
  }
  const hydraulicKw = hydraulicPowerKw({
    flowM3h: flowPerZoneM3h,
    headM: headBreakdown.totalHeadM,
  });
  const shaftKw = shaftPowerKw(hydraulicKw, input.pumpEfficiency);
  const motorKw = recommendedMotorKw(shaftKw, MOTOR_SAFETY_FACTOR);
  if (motorKw === null) {
    errors.push(
      makeProblem(
        'no_motor_size',
        'pump.motorKw',
        `The calculated shaft power (${shaftKw.toFixed(2)} kW × ${MOTOR_SAFETY_FACTOR}) is above the largest listed motor (22 kW). Increase pipe sizes to reduce head, or ask a specialist for a larger pump.`,
        'errors.noMotorSize',
        {
          requiredKw: shaftKw * MOTOR_SAFETY_FACTOR,
          limitKw: 22,
          shaftPowerKw: shaftKw,
        },
        ['suggestions.increasePipeSize', 'suggestions.askSpecialist'],
        {
          blockingValue: shaftKw * MOTOR_SAFETY_FACTOR,
          limit: 22,
          unit: 'kW',
        },
      ),
    );
    return failureResult(input.raw, errors, warnings, assumptions, formulas, input);
  }

  if (headBreakdown.suctionLiftHigh) {
    warnings.push({
      code: 'suction_lift_high',
      field: 'suctionLiftM',
      message: `Suction lift is ${input.suctionLiftM.toFixed(1)} m, above the 6 m warning limit. A self-priming or submersible pump and a qualified installer are needed.`,
      messageKey: 'warnings.suctionLiftHigh',
      params: { value: input.suctionLiftM, limit: 6 },
    });
  }
  if (input.salinityPpm !== null && input.salinityPpm > 2000) {
    warnings.push({
      code: 'salinity_high',
      field: 'salinityPpm',
      message: `Water salinity is ${input.salinityPpm} ppm. Choose a salt-tolerant crop and check leaching and emitter clogging.`,
      messageKey: 'warnings.salinityHigh',
      params: { value: input.salinityPpm, limit: 2000 },
    });
  }
  if (input.waterSource === 'tank' || input.waterSource === 'pond' || input.waterSource === 'canal') {
    warnings.push({
      code: 'water_treatment',
      field: 'waterSource',
      message: 'Surface or stored water needs filtration and may need approved water treatment. Follow the product label and safety rules for any chemical.',
      messageKey: 'warnings.waterTreatment',
      params: { source: input.waterSource },
    });
  }
  if (input.waterSource === 'mains' && input.waterPressureKpa !== null && input.waterPressureKpa < input.pressureNeededKpa) {
    warnings.push({
      code: 'mains_pressure_low',
      field: 'waterPressureKpa',
      message: `The mains pressure (${input.waterPressureKpa.toFixed(1)} kPa) is lower than the emitter pressure (${input.pressureNeededKpa} kPa); a booster pump is included.`,
      messageKey: 'warnings.mainsPressureLow',
      params: { pressureKpa: input.waterPressureKpa, neededKpa: input.pressureNeededKpa },
    });
  }
  for (const pipe of [mainPipe, submainPipe, lateralPipe]) {
    const assessment = assessVelocity(pipe.velocityMs);
    if (assessment.warning && !assessment.belowDesignRange) {
      warnings.push({
        code: 'velocity_warning',
        field: `pipes.${pipe.role}.velocityMs`,
        message: `Velocity in the ${pipe.role} pipe is ${pipe.velocityMs.toFixed(2)} m/s, above the 1.5 m/s design limit.`,
        messageKey: 'warnings.velocityWarning',
        params: { role: pipe.role, value: pipe.velocityMs, limit: 1.5 },
      });
    }
  }

  const pumpView: PumpSelectionView = {
    flowM3h: flowPerZoneM3h,
    totalHeadM: headBreakdown.totalHeadM,
    breakdown: {
      heightDifferenceM: headBreakdown.heightDifferenceM,
      suctionLiftM: headBreakdown.suctionLiftM,
      mainFrictionM: mainPipe.headLossM,
      submainFrictionM: submainPipe.headLossM,
      pipeFrictionCombinedM: mainPipe.headLossM + submainPipe.headLossM,
      fittingsFactor: headBreakdown.fittingsFactor,
      fittingsLossM: headBreakdown.fittingsLossM,
      filterLossM: headBreakdown.filterLossM,
      emitterPressureHeadM: headBreakdown.emitterPressureHeadM,
    },
    hydraulicKw,
    shaftPowerKw: shaftKw,
    efficiency: input.pumpEfficiency,
    motorKw,
    motorSafetyFactor: MOTOR_SAFETY_FACTOR,
    suctionLiftM: input.suctionLiftM,
    suctionLiftHigh: headBreakdown.suctionLiftHigh,
  };

  formulas.push(
    {
      key: 'hazenWilliamsMain',
      labelKey: 'formulas.hazenWilliams',
      value: mainPipe.headLossM,
      unit: 'm',
      inputs: {
        lengthM: mainPipe.lengthM,
        flowM3h: mainPipe.flowM3h,
        diameterMm: mainPipe.insideDiameterMm,
        c: mainPipe.hazenWilliamsC,
      },
    },
    {
      key: 'hazenWilliamsSubmain',
      labelKey: 'formulas.hazenWilliams',
      value: submainPipe.headLossM,
      unit: 'm',
      inputs: {
        lengthM: submainPipe.lengthM,
        flowM3h: submainPipe.flowM3h,
        diameterMm: submainPipe.insideDiameterMm,
        c: submainPipe.hazenWilliamsC,
      },
    },
    {
      key: 'hazenWilliamsLateral',
      labelKey: 'formulas.hazenWilliamsLateral',
      value: lateralPipe.headLossM,
      unit: 'm',
      inputs: {
        lengthM: lateralPipe.lengthM,
        flowM3h: lateralPipe.flowM3h,
        diameterMm: lateralPipe.insideDiameterMm,
        c: lateralPipe.hazenWilliamsC,
        F: lateralF,
      },
    },
    {
      key: 'christiansen',
      labelKey: 'formulas.christiansen',
      value: lateralF,
      unit: '',
      inputs: { outlets: emittersPerLateral, m: 1.852 },
    },
    {
      key: 'velocityMain',
      labelKey: 'formulas.velocity',
      value: mainPipe.velocityMs,
      unit: 'm/s',
      inputs: {
        flowM3h: mainPipe.flowM3h,
        diameterMm: mainPipe.insideDiameterMm,
      },
    },
    {
      key: 'velocitySubmain',
      labelKey: 'formulas.velocity',
      value: submainPipe.velocityMs,
      unit: 'm/s',
      inputs: {
        flowM3h: submainPipe.flowM3h,
        diameterMm: submainPipe.insideDiameterMm,
      },
    },
    {
      key: 'velocityLateral',
      labelKey: 'formulas.velocity',
      value: lateralPipe.velocityMs,
      unit: 'm/s',
      inputs: {
        flowM3h: lateralPipe.flowM3h,
        diameterMm: lateralPipe.insideDiameterMm,
      },
    },
    {
      key: 'totalHead',
      labelKey: 'formulas.totalHead',
      value: headBreakdown.totalHeadM,
      unit: 'm',
      inputs: {
        heightDifferenceM: headBreakdown.heightDifferenceM,
        suctionLiftM: headBreakdown.suctionLiftM,
        mainFrictionM: mainPipe.headLossM,
        submainFrictionM: submainPipe.headLossM,
        fittingsFactor: headBreakdown.fittingsFactor,
        filterLossM: headBreakdown.filterLossM,
        emitterPressureHeadM: headBreakdown.emitterPressureHeadM,
      },
    },
    {
      key: 'pumpHydraulic',
      labelKey: 'formulas.pumpHydraulic',
      value: hydraulicKw,
      unit: 'kW',
      inputs: { flowM3h: flowPerZoneM3h, headM: headBreakdown.totalHeadM },
    },
    {
      key: 'pumpShaft',
      labelKey: 'formulas.pumpShaft',
      value: shaftKw,
      unit: 'kW',
      inputs: { hydraulicKw, efficiency: input.pumpEfficiency },
    },
    {
      key: 'pumpMotor',
      labelKey: 'formulas.pumpMotor',
      value: motorKw,
      unit: 'kW',
      inputs: { shaftPowerKw: shaftKw, safetyFactor: MOTOR_SAFETY_FACTOR },
    },
  );

  const safety = buildSafetySummary(input);
  const layout = buildLayout({
    land: input.land,
    plan,
    zoneCount,
    hoursPerZone: hours.hoursPerZone,
    dailyVolumeM3: cropWater.dailyVolumeM3,
    mainLengthM: input.mainLengthM,
    submainLengthM: submainLengthPerZone,
    lateralLengthM: plan.lateralLengthM,
    northAngleDeg: input.northAngleDeg,
    heightDifferenceM: input.heightDifferenceM,
    source: input.waterSource,
    method: input.method,
    emitterFlowLph: input.emitterFlowLph,
    totalFlowM3h,
    flowPerZoneM3h,
    emitterCount,
    pipes: {
      main: mainPipe,
      submain: submainPipe,
      lateral: lateralPipe,
    },
    filterType: filter.type,
    pumpMotorKw: motorKw,
  });
  const bom = buildBom(layout, {
    filterType: filter.type,
    pumpMotorKw: motorKw,
    method: input.method,
    cropId: input.cropId,
  });

  const summary: FarmDesignSuccess['summary'] = {
    areaM2: input.land.areaM2,
    areaDunum: input.land.areaDunum,
    cropId: input.cropId,
    method: input.method,
    etcMm: cropWater.etcMm,
    grossMm: cropWater.grossMm,
    dailyVolumeM3: cropWater.dailyVolumeM3,
    plantCount: plan.plants,
    emitterCount,
    totalEmitterFlowM3h: totalFlowM3h,
    zoneCount,
    flowPerZoneM3h,
    hoursPerZone: hours.hoursPerZone,
    hoursTotal: hours.totalHoursAllZones,
    hoursAvailablePerDay: input.hoursAvailablePerDay,
    storageVolumeM3: storage.storageVolumeM3,
    mainPipeId: mainPipe.pipeId,
    submainPipeId: submainPipe.pipeId,
    lateralPipeId: lateralPipe.pipeId,
    pumpMotorKw: motorKw,
    filterType: filter.type,
  };

  return {
    ok: true,
    feasible: true,
    trust: FARM_TRUST,
    preliminary: true,
    requiresEngineerReview: true,
    schemaVersion: FARM_DESIGN_SCHEMA_VERSION,
    notice: NOTICE,
    inputs: input,
    assumptions,
    formulas,
    warnings,
    land: input.land,
    crop: {
      cropId: input.cropId,
      name: input.cropName,
      kcStage: input.kcStage,
      kc: input.kc,
      etcMm: cropWater.etcMm,
      grossMm: cropWater.grossMm,
      spacingM: input.spacingM,
      rowSpacingM: input.rowSpacingM,
      plants: plan.plants,
      plantsPerRow: plan.plantsPerRow,
      rowCount: plan.rowCount,
      source:
        FARM_CROPS.find((crop) => crop.id === input.cropId)?.source ??
        CROPS_SOURCE,
    },
    soil: {
      textureId: input.soilTexture,
      infiltrationMmH: input.soilInfiltrationMmH,
      availableWaterMmPerM: input.soilAvailableWaterMmPerM,
    },
    water: {
      source: input.waterSource,
      quality: input.waterQuality,
      availableFlowM3h: input.availableFlowM3h,
      dailyVolumeM3: cropWater.dailyVolumeM3,
      storage: {
        reserveDays: input.storageReserveDays,
        continuousSupplyM3PerDay: input.continuousSupplyM3PerDay,
        storageVolumeM3: storage.storageVolumeM3,
      },
    },
    emitters: {
      emitterFlowLph: input.emitterFlowLph,
      emittersPerPlant: input.emittersPerPlant,
      flowPerPlantLph,
      emitterCount,
      totalFlowM3h,
      zoneCount,
      flowPerZoneM3h,
      hoursPerZone: hours.hoursPerZone,
      hoursTotalAllZones: hours.totalHoursAllZones,
      hoursAvailablePerDay: input.hoursAvailablePerDay,
      fitsAvailableHours: hours.fitsAvailableHours,
    },
    pipes: {
      main: mainPipe,
      submain: submainPipe,
      lateral: lateralPipe,
    },
    filter,
    pump: pumpView,
    layout,
    bom,
    safety,
    summary,
  };
}

export function designAllowedNumbers(design: unknown): import('@/modules/claims/scan').AllowedNumber[] {
  const root = isRecord(design) ? design : {};
  const result = isRecord(root.result) ? root.result : root;
  if (!isRecord(result) || result.ok !== true) {
    return [];
  }
  const allowed: import('@/modules/claims/scan').AllowedNumber[] = [];
  const seen = new Set<string>();
  const add = (value: unknown, unit: string) => {
    const n = typeof value === 'number' ? value : parseNumber(value);
    if (n === null || !Number.isFinite(n)) {
      return;
    }
    const cleanUnit = unit.trim();
    if (!cleanUnit) {
      return;
    }
    const key = `${cleanUnit}:${n}`;
    if (!seen.has(key)) {
      seen.add(key);
      allowed.push({ value: n, unit: cleanUnit, source: 'calculated' });
    }
  };
  const addMaybe = (value: unknown, unit: string) => {
    if (typeof value === 'number' || typeof value === 'string') {
      add(value, unit);
    }
  };

  // Prefer the structured result fields when present.
  const summary = isRecord(result.summary) ? result.summary : {};
  addMaybe(summary.areaM2, 'm²');
  addMaybe(summary.areaDunum, 'dunum');
  addMaybe(summary.etcMm, 'mm');
  addMaybe(summary.grossMm, 'mm');
  addMaybe(summary.dailyVolumeM3, 'm3');
  addMaybe(summary.dailyVolumeM3, 'm³');
  if (typeof summary.dailyVolumeM3 === 'number') {
    add(summary.dailyVolumeM3 * 1000, 'L');
  }
  addMaybe(summary.totalEmitterFlowM3h, 'm3/h');
  addMaybe(summary.flowPerZoneM3h, 'm3/h');
  addMaybe(summary.pumpMotorKw, 'kW');
  addMaybe(summary.storageVolumeM3, 'm3');
  if (typeof summary.storageVolumeM3 === 'number') {
    add(summary.storageVolumeM3 * 1000, 'L');
  }

  const pipes = isRecord(result.pipes) ? result.pipes : {};
  for (const role of ['main', 'submain', 'lateral'] as const) {
    const pipe = isRecord(pipes[role]) ? pipes[role] : null;
    if (!pipe) {
      continue;
    }
    addMaybe(pipe.insideDiameterMm, 'mm');
    addMaybe(pipe.outsideDiameterMm, 'mm');
    addMaybe(pipe.lengthM, 'm');
    addMaybe(pipe.flowM3h, 'm3/h');
    addMaybe(pipe.velocityMs, 'm/s');
    addMaybe(pipe.headLossM, 'm');
    // The chosen pipe's pressure class ("PN8"), which the guide is told to use.
    const pn =
      typeof pipe.pressureClass === 'string'
        ? /^PN\s*([0-9]+(?:\.[0-9]+)?)$/i.exec(pipe.pressureClass.trim())
        : null;
    if (pn) {
      add(Number(pn[1]), 'PN');
    }
  }
  const pump = isRecord(result.pump) ? result.pump : {};
  addMaybe(pump.hydraulicKw, 'kW');
  addMaybe(pump.shaftPowerKw, 'kW');
  addMaybe(pump.motorKw, 'kW');
  addMaybe(pump.totalHeadM, 'm');
  addMaybe(pump.flowM3h, 'm3/h');
  if (isRecord(result.pump)) {
    const breakdown = isRecord(pump.breakdown) ? pump.breakdown : {};
    addMaybe(breakdown.emitterPressureHeadM, 'm');
    addMaybe(breakdown.filterLossM, 'm');
  }

  const filter = isRecord(result.filter) ? result.filter : {};
  if (typeof filter.micron === 'number') {
    add(filter.micron, 'µm');
    add(filter.micron, 'micron');
  }
  const water = isRecord(result.water) ? result.water : {};
  const storage = isRecord(water.storage) ? water.storage : {};
  addMaybe(storage.storageVolumeM3, 'm3');
  if (typeof storage.storageVolumeM3 === 'number') {
    add(storage.storageVolumeM3 * 1000, 'L');
  }
  addMaybe(water.availableFlowM3h, 'm3/h');
  addMaybe(water.dailyVolumeM3, 'm3');

  const emitters = isRecord(result.emitters) ? result.emitters : {};
  addMaybe(emitters.emitterFlowLph, 'L/h');
  addMaybe(emitters.flowPerPlantLph, 'L/h');
  addMaybe(emitters.totalFlowM3h, 'm3/h');

  const crop = isRecord(result.crop) ? result.crop : {};
  addMaybe(crop.kc, '');
  addMaybe(crop.etcMm, 'mm');
  addMaybe(crop.grossMm, 'mm');

  const land = isRecord(result.land) ? result.land : {};
  addMaybe(land.areaM2, 'm²');
  addMaybe(land.areaDunum, 'dunum');
  addMaybe(land.lengthM, 'm');
  addMaybe(land.widthM, 'm');

  const inputs = isRecord(result.inputs) ? result.inputs : {};
  addMaybe(inputs.pressureNeededKpa, 'kPa');
  addMaybe(inputs.waterPressureKpa, 'kPa');
  addMaybe(inputs.suctionLiftM, 'm');
  addMaybe(inputs.availableFlowM3h, 'm3/h');
  addMaybe(inputs.heightDifferenceM, 'm');

  const bom = isRecord(result.bom) ? result.bom : {};
  const items = Array.isArray(bom.items) ? bom.items : [];
  for (const rawItem of items) {
    if (!isRecord(rawItem)) {
      continue;
    }
    if (rawItem.category === 'pipe') {
      addMaybe(rawItem.diameterMm, 'mm');
      addMaybe(rawItem.baseLengthM, 'm');
      addMaybe(rawItem.purchaseLengthM, 'm');
    }
  }

  return allowed;
}

export function designAllowedNumbersFromResult(
  result: FarmDesignResult | null | undefined,
): import('@/modules/claims/scan').AllowedNumber[] {
  return designAllowedNumbers(result ?? {});
}

/**
 * Plain-text summary of a feasible saved design for the guide prompts, built
 * in code from the stored result: the calculated values and every line of the
 * material list, so the guide's materials are the design's materials.
 * Returns an empty string when there is no feasible design.
 */
export function designGuideText(design: unknown): string {
  const root = isRecord(design) ? design : {};
  const result = isRecord(root.result) ? root.result : root;
  if (!isRecord(result) || result.ok !== true) {
    return '';
  }
  const num = (value: unknown): string => {
    const n = typeof value === 'number' ? value : parseNumber(value);
    if (n === null || !Number.isFinite(n)) {
      return '?';
    }
    return String(Math.round(n * 100) / 100);
  };
  const text = (value: unknown): string =>
    typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  const summary = isRecord(result.summary) ? result.summary : {};
  const crop = isRecord(result.crop) ? result.crop : {};
  const cropName = isRecord(crop.name) ? text(crop.name.en) : '';
  const emitters = isRecord(result.emitters) ? result.emitters : {};
  const pump = isRecord(result.pump) ? result.pump : {};
  const filter = isRecord(result.filter) ? result.filter : {};
  const lines: string[] = [
    `Method: ${text(summary.method)}`,
    `Area: ${num(summary.areaM2)} m2`,
    `Crop: ${cropName || text(summary.cropId)}, ${num(summary.plantCount)} plants`,
    `Emitters: ${num(emitters.emitterCount)} emitters of ${num(emitters.emitterFlowLph)} L/h, ${num(emitters.emittersPerPlant)} per plant`,
    `Water: ${num(summary.dailyVolumeM3)} m3 per day; ${num(summary.zoneCount)} zone(s) of ${num(summary.flowPerZoneM3h)} m3/h; ${num(summary.hoursPerZone)} h per zone, ${num(summary.hoursTotal)} h per day in total`,
    `Storage: ${num(summary.storageVolumeM3)} m3`,
  ];
  const pipes = isRecord(result.pipes) ? result.pipes : {};
  for (const role of ['main', 'submain', 'lateral']) {
    const pipe = isRecord(pipes[role]) ? pipes[role] : null;
    if (pipe) {
      lines.push(
        `${role} pipe: ${text(pipe.material)} ${num(pipe.outsideDiameterMm)} mm outside diameter, ${text(pipe.pressureClass)}, ${num(pipe.lengthM)} m per run`,
      );
    }
  }
  const mesh = text(filter.mesh);
  lines.push(
    `Filter: ${text(filter.type)}${filter.micron !== undefined && filter.micron !== null ? `, ${num(filter.micron)} micron` : ''}${mesh ? ` (${mesh})` : ''}`,
    `Pump: total head ${num(pump.totalHeadM)} m at ${num(pump.flowM3h)} m3/h, motor ${num(pump.motorKw)} kW`,
    'Materials (use exactly these items and quantities; quantities include the extra already):',
  );
  const bom = isRecord(result.bom) ? result.bom : {};
  const items = Array.isArray(bom.items) ? bom.items : [];
  for (const rawItem of items) {
    if (!isRecord(rawItem)) {
      continue;
    }
    const params = isRecord(rawItem.nameParams) ? rawItem.nameParams : {};
    const details = [
      text(rawItem.category),
      text(params.material),
      params.outsideDiameterMm !== undefined ? `${num(params.outsideDiameterMm)} mm` : '',
      text(params.pressureClass),
      rawItem.packages !== undefined && rawItem.packages !== null
        ? `${num(rawItem.packages)} ${text(rawItem.packageUnit)}`
        : '',
    ]
      .filter((part) => part.trim().length > 0)
      .join(', ');
    lines.push(
      `- ${text(rawItem.key)}: ${num(rawItem.quantity)} ${text(rawItem.unit)}${details ? ` (${details})` : ''}`,
    );
  }
  return lines.join('\n');
}

export type {
  DesignAssumption,
  DesignFormula,
  DesignProblem,
  DesignWarning,
  FarmDesignFailure,
  FarmDesignInput,
  FarmDesignResult,
  FarmDesignSuccess,
  FarmDesignView,
} from './types';
