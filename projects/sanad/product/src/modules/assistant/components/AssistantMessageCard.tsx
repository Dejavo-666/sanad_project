'use client';

import Image from 'next/image';
import {
  BookOpen,
  CheckCircle2,
  CircleAlert,
  MessageSquarePlus,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Notice, TrustBadge } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import type { FactView } from '@/modules/claims/types';
import { SpeakButton } from '@/modules/expert/components/SpeakButton';
import { flattenTokens } from '@/modules/guides/tokens';
import { EmergencyBox } from '@/modules/safety/components/EmergencyBox';
import { AnnotatedPhoto } from '@/modules/visuals/components/AnnotatedPhoto';
import { Compare } from '@/modules/visuals/components/Compare';
import {
  assistantAskForText,
  assistantAskForWhy,
  type AssistantMessageView,
} from '../types';
import { AssistantSafeText, assistantSpokenText } from './AssistantText';
import { DecisionBand } from './DecisionBand';

export type AssistantMessageCardProps = {
  projectId: string;
  locale: LocaleCode;
  country?: string | null;
  message: AssistantMessageView;
  facts: readonly FactView[];
  busy?: boolean;
  feedbackBusy?: boolean;
  addingToGuide?: boolean;
  onFeedback?: (messageId: string, helpful: boolean) => void;
  onAddToGuide?: (messageId: string, kind: 'correction' | 'extra_step') => void;
};

