'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import type {
  CommunityMediaView,
  PostSection,
  ShareSnapshot,
} from '@/modules/community/types';
import { PostContent } from '@/modules/community/components/PostContent';
import { formatModerationNumber, toLatinDigits } from '../format';
import type { ModerationCaseQueueItem } from '@/modules/moderation/types';

const KNOWN_REASONS = new Set([
  'dangerous_advice',
  'wrong_technical',
  'abuse',
  'sexual',
  'violence',
  'spam',
  'private_data',
  'off_topic',
  'illegal',
  'professional_only',
  'high_risk',
  'contact_details',
  'link',
  'repeated',
  'banned_words',
  'ai_unavailable',
  'reports',
  'reviewer',
]);

export function QueueTargetView({ item }: { item: ModerationCaseQueueItem }) {
  const t = useTranslations('moderation');
  if (item.target.post) {
    const post = item.target.post;
    return (
      <div data-testid={`moderation-target-post-${item.id}`}>
        <PostContent
          title={post.title}
          snapshot={post.share as unknown as ShareSnapshot}
          sections={post.sections as unknown as PostSection[]}
          media={post.media as unknown as CommunityMediaView[]}
          videoDescription={post.videoDescription}
          body={post.body}
        />
      </div>
    );
  }
  if (item.target.comment) {
    return (
      <div
        className="flex flex-col gap-1 rounded-control border border-line bg-page p-3"
        data-testid={`moderation-target-comment-${item.id}`}
      >
        <p className="text-xs text-muted">
          {t('queue.commentOn', { title: item.target.comment.postTitle })}
        </p>
        <p className="text-base text-ink" dir="auto">
          {item.target.comment.body}
        </p>
      </div>
    );
  }
  return (
    <div className="text-base text-ink" dir="auto">
      {item.target.link ? (
        <Link href={item.target.link} className="font-medium text-primary underline">
          {item.target.title}
        </Link>
      ) : (
        item.target.title
      )}
    </div>
  );
}

export function QueueEvidence({ item }: { item: ModerationCaseQueueItem }) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const tCommunity = useTranslations('community');
  const tUi = useTranslations('ui');

  const reasonText = (code: string): string =>
    t(`reasons.${KNOWN_REASONS.has(code) ? code : 'reviewer'}` as never);

  const reportReasonText = (code: string): string => {
    const known = [
      'unsafe',
      'wrong',
      'privacy',
      'rude',
      'spam',
      'copyright',
      'other',
    ];
    return known.includes(code)
      ? tCommunity(`report.reasons.${code}` as never)
      : tCommunity('report.reasons.other');
  };
  const aiCategories = item.ai
    ? item.ai.categories.filter((category) => category.kind !== 'none')
    : [];

  return (
    <section className="flex flex-col gap-3 rounded-control border border-line bg-page p-3">
      <h2 className="text-base font-semibold text-ink">{t('queue.evidence')}</h2>
      <div>
        <h3 className="text-sm font-semibold text-muted">{t('queue.rulesHits')}</h3>
        {item.quick ? (
          <div className="mt-1 flex flex-col gap-1 text-sm text-ink" dir="auto">
            <span>{tUi(`risk.${item.quick.safetyLevel}` as never)}</span>
            {item.quick.safetyRuleIds.length > 0 ? (
              <span dir="ltr">{item.quick.safetyRuleIds.join(', ')}</span>
            ) : null}
            {item.quick.claims.map((claim, index) => (
              <span key={`claim-${index}`}>{claim.text}</span>
            ))}
            {item.quick.contacts.map((contact, index) => (
              <span key={`contact-${index}`} dir="ltr">
                {contact}
              </span>
            ))}
            {item.quick.links.map((link, index) => (
              <span key={`link-${index}`} dir="ltr">
                {link}
              </span>
            ))}
            {item.quick.bannedWords.map((word, index) => (
              <span key={`banned-${index}`}>{word}</span>
            ))}
            {item.quick.repeated ? <span>{t('reasons.repeated')}</span> : null}
          </div>
        ) : (
          <p className="text-sm text-muted">—</p>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted">{t('queue.aiHints')}</h3>
        <p className="text-xs text-muted">{t('queue.aiHintsNote')}</p>
        {item.aiError ? (
          <p className="mt-1 text-sm text-muted" dir="auto">
            {t('reasons.ai_unavailable')}
          </p>
        ) : null}
        {item.ai ? (
          <div className="mt-2 flex flex-col gap-2 text-sm text-ink">
            {aiCategories.map((category, index) => (
              <div
                key={`ai-cat-${index}`}
                className="rounded-control border border-line bg-card p-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{reasonText(category.kind)}</span>
                  <Badge tone="info">
                    {toLatinDigits(
                      t('queue.severity', { count: category.severity }),
                    )}
                  </Badge>
                </div>
                {category.quote ? (
                  <p className="mt-1" dir="auto">
                    “{category.quote}”
                  </p>
                ) : null}
                {category.why ? (
                  <p className="text-muted" dir="auto">
                    {category.why}
                  </p>
                ) : null}
              </div>
            ))}
            {item.ai.technicalIssues.map((issue, index) => (
              <div
                key={`ai-issue-${index}`}
                className="rounded-control border border-line bg-card p-2"
              >
                <p className="font-medium">{t('queue.technicalIssue')}</p>
                <p dir="auto">{issue.claim}</p>
                <p className="text-muted" dir="auto">
                  {issue.problem}
                </p>
                <p className="text-xs text-muted">
                  {t('queue.confidence')}:{' '}
                  {typeof issue.confidence === 'number'
                    ? formatModerationNumber(
                        locale === 'ar' ? 'ar' : 'en',
                        issue.confidence,
                      )
                    : issue.confidence}
                </p>
              </div>
            ))}
            {item.ai.suggestion ? (
              <p dir="auto">
                <span className="font-medium">{t('author.suggestion')}: </span>
                {item.ai.suggestion}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {item.reports.count > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-muted">
            {toLatinDigits(t('queue.reports', { count: item.reports.count }))}
          </h3>
          <ul className="mt-1 flex flex-col gap-1 text-sm text-ink">
            {item.reports.items.map((report, index) => (
              <li key={`report-${index}`} dir="auto">
                <span className="font-medium">
                  {reportReasonText(report.reason)}
                </span>
                {report.details ? ` — ${report.details}` : ''}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
