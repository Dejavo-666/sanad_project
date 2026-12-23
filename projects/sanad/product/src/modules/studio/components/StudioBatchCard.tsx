'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Notice } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';
import type { DraftItem } from './StudioNewPieceForm';

type Cost = {
  totalMicros: number;
  rough: boolean;
  budget: { leftMicros: number; over: boolean };
};

function formatCost(micros: number): string {
  const dollars = Math.max(0, micros) / 1_000_000;
  // Cents are enough from one dollar on; a cheap list still shows its cost.
  return `$${dollars.toFixed(dollars >= 1 ? 2 : 4)}`;
}

/** The pieces chosen so far, what they may cost, and the start button. */
export function StudioBatchCard({
  items,
  busy,
  onRemove,
  onStart,
}: {
  items: DraftItem[];
  busy: boolean;
  onRemove: (index: number) => void;
  onStart: () => void;
}) {
  const t = useTranslations('studio');
  const loc = useLocale() === 'ar' ? 'ar' : 'en';
  const [cost, setCost] = useState<Cost | 'failed' | null>(null);
  const count = items.length;

  useEffect(() => {
    let active = true;
    void postJson<Cost>('/api/admin/content/cost', 'POST', { count }).then((result) => {
      if (active) setCost(result.ok && result.data ? result.data : 'failed');
    });
    return () => {
      active = false;
    };
  }, [count]);

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="studio-batch-list">
      <ul className="flex flex-col gap-2">
        {items.map((item, index) => (
          <li
            key={`${item.title.en}-${index}`}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-2"
          >
            <span className="flex flex-col text-sm">
              <span className="text-ink">{item.title[loc]}</span>
              <span className="text-muted">{t(`kinds.${item.kind}`)}</span>
            </span>
            <Button type="button" variant="quiet" size="md" onClick={() => onRemove(index)}>
              {t('form.remove')}
            </Button>
          </li>
        ))}
      </ul>
      <h2 className="text-base font-semibold text-ink">{t('form.costTitle')}</h2>
      {cost === 'failed' ? <Notice tone="warning">{t('form.costFailed')}</Notice> : null}
      {cost && cost !== 'failed' ? (
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-ink">
            {t(cost.rough ? 'form.costRough' : 'form.costAverage', {
              cost: formatCost(cost.totalMicros),
            })}
          </p>
          <p className="text-muted">
            {t('form.budgetLeft', { amount: formatCost(cost.budget.leftMicros) })}
          </p>
          {cost.budget.over ? <Notice tone="warning">{t('form.budgetOver')}</Notice> : null}
        </div>
      ) : null}
      <div>
        <Button type="button" variant="primary" loading={busy} onClick={onStart}>
          {t('form.start')}
        </Button>
      </div>
    </Card>
  );
}
