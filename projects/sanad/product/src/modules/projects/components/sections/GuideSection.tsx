import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Section } from '@/components/ui';
import type { LocaleCode, RiskLevel, TrustLevel } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listFacts } from '@/modules/claims/facts';
import { getGuideState } from '@/modules/guides/service';
import { getProgress } from '@/modules/guides/progress';
import { getConfirmedProduct } from '@/modules/identification/service';
import { getUsableDocuments } from '@/modules/manual-search/service';
import { getSafetyChecklist } from '@/modules/safety/service';
import type { RiskAssessment } from '@/modules/safety/types';
import { aiStatus } from '@/server/ai';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';
import { ensureRiskAssessment } from './risk';
import {
  GuideSectionClient,
  type GuideSectionMissingKey,
} from '@/modules/guides/components/GuideSectionClient';

export type GuideSectionProps = {
  project: ProjectDetailView;
};

function descriptionIsEnough(goal: string | null): boolean {
  const trimmed = (goal ?? '').trim();
  if (trimmed.length < 12) {
    return false;
  }
  const words = trimmed.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.length >= 2;
}

export async function GuideSection({ project }: GuideSectionProps) {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;
  const t = await getTranslations('workspace');

  const [product, docs, state, facts] = await Promise.all([
    getConfirmedProduct(user.id, project.id),
    getUsableDocuments(project.id),
    getGuideState(user.id, project.id),
    listFacts(project.id),
  ]);

  // Shared with SafetySection: one assessment per request, never a second,
  // concurrent risk assessment (that empties the safety checklist).
  let risk: RiskAssessment | null = null;
  try {
    risk = await ensureRiskAssessment(project);
  } catch {
    risk = null;
  }
  const safetyChecklist =
    risk?.level === 'high' ? await getSafetyChecklist(project.id) : [];
  const safetyConfirmed =
    risk?.level === 'high'
      ? safetyChecklist.length > 0 &&
        safetyChecklist.every((item) => item.checked)
      : true;

  const canSkipIdentification =
    project.kind === 'build' ||
    project.kind === 'grow' ||
    project.kind === 'create';
  const productReady =
    Boolean(product) ||
    (canSkipIdentification && descriptionIsEnough(project.goal));

  const missing: Array<{ key: GuideSectionMissingKey; href: string }> = [];
  if (!productReady) {
    missing.push({
      key: 'product',
      href: `/${locale}/projects/${project.id}#project-identification`,
    });
  }
  if (docs.length === 0) {
    missing.push({
      key: 'manual',
      href: `/${locale}/projects/${project.id}#project-manuals`,
    });
  }
  if (!risk) {
    missing.push({
      key: 'safetyCheck',
      href: `/${locale}/projects/${project.id}#project-safety`,
    });
  } else if (risk.level === 'high' && !safetyConfirmed) {
    missing.push({
      key: 'safetyConfirm',
      href: `/${locale}/projects/${project.id}#project-safety`,
    });
  }

  const canCreate =
    productReady &&
    risk !== null &&
    (risk.level !== 'high' || safetyConfirmed);

  const active = state.activeGuide;
  let activeSummary: {
    id: string;
    version: number;
    locale?: LocaleCode;
    riskLevel: RiskLevel;
    trust: TrustLevel;
    goal: string;
    stepCount: number;
    started: boolean;
    continueStepKey: string | null;
    continueStepNumber: number | null;
  } | null = null;
  if (active) {
    const progress = await getProgress(project.id, {
      userId: user.id,
      guideId: active.id,
    }).catch(() => null);
    activeSummary = {
      id: active.id,
      version: active.version,
      locale: active.locale,
      riskLevel: active.riskLevel,
      trust: active.trust,
      goal:
        active.content.overview.goal ||
        active.content.overview.finalResult ||
        project.title,
      stepCount: active.content.steps.length,
      started: progress?.started ?? false,
      continueStepKey: progress?.continueStepKey ?? null,
      continueStepNumber:
        progress && progress.continueStepIndex >= 0
          ? progress.continueStepIndex + 1
          : null,
    };
  }

  const latestFailed =
    state.latest && state.latest.status === 'failed'
      ? {
          version: state.latest.version,
          stage:
            typeof state.latest.checks.failedStage === 'string'
              ? state.latest.checks.failedStage
              : null,
        }
      : null;

  const status = aiStatus();

  return (
    <Section id="project-guide" title={t('guideLabel')}>
      <GuideSectionClient
        projectId={project.id}
        locale={locale}
        missing={missing}
        canCreate={canCreate}
        aiAvailable={status.available}
        aiReason={
          status.reason === 'budget_reached'
            ? 'budget_reached'
            : status.reason === 'no_key'
              ? 'no_key'
              : null
        }
        activeGuide={activeSummary}
        currentRiskLevel={risk?.level ?? null}
        facts={facts}
        latestFailed={latestFailed}
        guides={state.guides.map((guide) => ({
          id: guide.id,
          version: guide.version,
          status: guide.status,
          riskLevel: guide.riskLevel,
          locale: guide.locale,
          createdAt: guide.createdAt,
          isActive: active?.id === guide.id,
        }))}
      />
    </Section>
  );
}
