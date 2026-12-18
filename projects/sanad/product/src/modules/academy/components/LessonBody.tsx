'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Check,
  CircleCheck,
  Film,
  ListChecks,
  Wrench,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Notice, RichText, Tech, Term } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  getUploadThumbUrl,
  getUploadUrl,
} from '@/modules/uploads/types';
import type { DiagramSpec, LessonContentPublic, VideoBlock } from '../types';
import { diagramList } from '../diagram-list';
import { LessonPicture } from './LessonPicture';
import { OrderPractice } from './OrderPractice';

export type LessonBodyProps = {
  content: LessonContentPublic;
  renderDiagram?: (spec: DiagramSpec, heading: string, blockIndex?: number) => ReactNode;
  reachedBlocks?: readonly number[];
  onReachBlock?: (blockIndex: number) => void;
  isAdmin?: boolean;
  lessonId?: string;
  className?: string;
};

function LessonVideo({ block }: { block: VideoBlock }) {
  const t = useTranslations('academy.lesson');
  const [unavailable, setUnavailable] = useState(false);

  if (unavailable || !block.uploadId) {
    return (
      <Card padding="md" className="flex items-center gap-3 bg-page">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
        >
          <Film className="h-5 w-5" />
        </span>
        <figcaption className="text-sm text-muted">
          {t('videoUnavailable', { caption: block.caption })}
        </figcaption>
      </Card>
    );
  }

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <video
        data-testid="lesson-video"
        controls
        preload="metadata"
        poster={getUploadThumbUrl(block.uploadId)}
        src={getUploadUrl(block.uploadId)}
        onError={() => setUnavailable(true)}
        className="aspect-video w-full rounded-card bg-black"
      />
      <figcaption className="text-sm text-muted">{block.caption}</figcaption>
    </Card>
  );
}

