import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import { lessonContentSchema, type LessonContentPublic } from '@/modules/academy/types';
import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
import { StudioReviewActions } from '@/modules/studio/components/StudioReviewActions';
import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
import { formatDate } from '@/modules/plans/components/format';
import {
  compareStudioVersions,
  getStudioPieceDetail,
  listStudioVersions,
} from '@/modules/studio/service';
import type { StudioIssue } from '@/modules/studio/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type PieceDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function publicContent(raw: unknown): LessonContentPublic | null {
  const parsed = lessonContentSchema.safeParse(raw);
  if (!parsed.success) return null;
  const full = parsed.data;
  return {
    ...full,
    quiz: full.quiz.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
    })),
  };
}

function issuesFromChecks(checks: unknown): StudioIssue[] {
  if (Array.isArray(checks)) return checks as StudioIssue[];
  if (checks && typeof checks === 'object') {
    const record = checks as { issues?: unknown; errors?: unknown; warnings?: unknown };
    if (Array.isArray(record.issues)) return record.issues as StudioIssue[];
    const merged = [
      ...(Array.isArray(record.errors) ? record.errors : []),
      ...(Array.isArray(record.warnings) ? record.warnings : []),
    ];
    return merged as StudioIssue[];
  }
  return [];
}

type CriticFindingView = {
  category?: string;
  severity?: string;
  quote?: string;
  explanation?: string;
  suggestion?: string;
};

function criticFindings(raw: unknown): CriticFindingView[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.filter(
    (item): item is CriticFindingView => typeof item === 'object' && item !== null,
  );
}

