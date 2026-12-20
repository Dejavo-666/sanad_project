import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  LinkButton,
  PageHeader,
  Section,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { formatSkillDate } from '@/modules/skills/format';
import { ReviewDetail } from '@/modules/skills/components/ReviewDetail';
import {
  getReviewSubmissionForReviewer,
  listReviewHistory,
  listReviewQueue,
} from '@/modules/skills/service';
import type { ReviewSubmissionView } from '@/modules/skills/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ReviewPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReviewPage({
  params,
  searchParams,
}: ReviewPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  if (user.role !== 'reviewer' && user.role !== 'admin') {
    notFound();
  }

  const query = await searchParams;
  const requestedId = firstParam(query.submission)?.trim();
  const [t, queue, history] = await Promise.all([
    getTranslations('skills.review'),
    listReviewQueue(user.id),
    listReviewHistory(user.id),
  ]);
  const selectedId = requestedId ?? queue[0]?.id ?? null;

  let selected: ReviewSubmissionView | null = null;
  if (selectedId) {
    try {
      selected = await getReviewSubmissionForReviewer(user.id, selectedId);
    } catch (error) {
      if (isAppError(error) && error.code === 'not_found') {
        notFound();
      }
      throw error;
    }
  }

  return (
    <div className="flex flex-col gap-8" data-testid="review-page">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <Section id="review-queue" title={t('queueTitle')}>
        {queue.length === 0 ? (
          <Card padding="lg">
            <p className="text-sm text-muted">{t('queueEmpty')}</p>
          </Card>
        ) : (
          <ol className="flex flex-col gap-3" data-testid="review-queue-list">
            {queue.map((item, index) => (
              <li key={item.id} className="min-w-0">
                <Card
                  padding="md"
                  className="flex flex-col gap-3"
                  data-testid={`review-queue-item-${index}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {index === 0 ? (
                          <Badge tone="action">{t('oldestBadge')}</Badge>
                        ) : null}
                        <Badge tone="info">{t('queueTitle')}</Badge>
                      </div>
                      <h3
                        dir="auto"
                        className="mt-1 break-words text-base font-semibold text-ink"
                      >
                        {item.taskTitle[pageLocale]}
                      </h3>
                      <p dir="auto" className="text-sm text-muted">
                        {t('submittedBy', { name: item.learnerName })}
                      </p>
                      <p className="text-xs text-muted">
                        {t('submittedAt', {
                          date: formatSkillDate(item.createdAt, pageLocale),
                        })}
                      </p>
                    </div>
                    <LinkButton
                      href={`/review?submission=${encodeURIComponent(item.id)}`}
                      variant={
                        item.id === selectedId ? 'primary' : 'secondary'
                      }
                      size="md"
                    >
                      <span>{t('openReview')}</span>
                    </LinkButton>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </Section>

      {selected ? (
        <ReviewDetail submission={selected} locale={pageLocale} />
      ) : null}

      <Section id="review-history" title={t('historyTitle')}>
        {history.length === 0 ? (
          <Card padding="md">
            <p className="text-sm text-muted">{t('historyEmpty')}</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((item) => (
              <li key={item.id} className="min-w-0">
                <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className="break-words text-sm font-medium text-ink">
                      {item.taskTitle[pageLocale]}
                    </p>
                    <p dir="auto" className="text-xs text-muted">
                      {t('submittedBy', { name: item.learnerName })}
                    </p>
                  </div>
                  <LinkButton
                    href={`/review?submission=${encodeURIComponent(item.id)}`}
                    variant="secondary"
                    size="md"
                  >
                    <span>{t('openReview')}</span>
                  </LinkButton>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
