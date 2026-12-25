// Pure safety types usable in both browser and server; intentionally omits 'server-only'.
import type {
  LocaleCode,
  LocalizedText,
  RiskLevel,
} from '@/db/schema';

export type { LocaleCode, LocalizedText, RiskLevel };

export const RISK_LEVEL_ORDER: Record<RiskLevel, number> = {
  low: 0,
  caution: 1,
  high: 2,
  professional_only: 3,
};

export function riskLevelRank(level: RiskLevel): number {
  return RISK_LEVEL_ORDER[level] ?? 0;
}

export function maxRiskLevel(a: RiskLevel, b: RiskLevel): RiskLevel {
  return riskLevelRank(a) >= riskLevelRank(b) ? a : b;
}

export type SafetyRule = {
  id: string;
  title: LocalizedText;
  minLevel: RiskLevel;
  depthThresholdMeters?: number;
  categories: string[];
  triggers: { en: string[]; ar: string[] };
  allOf?: { en: string[]; ar: string[] }[];
  exceptions: { en: string[]; ar: string[] };
  why: LocalizedText;
  requirements: { en: string[]; ar: string[] };
  professional: LocalizedText;
};

export type SafetyRulesFile = {
  version: number;
  reviewedAt: string;
  reviewNote?: string;
  rules: SafetyRule[];
};

export type EmergencyNumberSet = {
  police: string;
  ambulance: string;
  fire: string;
  civilDefence?: string;
};

export type EmergencyCountryNote = {
  text: LocalizedText;
  sourceId: string;
};

export type EmergencyCountryEntry = {
  name: LocalizedText;
  emergency: string;
  alternative?: string;
  numbers: EmergencyNumberSet;
  sourceId: string;
  checkedAt: string;
  /** A short, sourced caveat shown under the numbers (for example where the number does not work). */
  note?: EmergencyCountryNote;
};

export type EmergencySource = {
  id: string;
  name: string;
  url: string;
  checkedAt: string;
};

export type EmergencyAction = {
  title: LocalizedText;
  steps: { en: string[]; ar: string[] };
};

export type EmergencyActionKey =
  | 'gasSmell'
  | 'electricShock'
  | 'fire'
  | 'flooding'
  | 'chemicalContact'
  | 'carbonMonoxide';

export type EmergencyFile = {
  version: number;
  reviewedAt: string;
  reviewNote?: string;
  sources: EmergencySource[];
  default: {
    general: LocalizedText;
    source: string;
  };
  countries: Record<string, EmergencyCountryEntry>;
  firstActions: Record<EmergencyActionKey, EmergencyAction>;
};

export type EmergencyInfo = {
  countryCode: string | null;
  known: boolean;
  emergency: string | null;
  alternative: string | null;
  numbers: EmergencyNumberSet | null;
  generalText: LocalizedText;
  countryName: LocalizedText | null;
  source: EmergencySource | null;
  checkedAt: string | null;
  note: { text: LocalizedText; source: EmergencySource | null } | null;
  actions: EmergencyAction[];
};

export type RuleMatch = {
  ruleId: string;
  level: RiskLevel;
  matchedTriggers: string[];
  title: LocalizedText;
  why: LocalizedText;
  requirements: { en: string[]; ar: string[] };
  professional: LocalizedText;
};

export type SafetyRuleEvaluation = {
  level: RiskLevel;
  matches: RuleMatch[];
  matchedRuleIds: string[];
  text: string;
};

export type RiskReason = {
  ruleId: string | null;
  source: 'rule' | 'ai';
  code?: string;
  text: LocalizedText;
};

export type SafetyHazard = {
  id: string;
  ruleId: string | null;
  source: 'rule' | 'ai';
  title: LocalizedText;
  why: LocalizedText;
  whatToDo: LocalizedText;
  professional: LocalizedText | null;
};

export type RiskRequirement = {
  itemKey: string;
  ruleId: string | null;
  text: LocalizedText;
};

export type SafetyChecklistState = {
  itemKey: string;
  checked: boolean;
};

export type RiskAssessment = {
  projectId: string;
  level: RiskLevel;
  ruleLevel: RiskLevel;
  aiLevel: RiskLevel | null;
  aiAvailable: boolean;
  reasons: RiskReason[];
  hazards: SafetyHazard[];
  requirements: RiskRequirement[];
  checklist: RiskRequirement[];
  missingInformation: string[];
  ruleIds: string[];
  matchedRuleIds: string[];
  /** The rules in force because the AI named them, not (only) because of the text. */
  aiRuleIds?: string[];
  professional: LocalizedText | null;
  assessedAt: string;
  /** Fingerprint of the job this was judged on; missing in older results. */
  basis?: string;
};

export type SafetyProjectInput = {
  id: string;
  userId?: string;
  title?: string | null;
  goal?: string | null;
  categorySlug?: string | null;
  product?: unknown;
};

export type SafetyProductInput = unknown;

export type RiskAssessmentInput = {
  extraText?: string | null;
  product?: unknown;
};
