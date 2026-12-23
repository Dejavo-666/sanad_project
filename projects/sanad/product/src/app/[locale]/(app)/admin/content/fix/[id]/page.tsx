import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { formatDate } from '@/modules/plans/components/format';
import { FixActions } from '@/modules/studio/components/FixActions';
import { FixEditForm } from '@/modules/studio/components/FixEditForm';
import { ReviewReports } from '@/modules/studio/components/ReviewReports';
import { VersionDiff } from '@/modules/studio/components/VersionDiff';
import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
import { editorNames } from '@/modules/studio/editor-names';
import { diffFixContents, getAdminFix } from '@/modules/studio/fixes-admin';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type FixDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FixDetailPage({ params, searchParams }: FixDetailPageProps) {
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
  const compareFrom = Number((await searchParams).compareFrom);
  const older = versions.find((row) => row.version === compareFrom);
  const changes = older ? diffFixContents(older.content, content).changed : null;
  const names = await editorNames(versions.map((row) => row.editedBy));
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-fix-detail">
      <PageHeader
        eyebrow={t('list.tabs.fixes')}
        title={`${fix.productType}: ${fix.faultKey}`}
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
        <h2 className="text-base font-semibold text-ink">{t('fixes.decide')}</h2>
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
          <ReviewReports
            targetId={fix.id}
            reports={reports}
            decidedElsewhere={fix.openCaseId !== null}
          />
        )}
      </Card>

      {fix.openCaseId ? null : (
        <FixEditForm key={fix.version} fixId={fix.id} version={fix.version} initial={content} />
      )}

      {changes ? (
        <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
          <h2 className="text-base font-semibold text-ink">
            {t('versions.compareTitle', { from: compareFrom, to: fix.version })}
          </h2>
          <div>
            <LinkButton href={`/admin/content/fix/${fix.id}`} variant="quiet" size="md">
              {t('versions.closeCompare')}
            </LinkButton>
          </div>
          <VersionDiff
            entries={changes.map((change) => ({
              key: change.path,
              status: change.before ? (change.after ? 'changed' : 'removed') : 'added',
              before: change.before ? [change.before] : [],
              after: change.after ? [change.after] : [],
            }))}
          />
        </Card>
      ) : null}

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
        {versions.length === 0 ? (
          <p className="text-sm text-muted">{t('versions.none')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {versions.map((row) => (
              <li key={row.version} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line p-2">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-ink">
                    {t('versions.version', { number: row.version })}
                  </span>
                  <span className="text-xs text-muted">
                    {t('versions.replacedBy', {
                      name:
                        (row.editedBy ? names.get(row.editedBy) : undefined) ??
                        t('versions.deletedAccount'),
                      date: formatDate(row.createdAt, pageLocale),
                    })}
                  </span>
                  {row.note ? <span dir="auto" className="text-xs text-muted">{row.note}</span> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <LinkButton
                    href={`/admin/content/fix/${fix.id}?compareFrom=${row.version}`}
                    variant="quiet"
                    size="md"
                  >
                    {t('versions.compare')}
                  </LinkButton>
                  {fix.openCaseId ? null : (
                    <VersionRestoreButton
                      kind="fix"
                      id={fix.id}
                      version={row.version}
                      currentVersion={fix.version}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
