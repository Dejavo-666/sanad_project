'use client';

import { BookOpen, ChevronRight, Circle, CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Card } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { PrerequisiteLessonItem } from '../types';

export type GoodToKnowProps = {
  items: readonly PrerequisiteLessonItem[];
  locale: LocaleCode;
  className?: string;
};

export function GoodToKnow({ items, locale, className }: GoodToKnowProps) {
  const t = useTranslations('academy.goodToKnow');

  if (items.length === 0) {
    return null;
  }

  return (
    <Card
      as="section"
      aria-label={t('title')}
      padding="md"
      className={cn(
        'border-info/30 bg-info-soft/45',
        className,
      )}
      data-testid="good-to-know"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-info-soft text-info"
        >
          <BookOpen className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-ink">{t('title')}</h2>
          <p className="mt-0.5 text-sm text-muted">{t('description')}</p>

          <ul className="mt-3 flex flex-col gap-1.5">
            {items.map((item) => {
              if (!item.hasContent) {
                return (
                  <li
                    key={item.slug}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-control border border-line bg-card px-3 py-2 text-sm text-muted"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Circle
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-line"
                      />
                      <span className="min-w-0 break-words">
                        {item.title[locale]}
                      </span>
                    </span>
                    <Badge tone="neutral">{t('notWrittenYet')}</Badge>
                  </li>
                );
              }

              return (
                <li key={item.slug}>
                  <Link
                    href={`/academy/lesson/${item.slug}`}
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-control border border-line bg-card px-3 py-2 text-sm transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      {item.finished ? (
                        <CircleCheck
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-success"
                        />
                      ) : (
                        <>
                          <Circle
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-muted group-hover:text-primary"
                          />
                          <span className="sr-only">{t('notFinished')}</span>
                        </>
                      )}
                      <span className="min-w-0 break-words font-medium text-ink group-hover:text-primary">
                        {item.title[locale]}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {item.finished ? (
                        <Badge tone="success">{t('finished')}</Badge>
                      ) : null}
                      <ChevronRight
                        aria-hidden="true"
                        className="h-4 w-4 text-muted group-hover:text-primary rtl:-scale-x-100"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Card>
  );
}
