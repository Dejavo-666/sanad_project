import 'server-only';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { jobs } from '@/db/schema';
import { onJobFailed, registerJob } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { getEmailDriver } from './drivers';
import { EmailError, type EmailMessage } from './types';

export const SEND_EMAIL_JOB = 'email.send';

const messageSchema = z.object({
  to: z.email().max(320),
  subject: z.string().min(1).max(300),
  text: z.string().min(1).max(100_000),
  html: z.string().min(1).max(200_000),
});

const WAIT_BEFORE_TRY_MS = [0, 2_000, 10_000];

export async function deliverEmail(
  message: EmailMessage,
  messageId: string,
  waits: readonly number[] = WAIT_BEFORE_TRY_MS,
): Promise<void> {
  for (const [index, wait] of waits.entries()) {
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    try {
      await getEmailDriver().send(message, messageId);
      return;
    } catch (error) {
      const last = index === waits.length - 1;
      const retry = error instanceof EmailError && error.retry && !last;
      logEvent(retry ? 'warn' : 'error', 'email.send_failed', {
        messageId,
        attempt: index + 1,
        reason: error instanceof EmailError ? error.reason : 'unknown',
      });
      if (!retry) throw error;
    }
  }
}

/** The message can hold a reset link, so it does not stay in the database. */
async function forgetMessage(jobId: string): Promise<void> {
  const db = await getDb();
  await db
    .update(jobs)
    .set({ payload: {} })
    .where(and(eq(jobs.id, jobId), eq(jobs.type, SEND_EMAIL_JOB)));
}

registerJob(SEND_EMAIL_JOB, messageSchema, async (message, handle) => {
  try {
    await deliverEmail(message, handle.jobId);
  } finally {
    await forgetMessage(handle.jobId);
  }
  return null;
});

// Also when the job never got to its own clean-up, for example after the app was stopped in the middle of it twice.
onJobFailed(forgetMessage);
