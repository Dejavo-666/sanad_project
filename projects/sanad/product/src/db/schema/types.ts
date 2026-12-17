// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { customType } from 'drizzle-orm/pg-core';

export const tsvector = customType<{ data: string }>({
  dataType() {
    return 'tsvector';
  },
});

export type LocalizedText = {
  en: string;
  ar: string;
};

export type UserRole = 'user' | 'reviewer' | 'admin';

export type LocaleCode = 'en' | 'ar';

export type UnitsSystem = 'metric' | 'imperial';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type TrustLevel =
  | 'manufacturer'
  | 'standard'
  | 'expert'
  | 'user_document'
  | 'calculated'
  | 'general_ai'
  | 'community';

export type RiskLevel = 'low' | 'caution' | 'high' | 'professional_only';