export default async function StudioPieceDetailPage({
  params,
  searchParams,
}: PieceDetailPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
  const pageLocale = locale as LocaleCode;
  const query = await searchParams;
  const [t, tUi, detail, versions] = await Promise.all([
    getTranslations('studio'),
    getTranslations('ui'),
    getStudioPieceDetail(id),
    listStudioVersions(id),
  ]);
  if (!detail) notFound();
  const { piece, brief, version, reports, sources } = detail;
  const stored = (version?.content ?? {}) as { en?: unknown; ar?: unknown };
  const enContent = publicContent(stored.en);
  const arContent = publicContent(stored.ar);
  const issues = issuesFromChecks(version?.checks);
  const critic = criticFindings(version?.critic);
  const compareFrom = Number(first(query.compareFrom));
  const compareTo = Number(first(query.compareTo));
  let comparison: Awaited<ReturnType<typeof compareStudioVersions>> | null = null;
  if (
    Number.isInteger(compareFrom) &&
    Number.isInteger(compareTo) &&
    compareFrom >= 1 &&
    compareTo >= 1 &&
    compareFrom !== compareTo
  ) {
    try {
      comparison = await compareStudioVersions(id, compareFrom, compareTo);
    } catch {
      comparison = null;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-piece-detail">
      <PageHeader
        eyebrow={t(`kinds.${piece.kind}`)}
        title={brief.title[pageLocale]}
        description={t('list.updated', { date: formatDate(piece.updatedAt.toISOString(), pageLocale) })}
        backHref="/admin/content"
        backLabel={t('review.backToList')}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={piece.status === 'published' ? 'success' : piece.status === 'hidden' ? 'danger' : 'warning'}>
          {t(`status.${piece.status}`)}
        </Badge>
        <Badge tone={piece.trust === 'expert' ? 'primary' : 'neutral'}>
          {t(`trust.${piece.trust}`)}
        </Badge>
        <Badge tone="neutral">
          {t('review.risk')}: {tUi(`risk.${piece.riskLevel}`)}
        </Badge>
        {version ? <Badge tone="neutral">{t('versions.version', { number: version.version })}</Badge> : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <Card padding="lg" className="flex flex-col gap-6">
          <h2 className="text-lg font-semibold text-ink">{t('review.preview')}</h2>
          <div className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-ink">{t('review.english')}</h3>
            {enContent ? <LessonBody content={enContent} /> : <p className="text-sm text-muted">{t('review.failed')}</p>}
          </div>
          <div className="flex flex-col gap-2" dir="rtl">
            <h3 className="text-base font-semibold text-ink">{t('review.arabic')}</h3>
            {arContent ? (
              <LessonBody content={arContent} />
            ) : (
              <p className="text-sm text-muted">{t('review.failed')}</p>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <StudioReviewActions
            piece={{
              id: piece.id,
              status: piece.status,
              latestVersion: piece.latestVersion,
              riskLevel: piece.riskLevel,
              returnReason: piece.returnReason,
              publishedVersion: piece.publishedVersion,
              outdatedAfter: piece.outdatedAfter ? String(piece.outdatedAfter) : null,
            }}
            version={version?.version ?? piece.latestVersion}
          />

          <Card padding="lg" className="flex flex-col gap-2" data-testid="checks-card">
            <h2 className="text-base font-semibold text-ink">{t('review.checksTitle')}</h2>
            {issues.length === 0 ? (
              <p className="text-sm text-ink">{t('review.checksClean')}</p>
            ) : (
              <>
                <p className="text-sm font-medium text-ink">
                  {t('review.checksIssues', { count: issues.length })}
                </p>
                <ul className="flex flex-col gap-2">
                  {issues.map((issue, index) => (
                    <li key={`${issue.path}-${index}`} className="rounded-control border border-line p-2 text-sm">
                      <Badge tone={issue.severity === 'error' ? 'danger' : 'warning'}>
                        {issue.severity}
                      </Badge>
                      <p className="mt-1 text-ink">{issue.message}</p>
                      <p className="text-xs text-muted">{issue.path}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <Card padding="lg" className="flex flex-col gap-2" data-testid="critic-card">
            <h2 className="text-base font-semibold text-ink">{t('review.criticTitle')}</h2>
            {version?.criticError ? (
              <p className="text-sm text-ink">{t('review.criticFailed')}</p>
            ) : critic && critic.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {critic.map((finding, index) => (
                  <li key={`${finding.quote}-${index}`} className="rounded-control border border-line p-2 text-sm">
                    <Badge tone={finding.severity === 'high' || finding.severity === 'critical' ? 'danger' : 'warning'}>
                      {t(`review.severity.${finding.severity ?? 'low'}`)}
                    </Badge>
                    <p className="mt-1 text-ink">“{finding.quote}”</p>
                    <p className="text-sm text-muted">{finding.explanation}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink">{t('review.criticClean')}</p>
            )}
          </Card>

          <Card padding="lg" className="flex flex-col gap-2" data-testid="sources-card">
            <h2 className="text-base font-semibold text-ink">{t('review.sourcesTitle')}</h2>
            {sources.length === 0 ? (
              <p className="text-sm text-muted">{t('review.noSources')}</p>
            ) : (
              <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
                {sources.map((source) => (
                  <li key={source.id}>
                    {source.title}
                    {source.publisher ? ` — ${source.publisher}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card padding="lg" className="flex flex-col gap-2" data-testid="reports-card">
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
                    {report.status === 'open' || report.status === 'reviewing' ? (
                      <div className="mt-2">
                        <StudioReportLookedAt pieceId={piece.id} reportId={report.id} />
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-muted">{report.status}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {comparison ? (
        <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
          <h2 className="text-base font-semibold text-ink">
            {t('versions.compareTitle')}: {t('versions.version', { number: compareFrom })} →{' '}
            {t('versions.version', { number: compareTo })}
          </h2>
          <LinkButton href={`/admin/content/${piece.id}`} variant="quiet" size="md">
            {t('versions.compare')}
          </LinkButton>
          {(['en', 'ar'] as const).map((loc) => {
            const diff = comparison[loc];
            const changed = diff.blocks.filter((block) => block.status !== 'unchanged');
            return (
              <div key={loc} className="flex flex-col gap-2" dir={loc === 'ar' ? 'rtl' : 'ltr'}>
                <h3 className="text-sm font-semibold text-ink">
                  {loc === 'en' ? t('review.english') : t('review.arabic')}
                </h3>
                {changed.length === 0 ? (
                  <p className="text-sm text-muted">{t('versions.same')}</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {changed.map((block) => (
                      <li key={`${loc}-${block.index}`} className="rounded-control border border-line p-2 text-sm">
                        <Badge tone={block.status === 'added' ? 'success' : block.status === 'removed' ? 'danger' : 'warning'}>
                          {block.status === 'added'
                            ? t('versions.added')
                            : block.status === 'removed'
                              ? t('versions.removed')
                              : t('versions.changed')}
                        </Badge>
                        {block.changes.length > 0 ? (
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <p className="text-xs font-semibold text-muted">{t('versions.previousVersion')}</p>
                              {block.changes.map((change) => (
                                <p key={change.path} className="text-ink">{change.before}</p>
                              ))}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-muted">{t('versions.thisVersion')}</p>
                              {block.changes.map((change) => (
                                <p key={change.path} className="text-ink">{change.after}</p>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="mt-1 text-muted">
                            {block.status === 'added'
                              ? JSON.stringify(block.current)
                              : JSON.stringify(block.previous)}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </Card>
      ) : null}

      <Card padding="lg" className="flex flex-col gap-3" data-testid="versions-card">
        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
        <p className="text-sm text-muted">{t('versions.editLosesExpert')}</p>
        <ul className="flex flex-col gap-2">
          {versions.map((row, index) => {
            const previous = versions[index + 1];
            return (
              <li key={row.version} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line p-2">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-ink">
                    {t('versions.version', { number: row.version })}
                  </span>
                  <span className="text-xs text-muted">
                    {row.editedBy
                      ? t('versions.by', {
                          name: row.editedBy,
                          date: formatDate(row.createdAt.toISOString(), pageLocale),
                        })
                      : t('versions.byDeleted', {
                          date: formatDate(row.createdAt.toISOString(), pageLocale),
                        })}
                  </span>
                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {previous ? (
                    <LinkButton
                      href={`/admin/content/${piece.id}?compareFrom=${previous.version}&compareTo=${row.version}`}
                      variant="quiet"
                      size="md"
                    >
                      {t('versions.compare')}
                    </LinkButton>
                  ) : null}
                  <VersionRestoreButton kind="piece" id={piece.id} version={row.version} />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
