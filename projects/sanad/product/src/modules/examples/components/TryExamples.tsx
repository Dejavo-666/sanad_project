'use client';

import { useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Card, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import type { ExampleCardView } from '../types';

export type TryExamplesProps = {
  locale: LocaleCode;
  examples: ExampleCardView[];
  /** 'home' shows all five; 'category' shows the one for a field page. */
  variant?: 'home' | 'category';
};

/**
 * "Try an example": starts a real project with a written example description
 * filled in. It is not a recording; identification, safety and the guide run
 * live, and the user still confirms the product.
 */
export function TryExamples({
  locale,
  examples,
  variant = 'home',
}: TryExamplesProps) {
  const t = useTranslations('examples');
  const router = useRouter();
  const [startingKey, setStartingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (examples.length === 0) {
    return null;
  }

  const start = async (key: string) => {
    setStartingKey(key);
    setError(null);
    try {
      const response = await fetch(`/api/examples/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ locale }),
      });
      if (!response.ok) {
        setError(t('startFailed'));
        setStartingKey(null);
        return;
      }
      const payload = (await response.json()) as { project?: { id?: string } };
      const projectId = payload.project?.id;
      if (!projectId) {
        setError(t('startFailed'));
        setStartingKey(null);
        return;
      }
      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch {
      setError(t('startFailed'));
      setStartingKey(null);
    }
  };

  return (
    <Card padding="lg" data-testid={`try-examples-${variant}`}>
      <div className="flex items-start gap-3">
        <FlaskConical aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink">
            {variant === 'home' ? t('homeTitle') : t('categoryTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted">{t('notRecording')}</p>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {examples.map((example) => (
          <li
            key={example.key}
            className="flex min-w-0 flex-col gap-3 rounded-control border border-line bg-page p-3"
            data-testid={`example-card-${example.key}`}
          >
            <div className="min-w-0">
              <p className="break-words font-medium text-ink" dir="auto">
                {example.title}
              </p>
              <p className="mt-1 line-clamp-3 break-words text-sm text-muted" dir="auto">
                {example.description}
              </p>
            </div>
            <div>
              <Button
                variant="secondary"
                loading={startingKey === example.key}
                disabled={startingKey !== null && startingKey !== example.key}
                onClick={() => void start(example.key)}
                data-testid={`example-start-${example.key}`}
              >
                <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('start')}</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">{t('youConfirm')}</p>
      {error ? (
        <div className="mt-3" data-testid="example-start-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}
    </Card>
  );
}
