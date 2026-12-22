// Pure plan file loading, period calculation and country time zones.
// No database import so it can be tested and shared by server code.
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_TIME_ZONE } from '@/i18n/time-zone';
import {
  PLAN_IDS,
  plansFileSchema,
  type PlanEntry,
  type PlanId,
  type PlanLimits,
  type PlanTextsFile,
  type PlansFile,
  type RestartRule,
} from './types';

const COUNTRY_TIME_ZONES: Record<string, string> = {
  JO: 'Asia/Amman',
  PS: 'Asia/Hebron',
  US: 'America/New_York',
  CA: 'America/Toronto',
  AU: 'Australia/Sydney',
  BR: 'America/Sao_Paulo',
  RU: 'Europe/Moscow',
  CN: 'Asia/Shanghai',
  ID: 'Asia/Jakarta',
  MX: 'America/Mexico_City',
  AR: 'America/Argentina/Buenos_Aires',
  CL: 'America/Santiago',
  EC: 'America/Guayaquil',
  ES: 'Europe/Madrid',
  GB: 'Europe/London',
  FR: 'Europe/Paris',
  DE: 'Europe/Berlin',
  IT: 'Europe/Rome',
  TR: 'Europe/Istanbul',
  EG: 'Africa/Cairo',
  SA: 'Asia/Riyadh',
  AE: 'Asia/Dubai',
  QA: 'Asia/Qatar',
  KW: 'Asia/Kuwait',
  BH: 'Asia/Bahrain',
  OM: 'Asia/Muscat',
  YE: 'Asia/Aden',
  LB: 'Asia/Beirut',
  SY: 'Asia/Damascus',
  IQ: 'Asia/Baghdad',
  IR: 'Asia/Tehran',
  PK: 'Asia/Karachi',
  IN: 'Asia/Kolkata',
  BD: 'Asia/Dhaka',
  MY: 'Asia/Kuala_Lumpur',
  SG: 'Asia/Singapore',
  PH: 'Asia/Manila',
  JP: 'Asia/Tokyo',
  KR: 'Asia/Seoul',
  NZ: 'Pacific/Auckland',
  ZA: 'Africa/Johannesburg',
  NG: 'Africa/Lagos',
  KE: 'Africa/Nairobi',
  ET: 'Africa/Addis_Ababa',
  MA: 'Africa/Casablanca',
  DZ: 'Africa/Algiers',
  TN: 'Africa/Tunis',
  LY: 'Africa/Tripoli',
  SD: 'Africa/Khartoum',
  UA: 'Europe/Kyiv',
  PL: 'Europe/Warsaw',
  NL: 'Europe/Amsterdam',
  BE: 'Europe/Brussels',
  SE: 'Europe/Stockholm',
  NO: 'Europe/Oslo',
  FI: 'Europe/Helsinki',
  DK: 'Europe/Copenhagen',
  PT: 'Europe/Lisbon',
  GR: 'Europe/Athens',
  RO: 'Europe/Bucharest',
  CZ: 'Europe/Prague',
  AT: 'Europe/Vienna',
  CH: 'Europe/Zurich',
  IE: 'Europe/Dublin',
  IS: 'Atlantic/Reykjavik',
  KZ: 'Asia/Almaty',
  UZ: 'Asia/Tashkent',
  AZ: 'Asia/Baku',
  GE: 'Asia/Tbilisi',
  AM: 'Asia/Yerevan',
  AF: 'Asia/Kabul',
  NP: 'Asia/Kathmandu',
  LK: 'Asia/Colombo',
  MM: 'Asia/Yangon',
  TH: 'Asia/Bangkok',
  VN: 'Asia/Ho_Chi_Minh',
  KH: 'Asia/Phnom_Penh',
  LA: 'Asia/Vientiane',
  MN: 'Asia/Ulaanbaatar',
  HK: 'Asia/Hong_Kong',
  TW: 'Asia/Taipei',
  MO: 'Asia/Macau',
};

export function timeZoneForCountry(country: string | null | undefined): string {
  const raw = typeof country === 'string' ? country.trim().toUpperCase() : '';
  if (!raw) {
    return DEFAULT_TIME_ZONE;
  }
  const mapped = COUNTRY_TIME_ZONES[raw];
  if (mapped) {
    return mapped;
  }
  try {
    const locale = new Intl.Locale(`und-${raw}`) as Intl.Locale & {
      getTimeZones?: () => string[] | undefined;
    };
    const zones = locale.getTimeZones?.();
    if (Array.isArray(zones) && zones[0]) {
      return zones[0];
    }
  } catch {
    // wf-ok: unknown country codes intentionally fall back to UTC
  }
  return 'UTC';
}

