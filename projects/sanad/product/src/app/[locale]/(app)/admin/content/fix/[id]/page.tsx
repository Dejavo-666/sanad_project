import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { formatDate } from '@/modules/plans/components/format';
import { FixActions } from '@/modules/studio/components/FixActions';
import { FixEditForm } from '@/modules/studio/components/FixEditForm';
import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
import { getAdminFix } from '@/modules/studio/fixes-admin';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type FixDetailPageProps = { params: Promise<{ locale: string; id: string }> };

export default async function FixDetailPage({ params }: FixDetailPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
  const pageLocale = locale as LocaleCode;
  const [t, tUi, result] = await Promise.all([
    getTranslations('studio'),
    getTranslations('ui'),
    getAdminFix(id),
  ]);
  if (!result) notFound();
  const { fix, content, versions, reports } = result;
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-fix-detail">
      <PageHeader
        eyebrow={t('list.tabs.fixes')}
        title={`${fix.productType} — ${fix.faultKey}`}
        description={t('list.updated', { date: formatDate(fix.updatedAt, pageLocale) })}
        backHref="/admin/content?tab=fixes"
        backLabel={t('review.backToList')}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={fix.status === 'active' ? 'success' : fix.status === 'review' ? 'warning' : 'danger'}>
          {t(`status.${fix.status === 'active' ? 'published' : fix.status === 'review' ? 'review' : 'hidden'}`)}
        </Badge>
        <Badge tone={fix.trust === 'expert' ? 'primary' : 'neutral'}>
          {t(`trust.${fix.trust}`)}
        </Badge>
        <Badge tone="neutral">
          {t('review.risk')}: {tUi(`risk.${fix.riskLevel}`)}
        </Badge>
        <Badge tone="neutral">{t('versions.version', { number: fix.version })}</Badge>
      </div>
      <p className="text-sm text-muted">
        {t('list.uses', { count: fix.uses })} · {t('list.solved', { count: fix.solved })} ·{' '}
        {t('list.notSolved', { count: fix.notSolved })}
      </p>

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-ink">{t('review.preview')}</h2>
        {fix.openCaseId ? (
          <div>
            <LinkButton href="/moderation" variant="secondary" size="md">
              {t('reports.openCase')}
            </LinkButton>
          </div>
        ) : (
          <FixActions fixId={fix.id} status={fix.status} />
        )}
      </Card>

      <Card padding="lg" className="flex flex-col gap-2">
        <h2 className="text-base font-semibold text-ink">{t('review.reportsTitle')}</h2>
        <p className="text-sm text-muted">{t('reports.noName')}</p>
        {reports.length === 0 ? (
          <p className="text-sm text-muted">{t('review.noReports')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {reports.map((report) => (
              <li key={report.id} className="rounded-control border border-line p-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-ink">{report.reason}</span>
                  <span className="text-xs text-muted">
                    {formatDate(report.createdAt, pageLocale)}
                  </span>
                </div>
                {report.details ? <p className="mt-1 text-ink">{report.details}</p> : null}
                {!fix.openCaseId &&
                (report.status === 'open' || report.status === 'reviewing') ? (
                  <div className="mt-2">
                    <StudioReportLookedAt pieceId={fix.id} reportId={report.id} />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {fix.openCaseId ? (
          <div>
            <LinkButton href="/moderation" variant="secondary" size="md">
              {t('reports.openCase')}
            </LinkButton>
          </div>
        ) : null}
      </Card>

      <FixEditForm key={fix.version} fixId={fix.id} initial={content} />

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
        {versions.length === 0 ? (
          <p className="text-sm text-muted">{t('versions.same')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {versions.map((row) => (
              <li key={row.version} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line p-2">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-ink">
                    {t('versions.version', { number: row.version })}
                  </span>
                  <span className="text-xs text-muted">
                    {row.editedBy
                      ? t('versions.by', {
                          name: row.editedBy,
                          date: formatDate(row.createdAt, pageLocale),
                        })
                      : t('versions.byDeleted', { date: formatDate(row.createdAt, pageLocale) })}
                  </span>
                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
                </div>
                <VersionRestoreButton kind="fix" id={fix.id} version={row.version} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
