import { getTranslations } from 'next-intl/server';
import { Badge, Card } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatSkillDate } from '../format';
import type { ReviewSubmissionView } from '../types';
import { ReviewDecisionForm } from './ReviewDecisionForm';
import { ReviewEvidence } from './ReviewEvidence';
import { WithdrawForm } from './WithdrawForm';

export type ReviewDetailProps = {
  submission: ReviewSubmissionView;
  locale: LocaleCode;
};

function statusKey(status: ReviewSubmissionView['status']): string {
  switch (status) {
    case 'submitted':
      return 'submitted';
    case 'approved':
      return 'approved';
    case 'returned':
      return 'returned';
    case 'withdrawn':
      return 'withdrawn';
  }
}

export async function ReviewDetail({ submission, locale }: ReviewDetailProps) {
  const t = await getTranslations('skills.review');
  const tPractical = await getTranslations('skills.practical');
  const precheck = submission.precheck;

  return (
    <Card
      padding="lg"
      className="flex flex-col gap-6"
      data-testid="review-detail"
      data-submission-id={submission.id}
      data-submission-status={submission.status}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-primary">
            {t('selectedTitle')}
          </p>
          <h2 dir="auto" className="mt-1 text-xl font-semibold text-ink">
            {submission.taskTitle[locale]}
          </h2>
          <p dir="auto" className="mt-1 text-sm text-muted">
            {t('submittedBy', { name: submission.learnerName })}
          </p>
          <p className="mt-1 text-sm text-muted">
            {t('submittedAt', {
              date: formatSkillDate(submission.createdAt, locale),
            })}
          </p>
          {submission.projectTitle ? (
            <p dir="auto" className="mt-1 text-sm text-muted">
              {t('projectTitle', { title: submission.projectTitle })}
            </p>
          ) : null}
        </div>
        <Badge
          tone={
            submission.status === 'approved'
              ? 'success'
              : submission.status === 'submitted'
                ? 'info'
                : 'warning'
          }
        >
          {tPractical(`status${statusKey(submission.status).slice(0, 1).toUpperCase()}${statusKey(submission.status).slice(1)}`)}
        </Badge>
      </div>

      {submission.taskDescription ? (
        <p dir="auto" className="text-sm text-ink">
          {submission.taskDescription[locale]}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-ink">
          {t('notesTitle')}
        </h3>
        <p dir="auto" className="whitespace-pre-wrap break-words text-sm text-ink">
          {submission.notes ?? ''}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-ink">
          {t('evidenceTitle')}
        </h3>
        <ReviewEvidence uploads={submission.uploads} />
      </div>

      <section
        className="flex flex-col gap-3 rounded-card border border-info/30 bg-info-soft p-4"
        data-testid="ai-precheck"
      >
        <h3 className="text-base font-semibold text-info">
          {t('precheckTitle')}
        </h3>
        {!precheck ? (
          <p className="text-sm text-ink">{t('precheckUnavailable')}</p>
        ) : (
          <div className="flex flex-col gap-3 text-sm text-ink">
            <div>
              <p className="font-semibold">{t('precheckSummary')}</p>
              <p dir="auto" className="break-words">
                {precheck.summary}
              </p>
            </div>
            {precheck.visibleEvidence.length > 0 ? (
              <div>
                <p className="font-semibold">{t('precheckEvidence')}</p>
                <ul className="list-disc space-y-1 ps-5">
                  {precheck.visibleEvidence.map((item, index) => (
                    <li key={`evidence-${index}`} dir="auto" className="break-words">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {precheck.markingPoints.length > 0 ? (
              <div>
                <p className="font-semibold">{t('precheckMarking')}</p>
                <ul className="flex flex-col gap-2">
                  {precheck.markingPoints.map((point) => (
                    <li
                      key={`precheck-point-${point.index}`}
                      className="rounded-control border border-line bg-card p-3"
                    >
                      <p className="font-medium">
                        {t('markingPointLabel', { index: point.index + 1 })}{' '}
                        —{' '}
                        {point.visible
                          ? t('precheckVisible')
                          : t('precheckNotVisible')}
                      </p>
                      <p dir="auto" className="mt-1 break-words">
                        {point.note}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {precheck.doubts.length > 0 ? (
              <div>
                <p className="font-semibold">{t('precheckDoubts')}</p>
                <ul className="list-disc space-y-1 ps-5">
                  {precheck.doubts.map((item, index) => (
                    <li key={`doubt-${index}`} dir="auto" className="break-words">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {precheck.hazards.length > 0 ? (
              <div>
                <p className="font-semibold">{t('precheckHazards')}</p>
                <ul className="list-disc space-y-1 ps-5">
                  {precheck.hazards.map((item, index) => (
                    <li key={`hazard-${index}`} dir="auto" className="break-words">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {submission.status === 'submitted' ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-ink">
            {t('markingTitle')}
          </h3>
          <p className="text-sm text-muted">{t('markingHint')}</p>
          <ReviewDecisionForm
            submissionId={submission.id}
            markingList={submission.markingList}
            locale={locale}
          />
        </div>
      ) : null}

      {submission.decisions.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold text-ink">
            {t('decisionsTitle')}
          </h3>
          <ul className="flex flex-col gap-2">
            {submission.decisions.map((decision) => (
              <li
                key={decision.id}
                className="rounded-control border border-line bg-page p-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      decision.decision === 'approved'
                        ? 'success'
                        : decision.decision === 'returned'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {decision.decision === 'approved'
                      ? t('decisionApproved')
                      : decision.decision === 'returned'
                        ? t('decisionReturned')
                        : t('decisionWithdrawn')}
                  </Badge>
                  <span className="text-xs text-muted">
                    {formatSkillDate(decision.createdAt, locale)}
                  </span>
                </div>
                {decision.feedback ? (
                  <p dir="auto" className="mt-2 break-words text-ink">
                    {decision.feedback}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {submission.status === 'approved' ? (
        <WithdrawForm submissionId={submission.id} locale={locale} />
      ) : null}
    </Card>
  );
}
