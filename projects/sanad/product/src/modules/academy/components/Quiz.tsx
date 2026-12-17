'use client';

import { useState, type FormEvent } from 'react';
import { CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Button, Card, Notice, RichText, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import type { QuizQuestionPublic, QuizSubmissionResult } from '../types';

export type QuizProps = {
  lessonId: string;
  locale: LocaleCode;
  initialSeed: string;
  initialQuestions: readonly QuizQuestionPublic[];
  initialBestScore: number | null;
  initialAttemptsCount: number;
  initialPassed: boolean;
  onPassed?: () => void;
};

export function Quiz({
  lessonId,
  locale,
  initialSeed,
  initialQuestions,
  initialBestScore,
  initialAttemptsCount,
  initialPassed,
  onPassed,
}: QuizProps) {
  const t = useTranslations('academy.quiz');

  const [seed, setSeed] = useState(initialSeed);
  const [questions, setQuestions] =
    useState<readonly QuizQuestionPublic[]>(initialQuestions);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(initialBestScore);
  const [attemptsCount, setAttemptsCount] = useState(initialAttemptsCount);
  const [hasPassed, setHasPassed] = useState(initialPassed);

  if (questions.length === 0) {
    return null;
  }

  const resultsByQuestionId = new Map(
    (result?.results ?? []).map((item) => [item.questionId, item]),
  );

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (result) {
      return;
    }
    setError(null);
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const unanswered = questions.some(
      (question) => answers[question.id] === undefined,
    );
    if (unanswered) {
      setError(t('answerAllError'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/lessons/${lessonId}/quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          seed,
          locale,
          answers,
        }),
      });

      if (!response.ok) {
        let message = t('submitError');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) {
            message = payload.error.message;
          }
        } catch {
          // Use fallback error message.
        }
        setError(message);
        setSubmitting(false);
        return;
      }

      const payload = (await response.json()) as {
        result: QuizSubmissionResult;
      };
      setResult(payload.result);
      setBestScore(payload.result.bestScore);
      setAttemptsCount(payload.result.attemptsCount);
      if (payload.result.finished) {
        setHasPassed(true);
        onPassed?.();
      }
      setSubmitting(false);
    } catch {
      setError(t('submitError'));
      setSubmitting(false);
    }
  };

  const handleTryAgain = () => {
    if (!result) {
      return;
    }
    setSeed(result.nextAttempt.seed);
    setQuestions(result.nextAttempt.questions);
    setAnswers({});
    setResult(null);
    setError(null);
  };

  return (
    <section
      id="lesson-quiz"
      aria-labelledby="lesson-quiz-heading"
      className="flex max-w-[68ch] flex-col gap-4 scroll-mt-20 text-start"
      data-testid="lesson-quiz"
      data-lesson-id={lessonId}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2
            id="lesson-quiz-heading"
            className="text-xl font-semibold text-ink"
          >
            {t('heading')}
          </h2>
          <p className="mt-1 text-sm text-muted">{t('description')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasPassed ? (
            <Badge
              tone="success"
              icon={<CircleCheck className="h-3.5 w-3.5" />}
            >
              {t('passedBadge')}
            </Badge>
          ) : null}
          {bestScore !== null ? (
            <Badge tone="primary">
              <Tech>{t('bestScoreBadge', { score: bestScore })}</Tech>
            </Badge>
          ) : null}
          {attemptsCount > 0 ? (
            <Badge tone="neutral">
              <Tech>{t('attemptsBadge', { count: attemptsCount })}</Tech>
            </Badge>
          ) : null}
        </div>
      </div>

      {result ? (
        <Notice
          tone={result.passed ? 'success' : 'warning'}
          title={
            result.passed
              ? t('resultPassedTitle', { score: result.score })
              : t('resultRetryTitle', { score: result.score })
          }
          live
        >
          {result.passed
            ? t('resultPassedBody', {
                correct: result.correctCount,
                total: result.totalCount,
                best: result.bestScore,
              })
            : t('resultRetryBody', {
                correct: result.correctCount,
                total: result.totalCount,
                best: result.bestScore,
              })}
        </Notice>
      ) : null}

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {questions.map((question, qIndex) => {
          const questionResult = resultsByQuestionId.get(question.id);
          const selectedIndex = answers[question.id];

          return (
            <Card
              key={`${seed}-${question.id}`}
              padding="md"
              data-quiz-question={question.id}
            >
              <fieldset className="min-w-0 border-0 p-0 text-start">
                <legend className="mb-3 flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted">
                    <Tech>
                      {t('questionLabel', {
                        number: qIndex + 1,
                        total: questions.length,
                      })}
                    </Tech>
                  </span>
                  <span className="text-base font-semibold text-ink">
                    {question.question}
                  </span>
                </legend>

                <div className="flex flex-col gap-2">
                  {question.options.map((optionText, optIdx) => {
                    const isSelected = selectedIndex === optIdx;
                    const isCorrectOption =
                      questionResult !== undefined &&
                      questionResult.correctDisplayIndex === optIdx;
                    const isWrongSelected =
                      questionResult !== undefined &&
                      isSelected &&
                      !questionResult.correct;
                    const inputId = `quiz-${seed}-${question.id}-${optIdx}`;

                    return (
                      <label
                        key={inputId}
                        htmlFor={inputId}
                        className={cn(
                          'flex min-h-11 items-start gap-3 rounded-control border p-3 text-sm transition-colors duration-150',
                          'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
                          result ? 'cursor-default' : 'cursor-pointer',
                          isCorrectOption
                            ? 'border-success bg-success-soft/60 text-ink'
                            : isWrongSelected
                              ? 'border-danger bg-danger-soft/60 text-ink'
                              : isSelected
                                ? 'border-primary bg-primary-soft text-ink'
                                : 'border-line bg-card text-ink hover:border-primary/60',
                        )}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={`quiz-${question.id}`}
                          value={optIdx}
                          checked={isSelected}
                          disabled={result !== null || submitting}
                          onChange={() => handleSelect(question.id, optIdx)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-card',
                            isCorrectOption
                              ? 'border-success'
                              : isWrongSelected
                                ? 'border-danger'
                                : isSelected
                                  ? 'border-primary'
                                  : 'border-line',
                          )}
                        >
                          <span
                            className={cn(
                              'h-2.5 w-2.5 rounded-full transition-transform duration-150',
                              isCorrectOption
                                ? 'scale-100 bg-success'
                                : isWrongSelected
                                  ? 'scale-100 bg-danger'
                                  : isSelected
                                    ? 'scale-100 bg-primary'
                                    : 'scale-0 bg-primary',
                            )}
                          />
                        </span>
                        <span className="min-w-0 flex-1 leading-relaxed">
                          {optionText}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {questionResult ? (
                <div
                  className={cn(
                    'mt-3 rounded-control border p-3 text-sm',
                    questionResult.correct
                      ? 'border-success/30 bg-success-soft/45'
                      : 'border-warning/30 bg-warning-soft/60',
                  )}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {questionResult.correct ? (
                      <>
                        <CircleCheck
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-success"
                        />
                        <span className="text-success">
                          {t('correctLabel')}
                        </span>
                      </>
                    ) : (
                      <>
                        <CircleX
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-danger"
                        />
                        <span className="text-danger">
                          {t('incorrectLabel')}
                        </span>
                      </>
                    )}
                  </div>

                  {!questionResult.correct ? (
                    <p className="mt-1.5 font-medium text-ink">
                      {t('rightAnswerLabel', {
                        answer: questionResult.correctAnswerText,
                      })}
                    </p>
                  ) : null}

                  <RichText
                    text={questionResult.explanation}
                    className="mt-1.5 text-sm text-ink"
                  />
                </div>
              ) : null}
            </Card>
          );
        })}

        <div className="flex flex-wrap items-center gap-3">
          {result === null ? (
            <Button
              type="submit"
              variant="action"
              size="md"
              loading={submitting}
            >
              {submitting ? t('submitting') : t('submitButton')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleTryAgain}
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>{t('tryAgainButton')}</span>
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
