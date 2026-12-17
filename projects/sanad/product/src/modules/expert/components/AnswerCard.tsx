'use client';

import { useCallback, useState } from 'react';
import {
  Camera,
  FolderPlus,
  MessageSquare,
  Ruler,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Confidence,
  LinkButton,
  Notice,
  RichText,
  RiskBadge,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode, TrustLevel } from '@/db/schema';
import { cn } from '@/lib/cn';
import {
  formatSpokenAnswerText,
  normalizeConfidenceScore,
  type ExpertAnswer,
  type ExpertAskFor,
  type ExpertSuggestProject,
  type StoredClaimCheck,
} from '../types';
import { SpeakButton } from './SpeakButton';

function CheckManualMarker() {
  const tClaims = useTranslations('claims');
  const [expanded, setExpanded] = useState(false);

  return (
    <span className="inline-flex flex-wrap items-baseline gap-1 align-baseline">
      <button
        type="button"
        data-testid="claim-check-marker"
        aria-expanded={expanded}
        aria-label={tClaims('checkManualButtonLabel')}
        title={tClaims('checkManualExplain')}
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-warning/40 bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning transition-colors duration-150 hover:border-warning"
      >
        <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span>{tClaims('checkManual')}</span>
      </button>
      {expanded ? (
        <span
          role="note"
          className="ms-1 inline rounded-control border border-warning/30 bg-warning-soft px-2 py-0.5 text-xs text-ink"
        >
          {tClaims('checkManualExplain')}
        </span>
      ) : null}
    </span>
  );
}

export type AnswerCardProps = {
  answer: ExpertAnswer;
  trust?: TrustLevel;
  checks?: StoredClaimCheck;
  locale: LocaleCode;
  linkedProjectId?: string | null;
  busy?: boolean;
  makingProject?: boolean;
  onRequestPhoto?: (item: ExpertAskFor) => void;
  onRequestMeasurement?: (item: ExpertAskFor) => void;
  onRequestText?: (item: ExpertAskFor) => void;
  onSendFollowUp?: (question: string) => void;
  onMakeProject?: (suggestion: ExpertSuggestProject | null) => void;
  className?: string;
};

