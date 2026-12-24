import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { FileText } from 'lucide-react';
import { Badge, Card, EmptyState, LinkButton, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getTopCategories } from '@/modules/accounts/service';
import { LessonRowActions } from '@/modules/studio/components/LessonRowActions';
import { formatDate } from '@/modules/plans/components/format';
import { listAdminFixes } from '@/modules/studio/fixes-admin';
import { listAdminLessons } from '@/modules/studio/lessons';
import { listStudioPieces } from '@/modules/studio/service';
import { studioBriefSchema, STUDIO_KINDS, STUDIO_STATUSES } from '@/modules/studio/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ContentPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function titleOf(brief: unknown, fallback: string, locale: 'en' | 'ar'): string {
  const parsed = studioBriefSchema.safeParse(brief);
  if (parsed.success) return parsed.data.title[locale];
  return fallback;
}

function lessonTitle(title: Record<string, unknown>, locale: 'en' | 'ar'): string {
  const value = title[locale];
  if (typeof value === 'string' && value.trim()) return value;
  const other = title[locale === 'en' ? 'ar' : 'en'];
  return typeof other === 'string' && other.trim() ? other : '';
}

const TABS = ['review', 'pieces', 'lessons', 'fixes'] as const;
type Tab = (typeof TABS)[number];

