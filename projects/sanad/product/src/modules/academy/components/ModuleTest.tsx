'use client';

import { useState, type FormEvent } from 'react';
import { CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Button, Card, Notice, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type {
  ModuleTestQuestionPublic,
  ModuleTestResult,
} from '../types-practicals';

export type ModuleTestProps = {
  courseId: string;
  locale: LocaleCode;
  available: boolean;
  questionCount: number;
  testPassed: boolean;
  finished: boolean;
  bestTestScore: number | null;
};

export function ModuleTest({
  courseId,
  locale,
  available,
  questionCount,
  testPassed,
  finished,
  bestTestScore,
}: ModuleTestProps) {
  const t = useTranslations('academy.course');
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testId, setTestId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ModuleTestQuestionPublic[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ModuleTestResult | null>(null);
  const [passedNow, setPassedNow] = useState(testPassed);

  if (!available) {
    return (
      <Card padding="md" className="flex flex-col gap-2" data-testid="module-test-section">
        <h2 className="text-lg font-semibold text-ink">
          {t('moduleTestUnavailableTitle')}
        </h2>
        <p className="text-sm text-muted">
          {t('moduleTestUnavailable', { count: questionCount })}
        </p>
      </Card>
    );
  }

  const startTest = async () => {
    setError(null);
    setLoading(true);
    setStarted(true);
    setResult(null);
    setTestId(null);
    setQuestions([]);
    setAnswers({});
    try {
      const response = await fetch(
        `/api/courses/${encodeURIComponent(courseId)}/test?locale=${locale}`,
        {
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        setError(t('moduleTestError'));
        setLoading(false);
        setStarted(false);
        return;
      }
      const payload = (await response.json()) as {
        testId: string;
        questions: ModuleTestQuestionPublic[];
      };
      setTestId(payload.testId);
      setQuestions(payload.questions);
      setAnswers({});
      setLoading(false);
    } catch {
      setError(t('moduleTestError'));
      setLoading(false);
      setStarted(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!testId) return;
    setError(null);
    const unanswered = questions.some(
      (question) => answers[question.id] === undefined,
    );
    if (unanswered) {
      setError(t('moduleTestAnswerAllError'));
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/courses/${encodeURIComponent(courseId)}/test`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ testId, answers }),
        },
      );
      if (!response.ok) {
        let message = t('moduleTestError');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) message = payload.error.message;
        } catch {
          // wf-ok: the error response had no JSON body; the localized fallback message set above is shown.
        }
        setError(message);
        setSubmitting(false);
        return;
      }
      const payload = (await response.json()) as ModuleTestResult & {
        result?: ModuleTestResult;
      };
      const resolved = payload.result ?? payload;
      setResult(resolved);
      if (resolved.passed) {
        setPassedNow(true);
        router.refresh();
      }
      setSubmitting(false);
    } catch {
      setError(t('moduleTestError'));
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="module-test-section">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-ink">
            {t('moduleTestTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t('moduleTestDescription')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {passedNow ? (
            <span data-testid="module-test-passed-badge">
              <Badge
                tone="info"
                icon={<CircleCheck className="h-3.5 w-3.5" />}
              >
                {finished ? t('moduleFinished') : t('testedOut')}
              </Badge>
            </span>
          ) : null}
          {bestTestScore !== null ? (
            <Badge tone="primary">
              <Tech>{t('moduleTestBestScore', { score: bestTestScore })}</Tech>
            </Badge>
          ) : null}
        </div>
      </div>

      {!started ? (
        <div>
          <Button
            type="button"
            variant="action"
            size="md"
            onClick={() => void startTest()}
            data-testid="module-test-start"
          >
            {t('moduleTestStart')}
          </Button>
        </div>
      ) : null}

      {started && loading ? (
        <p className="text-sm text-muted" role="status">
          {t('moduleTestLoading')}
        </p>
      ) : null}

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      {result ? (
        <div data-testid="module-test-result" data-passed={result.passed ? 'true' : 'false'}>
          <Notice
            tone={result.passed ? 'success' : 'warning'}
            title={
              result.passed
                ? t('moduleTestPassedTitle', { score: result.score })
                : t('moduleTestFailedTitle', { score: result.score })
            }
            live
          >
            {result.passed
              ? t('moduleTestPassedBody', {
                  correct: result.correctCount,
                  total: result.totalCount,
                })
              : t('moduleTestFailedBody', {
                  correct: result.correctCount,
                  total: result.totalCount,
                })}
          </Notice>
          {!result.passed ? (
            <div className="mt-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => void startTest()}
                data-testid="module-test-retry"
              >
                {t('moduleTestTryAgain')}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {started && !loading && testId && questions.length > 0 ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {questions.map((question, qIndex) => (
            <Card
              key={`${testId}-${question.id}`}
              padding="md"
              data-module-test-question={question.id}
            >
              <fieldset className="min-w-0 border-0 p-0 text-start">
                <legend className="mb-3 flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted">
                    <Tech>
                      {t('moduleTestQuestionLabel', {
                        number: qIndex + 1,
                        total: questions.length,
                      })}
                    </Tech>
                  </span>
                  <span dir="auto" className="break-words text-base font-semibold text-ink">
                    {question.question}
                  </span>
                </legend>
                <div className="flex flex-col gap-2">
                  {question.options.map((optionText, optIdx) => {
                    const inputId = `module-test-${testId}-${question.id}-${optIdx}`;
                    const isSelected = answers[question.id] === optIdx;
                    return (
                      <label
                        key={inputId}
                        htmlFor={inputId}
                        className={cn(
                          'flex min-h-11 items-start gap-3 rounded-control border p-3 text-sm transition-colors duration-150',
                          'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
                          result ? 'cursor-default' : 'cursor-pointer',
                          isSelected
                            ? 'border-primary bg-primary-soft text-ink'
                            : 'border-line bg-card text-ink hover:border-primary/60',
                        )}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={`module-test-${question.id}`}
                          value={optIdx}
                          checked={isSelected}
                          disabled={result !== null || submitting}
                          onChange={() => {
                            setError(null);
                            setAnswers((prev) => ({
                              ...prev,
                              [question.id]: optIdx,
                            }));
                          }}
                          className="sr-only"
                        />
                        <span dir="auto" className="min-w-0 flex-1 break-words leading-relaxed">
                          {optionText}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </Card>
          ))}
          {result === null ? (
            <div>
              <Button
                type="submit"
                variant="action"
                size="md"
                loading={submitting}
                data-testid="module-test-submit"
              >
                {submitting ? t('moduleTestSubmitting') : t('moduleTestSubmit')}
              </Button>
            </div>
          ) : null}
        </form>
      ) : null}
    </Card>
  );
}