function formatParts(
  formatter: Intl.DateTimeFormat,
  timestamp: number,
): { year: string; month: string; day: string } {
  const parts = formatter.formatToParts(new Date(timestamp));
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return { year: get('year'), month: get('month'), day: get('day') };
}

export function periodFor(
  kind: Exclude<RestartRule, null>,
  timeZone: string,
  now: Date = new Date(),
): { key: string; resetsAt: Date } {
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'UTC',
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }

  const keyAt = (timestamp: number): string => {
    const { year, month, day } = formatParts(formatter, timestamp);
    return kind === 'month' ? `${year}-${month}` : `${year}-${month}-${day}`;
  };

  const start = now.getTime();
  const initialKey = keyAt(start);
  const stepMs = kind === 'day' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  let low = start;
  let high = start + stepMs;
  const maxSteps = kind === 'day' ? 72 : 80;
  let steps = 0;
  while (keyAt(high) === initialKey && steps < maxSteps) {
    low = high;
    high += stepMs;
    steps += 1;
  }
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (keyAt(mid) === initialKey) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return { key: initialKey, resetsAt: new Date(high) };
}

let cachedPlans: PlansFile | null = null;

export function parsePlansFile(raw: unknown): PlansFile {
  const parsed = plansFileSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'plans'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid plans file content/plans.json: ${details}`);
  }
  return parsed.data;
}

function plansFilePath(): string {
  return path.join(process.cwd(), 'content', 'plans.json');
}

export function loadPlansConfig(): PlansFile {
  if (!cachedPlans) {
    const rawText = fs.readFileSync(plansFilePath(), 'utf8');
    let raw: unknown;
    try {
      raw = JSON.parse(rawText) as unknown;
    } catch (error) {
      throw new Error(
        `Invalid JSON in content/plans.json: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
    cachedPlans = parsePlansFile(raw);
  }
  return cachedPlans;
}

export const getPlansConfig = loadPlansConfig;
export const loadPlansFile = loadPlansConfig;

export function resetPlansCacheForTests(): void {
  cachedPlans = null;
}

export function getPlanEntry(id: string | null | undefined): PlanEntry | null {
  const config = loadPlansConfig();
  const found = config.plans.find((plan) => plan.id === id);
  return found ?? null;
}

export function getFreePlan(): PlanEntry {
  const free = getPlanEntry('free');
  if (!free) {
    throw new Error('The free plan is missing from content/plans.json.');
  }
  return free;
}

export function getPlanLimits(planId: PlanId | string | null | undefined): PlanLimits {
  return getPlanEntry(planId)?.limits ?? getFreePlan().limits;
}

const planTextsCache: Partial<Record<'en' | 'ar', PlanTextsFile>> = {};
const planTextSchema = {
  name: 'string',
  description: 'string',
  forWhom: 'string',
} as const;

function parsePlanTexts(raw: unknown, fileLabel: string): PlanTextsFile {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error(`Invalid plan texts file ${fileLabel}: expected an object.`);
  }
  const record = raw as Record<string, unknown>;
  if (record.version !== 1 || typeof record.plans !== 'object' || record.plans === null) {
    throw new Error(`Invalid plan texts file ${fileLabel}: missing version or plans.`);
  }
  const plansRaw = record.plans as Record<string, unknown>;
  const plans = {} as Record<PlanId, { name: string; description: string; forWhom: string }>;
  for (const id of PLAN_IDS) {
    const entry = plansRaw[id];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new Error(`Invalid plan texts file ${fileLabel}: plan "${id}" is missing.`);
    }
    const entryRecord = entry as Record<string, unknown>;
    for (const key of Object.keys(planTextSchema)) {
      if (typeof entryRecord[key] !== 'string' || !(entryRecord[key] as string).trim()) {
        throw new Error(
          `Invalid plan texts file ${fileLabel}: plans.${id}.${key} must be text.`,
        );
      }
    }
    plans[id] = {
      name: entryRecord.name as string,
      description: entryRecord.description as string,
      forWhom: entryRecord.forWhom as string,
    };
  }
  return { version: 1, plans };
}

export function loadPlanTexts(locale: 'en' | 'ar'): PlanTextsFile {
  const cached = planTextsCache[locale];
  if (cached) {
    return cached;
  }
  const fileLabel = `content/plan-texts.${locale}.json`;
  const raw = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', `plan-texts.${locale}.json`), 'utf8'),
  ) as unknown;
  const parsed = parsePlanTexts(raw, fileLabel);
  planTextsCache[locale] = parsed;
  return parsed;
}
