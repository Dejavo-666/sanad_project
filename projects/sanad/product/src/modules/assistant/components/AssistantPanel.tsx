'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Checkbox, Notice, StageProgress } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { useJob } from '@/lib/use-job';
import type { AiStatus } from '@/server/ai/types';
import type { FactView } from '@/modules/claims/types';
import {
  Composer,
  type ComposerSendPayload,
} from '@/modules/expert/components/Composer';
import { flattenTokens } from '@/modules/guides/tokens';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import {
  ASSISTANT_QUICK_QUESTIONS,
  MAX_ASSISTANT_MESSAGE_CHARS,
  MAX_ASSISTANT_MESSAGE_FILES,
  type AssistantConversationView,
  type AssistantGuideChangeKind,
  type AssistantMessageView,
  type AssistantMode,
  type AssistantQuickQuestionKey,
  type AssistantUserMessageView,
} from '../types';
import { AssistantMessageCard } from './AssistantMessageCard';

export type AssistantSafetyItem = {
  itemKey: string;
  label: string;
  checked: boolean;
};

export type AssistantPanelProps = {
  projectId: string;
  locale: LocaleCode;
  variant: 'step' | 'project';
  stepKey?: string | null;
  guideId?: string | null;
  initialConversation: AssistantConversationView;
  facts: readonly FactView[];
  aiStatus: AiStatus;
  country?: string | null;
  readOnly?: boolean;
  safetyItems?: readonly AssistantSafetyItem[];
};

type SendResponse = {
  message: AssistantUserMessageView;
  jobId: string | null;
  assistantMessage?: AssistantMessageView;
  emergency?: boolean;
};

type FeedbackResponse = {
  message?: AssistantMessageView;
};

type GuideChangeResponse = {
  guideId?: string;
  version?: number;
  message?: AssistantMessageView;
};

