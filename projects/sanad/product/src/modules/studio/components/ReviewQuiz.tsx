import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui';
import type { QuizQuestion } from '@/modules/academy/types';

/** The questions with their right answers: the reviewer must check these too. */
export function ReviewQuiz({ quiz }: { quiz: QuizQuestion[] }) {
  const t = useTranslations('studio');
  if (quiz.length === 0) return null;
  return (
    <div className="flex flex-col gap-3" data-testid="review-quiz">
      <h4 className="text-base font-semibold text-ink">{t('review.quizTitle')}</h4>
      <ol className="flex list-decimal flex-col gap-3 ps-5 text-sm text-ink">
        {quiz.map((question) => (
          <li key={question.id}>
            <p className="font-medium">{question.question}</p>
            <ul className="mt-1 flex flex-col gap-1">
              {question.options.map((option, index) => (
                <li key={index} className="flex flex-wrap items-center gap-2">
                  <span>{option}</span>
                  {index === question.answer ? (
                    <Badge tone="success">{t('review.rightAnswer')}</Badge>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-muted">{question.explanation}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
