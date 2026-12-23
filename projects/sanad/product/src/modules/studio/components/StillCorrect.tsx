'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Field, Input } from '@/components/ui';

function inOneYear(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate()))
    .toISOString()
    .slice(0, 10);
}

/** "Still correct" with the day of the next check: one year, or a chosen day. */
export function StillCorrect({
  busy,
  onConfirm,
}: {
  busy: boolean;
  onConfirm: (outdatedAfter: string) => void;
}) {
  const t = useTranslations('studio');
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const [earliest, setEarliest] = useState('');
  if (!open) {
    return (
      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={() => {
          setDate(inOneYear());
          setEarliest(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
          setOpen(true);
        }}
      >
        {t('outdated.stillCorrect')}
      </Button>
    );
  }
  return (
    <div className="flex w-full flex-wrap items-end gap-2">
      <Field label={t('outdated.label')} hint={t('outdated.help')}>
        <Input
          type="date"
          value={date}
          min={earliest}
          onChange={(event) => setDate(event.target.value)}
        />
      </Field>
      <Button
        type="button"
        variant="primary"
        size="md"
        loading={busy}
        disabled={!date}
        onClick={() => onConfirm(date)}
      >
        {t('outdated.stillCorrect')}
      </Button>
    </div>
  );
}
