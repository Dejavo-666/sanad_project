import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { getEmergencyInfo } from '@/modules/safety/rules';
import type { LocalizedText, UnitsSystem } from '@/db/schema';
import arRegions from '../../../messages/ar/regions.json' with { type: 'json' };
import enRegions from '../../../messages/en/regions.json' with { type: 'json' };
import countriesData from '../../../content/regions/countries.json' with { type: 'json' };
import currenciesData from '../../../content/regions/currencies.json' with { type: 'json' };
import {
  formatMeasure,
  formatMoney,
  type FormatMeasureOptions,
  type FormatMeasureResult,
} from '@/lib/units';
import {
  regionPackFileSchema,
  type RegionPack,
  type RegionCurrencyInfo,
} from './types';

export { formatMeasure, formatMoney };
export type { FormatMeasureOptions, FormatMeasureResult };

type CountryEntry = {
  code: string;
  name: LocalizedText;
  defaultCurrency: string;
  defaultUnits: UnitsSystem;
};

type CurrencyEntry = {
  code: string;
  symbol: string;
  minorUnits: number;
  name: LocalizedText;
};

const COUNTRIES = countriesData as readonly CountryEntry[];
const CURRENCIES = currenciesData as readonly CurrencyEntry[];

const COUNTRY_BY_CODE = new Map(COUNTRIES.map((item) => [item.code.toUpperCase(), item]));
const CURRENCY_BY_CODE = new Map(CURRENCIES.map((item) => [item.code.toUpperCase(), item]));

function resolvePacksDir(): string {
  const candidates = [path.join(process.cwd(), 'content', 'regions', 'packs')];
  if (typeof import.meta.dirname === 'string') {
    candidates.push(
      path.resolve(import.meta.dirname, '..', '..', '..', 'content', 'regions', 'packs'),
    );
  }
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not find content/regions/packs');
}

export function listRegionPackFiles(): string[] {
  const dir = resolvePacksDir();
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort();
}

type RegionPackFile = ReturnType<typeof regionPackFileSchema.parse>;

function readPackFile(fileName: string): RegionPackFile | null {
  const dir = resolvePacksDir();
  const filePath = path.join(dir, fileName);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
  return regionPackFileSchema.parse(raw);
}

export function getCurrencyInfo(currency: string): RegionCurrencyInfo {
  const code = currency.trim().toUpperCase();
  const found = CURRENCY_BY_CODE.get(code);
  if (found) {
    return {
      code: found.code,
      symbol: found.symbol,
      minorUnits: found.minorUnits,
      name: found.name,
    };
  }
  return {
    code,
    symbol: code,
    minorUnits: 2,
    name: { en: code, ar: code },
  };
}

export function getCountryOption(code: string | null | undefined): CountryEntry | null {
  if (typeof code !== 'string') {
    return null;
  }
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return COUNTRY_BY_CODE.get(normalized) ?? null;
}

function buildNotice(countryName: LocalizedText): LocalizedText {
  const enTemplate =
    typeof enRegions.page?.notChecked === 'string'
      ? enRegions.page.notChecked
      : 'We do not have a checked country profile for {country} yet';
  const arTemplate =
    typeof arRegions.page?.notChecked === 'string'
      ? arRegions.page.notChecked
      : 'ليس لدينا ملف دولة موثّق لـ {country} بعد';
  return {
    en: enTemplate.replace('{country}', countryName.en),
    ar: arTemplate.replace('{country}', countryName.ar),
  };
}

