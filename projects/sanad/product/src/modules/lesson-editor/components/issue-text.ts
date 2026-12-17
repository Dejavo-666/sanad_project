import type { LessonEditorIssue } from '../types';

export type IssueTranslator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

const KNOWN_CODES = new Set([
  'required',
  'objectives_required',
  'key_points_required',
  'exercise_steps_required',
  'video_required',
  'note_too_long',
  'claim',
  'word_count',
  'recap_sentences',
  'recap_unexpected',
  'quiz_count',
  'quiz_options_count',
  'duplicate_quiz_options',
  'quiz_answer',
  'quiz_answer_positions',
  'duplicate_quiz_id',
  'picture_count',
  'picture_brief_length',
  'picture_alt_length',
  'caption_length',
  'picture_credit_required',
  'picture_step',
  'picture_step_missing',
  'picture_step_duplicate',
  'picture_forbidden_word',
  'step_pictures_missing',
  'safety_exercise',
  'safety_topic',
  'terms_required',
  'diagram_required',
  'diagram_dimension',
  'diagram_spec',
  'diagram_shape_changed',
  'objective_blocks_count',
  'objective_block_missing',
  'objective_blocks_differ',
  'pair_structure',
  'schema',
  'version_invalid',
  'slot_invalid',
  'slot_missing',
  'credit_invalid',
  'upload_required',
  'upload_not_image',
  'generic',
]);

export function issueText(issue: LessonEditorIssue, t: IssueTranslator): string {
  const code = KNOWN_CODES.has(issue.code) ? issue.code : 'generic';
  const details = issue.details ?? {};
  const claim =
    typeof details.claim === 'string'
      ? details.claim
      : typeof details.word === 'string'
        ? details.word
        : '';
  return t(`issueCodes.${code}`, {
    field: issue.path || 'field',
    claim,
  });
}

export function plainFieldIssueText(
  path: string,
  code: string | undefined,
  fallback: string,
  t: IssueTranslator,
  rawDetails?: unknown,
): string {
  const knownCode = code && KNOWN_CODES.has(code) ? code : 'generic';
  if (knownCode === 'generic' && fallback.trim().length > 0) {
    return fallback;
  }
  const details =
    rawDetails && typeof rawDetails === 'object'
      ? (rawDetails as Record<string, unknown>)
      : {};
  const claim =
    typeof details.claim === 'string'
      ? details.claim
      : typeof details.word === 'string'
        ? details.word
        : '';
  return t(`issueCodes.${knownCode}`, { field: path || 'field', claim });
}
