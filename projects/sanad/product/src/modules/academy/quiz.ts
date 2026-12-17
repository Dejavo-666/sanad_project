import { AppError } from '@/lib/errors';
import type {
  LessonContent,
  LessonContentPublic,
  QuizQuestion,
  QuizQuestionPublic,
  QuizQuestionResult,
} from './types';

export const QUIZ_PASS_SCORE = 70;

function fnv1aHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function nextMulberry32(state: { value: number }): number {
  state.value = (state.value + 0x6d2b79f5) | 0;
  let t = Math.imul(state.value ^ (state.value >>> 15), 1 | state.value);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Produces a deterministic attempt seed per (user, lesson, attemptNumber).
 * Changing the attempt number yields a new option shuffle order.
 */
export function createQuizSeed(
  userId: string,
  lessonId: string,
  attemptNumber: number,
): string {
  const base = `sanad-quiz-v1:${userId}:${lessonId}:${attemptNumber}`;
  const h1 = fnv1aHash(base).toString(16).padStart(8, '0');
  const h2 = fnv1aHash(`alt:${base}`).toString(16).padStart(8, '0');
  return `att-${attemptNumber}-${h1}${h2}`;
}

/**
 * Returns a deterministic permutation mapping displayIndex -> originalIndex.
 */
export function getOptionOrder(
  optionCount: number,
  seed: string,
  questionId: string,
): number[] {
  const order = Array.from({ length: optionCount }, (_, index) => index);
  const state = { value: fnv1aHash(`${seed}::${questionId}`) };

  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextMulberry32(state) * (i + 1));
    const current = order[i];
    const target = order[j];
    if (current !== undefined && target !== undefined) {
      order[i] = target;
      order[j] = current;
    }
  }

  return order;
}

/**
 * Shuffles option text per question using the attempt seed and strips answer and explanation.
 */
export function preparePublicQuiz(
  questions: readonly QuizQuestion[],
  seed: string,
): QuizQuestionPublic[] {
  return questions.map((item) => {
    const order = getOptionOrder(item.options.length, seed, item.id);
    const shuffledOptions = order.map(
      (originalIndex) => item.options[originalIndex] ?? '',
    );
    return {
      id: item.id,
      question: item.question,
      options: shuffledOptions,
    };
  });
}

/**
 * Returns lesson content safe to render in the browser without quiz answers or explanations.
 */
export function stripLessonQuizSecrets(
  content: LessonContent,
  seed: string,
): LessonContentPublic {
  return {
    minutes: content.minutes,
    recap: content.recap,
    objectiveBlocks: content.objectiveBlocks,
    intro: content.intro,
    blocks: content.blocks,
    keyPoints: content.keyPoints,
    exercise: content.exercise,
    quiz: preparePublicQuiz(content.quiz, seed),
  };
}

export type GradedQuizResult = {
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  mappedOriginalAnswers: Record<string, number>;
  results: QuizQuestionResult[];
};

export function gradeQuiz(
  questions: readonly QuizQuestion[],
  seed: string,
  submittedDisplayAnswers: Record<string, number>,
): GradedQuizResult {
  if (questions.length === 0) {
    throw new AppError('bad_request', 400, {
      reason: 'lesson_has_no_quiz',
    });
  }

  const mappedOriginalAnswers: Record<string, number> = {};
  const results: QuizQuestionResult[] = [];
  let correctCount = 0;

  for (const question of questions) {
    const selectedDisplayIndex = submittedDisplayAnswers[question.id];
    if (
      typeof selectedDisplayIndex !== 'number' ||
      !Number.isInteger(selectedDisplayIndex) ||
      selectedDisplayIndex < 0 ||
      selectedDisplayIndex >= question.options.length
    ) {
      throw new AppError('bad_request', 400, {
        fields: [
          {
            path: `answers.${question.id}`,
            message: 'Missing or invalid answer selection.',
          },
        ],
      });
    }

    const order = getOptionOrder(question.options.length, seed, question.id);
    const selectedOriginalIndex = order[selectedDisplayIndex];
    const correctDisplayIndex = order.indexOf(question.answer);
    const correctAnswerText = question.options[question.answer] ?? '';

    if (selectedOriginalIndex === undefined || correctDisplayIndex < 0) {
      throw new AppError('internal', 500);
    }

    mappedOriginalAnswers[question.id] = selectedOriginalIndex;
    const isCorrect = selectedOriginalIndex === question.answer;
    if (isCorrect) {
      correctCount += 1;
    }

    results.push({
      questionId: question.id,
      selectedDisplayIndex,
      correctDisplayIndex,
      correctAnswerText,
      correct: isCorrect,
      explanation: question.explanation,
    });
  }

  const totalCount = questions.length;
  const score = Math.round((correctCount / totalCount) * 100);
  const passed = score >= QUIZ_PASS_SCORE;

  return {
    score,
    passed,
    correctCount,
    totalCount,
    mappedOriginalAnswers,
    results,
  };
}
