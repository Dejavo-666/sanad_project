import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getProjectConversation,
  runAssistantAnswerJob,
  runAssistantCheckJob,
  sendAssistantMessage,
  type AssistantServiceOptions,
} from '@/modules/assistant/service';
import type {
  AssistantAnswer,
  AssistantAnswerMessageView,
  AssistantCheckMessageView,
  AssistantCheckResult,
} from '@/modules/assistant/types';
import type { Storage } from '@/server/storage';
import type { Ai } from '@/server/ai';

export function baseAnswer(
  overrides: Partial<AssistantAnswer> = {},
): AssistantAnswer {
  return {
    answer: 'Check the cartridge pins and seat it flat.',
    nextAction: 'Line up the pins with the body slots.',
    decision: 'continue',
    decisionReason: 'Matches the guide step.',
    askFor: [],
    problem: null,
    factIds: [],
    returnToStep: null,
    safety: { level: 'low', message: '', stopNow: false },
    ...overrides,
  };
}

export function baseCheck(
  overrides: Partial<AssistantCheckResult> = {},
): AssistantCheckResult {
  return {
    canJudge: true,
    whyNot: '',
    correct: ['The new cartridge is in place.'],
    incorrect: [],
    missing: [],
    inspectCloser: [],
    decision: 'continue',
    decisionReason: 'Looks right.',
    marks: [],
    ...overrides,
  };
}

export function jobHandle(userId: string) {
  return {
    jobId: 'direct',
    userId,
    setProgress: async () => {},
  };
}

async function markJobsDone(
  db: Db,
  userId: string,
  projectId: string,
): Promise<void> {
  await db
    .update(schema.jobs)
    .set({ status: 'done', progress: 100 })
    .where(
      and(
        eq(schema.jobs.userId, userId),
        eq(schema.jobs.projectId, projectId),
        inArray(schema.jobs.status, ['queued', 'running']),
      ),
    );
}

export async function runAnswerJob(
  db: Db,
  userId: string,
  projectId: string,
  conversationId: string,
  messageId: string,
  opts: AssistantServiceOptions,
  guideId?: string | null,
  locale: 'en' | 'ar' = 'en',
): Promise<AssistantAnswerMessageView> {
  await runAssistantAnswerJob(
    {
      projectId,
      conversationId,
      messageId,
      locale,
      ...(guideId ? { guideId } : {}),
    },
    jobHandle(userId),
    opts,
  );
  await markJobsDone(db, userId, projectId);
  const conversation = await getProjectConversation(userId, projectId, { db });
  const message = [...conversation.messages]
    .reverse()
    .find(
      (item): item is AssistantAnswerMessageView =>
        item.role === 'assistant' && item.kind === 'answer',
    );
  if (!message) {
    throw new Error('missing assistant answer');
  }
  return message;
}

export async function runCheckJob(
  db: Db,
  userId: string,
  projectId: string,
  conversationId: string,
  messageId: string,
  opts: AssistantServiceOptions,
  guideId?: string | null,
  locale: 'en' | 'ar' = 'en',
): Promise<AssistantCheckMessageView> {
  await runAssistantCheckJob(
    {
      projectId,
      conversationId,
      messageId,
      locale,
      ...(guideId ? { guideId } : {}),
    },
    jobHandle(userId),
    opts,
  );
  await markJobsDone(db, userId, projectId);
  const conversation = await getProjectConversation(userId, projectId, { db });
  const message = [...conversation.messages]
    .reverse()
    .find(
      (item): item is AssistantCheckMessageView =>
        item.role === 'assistant' && item.kind === 'check',
    );
  if (!message) {
    throw new Error('missing assistant check');
  }
  return message;
}

export async function sendAsk(
  db: Db,
  storage: Storage,
  userId: string,
  projectId: string,
  text: string,
  guideId: string | null,
  stepKey: string | null,
  ai: Ai,
  locale: 'en' | 'ar' = 'en',
) {
  const sent = await sendAssistantMessage(
    userId,
    projectId,
    { text, stepKey, guideId, mode: 'answer', locale },
    { db, ai, storage },
  );
  if (!sent.jobId) {
    throw new Error('expected a job');
  }
  return sent;
}

export async function sendCheck(
  db: Db,
  storage: Storage,
  userId: string,
  projectId: string,
  input: {
    text?: string;
    uploadIds: string[];
    guideId: string | null;
    stepKey: string | null;
    locale?: 'en' | 'ar';
  },
  ai: Ai,
) {
  const sent = await sendAssistantMessage(
    userId,
    projectId,
    {
      text: input.text ?? 'Is this right?',
      uploadIds: input.uploadIds,
      stepKey: input.stepKey,
      guideId: input.guideId,
      mode: 'check',
      locale: input.locale ?? 'en',
    },
    { db, ai, storage },
  );
  if (!sent.jobId) {
    throw new Error('expected a job');
  }
  return sent;
}
