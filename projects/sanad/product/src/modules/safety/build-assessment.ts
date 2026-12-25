import 'server-only';
import arSafetyMessages from '../../../messages/ar/safety.json' with { type: 'json' };
import enSafetyMessages from '../../../messages/en/safety.json' with { type: 'json' };
import type { RiskLevel } from '@/db/schema';
import { getRegionPack } from '@/modules/regions/packs';
import {
  normalizeAiHazards,
  normalizeRuleIds,
  normalizeStringArray,
  type AiSafetyAssessResult,
} from './ai-answer';
import { evaluateRules, maxRiskLevel, riskLevelRank } from './rules';
import type {
  LocalizedText,
  RiskAssessment,
  RiskReason,
  RiskRequirement,
  RuleMatch,
  SafetyHazard,
  SafetyRuleEvaluation,
} from './types';

// Puts one assessment together from the written rules, the AI's answer and,
// without a new answer, what the AI said earlier.

function buildRequirementsFromMatches(
  matches: readonly RuleMatch[],
): RiskRequirement[] {
  const requirements: RiskRequirement[] = [];
  const seen = new Set<string>();
  for (const match of matches) {
    const enList = match.requirements.en ?? [];
    const arList = match.requirements.ar ?? [];
    const count = Math.max(enList.length, arList.length);
    for (let index = 0; index < count; index += 1) {
      const enText = (enList[index] ?? arList[index] ?? '').trim();
      const arText = (arList[index] ?? enList[index] ?? '').trim();
      if (!enText && !arText) {
        continue;
      }
      const itemKey = `safety:${match.ruleId}:${index}`;
      if (seen.has(itemKey)) {
        continue;
      }
      seen.add(itemKey);
      requirements.push({
        itemKey,
        ruleId: match.ruleId,
        text: { en: enText || arText, ar: arText || enText },
      });
    }
  }
  return requirements;
}

function buildHazardsFromMatches(matches: readonly RuleMatch[]): SafetyHazard[] {
  const hazards: SafetyHazard[] = [];
  const seen = new Set<string>();
  for (const match of matches) {
    if (seen.has(match.ruleId)) {
      continue;
    }
    seen.add(match.ruleId);
    const enDo = (match.requirements.en ?? []).join('\n');
    const arDo = (match.requirements.ar ?? []).join('\n');
    hazards.push({
      id: `rule:${match.ruleId}`,
      ruleId: match.ruleId,
      source: 'rule',
      title: match.title,
      why: match.why,
      whatToDo: { en: enDo || match.why.en, ar: arDo || match.why.ar },
      professional: match.professional,
    });
  }
  return hazards;
}

function pickProfessional(
  matches: readonly RuleMatch[],
  hazards: readonly SafetyHazard[],
): LocalizedText | null {
  let best: RuleMatch | null = null;
  for (const match of matches) {
    if (!best || riskLevelRank(match.level) > riskLevelRank(best.level)) {
      best = match;
    }
  }
  if (best) {
    return best.professional;
  }
  const aiProfessional = hazards.find(
    (hazard) => hazard.source === 'ai' && hazard.professional,
  )?.professional;
  return aiProfessional ?? null;
}

type BuildAssessmentInput = {
  projectId: string;
  rawText: string;
  baseEvaluation: SafetyRuleEvaluation;
  /** Null when the AI gave no answer: limit, budget, no key or a failed call. */
  aiResult: AiSafetyAssessResult | null;
  /** The last saved result, needed only when the AI gave no answer. */
  earlier: RiskAssessment | null;
  ownerCountry: string | null;
  basis: string | undefined;
};

/**
 * Without a new AI answer, everything the AI said earlier stays in force (its
 * level, the rules it named, its hazards and open questions): the written rules
 * may raise the level, but only a new answer from the AI may lower the AI's.
 */
