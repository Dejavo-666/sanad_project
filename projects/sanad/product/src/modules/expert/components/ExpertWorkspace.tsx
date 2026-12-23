'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCw, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  LinkButton,
  Notice,
  Sheet,
  StageProgress,
  useToast,
} from '@/components/ui';
import type { LocaleCode, ProjectStatus } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import type { AiStatus } from '@/server/ai/types';
import type {
  ConversationDetailView,
  ConversationListItemView,
  ConversationMessageView,
  ExpertAskFor,
  ExpertSuggestProject,
  UserConversationMessageView,
} from '../types';
import { Composer, type ComposerSendPayload } from './Composer';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import { ConversationList } from './ConversationList';
import { ExpertEmergency, useExpertEmergency } from './ExpertEmergency';
import { MessageList } from './MessageList';

export type ExpertWorkspaceProps = {
  locale: LocaleCode;
  aiStatus: AiStatus;
  initialConversations: readonly ConversationListItemView[];
  initialConversation: ConversationDetailView | null;
  initialText?: string;
  country?: string | null;
  initialEmergency?: boolean;
};

const KNOWN_STAGES = new Set([
  'lookingAtFiles',
  'readingHistory',
  'thinking',
  'checkingAnswer',
  'done',
]);

export function ExpertWorkspace({
  locale,
  aiStatus,
  initialConversations,
  initialConversation,
  initialText = '',
  country = null,
  initialEmergency = false,
}: ExpertWorkspaceProps) {
  const t = useTranslations('expert');
  const router = useRouter();
  const { toast } = useToast();
  const { shown: emergencyShown, readEmergency } = useExpertEmergency(initialEmergency);

  const [deletedIds, setDeletedIds] = useState<Set<string>>(() => new Set());
  const visibleConversations = initialConversations.filter(
    (item) => !deletedIds.has(item.id),
  );
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversation?.id ?? null,
  );
  const [linkedProject, setLinkedProject] = useState(
    initialConversation?.project ?? null,
  );
  const [messages, setMessages] = useState<ConversationMessageView[]>(
    initialConversation?.messages ?? [],
  );

  const [activeJobId, setActiveJobId] = useState<string | null>(
    initialConversation?.activeJob?.id ?? null,
  );
  const [failedState, setFailedState] = useState<{
    messageId: string;
    errorCode: string | null;
  } | null>(
    initialConversation?.failedJob?.messageId
      ? {
          messageId: initialConversation.failedJob.messageId,
          errorCode: initialConversation.failedJob.errorCode,
        }
      : null,
  );
  const [lastSentMessageId, setLastSentMessageId] = useState<string | null>(
    initialConversation?.activeJob?.messageId ??
      initialConversation?.failedJob?.messageId ??
      null,
  );

  const [sending, setSending] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [makingProject, setMakingProject] = useState(false);
  const [draftText, setDraftText] = useState(initialText);
  const [measurementPrompt, setMeasurementPrompt] =
    useState<ExpertAskFor | null>(null);
  const [photoPrompt, setPhotoPrompt] = useState<ExpertAskFor | null>(null);
  const [photoTriggerCount, setPhotoTriggerCount] = useState(0);
  const [focusTextCount, setFocusTextCount] = useState(0);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const handledJobRef = useRef<string | null>(null);
  const jobState = useJob(activeJobId);

  const refreshConversationFromServer = useCallback(
    async (targetId: string) => {
      try {
        const response = await fetch(`/api/conversations/${targetId}`, {
          method: 'GET',
          cache: 'no-store',
          headers: { 'x-locale': locale },
        });
        if (!response.ok) {
          return;
        }
        const payload = (await response.json()) as {
          conversation?: ConversationDetailView;
        };
        if (payload.conversation) {
          setMessages(payload.conversation.messages);
          setLinkedProject(payload.conversation.project);
          if (payload.conversation.failedJob?.messageId) {
            setFailedState({
              messageId: payload.conversation.failedJob.messageId,
              errorCode: payload.conversation.failedJob.errorCode,
            });
          } else {
            setFailedState(null);
          }
        }
      } catch {
        // Keep current messages if refresh fails momentarily.
      }
    },
    [locale],
  );

  useEffect(() => {
    if (!activeJobId || handledJobRef.current === activeJobId) {
      return;
    }

    if (jobState.status === 'done') {
      handledJobRef.current = activeJobId;
      const targetId = conversationId;
      void (async () => {
        if (targetId) {
          await refreshConversationFromServer(targetId);
        }
        setActiveJobId(null);
        router.refresh();
      })();
    } else if (jobState.status === 'failed') {
      handledJobRef.current = activeJobId;
      const fallbackMessageId =
        lastSentMessageId ??
        [...messages]
          .reverse()
          .find((m): m is UserConversationMessageView => m.role === 'user')
          ?.id ??
        null;
      const errorCode = jobState.error;
      void Promise.resolve().then(() => {
        setActiveJobId(null);
        if (fallbackMessageId) {
          setFailedState({
            messageId: fallbackMessageId,
            errorCode,
          });
        }
      });
    }
  }, [
    activeJobId,
    conversationId,
    jobState.error,
    jobState.status,
    lastSentMessageId,
    messages,
    refreshConversationFromServer,
    router,
  ]);

  const readErrorMessage = async (
    response: Response,
    fallback: string,
  ): Promise<string> => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Ignore parse errors.
    }
    return fallback;
  };

  const handleSend = async (payload: ComposerSendPayload): Promise<boolean> => {
    if (sending || activeJobId !== null) {
      return false;
    }

    setSending(true);
    setFailedState(null);
    setLimitError(null);

    try {
      let targetConversationId = conversationId;
      let createdFresh = false;

      if (!targetConversationId) {
        const createResponse = await fetch('/api/conversations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({}),
        });

        if (!createResponse.ok) {
          toast({
            tone: 'danger',
            title: await readErrorMessage(
              createResponse,
              t('composer.sendError'),
            ),
          });
          setSending(false);
          return false;
        }

        const created = (await createResponse.json()) as {
          conversation: ConversationDetailView;
        };
        targetConversationId = created.conversation.id;
        setConversationId(targetConversationId);
        createdFresh = true;
      }

      const sendResponse = await fetch(
        `/api/conversations/${targetConversationId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            text: payload.text,
            uploadIds: payload.uploadIds,
          }),
        },
      );

      await readEmergency(sendResponse);
      if (!sendResponse.ok) {
        const limit = await readLimitError(sendResponse);
        if (limit) {
          setLimitError(limit);
          setSending(false);
          return false;
        }
        toast({
          tone: 'danger',
          title: await readErrorMessage(sendResponse, t('composer.sendError')),
        });
        setSending(false);
        return false;
      }

      const sent = (await sendResponse.json()) as {
        message: UserConversationMessageView;
        jobId: string;
      };

      setMessages((current) => [...current, sent.message]);
      setLastSentMessageId(sent.message.id);
      handledJobRef.current = null;
      setActiveJobId(sent.jobId);
      setSending(false);

      if (createdFresh) {
        router.push(`/expert/${targetConversationId}`);
      } else {
        router.refresh();
      }
      return true;
    } catch {
      toast({
        tone: 'danger',
        title: t('composer.sendError'),
      });
      setSending(false);
      return false;
    }
  };

  const handleRetry = async () => {
    if (!conversationId || !failedState || retrying || activeJobId !== null) {
      return;
    }

    setRetrying(true);
    setLimitError(null);
    try {
      const response = await fetch(`/api/conversations/${conversationId}/retry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ messageId: failedState.messageId }),
      });

      await readEmergency(response);
      if (!response.ok) {
        const limit = await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          setRetrying(false);
          return;
        }
        toast({
          tone: 'danger',
          title: await readErrorMessage(response, t('failed.fallback')),
        });
        setRetrying(false);
        return;
      }

      const payload = (await response.json()) as { jobId: string };
      setFailedState(null);
      setLastSentMessageId(failedState.messageId);
      handledJobRef.current = null;
      setActiveJobId(payload.jobId);
      setRetrying(false);
    } catch {
      toast({
        tone: 'danger',
        title: t('failed.fallback'),
      });
      setRetrying(false);
    }
  };

  const handleMakeProject = async (
    suggestion: ExpertSuggestProject | null,
  ) => {
    if (!conversationId || makingProject) {
      return;
    }

    setMakingProject(true);
    try {
      const response = await fetch(
        `/api/conversations/${conversationId}/project`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify(
            suggestion
              ? {
                  title: suggestion.title,
                  kind: suggestion.kind,
                  categorySlug: suggestion.categorySlug,
                }
              : {},
          ),
        },
      );

      if (!response.ok) {
        toast({
          tone: 'danger',
          title: await readErrorMessage(
            response,
            t('answer.projectCreateError'),
          ),
        });
        setMakingProject(false);
        return;
      }

      const payload = (await response.json()) as {
        project: {
          id: string;
          title: string;
          goal: string | null;
          status: ProjectStatus;
        };
      };

      setLinkedProject(payload.project);
      toast({
        tone: 'success',
        title: t('answer.projectCreated'),
      });
      router.push(`/projects/${payload.project.id}`);
    } catch {
      toast({
        tone: 'danger',
        title: t('answer.projectCreateError'),
      });
      setMakingProject(false);
    }
  };

  const handleRequestPhoto = (item: ExpertAskFor) => {
    setMeasurementPrompt(null);
    setPhotoPrompt(item);
    setPhotoTriggerCount((count) => count + 1);
  };

  const handleRequestMeasurement = (item: ExpertAskFor) => {
    setPhotoPrompt(null);
    setMeasurementPrompt(item);
  };

  const handleRequestText = (item: ExpertAskFor) => {
    setPhotoPrompt(null);
    setMeasurementPrompt(null);
    setDraftText((prev) =>
      prev.trim().length > 0 ? prev : `${item.what}: `,
    );
    setFocusTextCount((count) => count + 1);
  };

  const handleSendFollowUp = (question: string) => {
    void handleSend({ text: question, uploadIds: [], uploads: [] });
  };

  const isWaiting = activeJobId !== null;
  const stageKey =
    jobState.stage && KNOWN_STAGES.has(jobState.stage)
      ? jobState.stage
      : 'queued';
  const stageLabel = t(`waiting.${stageKey}`);

  const starterQuestions = [
    t('welcome.starter1'),
    t('welcome.starter2'),
    t('welcome.starter3'),
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Desktop conversation sidebar */}
      <aside className="hidden lg:block">
        <div className="rounded-card border border-line bg-card p-4">
          <ConversationList
            conversations={visibleConversations}
            activeConversationId={conversationId}
            locale={locale}
            onDeleted={(deletedId) =>
              setDeletedIds((prev) => new Set([...prev, deletedId]))
            }
          />
        </div>
      </aside>

      {/* Main conversation column */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setMobileListOpen(true)}
          >
            <MessageSquare aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('page.openConversations')}</span>
          </Button>
          {linkedProject ? (
            <LinkButton
              href={`/projects/${linkedProject.id}`}
              variant="secondary"
            >
              <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('page.openProject')}</span>
            </LinkButton>
          ) : null}
        </div>

        {linkedProject ? (
          <div className="hidden items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3 lg:flex">
            <p className="text-sm font-medium text-ink">
              {t('page.linkedProject', { title: linkedProject.title })}
            </p>
            <LinkButton
              href={`/projects/${linkedProject.id}`}
              variant="secondary"
            >
              <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('page.openProject')}</span>
            </LinkButton>
          </div>
        ) : null}

        {messages.length === 0 ? (
          <Card padding="lg" data-testid="expert-welcome">
            <CardHeader>
              <h2 className="text-lg font-semibold text-ink">
                {t('welcome.title')}
              </h2>
            </CardHeader>
            <CardContent className="mt-2 flex flex-col gap-4">
              <p className="max-w-[68ch] text-base text-muted">
                {t('welcome.description')}
              </p>
              {aiStatus.available ? (
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {t('welcome.starterHeading')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {starterQuestions.map((starter) => (
                      <Button
                        key={starter}
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setDraftText(starter);
                          setFocusTextCount((c) => c + 1);
                        }}
                        className="text-start"
                      >
                        <span>{starter}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : (
          <MessageList
            messages={messages}
            locale={locale}
            linkedProjectId={linkedProject?.id ?? null}
            busy={isWaiting || sending}
            makingProject={makingProject}
            onRequestPhoto={handleRequestPhoto}
            onRequestMeasurement={handleRequestMeasurement}
            onRequestText={handleRequestText}
            onSendFollowUp={handleSendFollowUp}
            onMakeProject={handleMakeProject}
          />
        )}

        {isWaiting ? (
          <div data-testid="expert-waiting">
            <StageProgress
              stage={stageLabel}
              value={jobState.progress > 0 ? jobState.progress : 10}
              detail={t('waiting.detail')}
            />
          </div>
        ) : null}

        <ExpertEmergency shown={emergencyShown} country={country} locale={locale} />

        {limitError ? (
          <LimitNotice {...limitError} showTextKept />
        ) : null}

        {failedState && !isWaiting ? (
          <Notice
            tone="danger"
            live
            title={t('failed.title')}
            action={
              <Button
                type="button"
                variant="action"
                loading={retrying}
                onClick={() => void handleRetry()}
                data-testid="expert-retry-button"
              >
                <RotateCw aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {retrying ? t('failed.retrying') : t('failed.retry')}
                </span>
              </Button>
            }
          >
            {t('failed.fallback')}
          </Notice>
        ) : null}

        <Composer
          locale={locale}
          aiStatus={aiStatus}
          disabled={isWaiting}
          sending={sending}
          value={draftText}
          onValueChange={setDraftText}
          measurementPrompt={measurementPrompt}
          onClearMeasurementPrompt={() => setMeasurementPrompt(null)}
          photoPrompt={photoPrompt}
          photoTriggerCount={photoTriggerCount}
          onClearPhotoPrompt={() => setPhotoPrompt(null)}
          focusTextCount={focusTextCount}
          onSend={handleSend}
        />
      </div>

      {/* Mobile conversation list drawer */}
      <Sheet
        open={mobileListOpen}
        onClose={() => setMobileListOpen(false)}
        title={t('list.heading')}
      >
        <ConversationList
          conversations={visibleConversations}
          activeConversationId={conversationId}
          locale={locale}
          onSelect={() => setMobileListOpen(false)}
          onDeleted={(deletedId) =>
            setDeletedIds((prev) => new Set([...prev, deletedId]))
          }
        />
      </Sheet>
    </div>
  );
}