const KNOWN_STAGES = new Set(['reading', 'thinking', 'checking', 'done']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function readErrorMessage(payload: unknown, fallback: string): string {
  if (isRecord(payload) && isRecord(payload.error)) {
    const message = payload.error.message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }
  return fallback;
}

export function AssistantPanel({
  projectId,
  locale,
  variant,
  stepKey = null,
  guideId = null,
  initialConversation,
  facts,
  aiStatus,
  country = null,
  readOnly = false,
  safetyItems = [],
}: AssistantPanelProps) {
  const t = useTranslations('assistant');
  const tClaims = useTranslations('claims');

  const [messages, setMessages] = useState<AssistantMessageView[]>(
    initialConversation.messages,
  );
  const [draftText, setDraftText] = useState('');
  const [checkMode, setCheckMode] = useState(false);
  const [photoTriggerCount, setPhotoTriggerCount] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [guideNotice, setGuideNotice] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(
    initialConversation.activeJob?.id ?? null,
  );
  const [feedbackBusyId, setFeedbackBusyId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [safetyChecks, setSafetyChecks] = useState<AssistantSafetyItem[]>(
    () => safetyItems.map((item) => ({ ...item })),
  );
  // When the job changed, the page brings other boxes, or the same ones unticked.
  const savedChecks = JSON.stringify(safetyItems);
  const [shownChecks, setShownChecks] = useState(savedChecks);
  if (shownChecks !== savedChecks) {
    setShownChecks(savedChecks);
    setSafetyChecks(safetyItems.map((item) => ({ ...item })));
  }
  const limitNoticeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!limitError) {
      return;
    }
    limitNoticeRef.current?.scrollIntoView({ block: 'start' });
  }, [limitError]);

  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ decision?: string }>(activeJobId);

  const upsertMessage = useCallback((message: AssistantMessageView) => {
    setMessages((current) => {
      const index = current.findIndex((item) => item.id === message.id);
      if (index >= 0) {
        const next = [...current];
        next[index] = message;
        return next;
      }
      return [...current, message];
    });
  }, []);

  const refreshConversation = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
        {
          method: 'GET',
          cache: 'no-store',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        return;
      }
      const payload = await readJson(response);
      if (isRecord(payload) && isRecord(payload.conversation)) {
        const conversation =
          payload.conversation as unknown as AssistantConversationView;
        if (Array.isArray(conversation.messages)) {
          setMessages(conversation.messages);
        }
      }
    } catch {
      // Keep the messages already shown if the refresh fails.
    }
  }, [locale, projectId]);

  useEffect(() => {
    if (!activeJobId || handledJobRef.current === activeJobId) {
      return;
    }
    if (job.status === 'done') {
      handledJobRef.current = activeJobId;
      void (async () => {
        await refreshConversation();
        setActiveJobId(null);
      })();
    } else if (job.status === 'failed') {
      handledJobRef.current = activeJobId;
      void Promise.resolve().then(() => {
        setError(t('failed'));
        setActiveJobId(null);
      });
    }
  }, [activeJobId, job.status, refreshConversation, t]);

  const busy =
    sending ||
    (activeJobId !== null &&
      job.status !== 'done' &&
      job.status !== 'failed');

  const submitMessage = useCallback(
    async (
      payload: ComposerSendPayload,
      forcedMode?: AssistantMode,
    ): Promise<boolean> => {
      if (sending || activeJobId !== null) {
        return false;
      }
      const hasImage = payload.uploads.some(
        (upload) => upload.kind === 'image',
      );
      const mode: AssistantMode =
        forcedMode ??
        (checkMode ||
        (payload.uploadIds.length > 0 && payload.text.trim().length === 0)
          ? 'check'
          : 'answer');
      if (mode === 'check' && !hasImage) {
        setError(t('composer.checkError'));
        return false;
      }
      if (
        mode === 'answer' &&
        payload.text.trim().length === 0 &&
        payload.uploadIds.length === 0
      ) {
        return false;
      }

      setSending(true);
      setError(null);
      setLimitError(null);
      setGuideNotice(null);
      try {
        const response = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/assistant`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-locale': locale,
            },
            body: JSON.stringify({
              action: mode === 'check' ? 'check' : 'ask',
              text: payload.text,
              uploadIds: payload.uploadIds,
              stepKey: stepKey ?? null,
              guideId: guideId ?? null,
            }),
          },
        );
        const limit = response.ok ? null : await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          setSending(false);
          return false;
        }
        const data = await readJson(response);
        if (!response.ok) {
          setError(readErrorMessage(data, t('sendError')));
          setSending(false);
          return false;
        }
        if (isRecord(data)) {
          const result = data as unknown as SendResponse;
          if (result.message) {
            upsertMessage(result.message);
          }
          if (result.assistantMessage) {
            upsertMessage(result.assistantMessage);
          }
          if (typeof result.jobId === 'string' && result.jobId.length > 0) {
            handledJobRef.current = null;
            setActiveJobId(result.jobId);
          }
        }
        setCheckMode(false);
        setSending(false);
        return true;
      } catch {
        setError(t('sendError'));
        setSending(false);
        return false;
      }
    },
    [
      activeJobId,
      checkMode,
      guideId,
      locale,
      projectId,
      sending,
      stepKey,
      t,
      upsertMessage,
    ],
  );

  const handleQuick = (key: AssistantQuickQuestionKey) => {
    if (busy || readOnly) {
      return;
    }
    setError(null);
    setGuideNotice(null);
    if (key === 'isThisRight') {
      setCheckMode(true);
      setDraftText(t('quick.isThisRight'));
      setPhotoTriggerCount((count) => count + 1);
      return;
    }
    setCheckMode(false);
    void submitMessage(
      {
        text: t(`quick.${key}`),
        uploadIds: [],
        uploads: [],
      },
      'answer',
    );
  };

  const handleFeedback = async (messageId: string, helpful: boolean) => {
    if (feedbackBusyId !== null) {
      return;
    }
    setFeedbackBusyId(messageId);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            action: 'feedback',
            messageId,
            helpful,
          }),
        },
      );
      const data = await readJson(response);
      if (!response.ok) {
        setError(readErrorMessage(data, t('sendError')));
        setFeedbackBusyId(null);
        return;
      }
      if (isRecord(data)) {
        const result = data as unknown as FeedbackResponse;
        if (result.message) {
          upsertMessage(result.message);
        }
      }
      setFeedbackBusyId(null);
      if (!helpful) {
        await submitMessage(
          {
            text: t('feedback.noFollowUp'),
            uploadIds: [],
            uploads: [],
          },
          'answer',
        );
      }
    } catch {
      setError(t('sendError'));
      setFeedbackBusyId(null);
    }
  };

  const handleAddToGuide = async (
    messageId: string,
    kind: AssistantGuideChangeKind,
  ) => {
    if (addingId !== null) {
      return;
    }
    setAddingId(messageId);
    setGuideNotice(null);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            action: 'add_to_guide',
            messageId,
            kind,
            stepKey: stepKey ?? null,
          }),
        },
      );
      const data = await readJson(response);
      if (!response.ok) {
        setError(readErrorMessage(data, t('guide.addError')));
        setAddingId(null);
        return;
      }
      const result = isRecord(data)
        ? (data as unknown as GuideChangeResponse)
        : {};
      if (result.message) {
        upsertMessage(result.message);
      } else {
        setMessages((current) =>
          current.map((message) =>
            message.id === messageId && message.role === 'assistant'
              ? {
                  ...message,
                  addedToGuide: true,
                  guideId: result.guideId ?? message.guideId,
                }
              : message,
          ),
        );
      }
      setGuideNotice(
        t('guide.added', { version: String(result.version ?? '') }),
      );
      setAddingId(null);
    } catch {
      setError(t('guide.addError'));
      setAddingId(null);
    }
  };

  const toggleSafetyCheck = async (itemKey: string, checked: boolean) => {
    const previous = safetyChecks;
    setSafetyChecks((current) =>
      current.map((item) =>
        item.itemKey === itemKey ? { ...item, checked } : item,
      ),
    );
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/checklist`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ kind: 'safety', itemKey, checked }),
        },
      );
      if (!response.ok) {
        const data = await readJson(response);
        setSafetyChecks(previous);
        setError(readErrorMessage(data, t('sendError')));
      }
    } catch {
      setSafetyChecks(previous);
      setError(t('sendError'));
    }
  };

  const stageKey =
    job.stage && KNOWN_STAGES.has(job.stage) ? job.stage : 'reading';
  const allSafetyTicked =
    safetyChecks.length > 0 && safetyChecks.every((item) => item.checked);

  const panelContent = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink">
            {variant === 'step' ? t('title') : t('projectTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {variant === 'step' ? t('description') : t('projectDescription')}
          </p>
        </div>
        {variant === 'step' ? (
          <Button
            type="button"
            variant="quiet"
            onClick={() => setSheetOpen(false)}
            className="shrink-0 lg:hidden"
          >
            <span>{t('close')}</span>
          </Button>
        ) : null}
      </div>

      {safetyChecks.length > 0 ? (
        <div
          data-testid="assistant-safety-checks"
          className="flex flex-col gap-2 rounded-control border border-danger/30 bg-danger-soft/30 p-3"
        >
          <div>
            <h3 className="text-sm font-semibold text-ink">
              {t('safetyChecks.title')}
            </h3>
            <p className="text-xs text-muted">
              {allSafetyTicked
                ? t('safetyChecks.done')
                : t('safetyChecks.hint')}
            </p>
          </div>
          <ul className="flex flex-col gap-1">
            {safetyChecks.map((item) => (
              <li key={item.itemKey}>
                <Checkbox
                  id={`assistant-safety-${item.itemKey}`.replace(
                    /[^a-zA-Z0-9_-]/g,
                    '-',
                  )}
                  data-testid={`assistant-safety-check-${item.itemKey}`}
                  label={flattenTokens(
                    item.label,
                    facts,
                    tClaims('checkManual'),
                  )}
                  checked={item.checked}
                  disabled={busy || readOnly}
                  onChange={(event) =>
                    void toggleSafetyCheck(item.itemKey, event.target.checked)
                  }
                />
              </li>
            ))}
          </ul>
          {!allSafetyTicked ? (
            <p className="text-xs font-medium text-danger">
              {t('safetyChecks.pending')}
            </p>
          ) : null}
        </div>
      ) : null}

      {messages.length === 0 ? (
        <p data-testid="assistant-empty" className="text-sm text-muted">
          {variant === 'step' ? t('empty') : t('emptyProject')}
        </p>
      ) : (
        <ol
          data-testid="assistant-messages"
          aria-label={t('title')}
          className="flex flex-col gap-3"
        >
          {messages.map((message) => (
            <AssistantMessageCard
              key={message.id}
              projectId={projectId}
              locale={locale}
              country={country}
              message={message}
              facts={facts}
              busy={busy || readOnly}
              feedbackBusy={feedbackBusyId === message.id}
              addingToGuide={addingId === message.id}
              onFeedback={(messageId, helpful) =>
                void handleFeedback(messageId, helpful)
              }
              onAddToGuide={(messageId, kind) =>
                void handleAddToGuide(messageId, kind)
              }
            />
          ))}
        </ol>
      )}

      {activeJobId || sending ? (
        <div data-testid="assistant-waiting" role="status">
          <StageProgress
            stage={t(`waiting.${stageKey}`)}
            value={job.progress > 0 ? job.progress : 10}
            detail={t('waiting.title')}
          />
        </div>
      ) : null}

      {limitError ? (
        <div ref={limitNoticeRef} className="scroll-mt-32 lg:scroll-mt-4">
          <LimitNotice {...limitError} showTextKept />
        </div>
      ) : null}

      {error ? (
        <div data-testid="assistant-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}

      {guideNotice ? (
        <div data-testid="assistant-guide-notice">
          <Notice tone="success" live>
            {guideNotice}
          </Notice>
        </div>
      ) : null}

      {stepKey ? (
        <div
          data-testid="assistant-quick-questions"
          className="flex flex-col gap-2"
        >
          <p className="text-sm font-semibold text-ink">
            {t('quick.heading')}
          </p>
          <div className="flex flex-wrap gap-2">
            {ASSISTANT_QUICK_QUESTIONS.map((key) => (
              <Button
                key={key}
                type="button"
                variant="secondary"
                disabled={busy || readOnly}
                onClick={() => handleQuick(key)}
                data-testid={`assistant-quick-${key}`}
                className="text-start"
              >
                <span>{t(`quick.${key}`)}</span>
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      {checkMode ? (
        <Notice
          tone="info"
          action={
            <Button
              type="button"
              variant="quiet"
              disabled={busy}
              onClick={() => {
                setCheckMode(false);
                setDraftText('');
              }}
            >
              <span>{t('composer.cancelCheck')}</span>
            </Button>
          }
        >
          {t('quick.checking')}
        </Notice>
      ) : null}

      <Composer
        locale={locale}
        aiStatus={aiStatus}
        disabled={readOnly || busy}
        sending={sending}
        value={draftText}
        onValueChange={setDraftText}
        maxFiles={MAX_ASSISTANT_MESSAGE_FILES}
        maxChars={MAX_ASSISTANT_MESSAGE_CHARS}
        photoTriggerCount={photoTriggerCount}
        onSend={(payload) => submitMessage(payload)}
      />
    </>
  );

  if (variant === 'project') {
    return (
      <section
        data-testid="assistant-section"
        aria-label={t('projectTitle')}
        className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
      >
        {panelContent}
      </section>
    );
  }

  return (
    <div data-testid="assistant-step-slot" className="flex flex-col gap-3">
      <div className="lg:hidden">
        <Button
          type="button"
          variant="action"
          size="lg"
          fullWidth
          onClick={() => setSheetOpen(true)}
          data-testid="assistant-open-button"
        >
          <MessageSquare aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{t('openButton')}</span>
        </Button>
      </div>
      {sheetOpen ? (
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => setSheetOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      ) : null}
      <aside
        data-testid="assistant-panel"
        data-variant="step"
        aria-label={t('panelLabel')}
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 flex-col gap-3 overflow-y-auto rounded-t-card border border-line bg-card p-4 text-start shadow-[var(--shadow-float)] max-h-[85dvh] lg:static lg:z-auto lg:max-h-[80vh] lg:rounded-card lg:shadow-none',
          sheetOpen ? 'flex' : 'hidden lg:flex',
        )}
      >
        {panelContent}
      </aside>
    </div>
  );
}