export function getRegionPack(country?: string | null): RegionPack {
  const code =
    typeof country === 'string' && country.trim().length > 0
      ? country.trim().toUpperCase()
      : null;
  const packFiles = listRegionPackFiles();
  const packFileName =
    code !== null ? `${code.toLowerCase()}.json` : null;
  if (
    packFileName &&
    packFiles.includes(packFileName) &&
    packFileName !== 'generic.json'
  ) {
    const raw = readPackFile(packFileName);
    if (raw) {
      const currency = raw.currency.toUpperCase();
      return {
        ...raw,
        country: raw.country.toUpperCase(),
        code,
        name: raw.name,
        known: true,
        currency,
        currencyInfo: getCurrencyInfo(currency),
        units: raw.units,
        emergency: getEmergencyInfo(code),
        notice: null,
      } as RegionPack;
    }
  }

  const generic = readPackFile('generic.json');
  if (!generic) {
    throw new Error('Generic region pack is missing');
  }
  const countryConfig = getCountryOption(code);
  const countryName: LocalizedText = countryConfig
    ? countryConfig.name
    : code
      ? { en: code, ar: code }
      : {
          en:
            typeof enRegions.page?.unknownCountryName === 'string'
              ? enRegions.page.unknownCountryName
              : 'your country',
          ar:
            typeof arRegions.page?.unknownCountryName === 'string'
              ? arRegions.page.unknownCountryName
              : 'بلدك',
        };
  const currency = (
    countryConfig?.defaultCurrency ?? generic.currency ?? 'USD'
  ).toUpperCase();
  const units: UnitsSystem =
    countryConfig?.defaultUnits ?? generic.units ?? 'metric';
  return {
    ...generic,
    country: code ?? 'generic',
    code,
    name: countryName,
    known: false,
    currency,
    currencyInfo: getCurrencyInfo(currency),
    units,
    emergency: getEmergencyInfo(code),
    notice: buildNotice(countryName),
  } as RegionPack;
}

export type RegionContextProfile =
  | string
  | null
  | undefined
  | { country?: string | null }
  | RegionPack;

function contextPack(profile: RegionContextProfile): RegionPack {
  if (typeof profile === 'string') {
    return getRegionPack(profile);
  }
  if (
    profile &&
    typeof profile === 'object' &&
    'localTerms' in profile &&
    'licensedWork' in profile
  ) {
    return profile as RegionPack;
  }
  if (profile && typeof profile === 'object' && 'country' in profile) {
    return getRegionPack(profile.country ?? null);
  }
  return getRegionPack(null);
}

/**
 * Short English region block for AI prompts. Every line is tagged with its
 * certainty and carries no numeric specifications so it never needs to be in
 * the guide's allowed-number list.
 */
export function regionContext(profile: RegionContextProfile): string {
  const pack = contextPack(profile);
  const lines: string[] = [];
  if (!pack.known) {
    const notice =
      pack.notice?.en ??
      `We do not have a checked country profile for ${pack.name.en} yet`;
    lines.push(`[general] ${notice}`);
    lines.push(
      '[general] Do not assume local mains voltage, plug types, currency, units, local names or sizes; ask locally and look at the actual socket and supply.',
    );
  } else {
    const certainty = pack.electricity.certainty;
    lines.push(
      `[${certainty}] ${pack.name.en}: local mains voltage, frequency and plug types are recorded on the region page with their sources; sources differ, so look at the actual socket before buying a plug or adapter.`,
    );
    if (pack.localTerms.length > 0) {
      const terms = pack.localTerms
        .slice(0, 25)
        .map((term) => `${term.en} (${term.local.join('/')})`)
        .join(', ');
      lines.push(
        `[general] Local names and shop sizes are often sold as: ${terms}. Treat these as often-sold-as names, never as facts; confirm with the shop.`,
      );
    }
    lines.push(
      '[general] Climate, water, pipe and building and agriculture notes are on the region page; confirm local conditions before planning.',
    );
  }
  const licensing = pack.licensedWork[0];
  if (licensing) {
    const textEn = licensing.rule || licensing.work;
    lines.push(
      `[${licensing.certainty}] ${textEn}. Licensed work must be asked about locally before starting.`,
    );
  } else {
    lines.push(
      '[general] Licensed electrical, gas, well and structural work must be asked about locally before starting.',
    );
  }
  return lines.join('\n');
}
