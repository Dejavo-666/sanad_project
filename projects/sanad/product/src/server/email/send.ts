import 'server-only';
import { enqueueJob } from '@/server/jobs';
import { SEND_EMAIL_JOB } from './jobs';
import type { EmailMessage } from './types';

/**
 * Puts an email in the queue; a background job sends it. userId is the person
 * it is about: if the account is deleted first, the email is not sent.
 */
export async function sendEmail(
  message: EmailMessage,
  userId: string,
): Promise<string> {
  return enqueueJob(SEND_EMAIL_JOB, userId, message);
}
