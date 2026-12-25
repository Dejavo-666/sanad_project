import { z } from '@/lib/zod';
import countriesData from '../../../content/regions/countries.json' with { type: 'json' };
import currenciesData from '../../../content/regions/currencies.json' with { type: 'json' };
import type {
  ExperienceLevel,
  LocaleCode,
  LocalizedText,
  UnitsSystem,
  UserRole,
} from '@/db/schema';

export type CountryOption = {
  code: string;
  name: LocalizedText;
  defaultCurrency: string;
  defaultUnits: UnitsSystem;
};

export type CurrencyOption = {
  code: string;
  symbol: string;
  minorUnits: number;
  name: LocalizedText;
};

export type CategoryInterestOption = {
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
};

export type UserProfile = {
  userId: string;
  role: UserRole;
  country: string | null;
  city: string | null;
  locale: LocaleCode;
  units: UnitsSystem;
  currency: string;
  experience: ExperienceLevel;
  interests: string[];
  adultConfirmedAt: Date | null;
  onboardedAt: Date | null;
  planId: string | null;
  shareFixes?: boolean;
};

export type AccountProfileView = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country: string | null;
  city: string | null;
  locale: LocaleCode;
  units: UnitsSystem;
  currency: string;
  experience: ExperienceLevel;
  interests: string[];
  adultConfirmedAt: string | null;
  onboardedAt: string | null;
  planId: string | null;
  shareFixes?: boolean;
};

export const COUNTRIES: readonly CountryOption[] =
  countriesData as readonly CountryOption[];

export const CURRENCIES: readonly CurrencyOption[] =
  currenciesData as readonly CurrencyOption[];

const COUNTRY_BY_CODE = new Map<string, CountryOption>(
  COUNTRIES.map((country) => [country.code, country]),
);

const CURRENCY_BY_CODE = new Map<string, CurrencyOption>(
  CURRENCIES.map((currency) => [currency.code, currency]),
);

export function getCountryByCode(code: string | null | undefined): CountryOption | undefined {
  if (!code) {
    return undefined;
  }
  return COUNTRY_BY_CODE.get(code.trim().toUpperCase());
}

export function getCurrencyByCode(code: string | null | undefined): CurrencyOption | undefined {
  if (!code) {
    return undefined;
  }
  return CURRENCY_BY_CODE.get(code.trim().toUpperCase());
}

export function isValidCountryCode(code: string): boolean {
  return COUNTRY_BY_CODE.has(code.trim().toUpperCase());
}

export function isValidCurrencyCode(code: string): boolean {
  return CURRENCY_BY_CODE.has(code.trim().toUpperCase());
}

export const DELETE_CONFIRMATION_WORDS = {
  en: 'DELETE',
  ar: 'حذف',
} as const;

export function isValidDeleteConfirmation(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed === DELETE_CONFIRMATION_WORDS.en ||
    trimmed === DELETE_CONFIRMATION_WORDS.ar
  );
}

export const EXPERIENCE_LEVELS = [
  'beginner',
  'intermediate',
  'advanced',
] as const satisfies readonly ExperienceLevel[];

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    country: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase())
      .refine((value) => isValidCountryCode(value), {
        message: 'Invalid country code',
      })
      .nullable()
      .optional(),
    city: z
      .string()
      .trim()
      .max(100)
      .transform((value) => (value.length === 0 ? null : value))
      .nullable()
      .optional(),
    locale: z.enum(['en', 'ar']).optional(),
    units: z.enum(['metric', 'imperial']).optional(),
    currency: z
      .string()
      .trim()
      .transform((value) => value.toUpperCase())
      .refine((value) => isValidCurrencyCode(value), {
        message: 'Invalid currency code',
      })
      .optional(),
    experience: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    interests: z
      .array(z.string().trim().min(1).max(80))
      .max(20)
      .transform((items) => Array.from(new Set(items)))
      .optional(),
    shareFixes: z.boolean().optional(),
    share_fixes: z.boolean().optional(),
    completeOnboarding: z.boolean().optional(),
  })
  .strict();

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export const deleteAccountSchema = z
  .object({
    password: z.string().min(1).max(128),
    confirmation: z
      .string()
      .trim()
      .refine((value) => isValidDeleteConfirmation(value), {
        message: 'Confirmation word must be DELETE or حذف',
      }),
  })
  .strict();

export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
