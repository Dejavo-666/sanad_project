import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Badge, Card, LinkButton, Notice, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import { lessonContentSchema, type LessonContent } from '@/modules/academy/types';
import { diffLessonContents } from '@/modules/lesson-editor/diff';
import { PieceEditForm } from '@/modules/studio/components/PieceEditForm';
import { ReviewQuiz } from '@/modules/studio/components/ReviewQuiz';
import { ReviewReports } from '@/modules/studio/components/ReviewReports';
import { StudioReviewActions } from '@/modules/studio/components/StudioReviewActions';
import { VersionDiff } from '@/modules/studio/components/VersionDiff';
import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
import { formatDate } from '@/modules/plans/components/format';
import { lessonDiffEntries } from '@/modules/studio/diff-entries';
import { editorNames } from '@/modules/studio/editor-names';
import { publishedPieceHref } from '@/modules/studio/reader';
import { isAcademyLesson, replacedLessonSlug } from '@/modules/studio/status';
import {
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

function readContent(raw: unknown): LessonContent | null {
  const parsed = lessonContentSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function contentOf(version: { content: unknown } | undefined): {
  en?: LessonContent;
  ar?: LessonContent;
} {
  return (version?.content ?? {}) as { en?: LessonContent; ar?: LessonContent };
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

const CRITIC_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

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
  const enContent = readContent(stored.en);
  const arContent = readContent(stored.ar);
  const issues = issuesFromChecks(version?.checks);
  const critic = criticFindings(version?.critic);
  const compareFrom = Number(first(query.compareFrom));
  const compareTo = Number(first(query.compareTo));
  const fromVersion = versions.find((row) => row.version === compareFrom);
  const toVersion = versions.find((row) => row.version === compareTo);
  const comparison =
    fromVersion && toVersion && fromVersion !== toVersion
      ? { from: contentOf(fromVersion), to: contentOf(toVersion) }
      : null;
  const names = await editorNames(versions.map((row) => row.editedBy));
  const inAcademy = isAcademyLesson(piece);
  const replaces = replacedLessonSlug(piece);
  const lastError = (piece.brief as { lastError?: unknown }).lastError;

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

      {typeof lastError === 'string' && piece.status === 'draft' ? (
        <Notice tone="danger">
          {t('review.failed')}{' '}
          {lastError === 'budget_reached' ||
          lastError === 'ai_unavailable' ||
          lastError === 'ai_failed'
            ? t(`review.failedReason.${lastError}`)
            : t('review.failedReason.other')}
        </Notice>
      ) : null}
      {replaces ? (
        <Notice tone="info">{t('review.replacesNote')}</Notice>
      ) : null}
      {inAcademy ? (
        <Notice tone="info">
          <span className="flex flex-col gap-2">
            <span>{t('errors.lesson_in_editor')}</span>
            <span className="flex flex-wrap gap-2">
              <LinkButton href={publishedPieceHref(piece)} variant="secondary" size="md">
                {t('lessons.openLesson')}
              </LinkButton>
              {user.role === 'admin' ? (
                <LinkButton href={`/academy/lesson/${piece.slug}/edit`} variant="secondary" size="md">
                  {t('lessons.openEditor')}
                </LinkButton>
              ) : null}
            </span>
          </span>
        </Notice>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <Card padding="lg" className="flex flex-col gap-6">
          <h2 className="text-lg font-semibold text-ink">{t('review.preview')}</h2>
          {(['en', 'ar'] as const).map((loc) => {
            const content = loc === 'en' ? enContent : arContent;
            return (
              <section
                key={loc}
                lang={loc}
                dir={loc === 'ar' ? 'rtl' : 'ltr'}
                className="flex flex-col gap-2"
              >
                <p className="text-sm font-semibold text-muted">
                  {loc === 'en' ? t('review.english') : t('review.arabic')}
                </p>
                <h3 className="text-base font-semibold text-ink">{brief.title[loc]}</h3>
                <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
                  {brief.objectives[loc].map((objective, index) => (
                    <li key={index}>{objective}</li>
                  ))}
                </ul>
                {content ? (
                  <>
                    <LessonBody content={content} />
                    <ReviewQuiz quiz={content.quiz} />
                  </>
                ) : (
                  <p className="text-sm text-muted">{t('review.notWritten')}</p>
                )}
              </section>
            );
          })}
        </Card>

        <div className="flex flex-col gap-4">
          {inAcademy ? null : (
            <StudioReviewActions
              piece={{
                id: piece.id,
                status: piece.status,
                latestVersion: piece.latestVersion,
                riskLevel: piece.riskLevel,
                returnReason: piece.returnReason,
                publishedVersion: piece.publishedVersion,
              }}
              version={version?.version ?? null}
            />
          )}

          <Card padding="lg" className="flex flex-col gap-2" data-testid="checks-card">
            <h2 className="text-base font-semibold text-ink">{t('review.checksTitle')}</h2>
            {!version ? (
              <p className="text-sm text-muted">{t('review.notWritten')}</p>
            ) : issues.length === 0 ? (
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
                        {t(`review.checkSeverity.${issue.severity === 'error' ? 'error' : 'warning'}`)}
                      </Badge>
                      <p dir="ltr" lang="en" className="mt-1 text-start text-ink">{issue.message}</p>
                      <p dir="ltr" className="text-start text-xs text-muted">{issue.path}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <Card padding="lg" className="flex flex-col gap-2" data-testid="critic-card">
            <h2 className="text-base font-semibold text-ink">{t('review.criticTitle')}</h2>
            {!version ? (
              <p className="text-sm text-muted">{t('review.notWritten')}</p>
            ) : version.editedBy || (!critic && !version.criticError) ? (
              <p className="text-sm text-ink">{t('review.criticNotRun')}</p>
            ) : version.criticError ? (
              <p className="text-sm text-ink">{t('review.criticFailed')}</p>
            ) : critic && critic.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {critic.map((finding, index) => (
                  <li key={`${finding.quote}-${index}`} className="rounded-control border border-line p-2 text-sm">
                    <Badge tone={finding.severity === 'high' || finding.severity === 'critical' ? 'danger' : 'warning'}>
                      {t(`review.severity.${CRITIC_SEVERITIES.find((item) => item === finding.severity) ?? 'low'}`)}
                    </Badge>
                    <p className="mt-2 text-xs font-semibold text-muted">{t('review.quote')}</p>
                    <blockquote dir="auto" className="border-s-2 border-line ps-2 text-ink">
                      {finding.quote}
                    </blockquote>
                    <p dir="auto" className="mt-1 text-sm text-ink">{finding.explanation}</p>
                    {finding.suggestion ? (
                      <p dir="auto" className="mt-1 text-sm text-muted">{finding.suggestion}</p>
                    ) : null}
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
                    <bdi>{source.title}</bdi>
                    {source.publisher ? <> (<bdi>{source.publisher}</bdi>)</> : null}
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
              <ReviewReports targetId={piece.id} reports={reports} />
            )}
          </Card>
        </div>
      </div>

      {enContent && arContent && version && !inAcademy && piece.status !== 'checking' ? (
        <PieceEditForm
          key={version.version}
          pieceId={piece.id}
          version={version.version}
          hidden={piece.status === 'hidden'}
          initial={{ en: enContent, ar: arContent }}
        />
      ) : null}

      {comparison ? (
        <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
          <h2 className="text-base font-semibold text-ink">
            {t('versions.compareTitle', { from: compareFrom, to: compareTo })}
          </h2>
          <div>
            <LinkButton href={`/admin/content/${piece.id}`} variant="quiet" size="md">
              {t('versions.closeCompare')}
            </LinkButton>
          </div>
          {(['en', 'ar'] as const).map((loc) => (
            <section key={loc} className="flex flex-col gap-2" dir={loc === 'ar' ? 'rtl' : 'ltr'}>
              <h3 className="text-sm font-semibold text-ink">
                {loc === 'en' ? t('review.english') : t('review.arabic')}
              </h3>
              <VersionDiff
                entries={lessonDiffEntries(
                  diffLessonContents(comparison.from[loc], comparison.to[loc]),
                  comparison.from[loc],
                  comparison.to[loc],
                )}
              />
            </section>
          ))}
        </Card>
      ) : null}

      <Card padding="lg" className="flex flex-col gap-3" data-testid="versions-card">
        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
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
                    {t('versions.by', {
                      name:
                        (row.editedBy ? names.get(row.editedBy) : undefined) ??
                        (row.critic === null && row.criticError === null
                          ? t('versions.deletedAccount')
                          : t('versions.writtenByAi')),
                      date: formatDate(row.createdAt.toISOString(), pageLocale),
                    })}
                  </span>
                  {row.note ? <span dir="auto" className="text-xs text-muted">{row.note}</span> : null}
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
                  {row.version !== piece.latestVersion &&
                  !inAcademy &&
                  piece.status !== 'checking' ? (
                    <VersionRestoreButton
                      kind="piece"
                      id={piece.id}
                      version={row.version}
                      currentVersion={piece.latestVersion}
                    />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
