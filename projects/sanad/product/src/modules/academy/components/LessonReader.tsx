'use client';

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Clock,
  List,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  LinkButton,
  Notice,
  Tech,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import type { Block, DiagramSpec, LessonViewData } from '../types';
import { GoodToKnow } from './GoodToKnow';
import { InteractiveDiagram } from './InteractiveDiagram';
import { LessonBody } from './LessonBody';
import { LessonReportForm } from './LessonReportForm';
import { ProgressBar } from './ProgressBar';
import { Quiz } from './Quiz';

export type LessonReaderProps = {
  lesson: LessonViewData;
  locale: LocaleCode;
  isAdmin?: boolean;
  renderDiagram?: (spec: DiagramSpec, heading: string, blockIndex?: number) => ReactNode;
};

function getBlockLabel(
  block: Block,
  labels: { warning: string; compare: string; terms: string },
): string | null {
  switch (block.type) {
    case 'text':
    case 'steps':
    case 'order':
    case 'image':
      return block.heading;
    case 'warning':
      return labels.warning;
    case 'compare':
      return labels.compare;
    case 'terms':
      return labels.terms;
    case 'video':
      return block.caption;
    case 'diagram':
      return block.heading;
  }
}

export function LessonReader({
  lesson,
  locale,
  isAdmin = false,
  renderDiagram,
}: LessonReaderProps) {
  const t = useTranslations('academy.lesson');
  const router = useRouter();

  const [finished, setFinished] = useState(lesson.progress.finished);
  const [reachedBlocks, setReachedBlocks] = useState<number[]>(
    lesson.progress.reachedBlocks,
  );
  const [markingFinished, setMarkingFinished] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const inFlightBlocksRef = useRef<Set<number>>(
    new Set(lesson.progress.reachedBlocks),
  );

  const content = lesson.content;

  const visibleBlockEntries = useMemo(() => {
    if (!content) {
      return [];
    }
    const labels = {
      warning: t('warningHeading'),
      compare: t('compareHeading'),
      terms: t('termsHeading'),
    };
    const items: Array<{ index: number; id: string; label: string }> = [];
    content.blocks.forEach((block, index) => {
      if (!isAdmin && block.type === 'image' && !block.picture.uploadId) {
        return;
      }
      const label = getBlockLabel(block, labels);
      if (label !== null) {
        items.push({
          index,
          id: `lesson-block-${index}`,
          label,
        });
      }
    });
    return items;
  }, [content, isAdmin, t]);

  const handleReachBlock = useCallback(
    async (blockIndex: number) => {
      if (inFlightBlocksRef.current.has(blockIndex)) {
        return;
      }
      inFlightBlocksRef.current.add(blockIndex);

      setReachedBlocks((current) =>
        current.includes(blockIndex)
          ? current
          : [...current, blockIndex].sort((a, b) => a - b),
      );

      try {
        const response = await fetch(`/api/lessons/${lesson.id}/progress`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ blockIndex }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            progress?: { reachedBlocks?: number[]; finished?: boolean };
          };
          if (payload.progress?.reachedBlocks) {
            const serverBlocks = payload.progress.reachedBlocks;
            setReachedBlocks((current) => {
              const merged = new Set([...current, ...serverBlocks]);
              return Array.from(merged).sort((a, b) => a - b);
            });
          }
          if (payload.progress?.finished) {
            setFinished(true);
          }
        }
      } catch {
        // Non-blocking background reading progress update.
      }
    },
    [lesson.id, locale],
  );

  const handleMarkFinished = async () => {
    setProgressError(null);
    setMarkingFinished(true);

    try {
      const response = await fetch(`/api/lessons/${lesson.id}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ markFinished: true }),
      });

      if (!response.ok) {
        setProgressError(t('progressError'));
        setMarkingFinished(false);
        return;
      }

      setFinished(true);
      setMarkingFinished(false);
      router.refresh();
    } catch {
      setProgressError(t('progressError'));
      setMarkingFinished(false);
    }
  };

  const handleQuizPassed = () => {
    setFinished(true);
    router.refresh();
  };

  if (!content) {
    return null;
  }

  const visibleBlockCount = visibleBlockEntries.length;
  const reachedVisibleCount = visibleBlockEntries.filter((entry) =>
    reachedBlocks.includes(entry.index),
  ).length;

  const fallbackLanguageName =
    lesson.contentLocale === 'ar' ? t('languageAr') : t('languageEn');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2.5">
        <TrustBadge level={lesson.trust ?? 'general_ai'} />
        {lesson.minutes !== null ? (
          <Badge tone="neutral" icon={<Clock className="h-3.5 w-3.5" />}>
            <Tech>{t('minutesLabel', { minutes: lesson.minutes })}</Tech>
          </Badge>
        ) : null}
        {finished ? (
          <span data-testid="lesson-finished-badge">
            <Badge
              tone="success"
              icon={<CircleCheck className="h-3.5 w-3.5" />}
            >
              {t('finishedBadge')}
            </Badge>
          </span>
        ) : lesson.progress.status === 'in_progress' ||
          reachedBlocks.length > 0 ? (
          <Badge tone="primary">{t('inProgressBadge')}</Badge>
        ) : null}
      </div>

      {lesson.trust === 'general_ai' ? (
        <p className="max-w-[68ch] text-xs text-muted">{t('aiNotice')}</p>
      ) : null}

      {lesson.fallbackFromLocale !== null ? (
        <Notice
          tone="info"
          title={t('fallbackNoticeTitle', { language: fallbackLanguageName })}
        >
          {t('fallbackNoticeBody', { language: fallbackLanguageName })}
        </Notice>
      ) : null}

      <GoodToKnow
        items={lesson.requires}
        locale={locale}
        className="max-w-[68ch]"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,68ch)_minmax(220px,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          {visibleBlockCount > 0 ? (
            <Card padding="sm" className="max-w-[68ch]">
              <ProgressBar
                completed={reachedVisibleCount}
                total={visibleBlockCount}
                label={t('readingProgressLabel')}
                summaryText={t('readingProgressSummary', {
                  reached: reachedVisibleCount,
                  total: visibleBlockCount,
                })}
                size="sm"
              />
            </Card>
          ) : null}

          <LessonBody
            content={content}
            lessonId={lesson.id}
            reachedBlocks={reachedBlocks}
            onReachBlock={(index) => {
              void handleReachBlock(index);
            }}
            isAdmin={isAdmin}
            renderDiagram={
              renderDiagram ??
              ((spec, heading, blockIndex = 0) => (
                <InteractiveDiagram
                  spec={spec}
                  heading={heading}
                  locale={locale}
                  seed={lesson.id}
                  blockKey={`diagram:${blockIndex}:${heading}`}
                />
              ))
            }
          />

          {lesson.quizState.hasQuiz ? (
            <Quiz
              lessonId={lesson.id}
              locale={lesson.contentLocale ?? locale}
              initialSeed={lesson.quizState.seed}
              initialQuestions={content.quiz}
              initialBestScore={lesson.quizState.bestScore}
              initialAttemptsCount={lesson.quizState.attemptsCount}
              initialPassed={lesson.quizState.passed}
              onPassed={handleQuizPassed}
            />
          ) : null}

          <Card padding="md" className="flex max-w-[68ch] flex-col gap-3">
            {progressError ? (
              <Notice tone="danger" live>
                {progressError}
              </Notice>
            ) : null}

            {finished ? (
              <div
                className="flex items-center gap-2.5 text-sm font-medium text-success"
                data-testid="lesson-finished-status"
              >
                <CircleCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span>{t('finishedMessage')}</span>
              </div>
            ) : lesson.quizState.hasQuiz ? (
              <p className="text-sm text-muted">{t('finishByQuizHint')}</p>
            ) : (
              <div>
                <Button
                  type="button"
                  variant="action"
                  size="md"
                  loading={markingFinished}
                  onClick={() => void handleMarkFinished()}
                >
                  {markingFinished
                    ? t('markFinishedSaving')
                    : t('markFinishedButton')}
                </Button>
              </div>
            )}
          </Card>

          <LessonReportForm lessonId={lesson.id} locale={locale} />

          <nav
            aria-label={t('lessonNavigation')}
            className="flex max-w-[68ch] flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
          >
            <div>
              {lesson.previousLesson && lesson.previousLesson.hasContent ? (
                <LinkButton
                  href={`/academy/lesson/${lesson.previousLesson.slug}`}
                  variant="secondary"
                  size="md"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="h-4 w-4 rtl:-scale-x-100"
                  />
                  <span>{t('previousLesson')}</span>
                </LinkButton>
              ) : (
                <LinkButton
                  href={`/academy/course/${lesson.course.slug}`}
                  variant="quiet"
                  size="md"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="h-4 w-4 rtl:-scale-x-100"
                  />
                  <span>
                    {t('backToModule', { module: lesson.course.title[locale] })}
                  </span>
                </LinkButton>
              )}
            </div>

            <div>
              {lesson.nextLesson && lesson.nextLesson.hasContent ? (
                <LinkButton
                  href={`/academy/lesson/${lesson.nextLesson.slug}`}
                  variant="primary"
                  size="md"
                >
                  <span>{t('nextLesson')}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 rtl:-scale-x-100"
                  />
                </LinkButton>
              ) : lesson.nextLesson ? (
                <span className="text-sm text-muted">
                  {t('nextNotWritten')}
                </span>
              ) : (
                <LinkButton
                  href={`/academy/${lesson.category.slug}`}
                  variant="secondary"
                  size="md"
                >
                  <span>{t('backToField')}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 rtl:-scale-x-100"
                  />
                </LinkButton>
              )}
            </div>
          </nav>
        </div>

        <aside className="order-first lg:order-none lg:sticky lg:top-6">
          <Card padding="md">
            <nav aria-label={t('contentsTitle')} className="text-start">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <List aria-hidden="true" className="h-4 w-4 text-primary" />
                <span>{t('contentsTitle')}</span>
              </h2>
              <ol className="mt-3 flex flex-col gap-1 text-sm">
                <li>
                  <a
                    href="#lesson-intro"
                    className="flex min-h-11 items-center rounded-control px-2.5 py-1.5 text-muted transition-colors duration-150 hover:bg-primary-soft hover:text-primary"
                  >
                    {t('contentsIntro')}
                  </a>
                </li>
                {visibleBlockEntries.map((entry) => {
                  const isReached = reachedBlocks.includes(entry.index);
                  return (
                    <li key={entry.id}>
                      <a
                        href={`#${entry.id}`}
                        onClick={() => {
                          void handleReachBlock(entry.index);
                        }}
                        className="flex min-h-11 items-center justify-between gap-2 rounded-control px-2.5 py-1.5 text-muted transition-colors duration-150 hover:bg-primary-soft hover:text-primary"
                      >
                        <span className="min-w-0 break-words">
                          {entry.label}
                        </span>
                        {isReached ? (
                          <CircleCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-success"
                          />
                        ) : null}
                      </a>
                    </li>
                  );
                })}
                <li>
                  <a
                    href="#lesson-key-points"
                    className="flex min-h-11 items-center rounded-control px-2.5 py-1.5 text-muted transition-colors duration-150 hover:bg-primary-soft hover:text-primary"
                  >
                    {t('contentsKeyPoints')}
                  </a>
                </li>
                <li>
                  <a
                    href="#lesson-exercise"
                    className="flex min-h-11 items-center rounded-control px-2.5 py-1.5 text-muted transition-colors duration-150 hover:bg-primary-soft hover:text-primary"
                  >
                    {t('contentsExercise')}
                  </a>
                </li>
                {lesson.quizState.hasQuiz ? (
                  <li>
                    <a
                      href="#lesson-quiz"
                      className="flex min-h-11 items-center rounded-control px-2.5 py-1.5 font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
                    >
                      {t('contentsQuiz')}
                    </a>
                  </li>
                ) : null}
              </ol>
            </nav>
          </Card>
        </aside>
      </div>
    </div>
  );
}
