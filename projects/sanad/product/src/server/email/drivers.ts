import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEnv } from '@/lib/env';
import { logEvent } from '@/server/log';
import { EmailError, type EmailDriver } from './types';

const RESEND_URL = 'https://api.resend.com/emails';

/** For tests and trying it out: writes the message to DATA_DIR/mail and sends nothing. */
function fileDriver(dataDir: string): EmailDriver {
  return {
    name: 'file',
    async send(message, messageId) {
      const folder = path.resolve(dataDir, 'mail');
      await fs.mkdir(folder, { recursive: true });
      const time = new Date().toISOString().replace(/[:.]/g, '-');
      await fs.writeFile(
        path.join(folder, `${time}-${messageId.slice(0, 8)}.txt`),
        `To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n`,
        { mode: 0o600 },
      );
      logEvent('warn', 'email.not_sent', {
        messageId,
        reason: 'written_to_file',
      });
    },
  };
}

/** Resend (resend.com), and services that accept the same request. */
function resendDriver(options: {
  url: string;
  apiKey: string;
  from: string;
}): EmailDriver {
  return {
    name: 'resend',
    async send(message, messageId) {
      let response: Response;
      try {
        response = await fetch(options.url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${options.apiKey}`,
            'Content-Type': 'application/json',
            // A second try with the same key is not sent twice.
            'Idempotency-Key': messageId,
          },
          body: JSON.stringify({
            from: options.from,
            to: [message.to],
            subject: message.subject,
            text: message.text,
            html: message.html,
          }),
          signal: AbortSignal.timeout(15_000),
        });
      } catch {
        throw new EmailError('service_unreachable', true);
      }
      await response.body?.cancel().catch(() => {
        // wf-ok: the answer's text is not used, only its status
      });
      if (!response.ok) {
        throw new EmailError(
          `service_answered_${response.status}`,
          response.status === 429 || response.status >= 500,
        );
      }
    },
  };
}

/** Email is off until EMAIL_PROVIDER is set. */
export function isEmailOn(): boolean {
  return getEnv().EMAIL_PROVIDER !== undefined;
}

export function getEmailDriver(): EmailDriver {
  const env = getEnv();
  if (env.EMAIL_PROVIDER === 'resend') {
    // env.ts checks that the key and the sender are there.
    return resendDriver({
      url: env.EMAIL_API_URL ?? RESEND_URL,
      apiKey: env.EMAIL_API_KEY ?? '',
      from: env.EMAIL_FROM ?? '',
    });
  }
  if (env.EMAIL_PROVIDER === 'file') {
    return fileDriver(env.DATA_DIR);
  }
  throw new EmailError('email_is_off', false);
}