export function LessonBody({
  content,
  renderDiagram,
  reachedBlocks,
  onReachBlock,
  isAdmin = false,
  lessonId,
  className,
}: LessonBodyProps) {
  const t = useTranslations('academy.lesson');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reportedRef = useRef<Set<number>>(new Set(reachedBlocks ?? []));
  const callbackRef = useRef(onReachBlock);

  useEffect(() => {
    callbackRef.current = onReachBlock;
  }, [onReachBlock]);

  useEffect(() => {
    if (reachedBlocks) {
      for (const idx of reachedBlocks) {
        reportedRef.current.add(idx);
      }
    }
  }, [reachedBlocks]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !callbackRef.current) {
      return;
    }

    const elements = Array.from(
      root.querySelectorAll<HTMLElement>('[data-block-index]'),
    );
    if (elements.length === 0) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const rawIndex = entry.target.getAttribute('data-block-index');
          const parsedIndex = rawIndex !== null ? Number(rawIndex) : Number.NaN;
          if (
            Number.isInteger(parsedIndex) &&
            parsedIndex >= 0 &&
            !reportedRef.current.has(parsedIndex)
          ) {
            reportedRef.current.add(parsedIndex);
            callbackRef.current?.(parsedIndex);
          }
        }
      },
      { threshold: 0.25 },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [content.blocks.length]);

  return (
    <div
      ref={containerRef}
      className={cn('flex max-w-[68ch] flex-col gap-6 text-start', className)}
    >
      {content.recap.trim() ? (
        <div data-testid="lesson-recap">
          <Notice tone="info" title={t('recapHeading')}>
            <RichText text={content.recap} />
          </Notice>
        </div>
      ) : null}

      <section id="lesson-intro" aria-label={t('contentsIntro')}>
        <RichText text={content.intro} className="text-base text-ink" />
      </section>

      {content.blocks.map((block, index) => {
        const blockId = `lesson-block-${index}`;

        switch (block.type) {
          case 'text':
            return (
              <section
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="flex flex-col gap-2.5 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold text-ink">
                  {block.heading}
                </h2>
                <RichText text={block.body} />
              </section>
            );

          case 'order':
            return (
              <div
                key={blockId}
                id={blockId}
                data-block-index={index}
                data-testid="lesson-order"
                className="scroll-mt-20"
              >
                <OrderPractice
                  heading={block.heading}
                  items={block.items}
                  pictures={block.pictures}
                  seed={lessonId ?? 'lesson'}
                  orderKey={`order:${index}:${block.heading}`}
                  isAdmin={isAdmin}
                />
              </div>
            );

          case 'steps': {
            const picturesByStep = new Map(
              (block.pictures ?? []).map((stepPicture) => [
                stepPicture.step,
                stepPicture.picture,
              ]),
            );
            return (
              <section
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="flex flex-col gap-3 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold text-ink">
                  {block.heading}
                </h2>
                <Card padding="md">
                  <ol className="flex flex-col gap-3">
                    {block.items.map((stepText, stepIdx) => {
                      const stepPicture = picturesByStep.get(stepIdx);
                      return (
                        <li
                          key={`${blockId}-step-${stepIdx}`}
                          className="flex items-start gap-3"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                          >
                            <Tech>{stepIdx + 1}</Tech>
                          </span>
                          <div className="min-w-0 flex-1">
                            <RichText text={stepText} />
                            {stepPicture ? (
                              <LessonPicture
                                picture={stepPicture}
                                isAdmin={isAdmin}
                                className="mt-3 max-w-md"
                              />
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              </section>
            );
          }

          case 'image': {
            if (!block.picture.uploadId && !isAdmin) {
              return null;
            }
            return (
              <section
                key={blockId}
                id={blockId}
                data-block-index={index}
                data-testid="lesson-image"
                className="flex flex-col gap-3 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold text-ink">
                  {block.heading}
                </h2>
                <LessonPicture
                  picture={block.picture}
                  caption={block.caption}
                  isAdmin={isAdmin}
                />
              </section>
            );
          }

          case 'warning':
            return (
              <div
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="scroll-mt-20"
              >
                <Notice tone="warning" title={t('warningHeading')}>
                  <RichText text={block.body} className="text-sm" />
                </Notice>
              </div>
            );

          case 'compare':
            return (
              <section
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="flex flex-col gap-3 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold text-ink">
                  {t('compareHeading')}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-card border border-success/30 bg-success-soft/50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-success">
                      <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{t('compareGood')}</span>
                    </h3>
                    <ul className="mt-2.5 flex flex-col gap-2 text-sm text-ink">
                      {block.good.map((item, itemIdx) => (
                        <li
                          key={`${blockId}-good-${itemIdx}`}
                          className="flex items-start gap-2"
                        >
                          <Check
                            aria-hidden="true"
                            className="mt-1 h-3.5 w-3.5 shrink-0 text-success"
                          />
                          <span className="min-w-0 flex-1">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-card border border-danger/30 bg-danger-soft/50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-danger">
                      <X aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{t('compareBad')}</span>
                    </h3>
                    <ul className="mt-2.5 flex flex-col gap-2 text-sm text-ink">
                      {block.bad.map((item, itemIdx) => (
                        <li
                          key={`${blockId}-bad-${itemIdx}`}
                          className="flex items-start gap-2"
                        >
                          <X
                            aria-hidden="true"
                            className="mt-1 h-3.5 w-3.5 shrink-0 text-danger"
                          />
                          <span className="min-w-0 flex-1">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            );

          case 'terms':
            return (
              <section
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="flex flex-col gap-3 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold text-ink">
                  {t('termsHeading')}
                </h2>
                <Card padding="md">
                  <dl className="flex flex-col divide-y divide-line">
                    {block.items.map((item, itemIdx) => (
                      <div
                        key={`${blockId}-term-${itemIdx}`}
                        className="py-3 first:pt-0 last:pb-0"
                      >
                        <dt className="text-base font-semibold text-ink">
                          <Term label={item.term} original={item.original} />
                        </dt>
                        <dd className="mt-1 text-sm text-muted">
                          {item.meaning}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              </section>
            );

          case 'diagram': {
            const list = diagramList(block.spec);
            const listView = (
              <div className="flex flex-col gap-3">
                {list.sections.map((section, sectionIndex) => (
                  <div
                    key={`${blockId}-list-${sectionIndex}`}
                    data-diagram-side={section.side}
                    className="flex flex-col gap-1.5"
                  >
                    {section.side ? (
                      <p className="text-sm font-semibold text-ink">
                        {t(section.side === 'right' ? 'diagramRight' : 'diagramWrong')}
                      </p>
                    ) : null}
                    <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
                      {section.items.map((item) => (
                        <li key={item.id}>
                          <span className="font-medium">{item.label}</span>
                          {item.note ? (
                            <span className="mt-0.5 block text-muted">{item.note}</span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
                {list.reason ? (
                  <p className="text-sm text-ink">
                    <span className="font-semibold">{t('diagramReason')}</span>{' '}
                    {list.reason}
                  </p>
                ) : null}
              </div>
            );
            return (
              <figure
                key={blockId}
                id={blockId}
                data-block-index={index}
                data-testid="lesson-diagram"
                className="flex flex-col gap-2 scroll-mt-20"
              >
                <Card padding="md">
                  <figcaption className="mb-3 text-base font-semibold text-ink">
                    {block.heading}
                  </figcaption>
                  {renderDiagram ? (
                    <>
                      {renderDiagram(block.spec, block.heading, index)}
                      <div
                        className="sr-only"
                        data-testid="lesson-diagram-text-fallback"
                      >
                        {listView}
                      </div>
                    </>
                  ) : (
                    listView
                  )}
                </Card>
              </figure>
            );
          }

          case 'video':
            return (
              <figure
                key={blockId}
                id={blockId}
                data-block-index={index}
                className="scroll-mt-20"
              >
                <LessonVideo block={block} />
              </figure>
            );
        }
      })}

      <section
        id="lesson-key-points"
        className="flex flex-col gap-3 scroll-mt-20"
      >
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
          <ListChecks aria-hidden="true" className="h-5 w-5 text-primary" />
          <span>{t('keyPointsHeading')}</span>
        </h2>
        <Card padding="md" className="border-primary/25 bg-primary-soft/35">
          <ul className="flex flex-col gap-2.5 text-sm text-ink">
            {content.keyPoints.map((point, idx) => (
              <li
                key={`kp-${idx}`}
                className="flex items-start gap-2.5"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                />
                <span className="min-w-0 flex-1">{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section
        id="lesson-exercise"
        className="flex flex-col gap-3 scroll-mt-20"
      >
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
          <Wrench aria-hidden="true" className="h-5 w-5 text-primary" />
          <span>{t('exerciseHeading')}</span>
        </h2>
        <Card padding="lg" className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-ink">
            {content.exercise.title}
          </h3>

          {content.exercise.safety.length > 0 ? (
            <Notice tone="warning" title={t('exerciseSafetyHeading')}>
              <ul className="list-disc space-y-1 ps-5 text-sm">
                {content.exercise.safety.map((item, idx) => (
                  <li key={`ex-safe-${idx}`}>{item}</li>
                ))}
              </ul>
            </Notice>
          ) : null}

          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold text-ink">
              {t('exerciseStepsHeading')}
            </h4>
            <ol className="flex flex-col gap-2.5">
              {content.exercise.steps.map((step, idx) => (
                <li
                  key={`ex-step-${idx}`}
                  className="flex items-start gap-3 text-sm text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-page font-mono text-xs font-semibold text-ink ring-1 ring-line"
                  >
                    <Tech>{idx + 1}</Tech>
                  </span>
                  <span className="min-w-0 flex-1">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-control border border-success/30 bg-success-soft/45 p-3.5">
            <p className="text-xs font-semibold text-success">
              {t('exerciseDoneWhenHeading')}
            </p>
            <p className="mt-1 text-sm text-ink">{content.exercise.doneWhen}</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
