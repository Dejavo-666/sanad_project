'use client';

import { ArrowRight, Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Card, LinkButton, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { FieldMapData } from '../types';
import { CourseCard } from './CourseCard';
import { ProgressBar } from './ProgressBar';

export type FieldMapProps = {
  fieldMap: FieldMapData;
  locale: LocaleCode;
};

export function FieldMap({ fieldMap, locale }: FieldMapProps) {
  const t = useTranslations('academy.fieldMap');
  const tLevels = useTranslations('academy.levels');

  return (
    <div className="flex flex-col gap-8">
      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <ProgressBar
              completed={fieldMap.finishedLessons}
              total={fieldMap.writtenLessons}
              label={t('overallProgress')}
              summaryText={t('overallSummary', {
                finished: fieldMap.finishedLessons,
                written: fieldMap.writtenLessons,
                total: fieldMap.totalLessons,
              })}
            />
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Compass aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span>{t('nothingLockedHint')}</span>
            </p>
          </div>

          {fieldMap.startHereSlug ? (
            <div className="shrink-0">
              <LinkButton
                href={`/academy/lesson/${fieldMap.startHereSlug}`}
                variant="action"
                size="md"
              >
                <span>
                  {fieldMap.finishedLessons > 0
                    ? t('continueLearning')
                    : t('startHere')}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
              </LinkButton>
            </div>
          ) : null}
        </div>
      </Card>

      {fieldMap.levels.map((levelSection) => {
        const levelKey = String(levelSection.level) as '1' | '2' | '3' | '4';
        const levelTitle = `${tLevels('label', { level: levelSection.level })} — ${tLevels(levelKey)}`;
        const whoItIsFor =
          levelSection.level === 1 || !levelSection.assumedSummary
            ? tLevels('forBeginner')
            : tLevels('assumesPrevious', {
                level: levelSection.level,
                summary: levelSection.assumedSummary[locale],
              });

        return (
          <Section
            key={levelSection.level}
            id={`level-${levelSection.level}`}
            title={levelTitle}
            description={whoItIsFor}
            action={
              levelSection.writtenLessons > 0 ? (
                <Badge
                  tone={
                    levelSection.finishedLessons === levelSection.writtenLessons
                      ? 'success'
                      : 'primary'
                  }
                >
                  {t('levelProgress', {
                    finished: levelSection.finishedLessons,
                    written: levelSection.writtenLessons,
                  })}
                </Badge>
              ) : undefined
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {levelSection.modules.map((courseModule) => (
                <CourseCard
                  key={courseModule.slug}
                  course={courseModule}
                  locale={locale}
                />
              ))}
            </div>
          </Section>
        );
      })}
    </div>
  );
}
