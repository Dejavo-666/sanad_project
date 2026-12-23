import 'server-only';
import { AppError, isAppError } from '@/lib/errors';
import { detectEmergencyActions } from '@/modules/assistant/service';
import type { ConversationDetailView, ConversationMessageView } from './types';

export function isEmergencyText(text: string | null | undefined): boolean {
  return Boolean(text) && detectEmergencyActions(text ?? '').length > 0;
}

/**
 * Somebody who writes "I smell gas" gets the emergency box and its numbers at
 * once, whatever happens to the message itself: the answer, a limit, a failed
 * AI call. The flag travels with the result and with every error.
 */
export async function withEmergencyFlag<T extends object>(
  text: string | null | undefined,
  run: () => Promise<T>,
): Promise<T & { emergency: boolean }> {
  const emergency = isEmergencyText(text);
  try {
    return { ...(await run()), emergency };
  } catch (error) {
    if (!emergency || !isAppError(error)) throw error;
    const details =
      typeof error.details === 'object' && error.details !== null ? error.details : {};
    throw new AppError(error.code, error.status, { ...details, emergency: true });
  }
}

function textOfMessage(
  messages: readonly ConversationMessageView[],
  messageId?: string,
): string | null {
  const own = messages.filter((message) => message.role === 'user');
  const found = messageId
    ? own.find((message) => message.id === messageId)
    : own[own.length - 1];
  return found && found.role === 'user' ? found.text : null;
}

/** True when the person's latest message in the conversation is an emergency. */
export function latestMessageIsEmergency(conversation: ConversationDetailView): boolean {
  return isEmergencyText(textOfMessage(conversation.messages));
}

export function messageTextIn(
  conversation: ConversationDetailView,
  messageId: string,
): string | null {
  return textOfMessage(conversation.messages, messageId);
}