export function AssistantMessageCard({
  projectId,
  locale,
  country = null,
  message,
  facts,
  busy = false,
  feedbackBusy = false,
  addingToGuide = false,
  onFeedback,
  onAddToGuide,
}: AssistantMessageCardProps) {
  const t = useTranslations('assistant');
  const tClaims = useTranslations('claims');

  if (message.role === 'user') {
    return (
      <li
        data-testid="assistant-message-user"
        className="flex flex-col items-end gap-2"
      >
        <div className="w-full max-w-[68ch] rounded-card border border-primary/25 bg-primary-soft p-3 text-start">
          <p className="text-xs font-semibold text-primary">{t('you')}</p>
          {message.text.trim().length > 0 ? (
            <p
              dir="auto"
              className="mt-1.5 whitespace-pre-line text-base text-ink"
            >
              {message.text}
            </p>
          ) : null}
          {message.uploads.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2">
              <p className="text-xs font-semibold text-muted">{t('photos')}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {message.uploads.map((upload) => (
                  <li
                    key={upload.id}
                    className="overflow-hidden rounded-control border border-line bg-card"
                  >
                    {upload.kind === 'image' ? (
                      <Image
                        src={upload.thumbUrl ?? upload.url}
                        alt={upload.originalName}
                        width={240}
                        height={180}
                        unoptimized
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <p className="p-2 text-xs text-muted">
                        {upload.originalName}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </li>
    );
  }

  if (message.kind === 'answer') {
    const answer = message.answer;
    const spokenText = assistantSpokenText(
      [
        answer.safety.stopNow ? answer.safety.message : null,
        answer.nextAction,
        answer.answer,
        answer.problem?.action ?? null,
      ],
      facts,
      tClaims('checkManualSpoken'),
    );
    return (
      <li
        data-testid="assistant-message-assistant"
        data-kind="answer"
        className="flex w-full flex-col gap-3 rounded-card border border-line bg-card p-3 text-start"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">
            {t('assistantLabel')}
          </p>
          <TrustBadge level={message.trust} />
        </div>

        <DecisionBand decision={answer.decision} />

        {message.emergency ? (
          <div data-testid="assistant-emergency">
            <EmergencyBox country={country} locale={locale} />
          </div>
        ) : null}

        {answer.safety.stopNow || answer.safety.message.trim().length > 0 ? (
          <Notice
            tone={
              answer.safety.stopNow ||
              answer.safety.level === 'high' ||
              answer.safety.level === 'professional_only'
                ? 'danger'
                : 'warning'
            }
            title={t('safety')}
            live={answer.safety.stopNow}
          >
            <AssistantSafeText
              text={answer.safety.message}
              facts={facts}
              locale={locale}
            />
          </Notice>
        ) : null}

        <div
          data-testid="assistant-next-action"
          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
            {t('nextAction')}
          </p>
          <AssistantSafeText
            text={answer.nextAction}
            facts={facts}
            locale={locale}
            className="mt-1 text-base font-medium text-ink"
          />
        </div>

        {answer.decisionReason.trim().length > 0 ? (
          <div data-testid="assistant-decision-reason">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t('decisionReason')}
            </p>
            <AssistantSafeText
              text={answer.decisionReason}
              facts={facts}
              locale={locale}
              className="text-sm text-ink"
            />
          </div>
        ) : null}

        <div data-testid="assistant-answer-body">
          <AssistantSafeText
            text={answer.answer}
            facts={facts}
            locale={locale}
            className="text-base text-ink"
          />
        </div>

        {answer.problem ? (
          <div className="flex flex-col gap-2 rounded-control border border-line bg-page p-3">
            <div>
              <p className="text-xs font-semibold text-muted">
                {t('problem.title')}
              </p>
              <AssistantSafeText
                text={answer.problem.title}
                facts={facts}
                locale={locale}
                className="text-sm font-medium text-ink"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted">
                {t('problem.cause')}
              </p>
              <AssistantSafeText
                text={answer.problem.cause}
                facts={facts}
                locale={locale}
                className="text-sm text-ink"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted">
                {t('problem.action')}
              </p>
              <AssistantSafeText
                text={answer.problem.action}
                facts={facts}
                locale={locale}
                className="text-sm text-ink"
              />
            </div>
          </div>
        ) : null}

        {answer.askFor.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-ink">{t('askFor')}</p>
            <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
              {answer.askFor.map((item, index) => (
                <li key={`ask-${index}`}>
                  <AssistantSafeText
                    text={assistantAskForText(item)}
                    facts={facts}
                    locale={locale}
                  />
                  {assistantAskForWhy(item) ? (
                    <AssistantSafeText
                      text={assistantAskForWhy(item)}
                      facts={facts}
                      locale={locale}
                      className="text-sm text-muted"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {answer.returnToStep ? (
          <Link
            href={`/projects/${projectId}/guide/step/${encodeURIComponent(answer.returnToStep)}`}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary hover:bg-primary-soft"
            data-testid="assistant-return-to-step"
          >
            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('returnToStep', { step: answer.returnToStep })}</span>
          </Link>
        ) : null}

        {spokenText.length > 0 ? (
          <SpeakButton text={spokenText} locale={locale} />
        ) : null}

        <AssistantMessageActions
          message={message}
          busy={busy}
          feedbackBusy={feedbackBusy}
          addingToGuide={addingToGuide}
          onFeedback={onFeedback}
          onAddToGuide={onAddToGuide}
        />
      </li>
    );
  }

  const check = message.check;
  const suggestsAnotherProduct =
    /(?:\b(?:different|another|other|wrong)\s+(?:product|device|item|part|object)\b|not the (?:confirmed|same|right) (?:product|device|item|part)|ليس المنتج|ليست القطعة|منتج\s+(?:اخر|آخر|مختلف)|جهاز\s+(?:اخر|آخر|مختلف)|قطع[ةه]\s+(?:اخرى|أخرى|مختلف|مختلفة))/iu.test(
      `${check.whyNot ?? ''} ${check.decisionReason ?? ''}`,
    );
  const nextAction =
    check.incorrect[0]?.fix ||
    check.missing[0] ||
    check.inspectCloser[0]?.how ||
    check.decisionReason ||
    '';
  const spokenText = assistantSpokenText(
    [
      check.decisionReason,
      nextAction,
      ...check.correct,
      ...check.incorrect.map((item) => `${item.what}: ${item.fix}`),
      ...check.missing,
      ...check.inspectCloser.map((item) => `${item.what}: ${item.how}`),
    ],
    facts,
    tClaims('checkManualSpoken'),
  );
  const resolvedMarks = check.marks.map((mark) => ({
    ...mark,
    label: flattenTokens(mark.label, facts, tClaims('checkManual')),
  }));
  return (
    <li
      data-testid="assistant-message-assistant"
      data-kind="check"
      className="flex w-full flex-col gap-3 rounded-card border border-line bg-card p-3 text-start"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-muted">
          {t('assistantLabel')}
        </p>
        <TrustBadge level={message.trust} />
      </div>

      <DecisionBand decision={check.decision} />

      {check.whyNot && check.whyNot.trim().length > 0 ? (
        <Notice tone="warning" title={t('check.whyNot')}>
          <AssistantSafeText
            text={check.whyNot}
            facts={facts}
            locale={locale}
          />
        </Notice>
      ) : null}

      {suggestsAnotherProduct ? (
        <a
          href={`/${locale}/projects/${projectId}#project-identification`}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary hover:bg-primary-soft"
          data-testid="assistant-reidentify-link"
        >
          <span>{t('check.reidentify')}</span>
        </a>
      ) : null}

      {nextAction ? (
        <div
          data-testid="assistant-next-action"
          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
            {t('nextAction')}
          </p>
          <AssistantSafeText
            text={nextAction}
            facts={facts}
            locale={locale}
            className="mt-1 text-base font-medium text-ink"
          />
        </div>
      ) : null}

      {check.decisionReason.trim().length > 0 ? (
        <div data-testid="assistant-decision-reason">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t('decisionReason')}
          </p>
          <AssistantSafeText
            text={check.decisionReason}
            facts={facts}
            locale={locale}
            className="text-sm text-ink"
          />
        </div>
      ) : null}

      {message.photoUploadId ? (
        <div
          data-testid="assistant-check-marks"
          className="flex flex-col gap-2"
        >
          <p className="text-sm font-semibold text-ink">{t('check.marks')}</p>
          <AnnotatedPhoto
            uploadId={message.photoUploadId}
            marks={resolvedMarks}
            locale={locale}
          />
        </div>
      ) : null}

      {message.photoUploadId &&
      message.expectedPhotoUploadId &&
      message.expectedPhotoUploadId !== message.photoUploadId ? (
        <div data-testid="assistant-expected-compare">
          <Compare
            expected={{
              uploadId: message.expectedPhotoUploadId,
              label: t('check.expectedPhoto'),
            }}
            own={{
              uploadId: message.photoUploadId,
              label: t('check.yourPhoto'),
            }}
            mode="side_by_side"
            locale={locale}
            labels={{
              expected: t('check.expectedPhoto'),
              own: t('check.yourPhoto'),
            }}
          />
        </div>
      ) : null}

      <div
        data-testid="assistant-check-correct"
        className="rounded-control border border-success/30 bg-success-soft/50 p-3"
      >
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-success">
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('check.right')}</span>
        </h3>
        {check.correct.length > 0 ? (
          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
            {check.correct.map((item, index) => (
              <li key={`correct-${index}`}>
                <AssistantSafeText
                  text={item}
                  facts={facts}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
        )}
      </div>

      <div
        data-testid="assistant-check-incorrect"
        className="rounded-control border border-danger/30 bg-danger-soft/40 p-3"
      >
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-danger">
          <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('check.wrong')}</span>
        </h3>
        {check.incorrect.length > 0 ? (
          <ul className="mt-1.5 flex flex-col gap-2 text-sm text-ink">
            {check.incorrect.map((item, index) => (
              <li
                key={`incorrect-${index}`}
                className="rounded-control border border-line bg-card p-2.5"
              >
                <div>
                  <span className="font-semibold">{t('check.what')}: </span>
                  <AssistantSafeText
                    text={item.what}
                    facts={facts}
                    locale={locale}
                    className="inline-block"
                  />
                </div>
                <div>
                  <span className="font-semibold">{t('check.why')}: </span>
                  <AssistantSafeText
                    text={item.why}
                    facts={facts}
                    locale={locale}
                    className="inline-block"
                  />
                </div>
                <div>
                  <span className="font-semibold">{t('check.fix')}: </span>
                  <AssistantSafeText
                    text={item.fix}
                    facts={facts}
                    locale={locale}
                    className="inline-block"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
        )}
      </div>

      <div
        data-testid="assistant-check-missing"
        className="rounded-control border border-warning/40 bg-warning-soft/40 p-3"
      >
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-warning">
          <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('check.missing')}</span>
        </h3>
        {check.missing.length > 0 ? (
          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
            {check.missing.map((item, index) => (
              <li key={`missing-${index}`}>
                <AssistantSafeText
                  text={item}
                  facts={facts}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
        )}
      </div>

      <div
        data-testid="assistant-check-inspect"
        className="rounded-control border border-info/30 bg-info-soft/40 p-3"
      >
        <h3 className="text-sm font-semibold text-info">
          {t('check.closer')}
        </h3>
        {check.inspectCloser.length > 0 ? (
          <ul className="mt-1.5 flex flex-col gap-1.5 text-sm text-ink">
            {check.inspectCloser.map((item, index) => (
              <li key={`closer-${index}`}>
                <span className="font-semibold">{t('check.what')}: </span>
                <AssistantSafeText
                  text={item.what}
                  facts={facts}
                  locale={locale}
                  className="inline-block"
                />
                <span className="block">
                  <span className="font-semibold">{t('check.how')}: </span>
                  <AssistantSafeText
                    text={item.how}
                    facts={facts}
                    locale={locale}
                    className="inline-block"
                  />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
        )}
      </div>

      {spokenText.length > 0 ? (
        <SpeakButton text={spokenText} locale={locale} />
      ) : null}

      <AssistantMessageActions
        message={message}
        busy={busy}
        feedbackBusy={feedbackBusy}
        addingToGuide={addingToGuide}
        onFeedback={onFeedback}
        onAddToGuide={onAddToGuide}
      />
    </li>
  );
}

function AssistantMessageActions({
  message,
  busy,
  feedbackBusy,
  addingToGuide,
  onFeedback,
  onAddToGuide,
}: {
  message: Extract<AssistantMessageView, { role: 'assistant' }>;
  busy: boolean;
  feedbackBusy: boolean;
  addingToGuide: boolean;
  onFeedback?: (messageId: string, helpful: boolean) => void;
  onAddToGuide?: (messageId: string, kind: 'correction' | 'extra_step') => void;
}) {
  const t = useTranslations('assistant');
  const isEmergency = message.kind === 'answer' && message.emergency;
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3">
      {!isEmergency ? (
        <div className="flex flex-wrap items-center gap-2">
          {message.feedback === null ? (
            <>
              <span className="text-sm font-medium text-ink">
                {t('feedback.question')}
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={busy || feedbackBusy || !onFeedback}
                loading={feedbackBusy}
                onClick={() => onFeedback?.(message.id, true)}
                data-testid="assistant-feedback-yes"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('feedback.yes')}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={busy || feedbackBusy || !onFeedback}
                onClick={() => onFeedback?.(message.id, false)}
                data-testid="assistant-feedback-no"
              >
                <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('feedback.no')}</span>
              </Button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {message.feedback === 'yes'
                  ? t('feedback.thanks')
                  : t('feedback.noSaved')}
              </span>
            </span>
          )}
        </div>
      ) : null}

      {!isEmergency ? (
        message.addedToGuide ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('guide.addedShort')}</span>
          </span>
        ) : (
          <Button
            type="button"
            variant="secondary"
            disabled={busy || addingToGuide || !onAddToGuide}
            loading={addingToGuide}
            onClick={() =>
              onAddToGuide?.(
                message.id,
                message.kind === 'check' ? 'correction' : 'extra_step',
              )
            }
            data-testid="assistant-add-to-guide"
            className="self-start"
          >
            <MessageSquarePlus
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            />
            <span>{t('guide.addButton')}</span>
          </Button>
        )
      ) : null}
    </div>
  );
}
