export const TRUST_LEVELS = [
  'manufacturer',
  'standard',
  'expert',
  'user_document',
  'calculated',
  'general_ai',
  'community',
] as const;

export type TrustLevel = (typeof TRUST_LEVELS)[number];

export const RISK_LEVELS = [
  'low',
  'caution',
  'high',
  'professional_only',
] as const;

export type RiskLevel = (typeof RISK_LEVELS)[number];

export type ConfidenceBand = 'unsure' | 'likely' | 'veryLikely' | 'nearCertain';

export function clampConfidence(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getConfidenceBand(value: number): ConfidenceBand {
  const clamped = clampConfidence(value);
  if (clamped < 50) {
    return 'unsure';
  }
  if (clamped < 80) {
    return 'likely';
  }
  if (clamped < 95) {
    return 'veryLikely';
  }
  return 'nearCertain';
}