export function AnswerCard({
  answer,
  trust = 'general_ai',
  checks,
  locale,
  linkedProjectId = null,
  busy = false,
  makingProject = false,
  onRequestPhoto,
  onRequestMeasurement,
  onRequestText,
  onSendFollowUp,
  onMakeProject,
  className,
}: AnswerCardProps) {
  const t = useTranslations('expert');
  const tClaims = useTranslations('claims');

  const renderToken = useCallback((token: string) => {
    if (token === 'check') {
      return <CheckManualMarker />;
    }
    return undefined;
  }, []);

  const safetyMessage = answer.safety.message.trim();
  const showSafetyNotice = answer.safety.stopNow || safetyMessage.length > 0;
  const safetyTone =
    answer.safety.stopNow ||
    answer.safety.level === 'professional_only' ||
    answer.safety.level === 'high'
      ? 'danger'
      : answer.safety.level === 'caution'
        ? 'warning'
        : 'info';

  const spokenText = formatSpokenAnswerText(
    answer,
    tClaims('checkManualSpoken'),
  );

  return (
    <Card
      as="article"
      padding="md"
      data-testid="expert-answer-card"
      className={cn('flex flex-col gap-4', className)}
    >
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <TrustBadge level={trust} />
          <RiskBadge level={answer.safety.level} />
        </div>
      </CardHeader>

      <CardContent className="mt-0 flex flex-col gap-4">
        {/* 1. Stop or safety notice */}
        {showSafetyNotice ? (
          <Notice
            tone={safetyTone}
            live={answer.safety.stopNow}
            title={
              answer.safety.stopNow
                ? t('safety.stopTitle')
                : t('safety.noticeTitle')
            }
          >
            {safetyMessage}
          </Notice>
        ) : null}

        {/* 2. Next step (action colour) */}
        <div
          data-testid="answer-next-step"
          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-4 text-start"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
            {t('answer.nextStep')}
          </p>
          <RichText
            text={answer.nextStep}
            renderToken={renderToken}
            className="mt-1.5 text-base font-medium text-ink"
          />
        </div>

        {/* 3. Answer */}
        <div data-testid="answer-body" className="max-w-[68ch]">
          <RichText text={answer.answer} renderToken={renderToken} />
        </div>

        {checks?.masked ? (
          <p className="text-xs text-muted">{t('answer.maskedNote')}</p>
        ) : checks?.rewritten ? (
          <p className="text-xs text-muted">{t('answer.rewrittenNote')}</p>
        ) : null}

        {/* 4. Identified with Confidence */}
        {answer.identified.length > 0 ? (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <h3 className="text-sm font-semibold text-ink">
              {t('answer.identifiedHeading')}
            </h3>
            <ul className="flex flex-col gap-2">
              {answer.identified.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="flex flex-col gap-1.5 rounded-control border border-line bg-page p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {item.name}
                    </span>
                    <Confidence
                      value={normalizeConfidenceScore(item.confidence)}
                    />
                  </div>
                  <p className="text-sm text-muted">{item.basis}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* 5. "Send me" buttons (photo / measurement / text) */}
        {answer.askFor.length > 0 ? (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <h3 className="text-sm font-semibold text-ink">
              {t('answer.askForHeading')}
            </h3>
            <ul className="flex flex-col gap-2">
              {answer.askFor.map((item, idx) => (
                <li
                  key={`${item.what}-${idx}`}
                  className="flex flex-col gap-2 rounded-control border border-line bg-page p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">
                      {item.what}
                    </p>
                    <p className="text-xs text-muted">{item.why}</p>
                  </div>
                  <div className="shrink-0">
                    {item.how === 'photo' ? (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busy || !onRequestPhoto}
                        onClick={() => onRequestPhoto?.(item)}
                        data-testid="askfor-photo-button"
                      >
                        <Camera
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('answer.sendPhoto')}</span>
                      </Button>
                    ) : item.how === 'measurement' ? (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busy || !onRequestMeasurement}
                        onClick={() => onRequestMeasurement?.(item)}
                        data-testid="askfor-measurement-button"
                      >
                        <Ruler
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('answer.sendMeasurement')}</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busy || !onRequestText}
                        onClick={() => onRequestText?.(item)}
                        data-testid="askfor-text-button"
                      >
                        <MessageSquare
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('answer.sendText')}</span>
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* 6. Follow-up buttons that send themselves */}
        {answer.followUps.length > 0 ? (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <h3 className="text-sm font-semibold text-ink">
              {t('answer.followUpsHeading')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {answer.followUps.map((question, idx) => {
                const displayQuestion = question
                  .replace(/\{\{check\}\}/g, tClaims('checkManual'))
                  .replace(/\*\*/g, '');
                return (
                  <Button
                    key={`${question}-${idx}`}
                    type="button"
                    variant="secondary"
                    disabled={busy || !onSendFollowUp}
                    onClick={() => onSendFollowUp?.(displayQuestion)}
                    className="text-start"
                    data-testid="followup-button"
                  >
                    <span>{displayQuestion}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 7. Make this a project */}
        {linkedProjectId ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-page p-3">
            <p className="text-sm font-medium text-ink">
              {t('answer.projectCreated')}
            </p>
            <LinkButton
              href={`/projects/${linkedProjectId}`}
              variant="secondary"
            >
              <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('answer.openLinkedProject')}</span>
            </LinkButton>
          </div>
        ) : onMakeProject ? (
          <div
            data-testid="suggest-project-box"
            className="flex flex-col gap-3 rounded-control border border-primary/30 bg-primary-soft p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">
                {t('answer.makeProjectHeading')}
              </p>
              {answer.suggestProject ? (
                <p className="mt-0.5 text-sm text-muted">
                  {answer.suggestProject.title}
                </p>
              ) : null}
              <p className="mt-0.5 text-xs text-muted">
                {t('answer.makeProjectDescription')}
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              loading={makingProject}
              disabled={busy || makingProject}
              onClick={() => {
                onMakeProject(answer.suggestProject);
              }}
              data-testid="make-project-button"
            >
              <FolderPlus aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {makingProject
                  ? t('answer.creatingProject')
                  : t('answer.makeProjectButton')}
              </span>
            </Button>
          </div>
        ) : null}
      </CardContent>

      {/* 8. Read aloud */}
      <CardFooter className="mt-0 pt-3">
        <SpeakButton text={spokenText} locale={locale} />
      </CardFooter>
    </Card>
  );
}
