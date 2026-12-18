'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';

export type StartExampleButtonProps = {
  exampleKey: string;
  locale: LocaleCode;
};

export function StartExampleButton({
  exampleKey,
  locale,
}: StartExampleButtonProps) {
  const t = useTranslations('examples');
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    if (starting) {
      return;
    }
    setStarting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/examples/${encodeURIComponent(exampleKey)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ locale }),
        },
      );
      if (!response.ok) {
        setError(t('startFailed'));
        setStarting(false);
        return;
      }
      const payload = (await response.json()) as {
        project?: { id?: string };
      };
      const projectId = payload.project?.id;
      if (!projectId) {
        setError(t('startFailed'));
        setStarting(false);
        return;
      }
      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch {
      setError(t('startFailed'));
      setStarting(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        variant="action"
        size="lg"
        loading={starting}
        onClick={() => void start()}
        data-testid={`try-example-${exampleKey}`}
      >
        <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{starting ? t('starting') : t('tryButton')}</span>
      </Button>
    </div>
  );
}
