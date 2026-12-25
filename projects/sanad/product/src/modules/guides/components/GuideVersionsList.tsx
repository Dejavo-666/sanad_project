'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui';
import type { LocaleCode, RiskLevel } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { GuideLanguageLabel } from '@/modules/regions/components/GuideLanguageLabel';

export type GuideSectionGuideItem = {
  id: string;
  version: number;
  status: 'draft' | 'ready' | 'failed';
  riskLevel: RiskLevel;
  locale?: LocaleCode;
  createdAt: string;
  isActive: boolean;
};

/** Every version of the guide, with a link to each; nothing when there is none. */
export function GuideVersionsList({
  projectId,
  locale,
  guides,
}: {
  projectId: string;
  locale: LocaleCode;
  guides: GuideSectionGuideItem[];
}) {
  const t = useTranslations('workspace');
  if (guides.length === 0) {
    return null;
  }
  return (
    <details open className="rounded-card border border-line bg-card p-4">
      <summary className="min-h-11 cursor-pointer text-sm font-semibold text-ink">
        {t('versionsTitle')}
      </summary>
      <ul className="mt-2 flex flex-col gap-1.5" data-testid="guide-versions">
        {guides.map((guide) => (
          <li key={guide.id} className="flex flex-wrap items-center gap-2">
            <Link
              href={
                guide.isActive
                  ? `/projects/${projectId}/guide`
                  : `/projects/${projectId}/guide?guideId=${encodeURIComponent(guide.id)}`
              }
              prefetch={false}
              className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
              data-testid={`guide-version-link-${guide.version}`}
            >
              {t('versionLabel', { version: guide.version })}
              <GuideLanguageLabel locale={guide.locale} />
            </Link>
            {guide.isActive ? (
              <Badge tone="primary">{t('activeVersion')}</Badge>
            ) : (
              <Badge tone="neutral">{t('oldVersion')}</Badge>
            )}
            <span className="text-xs text-muted">
              {new Date(guide.createdAt).toLocaleDateString(locale, {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
