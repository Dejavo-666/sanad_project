import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { History } from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  LinkButton,
  Notice,
  PageHeader,
  Tech,
} from '@/components/ui';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import type { Block, LessonContent } from '@/modules/academy/types';
import { diffLessonContents } from '@/modules/lesson-editor/diff';
import { RestoreVersionButton } from '@/modules/lesson-editor/components/RestoreVersionButton';
import {
  getEditableLesson,
  listLessonVersions,
} from '@/modules/lesson-editor/service';
import type {
  LessonEditorLocale,
  LessonVersionSummary,
} from '@/modules/lesson-editor/types';
import { requireRole } from '@/server/auth';

export const dynamic = 'force-dynamic';

type HistoryPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value.trim())) return null;
  const parsed = Number.parseInt(value.trim(), 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

async function requireAdminOrNotFound(): Promise<void> {
  try {
    await requireRole('admin');
  } catch {
    notFound();
  }
}

function sourceLabelKey(source: LessonVersionSummary['source']): string {
  if (source === 'file') return 'history.sourceFile';
  if (source === 'ai_pictures') return 'history.sourceAiPictures';
  return 'history.sourceAdmin';
}

function collectBlockText(value: unknown, output: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.trim().length > 0) output.push(value);
    return output;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectBlockText(item, output);
    return output;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'type' || key === 'id' || key === 'uploadId' || key === 'credit') continue;
      collectBlockText(item, output);
    }
  }
  return output;
}

function BlockSummary({
  block,
  emptyLabel,
}: {
  block: Block | null;
  emptyLabel: string;
}) {
  if (!block) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }
  const lines = collectBlockText(block);
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <Badge tone="neutral">
        <Tech>{block.type}</Tech>
      </Badge>
      {lines.map((line, index) => (
        <p key={`${block.type}-line-${index}`} className="whitespace-pre-wrap text-ink">
          {line}
        </p>
      ))}
    </div>
  );
}

