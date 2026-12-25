import { useTranslations } from 'next-intl';
import { LinkButton, Notice } from '@/components/ui';
import type { RiskLevel } from '@/db/schema';
import { riskLevelRank } from '@/modules/safety/types';

/**
 * A guide keeps the level it was written at. When the job is judged dangerous
 * by now and was not when the guide was written, the reader is told to stop.
 */
export function GuideRiskNotice({
  projectId,
  guideLevel,
  currentLevel,
  onProjectPage = false,
}: {
  projectId: string;
  guideLevel: RiskLevel;
  currentLevel: RiskLevel | null | undefined;
  onProjectPage?: boolean;
}) {
  const t = useTranslations('workspace');
  if (
    !currentLevel ||
    riskLevelRank(currentLevel) < riskLevelRank('high') ||
    riskLevelRank(currentLevel) <= riskLevelRank(guideLevel)
  ) {
    return null;
  }
  return (
    <div data-testid="guide-risk-raised">
      <Notice tone="danger" title={t('riskRaised.title')}>
        <p>
          {currentLevel === 'professional_only'
            ? t('riskRaised.professionalOnly')
            : t('riskRaised.high')}
        </p>
        {onProjectPage ? null : (
          <div className="mt-3 print:hidden">
            <LinkButton href={`/projects/${projectId}`} variant="secondary">
              {t('backToProject')}
            </LinkButton>
          </div>
        )}
      </Notice>
    </div>
  );
}