export function buildAssessment({
  projectId,
  rawText,
  baseEvaluation,
  aiResult,
  earlier,
  ownerCountry,
  basis,
}: BuildAssessmentInput): RiskAssessment {
  const aiAvailable = aiResult !== null;
  const namedRuleIds = aiResult
    ? normalizeRuleIds(aiResult.ruleIds ?? aiResult.rule_ids)
    : (earlier?.aiRuleIds ?? []);
  const evaluation: SafetyRuleEvaluation =
    namedRuleIds.length > 0
      ? evaluateRules(
          rawText,
          aiResult
            ? { includeRuleIds: namedRuleIds }
            : { keptRuleIds: namedRuleIds },
        )
      : baseEvaluation;
  const aiRuleIds = namedRuleIds.filter((ruleId) =>
    evaluation.matchedRuleIds.includes(ruleId),
  );
  const ruleLevel = evaluation.level;
  const aiLevel = aiResult ? aiResult.level : (earlier?.aiLevel ?? null);
  const levelFound = maxRiskLevel(ruleLevel, aiLevel ?? 'low');
  const effectiveLevel: RiskLevel = aiAvailable
    ? levelFound
    : maxRiskLevel(levelFound, 'caution');

  const matchHazards = buildHazardsFromMatches(evaluation.matches);
  const aiHazards = aiResult
    ? normalizeAiHazards(aiResult)
    : (earlier?.hazards ?? []).filter((hazard) => hazard.source === 'ai');
  const hazards = [...matchHazards, ...aiHazards];
  const reasons: RiskReason[] = evaluation.matches.map((match) => ({
    ruleId: match.ruleId,
    source: 'rule',
    code: `rule:${match.ruleId}`,
    text: match.why,
  }));
  const matchedRuleIds = evaluation.matchedRuleIds;
  const regionPack = getRegionPack(ownerCountry);
  const licensingEntry = regionPack.licensedWork.find((entry) =>
    matchedRuleIds.some((ruleId) => entry.ruleIds.includes(ruleId)),
  );
  if (licensingEntry) {
    reasons.push({
      ruleId: null,
      source: 'rule',
      code: 'local_licensing',
      text: {
        en: licensingEntry.rule || licensingEntry.work,
        ar:
          licensingEntry.ruleAr ||
          licensingEntry.rule ||
          licensingEntry.workAr ||
          licensingEntry.work,
      },
    });
  }
  for (const hazard of aiHazards) {
    reasons.push({
      ruleId: null,
      source: 'ai',
      code: 'ai:hazard',
      text: hazard.why,
    });
  }
  if (aiLevel && riskLevelRank(aiLevel) > riskLevelRank(ruleLevel)) {
    reasons.push({
      ruleId: null,
      source: 'ai',
      code: 'ai:level',
      text: {
        en: String(enSafetyMessages.aiLevelReason).replace('{level}', aiLevel),
        ar: String(arSafetyMessages.aiLevelReason).replace('{level}', aiLevel),
      },
    });
  }
  if (
    !aiAvailable &&
    riskLevelRank(effectiveLevel) > riskLevelRank(levelFound)
  ) {
    reasons.push({
      ruleId: null,
      source: 'rule',
      code: 'fallback:caution',
      text: {
        en: enSafetyMessages.fallbackCautionReason,
        ar: arSafetyMessages.fallbackCautionReason,
      },
    });
  }
  const filteredReasons = reasons.filter(
    (reason) =>
      reason.text.en.trim().length > 0 ||
      reason.text.ar.trim().length > 0 ||
      reason.ruleId !== null,
  );

  let requirements: RiskRequirement[] = buildRequirementsFromMatches(
    evaluation.matches,
  );
  if (effectiveLevel === 'high' && requirements.length === 0) {
    const fallbackEn =
      typeof enSafetyMessages.defaultRequirement === 'string'
        ? enSafetyMessages.defaultRequirement
        : 'I will read and follow the safety instructions before starting.';
    const fallbackAr =
      typeof arSafetyMessages.defaultRequirement === 'string'
        ? arSafetyMessages.defaultRequirement
        : 'سأقرأ تعليمات السلامة وألتزم بها قبل البدء.';
    requirements = [
      {
        itemKey: 'safety:general:0',
        ruleId: null,
        text: { en: fallbackEn, ar: fallbackAr },
      },
    ];
  }

  const missingInformation = aiResult
    ? normalizeStringArray(
        aiResult.missingInformation ?? aiResult.missing_information,
      )
    : (earlier?.missingInformation ?? []);
  const ruleIds = Array.from(
    new Set([...matchedRuleIds, ...namedRuleIds]),
  );
  const professional =
    pickProfessional(evaluation.matches, hazards) ??
    (earlier?.aiLevel ? earlier.professional : null);

  return {
    projectId,
    level: effectiveLevel,
    ruleLevel,
    aiLevel,
    aiAvailable,
    reasons: filteredReasons,
    hazards,
    requirements,
    checklist: requirements,
    missingInformation,
    ruleIds,
    matchedRuleIds,
    aiRuleIds,
    professional,
    assessedAt: new Date().toISOString(),
    ...(basis ? { basis } : {}),
  };
}