function formatDate(iso: string, locale: LessonEditorLocale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Amman',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function LessonHistoryPage({
  params,
  searchParams,
}: HistoryPageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requireAdminOrNotFound();

  let editable;
  let versions;
  try {
    [editable, versions] = await Promise.all([
      getEditableLesson(slug),
      listLessonVersions(slug),
    ]);
  } catch (error) {
    if (isAppError(error) && error.status === 404) notFound();
    throw error;
  }

  const pageLocale = locale as LessonEditorLocale;
  const t = await getTranslations('lessonEditor');
  const query = await searchParams;
  const versionParam = parsePositiveInt(firstParam(query.version));
  const compareParam = parsePositiveInt(firstParam(query.compare));
  const lessonTitle = editable.title[pageLocale] || slug;
  const backHref = `/academy/lesson/${slug}/history`;
  const emptyLabel = t('history.noChange');

  const selectedVersion =
    versionParam !== null
      ? versions.find((item) => item.version === versionParam) ?? null
      : null;
  const compareVersion =
    compareParam !== null
      ? versions.find((item) => item.version === compareParam) ?? null
      : null;
  const comparePrevious =
    compareVersion !== null
      ? versions.find((item) => item.version < compareVersion.version) ?? null
      : null;

  if (versionParam !== null) {
    if (!selectedVersion) {
      return (
        <div className="flex flex-col gap-6">
          <PageHeader
            eyebrow={t('history.eyebrow')}
            title={t('history.title', { title: lessonTitle })}
            backHref={backHref}
            backLabel={t('history.backToHistory')}
          />
          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
        </div>
      );
    }
    const contentForLocale =
      selectedVersion.content[pageLocale] ??
      selectedVersion.content[pageLocale === 'en' ? 'ar' : 'en'];
    const publicContent =
      contentForLocale !== null
        ? {
            ...contentForLocale,
            quiz: contentForLocale.quiz.map((question) => ({
              id: question.id,
              question: question.question,
              options: question.options,
            })),
          }
        : null;
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow={t('history.eyebrow')}
          title={t('history.viewTitle', { version: selectedVersion.version })}
          description={t('history.title', { title: lessonTitle })}
          backHref={backHref}
          backLabel={t('history.backToHistory')}
          action={
            <LinkButton href={`/academy/lesson/${slug}/edit`} variant="secondary" size="md">
              {t('links.editLesson')}
            </LinkButton>
          }
        />
        <Notice tone="info">
          {t('history.readOnlyNote', { version: selectedVersion.version })}
        </Notice>
        <div
          dir={pageLocale === 'ar' ? 'rtl' : 'ltr'}
          lang={pageLocale}
          className="flex flex-col gap-4"
        >
          <Card padding="md" className="flex max-w-[68ch] flex-col gap-3">
            <h2 className="text-xl font-semibold text-ink">{lessonTitle}</h2>
            {editable.objectives.length > 0 ? (
              <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
                {editable.objectives.map((objective, index) => (
                  <li key={`objective-${index}`}>{objective[pageLocale]}</li>
                ))}
              </ul>
            ) : null}
          </Card>
          {publicContent ? (
            <LessonBody content={publicContent} />
          ) : (
            <Notice tone="warning">{t('history.unknownVersion')}</Notice>
          )}
        </div>
      </div>
    );
  }

  if (compareParam !== null) {
    if (!compareVersion) {
      return (
        <div className="flex flex-col gap-6">
          <PageHeader
            eyebrow={t('history.eyebrow')}
            title={t('history.title', { title: lessonTitle })}
            backHref={backHref}
            backLabel={t('history.backToHistory')}
          />
          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
        </div>
      );
    }
    const otherLocale = pageLocale === 'en' ? 'ar' : 'en';
    const currentContent =
      compareVersion.content[pageLocale] ?? compareVersion.content[otherLocale];
    const previousContent = comparePrevious
      ? comparePrevious.content[pageLocale] ?? comparePrevious.content[otherLocale]
      : null;
    const diff = diffLessonContents(previousContent, currentContent);
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow={t('history.eyebrow')}
          title={
            comparePrevious
              ? t('history.compareTitle', {
                  version: compareVersion.version,
                  previous: comparePrevious.version,
                })
              : t('history.title', { title: lessonTitle })
          }
          description={t('history.title', { title: lessonTitle })}
          backHref={backHref}
          backLabel={t('history.backToHistory')}
        />
        {!comparePrevious ? (
          <Notice tone="warning">{t('history.noPrevious')}</Notice>
        ) : !currentContent || !previousContent ? (
          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
        ) : (
          <>
            {diff.blocks.length === 0 || diff.same ? (
              <Notice tone="info">{t('history.noChange')}</Notice>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <Badge tone="success">
                <Tech>{t('history.added')}: {diff.summary.added}</Tech>
              </Badge>
              <Badge tone="danger">
                <Tech>{t('history.removed')}: {diff.summary.removed}</Tech>
              </Badge>
              <Badge tone="warning">
                <Tech>{t('history.changed')}: {diff.summary.changed}</Tech>
              </Badge>
              <Badge tone="neutral">
                <Tech>{t('history.unchanged')}: {diff.summary.unchanged}</Tech>
              </Badge>
            </div>
            <ul className="flex flex-col gap-4">
              {diff.blocks.map((entry, entryIndex) => (
                <li key={`diff-${entry.index}-${entry.status}-${entryIndex}`}>
                  <Card padding="md" className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          entry.status === 'added'
                            ? 'success'
                            : entry.status === 'removed'
                              ? 'danger'
                              : entry.status === 'changed'
                                ? 'warning'
                                : 'neutral'
                        }
                      >
                        {t(`history.${entry.status}`)}
                      </Badge>
                      <span className="text-sm text-muted">
                        <Tech>
                          {t('fields.blockNumber', { number: entry.index + 1 })}
                        </Tech>
                      </span>
                      {entry.typeChanged ? (
                        <Badge tone="warning">{t('history.typeChanged')}</Badge>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-control border border-line bg-page/40 p-3">
                        <p className="mb-2 text-xs font-semibold text-muted">
                          <Tech>
                            {t('history.previous')}: {comparePrevious.version}
                          </Tech>
                        </p>
                        <BlockSummary block={entry.previous} emptyLabel={emptyLabel} />
                      </div>
                      <div className="rounded-control border border-line bg-page/40 p-3">
                        <p className="mb-2 text-xs font-semibold text-muted">
                          <Tech>
                            {t('history.current')}: {compareVersion.version}
                          </Tech>
                        </p>
                        <BlockSummary block={entry.current} emptyLabel={emptyLabel} />
                      </div>
                    </div>
                    {entry.changes.length > 0 ? (
                      <ul className="flex flex-col gap-1 text-xs text-muted">
                        {entry.changes.map((change) => (
                          <li key={change.path}>
                            <Tech>{change.path}</Tech>: {change.before} → {change.after}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </Card>
                </li>
              ))}
            </ul>
          </>
        )}
        <div>
          <LinkButton href={backHref} variant="secondary" size="md">
            {t('history.backToHistory')}
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('history.eyebrow')}
        title={t('history.title', { title: lessonTitle })}
        description={t('history.description')}
        backHref={`/academy/lesson/${slug}`}
        backLabel={t('links.backToLesson')}
        action={
          <LinkButton href={`/academy/lesson/${slug}/edit`} variant="secondary" size="md">
            {t('links.editLesson')}
          </LinkButton>
        }
      />
      {versions.length === 0 ? (
        <EmptyState
          icon={<History aria-hidden="true" className="h-6 w-6" />}
          title={t('history.empty')}
          text={t('history.description')}
        />
      ) : (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-ink">{t('history.versionsTitle')}</h2>
          <ul className="flex flex-col gap-3">
            {versions.map((version) => {
              const previous = versions.find((item) => item.version < version.version);
              const who = version.editor
                ? version.editor.name || version.editor.email
                : t('history.unknownEditor');
              return (
                <li key={`version-${version.version}`}>
                  <Card padding="md" className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <h3 className="text-base font-semibold text-ink">
                          <Tech>{t('history.versionLabel', { version: version.version })}</Tech>
                        </h3>
                        <p className="text-sm text-muted">
                          <Tech>{formatDate(version.createdAt, pageLocale)}</Tech>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <LinkButton
                          href={`${backHref}?version=${version.version}`}
                          variant="secondary"
                          size="md"
                        >
                          {t('history.view')}
                        </LinkButton>
                        {previous ? (
                          <LinkButton
                            href={`${backHref}?compare=${version.version}`}
                            variant="secondary"
                            size="md"
                          >
                            {t('history.compare')}
                          </LinkButton>
                        ) : null}
                      </div>
                    </div>
                    <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-xs font-semibold text-muted">{t('history.who')}</dt>
                        <dd className="mt-0.5 text-ink">{who}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-muted">{t('history.source')}</dt>
                        <dd className="mt-0.5 text-ink">
                          {t(sourceLabelKey(version.source))}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-muted">{t('history.note')}</dt>
                        <dd className="mt-0.5 text-ink">
                          {version.note ?? '—'}
                        </dd>
                      </div>
                    </dl>
                    <div>
                      <RestoreVersionButton
                        slug={slug}
                        version={version.version}
                        locale={pageLocale}
                      />
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