export default async function AdminContentPage({ params, searchParams }: ContentPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
  const pageLocale = locale as LocaleCode;
  const query = await searchParams;
  const tabRaw = first(query.tab);
  const tab: Tab = (TABS as readonly string[]).includes(tabRaw ?? '')
    ? (tabRaw as Tab)
    : 'review';
  const kind = first(query.kind) ?? '';
  const category = first(query.category) ?? '';
  const status = first(query.status) ?? '';
  const reportedOnly = first(query.reportedOnly) === '1';
  const pageRaw = Number(first(query.page));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  const [t, categories] = await Promise.all([
    getTranslations('studio'),
    getTopCategories(),
  ]);

  const kindFilter = STUDIO_KINDS.find((value) => value === kind);
  const reviewPieces =
    tab === 'review'
      ? await listStudioPieces({
          kind: kindFilter,
          categorySlug: category || undefined,
          reportedOnly,
          includeOutdated: true,
          page,
        })
      : null;
  // Lessons have their own kind: a filter on another kind leaves them out.
  const waitingLessons =
    tab === 'review' && (!kindFilter || kindFilter === 'lesson')
      ? await listAdminLessons({
          categorySlug: category || undefined,
          reportedOnly,
          waitingOnly: true,
          page,
        })
      : null;
  const pieces =
    tab === 'pieces'
      ? await listStudioPieces({
          kind: kindFilter,
          categorySlug: category || undefined,
          status: (STUDIO_STATUSES as readonly string[]).includes(status)
            ? (status as (typeof STUDIO_STATUSES)[number])
            : undefined,
          reportedOnly,
          page,
        })
      : null;
  const lessons =
    tab === 'lessons'
      ? await listAdminLessons({
          page,
          categorySlug: category || undefined,
          reportedOnly,
        })
      : null;
  const fixes =
    tab === 'fixes'
      ? await listAdminFixes({
          page,
          categorySlug: category || undefined,
          reportedOnly,
          status: status || undefined,
        })
      : null;

  const shown = { review: [reviewPieces, waitingLessons], pieces: [pieces], lessons: [lessons], fixes: [fixes] }[tab];
  const pageCount = Math.max(
    1,
    ...shown.map((list) => (list ? Math.ceil(list.total / list.pageSize) : 1)),
  );
  const pageHref = (target: number) => {
    const search = new URLSearchParams({ tab, page: String(target) });
    if (kind) search.set('kind', kind);
    if (category) search.set('category', category);
    if (status) search.set('status', status);
    if (reportedOnly) search.set('reportedOnly', '1');
    return `/admin/content?${search.toString()}`;
  };

  const renderPieceRows = (items: NonNullable<typeof pieces>['items']) => (
    <ul className="flex flex-col gap-3" data-testid="studio-pieces-list">
      {items.map(({ piece, reportCount }) => (
        <li key={piece.id}>
          <Card padding="md" className="flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Link href={`/admin/content/${piece.id}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
                {titleOf(piece.brief, piece.slug, pageLocale)}
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{t(`kinds.${piece.kind}`)}</Badge>
                <Badge tone={piece.status === 'published' ? 'success' : piece.status === 'hidden' ? 'danger' : 'warning'}>
                  {t(`status.${piece.status}`)}
                </Badge>
                {piece.outdatedAfter &&
                String(piece.outdatedAfter) <= new Date().toISOString().slice(0, 10) ? (
                  <Badge tone="warning">{t('list.outdated')}</Badge>
                ) : null}
                {reportCount > 0 ? (
                  <Badge tone="warning">{t('list.reports', { count: reportCount })}</Badge>
                ) : null}
                {piece.status === 'draft' && (piece.brief as { lastError?: unknown }).lastError ? (
                  <Badge tone="danger">{t('list.notFinished')}</Badge>
                ) : null}
              </div>
            </div>
            <p className="text-sm text-muted">
              {t('list.updated', { date: formatDate(piece.updatedAt.toISOString(), pageLocale) })}
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );

  const renderLessonRows = (items: NonNullable<typeof lessons>['items']) => (
    <ul className="flex flex-col gap-3" data-testid="studio-lessons-list">
      {items.map((lesson) => (
        <li key={lesson.id}>
          <Card padding="md" className="flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="text-base font-semibold text-ink">
                {lessonTitle(lesson.title, pageLocale)}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {lesson.contents.some((content) => content.isOutdated) ? (
                  <Badge tone="warning">{t('list.outdated')}</Badge>
                ) : null}
                {lesson.reportCount > 0 ? (
                  <Badge tone="warning">{t('list.reports', { count: lesson.reportCount })}</Badge>
                ) : null}
                {lesson.holdCaseId ? <Badge tone="danger">{t('status.hidden')}</Badge> : null}
              </div>
            </div>
            <p className="text-sm text-muted">
              {t('list.updated', { date: formatDate(lesson.updatedAt, pageLocale) })}
            </p>
            <LessonRowActions
              canEdit={user.role === 'admin'}
              lesson={{
                id: lesson.id,
                slug: lesson.slug,
                holdCaseId: lesson.holdCaseId,
                heldByAdmin: lesson.heldByAdmin,
                reports: lesson.reports,
                contents: lesson.contents.map((content) => ({
                  id: content.id,
                  locale: content.locale,
                  trust: content.trust,
                  isOutdated: content.isOutdated,
                })),
              }}
            />
          </Card>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-content-page">
      <PageHeader
        title={t('list.title')}
        description={t('list.description')}
        action={
          user.role === 'admin' ? (
            <LinkButton href="/admin/content/new" variant="action">
              {t('list.new')}
            </LinkButton>
          ) : undefined
        }
      />

      <nav className="flex flex-wrap gap-2" aria-label={t('list.title')}>
        {TABS.map((item) => (
          <Link
            key={item}
            href={`/admin/content?tab=${item}`}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
              item === tab
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-line bg-card text-ink'
            }`}
            data-testid={`content-tab-${item}`}
          >
            {t(`list.tabs.${item}`)}
          </Link>
        ))}
      </nav>

      <Card padding="lg">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="tab" value={tab} />
          {tab === 'review' || tab === 'pieces' ? (
            <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
              <span className="font-medium">{t('list.filters.kind')}</span>
              <select name="kind" defaultValue={kind} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
                <option value="">{t('list.filters.all')}</option>
                {STUDIO_KINDS.map((value) => (
                  <option key={value} value={value}>{t(`kinds.${value}`)}</option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
            <span className="font-medium">{t('list.filters.field')}</span>
            <select name="category" defaultValue={category} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
              <option value="">{t('list.filters.all')}</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name[pageLocale]}</option>
              ))}
            </select>
          </label>
          {tab === 'pieces' || tab === 'fixes' ? (
            <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
              <span className="font-medium">{t('list.filters.status')}</span>
              <select name="status" defaultValue={status} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
                <option value="">{t('list.filters.all')}</option>
                {(tab === 'fixes'
                  ? ([['active', 'published'], ['review', 'review'], ['hidden', 'hidden']] as const)
                  : STUDIO_STATUSES.map((value) => [value, value] as const)
                ).map(([value, label]) => (
                  <option key={value} value={value}>{t(`status.${label}`)}</option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="reportedOnly" value="1" defaultChecked={reportedOnly} />
            <span>{t('list.filters.reportedOnly')}</span>
          </label>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-control bg-primary px-4 text-sm font-semibold text-on-solid">
            {t('list.apply')}
          </button>
        </form>
      </Card>

      {tab === 'review' ? (
        <div className="flex flex-col gap-6">
          {reviewPieces && reviewPieces.items.length > 0 ? renderPieceRows(reviewPieces.items) : null}
          {waitingLessons && waitingLessons.items.length > 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-ink">{t('list.tabs.lessons')}</h2>
              {renderLessonRows(waitingLessons.items)}
            </section>
          ) : null}
          {(reviewPieces?.items.length ?? 0) + (waitingLessons?.items.length ?? 0) === 0 ? (
            <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.review')} text={t('list.emptyHelp.review')} />
          ) : null}
        </div>
      ) : null}
      {tab === 'pieces' ? (
        pieces && pieces.items.length > 0 ? (
          renderPieceRows(pieces.items)
        ) : (
          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.emptyHelp.filters')} />
        )
      ) : null}
      {tab === 'lessons' ? (
        lessons && lessons.items.length > 0 ? (
          renderLessonRows(lessons.items)
        ) : (
          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.lessons')} text={t('list.emptyHelp.filters')} />
        )
      ) : null}
      {tab === 'fixes' ? (
        fixes && fixes.items.length > 0 ? (
          <ul className="flex flex-col gap-3" data-testid="studio-fixes-list">
            {fixes.items.map((fix) => (
              <li key={fix.id}>
                <Card padding="md" className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <Link href={`/admin/content/fix/${fix.id}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
                      {fix.productType}: {fix.faultKey}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={fix.status === 'active' ? 'success' : fix.status === 'review' ? 'warning' : 'danger'}>
                        {t(`status.${fix.status === 'active' ? 'published' : fix.status === 'review' ? 'review' : 'hidden'}`)}
                      </Badge>
                      {fix.reportCount > 0 ? (
                        <Badge tone="warning">{t('list.reports', { count: fix.reportCount })}</Badge>
                      ) : null}
                    </div>
                  </div>
                  <p className="text-sm text-muted">
                    {t('list.uses', { count: fix.uses })} · {t('list.solved', { count: fix.solved })} ·{' '}
                    {t('list.notSolved', { count: fix.notSolved })}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.fixes')} text={t('list.emptyHelp.filters')} />
        )
      ) : null}
      {pageCount > 1 ? (
        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label={t('list.pages')}>
          {page > 1 ? (
            <LinkButton href={pageHref(page - 1)} variant="secondary" size="md">
              {t('list.previous')}
            </LinkButton>
          ) : <span />}
          <span className="text-sm text-muted">
            {t('list.page', { page: Math.min(page, pageCount), pages: pageCount })}
          </span>
          {page < pageCount ? (
            <LinkButton href={pageHref(page + 1)} variant="secondary" size="md">
              {t('list.next')}
            </LinkButton>
          ) : <span />}
        </nav>
      ) : null}
    </div>
  );
}
