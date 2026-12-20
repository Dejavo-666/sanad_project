// Pure module-test selection and grading helpers. Intentionally omits server-only.
import { getOptionOrder } from './quiz';
import type { QuizQuestion, QuizQuestionResult } from './types';

export const MODULE_TEST_MIN_QUESTIONS = 8;
export const MODULE_TEST_MAX_QUESTIONS = 10;
export const MODULE_TEST_MAX_PER_LESSON = 3;
export const MODULE_TEST_PASS_PERCENT = 75;

export type ModuleQuestionSource = {
  lessonId: string;
  lessonSlug?: string;
  question: QuizQuestion;
};

export type ModuleTestServedQuestion = {
  ref: string;
  lessonId: string;
  questionId: string;
  optionOrder: number[];
};

export type ModuleTestQuestionRefs = {
  seed: string;
  questions: ModuleTestServedQuestion[];
};

export function makeQuestionRef(lessonId: string, questionId: string): string {
  return `${lessonId}:${questionId}`;
}

export function parseQuestionRef(ref: string): {
  lessonId: string;
  questionId: string;
} | null {
  const separator = ref.indexOf(':');
  if (separator <= 0 || separator >= ref.length - 1) return null;
  return {
    lessonId: ref.slice(0, separator),
    questionId: ref.slice(separator + 1),
  };
}

export function moduleTestAvailability(counts: readonly number[]): {
  available: boolean;
  totalQuestions: number;
  eligibleQuestions: number;
  targetQuestions: number;
  reason: 'ok' | 'not_enough_questions';
} {
  const totalQuestions = counts.reduce((sum, count) => sum + Math.max(0, count), 0);
  const eligibleQuestions = counts.reduce(
    (sum, count) => sum + Math.min(MODULE_TEST_MAX_PER_LESSON, Math.max(0, count)),
    0,
  );
  const targetQuestions = Math.min(MODULE_TEST_MAX_QUESTIONS, eligibleQuestions);
  const available =
    totalQuestions >= MODULE_TEST_MIN_QUESTIONS &&
    eligibleQuestions >= MODULE_TEST_MIN_QUESTIONS;
  return {
    available,
    totalQuestions,
    eligibleQuestions,
    targetQuestions,
    reason: available ? 'ok' : 'not_enough_questions',
  };
}

/**
 * Selects 8-10 questions deterministically, at most three from one lesson, and
 * records the served refs and shuffled option order.
 */
export function selectModuleTestQuestions(
  sources: readonly ModuleQuestionSource[],
  seed: string,
): ModuleTestQuestionRefs {
  const byLesson = new Map<string, ModuleQuestionSource[]>();
  for (const source of sources) {
    const key = source.lessonId;
    const bucket = byLesson.get(key) ?? [];
    bucket.push(source);
    byLesson.set(key, bucket);
  }
  const lessonIds = Array.from(byLesson.keys());
  const lessonOrder = getOptionOrder(lessonIds.length, seed, 'module-lessons');
  const orderedLessonIds = lessonOrder
    .map((index) => lessonIds[index])
    .filter((id): id is string => Boolean(id));

  const picked = new Map<string, ModuleQuestionSource[]>();
  for (const lessonId of orderedLessonIds) {
    const bucket = byLesson.get(lessonId) ?? [];
    const shuffle = getOptionOrder(bucket.length, seed, `lesson:${lessonId}`);
    const shuffled = shuffle
      .map((index) => bucket[index])
      .filter((item): item is ModuleQuestionSource => Boolean(item));
    picked.set(lessonId, shuffled.slice(0, MODULE_TEST_MAX_PER_LESSON));
  }

  const selected: ModuleQuestionSource[] = [];
  const counts = new Map<string, number>();
  let round = 0;
  let added = true;
  while (selected.length < MODULE_TEST_MAX_QUESTIONS && added) {
    added = false;
    for (const lessonId of orderedLessonIds) {
      if (selected.length >= MODULE_TEST_MAX_QUESTIONS) break;
      const used = counts.get(lessonId) ?? 0;
      const bucket = picked.get(lessonId) ?? [];
      if (used < MODULE_TEST_MAX_PER_LESSON && used < bucket.length) {
        const item = bucket[used];
        if (item) {
          selected.push(item);
          counts.set(lessonId, used + 1);
          added = true;
        }
      }
    }
    round += 1;
    if (round > MODULE_TEST_MAX_PER_LESSON + 1) break;
  }

  const questionOrder = getOptionOrder(selected.length, seed, 'module-questions');
  const ordered = questionOrder
    .map((index) => selected[index])
    .filter((item): item is ModuleQuestionSource => Boolean(item));

  return {
    seed,
    questions: ordered.map((item) => {
      const ref = makeQuestionRef(item.lessonId, item.question.id);
      return {
        ref,
        lessonId: item.lessonId,
        questionId: item.question.id,
        optionOrder: getOptionOrder(item.question.options.length, seed, ref),
      };
    }),
  };
}

export type ModuleTestGradingQuestion = {
  ref: string;
  lessonId: string;
  question: QuizQuestion;
  optionOrder: readonly number[];
};

export type ModuleTestGradingResult = {
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  results: Array<
    QuizQuestionResult & {
      lessonId: string;
      ref: string;
    }
  >;
  mappedOriginalAnswers: Record<string, number>;
};

export function gradeModuleTest(
  questions: readonly ModuleTestGradingQuestion[],
  submittedDisplayAnswers: Record<string, number>,
): ModuleTestGradingResult {
  if (questions.length === 0) {
    throw new Error('Module test has no questions.');
  }
  const results: ModuleTestGradingResult['results'] = [];
  const mappedOriginalAnswers: Record<string, number> = {};
  let correctCount = 0;

  for (const item of questions) {
    const selectedDisplayIndex = submittedDisplayAnswers[item.ref];
    if (
      typeof selectedDisplayIndex !== 'number' ||
      !Number.isInteger(selectedDisplayIndex) ||
      selectedDisplayIndex < 0 ||
      selectedDisplayIndex >= item.question.options.length
    ) {
      throw new Error(`Missing or invalid answer for ${item.ref}`);
    }
    const order =
      item.optionOrder.length === item.question.options.length
        ? item.optionOrder
        : getOptionOrder(item.question.options.length, '', item.ref);
    const selectedOriginal = order[selectedDisplayIndex];
    const correctDisplayIndex = order.indexOf(item.question.answer);
    if (selectedOriginal === undefined || correctDisplayIndex < 0) {
      throw new Error(`Invalid option order for ${item.ref}`);
    }
    const correct = selectedOriginal === item.question.answer;
    if (correct) correctCount += 1;
    mappedOriginalAnswers[item.ref] = selectedOriginal;
    results.push({
      questionId: item.ref,
      ref: item.ref,
      lessonId: item.lessonId,
      selectedDisplayIndex,
      correctDisplayIndex,
      correctAnswerText: item.question.options[item.question.answer] ?? '',
      correct,
      explanation: item.question.explanation,
    });
  }

  const totalCount = questions.length;
  const score = Math.round((correctCount / totalCount) * 100);
  const passed = correctCount * 100 >= MODULE_TEST_PASS_PERCENT * totalCount;
  return {
    score,
    passed,
    correctCount,
    totalCount,
    results,
    mappedOriginalAnswers,
  };
}
