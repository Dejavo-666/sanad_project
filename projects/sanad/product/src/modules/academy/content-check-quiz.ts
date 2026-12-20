// Quiz balance check (the owner's quiz rule of 20 December 2026, mistakes list
// item 30): a learner must not be able to pass a quiz by picking the longest
// option or by spotting that the right answer always sits in the same place.
import { createHash } from 'node:crypto';
import type { QuizQuestion } from './types';
import type { AcademyContentIssue } from './content-check-types';
import { error, warning } from './content-check-utils';
import { QUIZ_BALANCE_BASELINE } from './quiz-balance-baseline';

/** Fewest different answer positions a lesson quiz may use. */
export const MIN_ANSWER_POSITIONS = 3;
/** A quiz fails when the right answer is the longest (or shortest) option this many times or more. */
export const MAX_LENGTH_HINTS = 3;

const RULE = '(mistakes list item 30)';
const GRANDFATHERED =
  ' Written before the quiz rule of 20 December 2026, so this is a warning; any change to its options or answers makes it a failure.';

export type QuizBalance = {
  /** Distinct answer indexes used, sorted. */
  positions: number[];
  /** Ids of questions whose right answer is longer than every wrong option. */
  longest: string[];
  /** Ids of questions whose right answer is shorter than every wrong option. */
  shortest: string[];
};

/** Option length in characters (code points), ignoring outer spaces. */
export function optionLength(option: string): number {
  return [...option.trim()].length;
}

/** Measure how much the answer positions and option lengths give away. */
export function quizBalance(quiz: QuizQuestion[]): QuizBalance {
  const longest: string[] = [];
  const shortest: string[] = [];
  for (const question of quiz) {
    const lengths = question.options.map(optionLength);
    const right = lengths[question.answer];
    const others = lengths.filter((_, index) => index !== question.answer);
    if (right === undefined || others.length === 0) continue;
    if (others.every((length) => right > length)) longest.push(question.id);
    if (others.every((length) => right < length)) shortest.push(question.id);
  }
  const positions = [...new Set(quiz.map((question) => question.answer))].sort((a, b) => a - b);
  return { positions, longest, shortest };
}

/**
 * Fingerprint of a quiz's options and answers. A grandfathered lesson keeps its
 * warning only while this stays the same; question or explanation edits do not
 * count, any option or answer edit does.
 */
export function quizFingerprint(quiz: QuizQuestion[]): string {
  const shape = quiz.map((question) => ({ options: question.options, answer: question.answer }));
  return createHash('sha256').update(JSON.stringify(shape)).digest('hex').slice(0, 16);
}

/**
 * Check one lesson file's quiz. Too few answer positions and a right answer that
 * is the longest option in 3+ questions fail; a right answer that is the
 * shortest option in 3+ questions is a warning, because short right answers are
 * a weaker hint and Arabic answers often run naturally short. Lessons merged
 * before the rule (listed in the baseline with their unchanged fingerprint) get
 * warnings instead of failures.
 */
export function checkQuizBalance(
  quiz: QuizQuestion[],
  file: string,
  issues: AcademyContentIssue[],
  extra: Partial<AcademyContentIssue> = {},
  baseline: Readonly<Record<string, string>> = QUIZ_BALANCE_BASELINE,
): void {
  if (quiz.length === 0) return;
  const balance = quizBalance(quiz);
  const grandfathered = baseline[file] === quizFingerprint(quiz);
  const report = grandfathered
    ? (reason: string) => warning(issues, file, `${reason}${GRANDFATHERED}`, extra)
    : (reason: string) => error(issues, file, reason, extra);
  if (balance.positions.length < MIN_ANSWER_POSITIONS) {
    const used = balance.positions.map((position) => position + 1).join(', ');
    report(
      `Quiz balance: the right answers use only ${balance.positions.length} answer position(s) (option ${used}); spread them over at least ${MIN_ANSWER_POSITIONS} different positions ${RULE}.`,
    );
  }
  if (balance.longest.length >= MAX_LENGTH_HINTS) {
    report(
      `Quiz balance: the right answer is the longest option in ${balance.longest.length} of ${quiz.length} questions (${balance.longest.join(', ')}); it may be the longest in at most ${MAX_LENGTH_HINTS - 1}. Make the wrong options real beginner mistakes of the same length ${RULE}.`,
    );
  }
  if (balance.shortest.length >= MAX_LENGTH_HINTS) {
    warning(
      issues,
      file,
      `Quiz balance: the right answer is the shortest option in ${balance.shortest.length} of ${quiz.length} questions (${balance.shortest.join(', ')}); check that the wrong options are not padded and the lengths are about even ${RULE}.`,
      extra,
    );
  }
}
