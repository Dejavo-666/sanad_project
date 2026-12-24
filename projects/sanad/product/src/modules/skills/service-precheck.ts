import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  practicalSubmissions,
  type LocaleCode,
} from '@/db/schema';
import {
  aiStatus,
  getAi,
  type Ai,
  type AiPart,
} from '@/server/ai';
import { isAppError } from '@/lib/errors';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import { buildSharedSystemPrompt } from '@/server/ai/prompts';
import type { JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import {
  getStorage,
  type Storage,
} from '@/server/storage';
import { toAiParts } from '@/modules/uploads/service';
import { getPracticalTaskView } from './service-tasks';
import {
  SKILLS_PRECHECK_PURPOSE,
  SKILLS_PRECHECK_RATE_LIMIT,
  SKILLS_PRECHECK_RATE_WINDOW_SECONDS,
  skillsPrecheckSchema,
  type SkillsPrecheck,
  type SkillsPrecheckJobPayload,
} from './types';

export function getSkillsPrecheckRateLimitKey(userId: string): string {
  return getUserRateLimitKey('skills-precheck', userId);
}

export type PrecheckJobOptions = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
};

function buildPrecheckSystemPrompt(locale: LocaleCode): string {
  const language =
    locale === 'ar'
      ? 'Write the summary and notes in clear Modern Standard Arabic.'
      : 'Write the summary and notes in clear English.';
  return buildSharedSystemPrompt({
    extra: [
      'You prepare a private pre-check for a human reviewer of a practical task. You never make the decision. The learner never sees this pre-check.',
      'Compare the submitted photos or video with every marking point. Say concretely what you can read or see in the evidence, with the real markings, sizes and positions (for example: size 205/55 R16 91V readable; DOT date 2319 readable; wide photo shows the front-left wheel). Never write vague words like "looks fine".',
      'For each marking point report whether it is visible in the evidence and a short note. List doubts the reviewer should check. You may list a real hazard you can see as a doubt for the reviewer (for example a car raised on a jack with no axle stand).',
      'The learner is a capable adult working on their own car or home. Ordinary owner tasks such as reading a tyre sidewall, checking tyre pressure, checking coolant on a cold engine or resetting a tripped breaker are within their scope.',
      language,
    ],
  });
}

function buildPrecheckTextPart(input: {
  title: string;
  markingList: string[];
  notes: string;
  locale: LocaleCode;
}): AiPart {
  const lines = [
    `Locale: ${input.locale}`,
    `Task: ${input.title}`,
    'Marking points:',
    ...input.markingList.map((item, index) => `${index}. ${item}`),
    'Learner notes:',
    input.notes,
  ];
  return { kind: 'text', text: lines.join('\n') };
}

export async function runSkillsPrecheckJob(
  payload: SkillsPrecheckJobPayload,
  handle: JobHandle,
  opts: PrecheckJobOptions = {},
): Promise<{ available: boolean; submissionId: string }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const [submission] = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.id, payload.submissionId))
    .limit(1);
  if (!submission) {
    logEvent('warn', 'skills.precheck_submission_missing', {
      submissionId: payload.submissionId,
    });
    return { available: false, submissionId: payload.submissionId };
  }
  if (submission.status !== 'submitted') {
    logEvent('info', 'skills.precheck_skipped_status', {
      submissionId: submission.id,
      status: submission.status,
    });
    return { available: false, submissionId: submission.id };
  }

  if (!opts.ai && !aiStatus().available) {
    logEvent('info', 'skills.precheck_ai_unavailable', {
      submissionId: submission.id,
      reason: aiStatus().reason ?? 'unknown',
    });
    return { available: false, submissionId: submission.id };
  }

  const task = await getPracticalTaskView(submission.taskId, { db });
  if (!task) {
    logEvent('warn', 'skills.precheck_task_missing', {
      submissionId: submission.id,
      taskId: submission.taskId,
    });
    return { available: false, submissionId: submission.id };
  }

  const locale: LocaleCode = submission.locale === 'ar' ? 'ar' : 'en';
  const markingList = task.markingList[locale];
  const { allowed } = await rateLimit(
    getSkillsPrecheckRateLimitKey(submission.userId),
    SKILLS_PRECHECK_RATE_LIMIT,
    SKILLS_PRECHECK_RATE_WINDOW_SECONDS,
    { db },
  );
  if (!allowed) {
    // The pre-check only helps the reviewer, who can always decide without it.
    logEvent('info', 'skills.precheck_rate_limited', {
      submissionId: submission.id,
    });
    return { available: false, submissionId: submission.id };
  }
  try {
    await handle.setProgress(10, 'readingEvidence');
    const fileParts = await toAiParts(
      submission.userId,
      Array.isArray(submission.uploadIds) ? submission.uploadIds : [],
      { db, storage },
    );
    const ai = opts.ai ?? getAi();
    await handle.setProgress(35, 'checkingMarkingPoints');
    const precheck = await ai.generate(
      {
        userId: submission.userId,
        purpose: SKILLS_PRECHECK_PURPOSE,
      },
      {
        schema: skillsPrecheckSchema,
        system: buildPrecheckSystemPrompt(locale),
        parts: [
          ...fileParts,
          buildPrecheckTextPart({
            title: task.title[locale],
            markingList,
            notes: submission.notes ?? '',
            locale,
          }),
        ],
        tier: 'main',
        maxOutputTokens: 1024,
      },
    );
    await handle.setProgress(85, 'savingPrecheck');
    const [updated] = await db
      .update(practicalSubmissions)
      .set({
        precheck: precheck as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(practicalSubmissions.id, submission.id),
          eq(practicalSubmissions.status, 'submitted'),
        ),
      )
      .returning({ id: practicalSubmissions.id });
    if (!updated) {
      logEvent('info', 'skills.precheck_discarded_after_decision', {
        submissionId: submission.id,
      });
      return { available: false, submissionId: submission.id };
    }
    await handle.setProgress(100, 'done');
    logEvent('info', 'skills.precheck_saved', {
      submissionId: submission.id,
      markingPoints: precheck.markingPoints.length,
      doubts: precheck.doubts.length,
    });
    return { available: true, submissionId: submission.id };
  } catch (error) {
    logEvent('warn', 'skills.precheck_failed', {
      submissionId: submission.id,
      reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
    });
    return { available: false, submissionId: submission.id };
  }
}

export function parseStoredPrecheck(raw: unknown): SkillsPrecheck | null {
  if (raw === null || raw === undefined) return null;
  const parsed = skillsPrecheckSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
