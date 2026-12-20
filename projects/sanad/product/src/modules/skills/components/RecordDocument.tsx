import { getTranslations } from 'next-intl/server';
import {
  Badge,
  Card,
  CardContent,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { formatSkillDate } from '../format';
import type {
  AchievementView,
  LearningRecordView,
} from '../types';

export type RecordDocumentProps = {
  record: LearningRecordView;
  locale: LocaleCode;
};

export async function RecordDocument({ record, locale }: RecordDocumentProps) {
  const t = await getTranslations('skills');

  const kindLabel = (entry: AchievementView): string => {
    if (entry.kind === 'course') {
      return entry.courseStatus === 'tested_out'
        ? t('kinds.course_tested_out')
        : t('kinds.course_finished');
    }
    if (entry.kind === 'skill') return t('kinds.skill');
    if (entry.kind === 'practical') return t('kinds.practical');
    return t('kinds.course_finished');
  };

  const renderAchievement = (
    entry: AchievementView,
    options: {
      dateKey:
        | 'completedOn'
        | 'testedOutOn'
        | 'levelDoneOn'
        | 'approvedOn'
        | 'withdrawnOn';
      showReviewer?: boolean;
      showWithdrawn?: boolean;
    },
  ) => {
    const earnedDateValue =
      typeof entry.data.earnedAt === 'string'
        ? entry.data.earnedAt
        : entry.createdAt;
    const dateValue =
      options.dateKey === 'withdrawnOn'
        ? (entry.revokedAt ?? entry.createdAt)
        : earnedDateValue;
    const certificateHref =
      entry.publicCode && entry.revokedAt === null
        ? `/skills/certificate/${encodeURIComponent(entry.publicCode)}`
        : null;
    return (
      <li
        key={entry.id}
        className="flex flex-col gap-1 border-b border-line pb-3 last:border-b-0 last:pb-0"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p dir="auto" className="min-w-0 flex-1 break-words font-medium text-ink">
            {entry.title[locale]}
          </p>
          <Badge tone={entry.revokedAt ? 'danger' : 'success'}>
            {kindLabel(entry)}
          </Badge>
        </div>
        <p className="text-sm text-muted">
          {t(`record.${options.dateKey}`, {
            date: formatSkillDate(dateValue, locale),
          })}
        </p>
        {options.showReviewer ? (
          <p className="text-sm text-muted">
            {t('reviewedBy', { count: entry.reviewerCount })}
          </p>
        ) : null}
        {options.showWithdrawn || entry.revokedAt ? (
          <Badge tone="danger">{t('record.withdrawnBadge')}</Badge>
        ) : null}
        {entry.publicCode ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>
              <Tech mono>{entry.publicCodeFormatted ?? entry.publicCode}</Tech>
            </span>
            {!entry.public && entry.revokedAt === null ? (
              <Badge tone="warning">{t('record.hiddenBadge')}</Badge>
            ) : null}
            {certificateHref ? (
              <Link
                href={certificateHref}
                className="inline-flex min-h-11 items-center font-medium text-primary hover:underline print:hidden"
              >
                {t('record.viewCertificate')}
              </Link>
            ) : null}
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <div
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 print:max-w-none"
      data-testid="learning-record"
      data-print-document="true"
    >
      <Card padding="lg" className="print:border-0 print:p-0">
        <CardContent className="mt-0 flex flex-col gap-5 text-base text-ink print:text-[12pt]">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-primary">
              {t('record.eyebrow')}
            </p>
            <h2 className="text-2xl font-semibold text-ink print:text-[18pt]">
              {t('record.title')}
            </h2>
            <p className="text-sm text-muted">
              {t('record.holder')}:{' '}
              <span dir="auto" className="font-medium text-ink">
                {record.holderName}
              </span>
            </p>
          </div>

          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-ink">
              {t('record.modulesFinishedTitle')}
            </h2>
            {record.modulesFinished.length === 0 ? (
              <p className="text-sm text-muted">
                {t('record.noModulesFinished')}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {record.modulesFinished.map((entry) =>
                  renderAchievement(entry, { dateKey: 'completedOn' }),
                )}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-ink">
              {t('record.modulesTestedOutTitle')}
            </h2>
            {record.modulesTestedOut.length === 0 ? (
              <p className="text-sm text-muted">
                {t('record.noModulesTestedOut')}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {record.modulesTestedOut.map((entry) =>
                  renderAchievement(entry, { dateKey: 'testedOutOn' }),
                )}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-ink">
              {t('record.levelsDoneTitle')}
            </h2>
            {record.levelsDone.length === 0 ? (
              <p className="text-sm text-muted">
                {t('record.noLevelsDone')}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {record.levelsDone.map((entry) =>
                  renderAchievement(entry, { dateKey: 'levelDoneOn' }),
                )}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-ink">
              {t('record.practicalsApprovedTitle')}
            </h2>
            {record.practicalsApproved.length === 0 ? (
              <p className="text-sm text-muted">
                {t('record.noPracticalsApproved')}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {record.practicalsApproved.map((entry) =>
                  renderAchievement(entry, {
                    dateKey: 'approvedOn',
                    showReviewer: true,
                  }),
                )}
              </ul>
            )}
          </section>

          {record.practicalsWithdrawn.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold text-ink">
                {t('record.practicalsWithdrawnTitle')}
              </h2>
              <ul className="flex flex-col gap-3">
                {record.practicalsWithdrawn.map((entry) =>
                  renderAchievement(entry, {
                    dateKey: 'withdrawnOn',
                    showWithdrawn: true,
                  }),
                )}
              </ul>
            </section>
          ) : null}

          <div className="border-t border-line pt-4">
            <p className="text-xs font-semibold text-muted">
              {t('record.statementTitle')}
            </p>
            <p
              dir="auto"
              data-testid="record-statement"
              className="mt-1 font-medium text-ink print:text-[11pt]"
            >
              {record.statement}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
