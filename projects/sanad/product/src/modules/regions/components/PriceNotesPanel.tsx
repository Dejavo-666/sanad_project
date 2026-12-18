'use client';

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Button, Input, Notice, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatMoney } from '@/lib/units';
import type { PriceNoteView } from '../types';

export type PriceNotesPanelProps = {
  country: string | null;
  initialPriceNotes: readonly PriceNoteView[];
  locale: LocaleCode;
  defaultCurrency: string;
};

type PriceResponse = {
  priceNote?: PriceNoteView;
  error?: { code?: string; message?: string };
};

export function PriceNotesPanel({
  country,
  initialPriceNotes,
  locale,
  defaultCurrency,
}: PriceNotesPanelProps) {
  const t = useTranslations('regions');
  const itemId = useId();
  const amountId = useId();
  const currencyId = useId();
  const shopId = useId();
  const dateId = useId();
  const [notes, setNotes] = useState<PriceNoteView[]>([
    ...initialPriceNotes,
  ]);
  const [form, setForm] = useState({
    item: '',
    amount: '',
    currency: defaultCurrency,
    shop: '',
    notedOn: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const submit = async () => {
    if (saving) return;
    setError(null);
    setSaved(null);
    setSaving(true);
    try {
      const response = await fetch('/api/prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          item: form.item.trim(),
          amount: form.amount.trim(),
          currency: form.currency.trim().toUpperCase(),
          shop: form.shop.trim(),
          ...(form.notedOn ? { notedOn: form.notedOn } : {}),
          ...(country ? { country } : {}),
        }),
      });
      let payload: PriceResponse = {};
      try {
        payload = (await response.json()) as PriceResponse;
      } catch {
        payload = {};
      }
      if (!response.ok || !payload.priceNote) {
        setError(payload.error?.message ?? t('prices.error'));
        setSaving(false);
        return;
      }
      setNotes((previous) => [payload.priceNote!, ...previous]);
      setSaved(t('prices.saved'));
      setForm((previous) => ({
        ...previous,
        item: '',
        amount: '',
        shop: '',
        notedOn: '',
      }));
      setSaving(false);
    } catch {
      setError(t('prices.error'));
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4" data-testid="price-notes-panel">
      {notes.length === 0 ? (
        <p className="text-sm text-muted">{t('prices.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-2" data-testid="price-notes-list">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-page p-3 text-sm"
              data-testid="price-note-item"
            >
              <span className="font-medium text-ink" dir="auto">
                {note.item}
              </span>
              <Tech className="font-semibold">
                {`${formatMoney(
                  note.amountMinor ?? note.amount,
                  note.currency,
                  locale,
                )} ${note.currency}`}
              </Tech>
              <Tech className="text-xs text-muted">
                {note.notedOn.slice(0, 10)}
              </Tech>
              {note.shop ? (
                <span className="text-muted" dir="auto">
                  {note.shop}
                </span>
              ) : null}
              <Badge tone={note.isOwn ? 'info' : 'neutral'}>
                {note.isOwn
                  ? t('prices.yourNote')
                  : t('prices.fromOthers')}
              </Badge>
              {note.waitingForApproval ? (
                <Badge tone="warning">
                  {t('prices.waitingForApproval')}
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
        <h3 className="text-base font-semibold text-ink">
          {t('prices.addTitle')}
        </h3>
        {saved ? (
          <Notice tone="success" live>
            {saved}
          </Notice>
        ) : null}
        {error ? (
          <div data-testid="price-form-error">
            <Notice tone="danger" live>
              {error}
            </Notice>
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label
            htmlFor={itemId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('prices.item')}</span>
            <Input
              id={itemId}
              name="priceItem"
              value={form.item}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, item: event.target.value }))
              }
              dir="auto"
              required
              maxLength={200}
              data-testid="price-item"
            />
          </label>
          <label
            htmlFor={amountId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('prices.amount')}</span>
            <Input
              id={amountId}
              name="priceAmount"
              inputMode="decimal"
              dir="ltr"
              value={form.amount}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, amount: event.target.value }))
              }
              required
              maxLength={40}
              data-testid="price-amount"
            />
          </label>
          <label
            htmlFor={currencyId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('prices.currency')}</span>
            <Input
              id={currencyId}
              name="priceCurrency"
              dir="ltr"
              value={form.currency}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  currency: event.target.value,
                }))
              }
              maxLength={3}
              required
              data-testid="price-currency"
            />
          </label>
          <label
            htmlFor={shopId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('prices.shop')}</span>
            <Input
              id={shopId}
              name="priceShop"
              value={form.shop}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, shop: event.target.value }))
              }
              dir="auto"
              maxLength={200}
              data-testid="price-shop"
            />
          </label>
          <label
            htmlFor={dateId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('prices.date')}</span>
            <Input
              id={dateId}
              name="priceDate"
              type="date"
              value={form.notedOn}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  notedOn: event.target.value,
                }))
              }
              data-testid="price-date"
            />
          </label>
        </div>
        <div>
          <Button
            variant="primary"
            loading={saving}
            disabled={saving}
            onClick={() => void submit()}
            data-testid="price-submit"
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{saving ? t('prices.saving') : t('prices.submit')}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PriceNotesPanel;
