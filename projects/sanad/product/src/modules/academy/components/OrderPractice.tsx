'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Card, Notice, RichText, Tech } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { Picture } from '../types';
import { isOrderCorrect, moveOrderItem, shuffleOrder } from '../practice';
import { LessonPicture } from './LessonPicture';

export type OrderPracticeProps = {
  heading: string;
  items: readonly string[];
  pictures?: ReadonlyArray<{ step: number; picture: Picture }>;
  seed: string;
  orderKey: string;
  isAdmin?: boolean;
};

export function OrderPractice({
  heading,
  items,
  pictures = [],
  seed,
  orderKey,
  isAdmin = false,
}: OrderPracticeProps) {
  const t = useTranslations('academy.lesson');
  const [order, setOrder] = useState<number[]>(() =>
    shuffleOrder(items.length, seed, orderKey),
  );
  const [checked, setChecked] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const picturesByStep = new Map(
    pictures.map((stepPicture) => [stepPicture.step, stepPicture.picture]),
  );
  const correct = isOrderCorrect(order);

  const move = (fromIndex: number, toIndex: number) => {
    setOrder((current) => moveOrderItem(current, fromIndex, toIndex));
    setChecked(false);
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndex === null) return;
    move(dragIndex, targetIndex);
    setDragIndex(null);
  };

  return (
    <section className="flex flex-col gap-3 scroll-mt-20">
      <h2 dir="auto" className="break-words text-xl font-semibold text-ink">{heading}</h2>
      <p className="text-sm text-muted">{t('orderInstructions')}</p>
      <Card padding="md">
        <ol className="flex flex-col gap-3" data-testid="order-list">
          {order.map((originalIndex, displayIndex) => {
            const stepText = items[originalIndex] ?? '';
            const stepPicture = picturesByStep.get(originalIndex);
            return (
              <li
                key={originalIndex}
                data-testid={`order-item-${originalIndex}`}
                draggable
                onDragStart={(event) => {
                  setDragIndex(displayIndex);
                  if (event.dataTransfer) {
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', String(displayIndex));
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  handleDrop(displayIndex);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={cn(
                  'flex items-start gap-3 rounded-control border border-transparent p-1',
                  dragIndex === displayIndex && 'border-primary/40 bg-primary-soft/40',
                )}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                >
                  <Tech>{displayIndex + 1}</Tech>
                </span>
                <div dir="auto" className="min-w-0 flex-1 break-words">
                  <RichText text={stepText} />
                  {stepPicture ? (
                    <LessonPicture
                      picture={stepPicture}
                      isAdmin={isAdmin}
                      className="mt-3 max-w-md"
                    />
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      disabled={displayIndex === 0}
                      data-testid={`order-move-up-${originalIndex}`}
                      onClick={() => move(displayIndex, displayIndex - 1)}
                    >
                      <ArrowUp aria-hidden="true" className="h-4 w-4" />
                      <span>{t('orderMoveUp')}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      disabled={displayIndex === order.length - 1}
                      data-testid={`order-move-down-${originalIndex}`}
                      onClick={() => move(displayIndex, displayIndex + 1)}
                    >
                      <ArrowDown aria-hidden="true" className="h-4 w-4" />
                      <span>{t('orderMoveDown')}</span>
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="action"
            size="md"
            onClick={() => setChecked(true)}
          >
            {t('orderCheck')}
          </Button>
        </div>
        {checked ? (
          <div className="mt-3 flex flex-col gap-2" data-testid="order-feedback" aria-live="polite">
            <Notice tone={correct ? 'success' : 'warning'}>
              {correct ? t('orderCorrect') : t('orderIncorrect')}
            </Notice>
            <div
              className="rounded-control border border-line bg-page p-3 text-sm text-ink"
              data-testid="order-correct-sequence"
            >
              <p className="text-xs font-semibold text-muted">
                {t('orderCorrectOrderLabel')}
              </p>
              <div className="mt-1 flex flex-col gap-1">
                {items.map((item, itemIndex) => (
                  <p key={`correct-${itemIndex}`} className="flex items-start gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      <Tech>{itemIndex + 1}.</Tech>
                    </span>
                    <span dir="auto" className="min-w-0 flex-1 break-words">{item}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Card>
    </section>
  );
}
