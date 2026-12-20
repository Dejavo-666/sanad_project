/**
 * Maps a skills API error to a specific message key in `skills.errors`, so a
 * learner or reviewer sees "This submission has already been decided" rather
 * than the generic conflict text. Shared by the practical submission form,
 * the review decision form and the withdraw form (client-safe, no server code).
 */

export type SkillsErrorKey =
  | 'alreadySubmitted'
  | 'alreadyApproved'
  | 'alreadyDecided'
  | 'invalidUploads';

const REASON_KEYS: Readonly<Record<string, SkillsErrorKey>> = {
  already_submitted: 'alreadySubmitted',
  already_approved: 'alreadyApproved',
  already_decided: 'alreadyDecided',
};

const DETAIL_KEYS: Readonly<Record<string, SkillsErrorKey>> = {
  invalid_evidence_count: 'invalidUploads',
  invalid_evidence_type: 'invalidUploads',
  duplicate_upload: 'invalidUploads',
};

function stringField(value: unknown, name: string): string | null {
  if (typeof value !== 'object' || value === null) return null;
  const field = (value as Record<string, unknown>)[name];
  return typeof field === 'string' ? field : null;
}

/** The `skills.errors` key for an error's `details`, or null when none fits. */
export function skillsErrorKey(details: unknown): SkillsErrorKey | null {
  const reason = stringField(details, 'reason');
  if (reason && Object.hasOwn(REASON_KEYS, reason)) return REASON_KEYS[reason]!;
  const detail = stringField(details, 'detail');
  if (detail && Object.hasOwn(DETAIL_KEYS, detail)) return DETAIL_KEYS[detail]!;
  return null;
}

export type SkillsApiError = {
  /** `details.reason` as sent by the server, e.g. `self_review`. */
  reason: string | null;
  /** The specific `skills.errors` key, when one fits. */
  key: SkillsErrorKey | null;
  /** The server's localized generic message, used as the fallback. */
  message: string | null;
};

/** Reads a failed skills API response; a body that is not JSON gives nulls. */
export async function readSkillsApiError(
  response: Response,
): Promise<SkillsApiError> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    // wf-ok: a body that is not JSON has no error details; the caller then
    // shows its own localized fallback text.
    return { reason: null, key: null, message: null };
  }
  const errorBody =
    typeof payload === 'object' && payload !== null
      ? (payload as { error?: unknown }).error
      : undefined;
  const details =
    typeof errorBody === 'object' && errorBody !== null
      ? (errorBody as { details?: unknown }).details
      : undefined;
  return {
    reason: stringField(details, 'reason'),
    key: skillsErrorKey(details),
    message: stringField(errorBody, 'message'),
  };
}
