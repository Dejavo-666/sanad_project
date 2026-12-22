// Community rules content loader and shape validation.
import { z } from 'zod';
import enPolicyJson from '../../../content/safety/community-policy.en.json' with { type: 'json' };
import arPolicyJson from '../../../content/safety/community-policy.ar.json' with { type: 'json' };
import type { LocaleCode } from '@/db/schema';

export const communityPolicySectionSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  points: z.array(z.string().min(1)).min(1),
});

export const communityPolicySchema = z.object({
  version: z.number().int().positive(),
  title: z.string().min(1),
  intro: z.string().min(1),
  sections: z.array(communityPolicySectionSchema).min(1),
});

export type CommunityPolicy = z.infer<typeof communityPolicySchema>;
export type CommunityPolicySection = z.infer<typeof communityPolicySectionSchema>;

export const POLICY_SECTION_IDS = [
  'safety',
  'accuracy',
  'respect',
  'privacy',
  'spam',
  'professional',
  'checks',
  'reports',
  'decisions',
  'verified',
] as const;

const policies: Record<LocaleCode, CommunityPolicy> = {
  en: communityPolicySchema.parse(enPolicyJson),
  ar: communityPolicySchema.parse(arPolicyJson),
};

export const COMMUNITY_POLICY_VERSION = policies.en.version;

export function getCommunityPolicy(locale: LocaleCode): CommunityPolicy {
  return locale === 'ar' ? policies.ar : policies.en;
}

export function getCommunityPolicyVersion(): number {
  return policies.en.version;
}

export function getCommunityPolicySections(locale: LocaleCode): CommunityPolicySection[] {
  return getCommunityPolicy(locale).sections;
}
