'use client';

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Input, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { SupplierView } from '../types';

type SupplierResponse = {
  supplier?: SupplierView;
  error?: { code?: string; message?: string };
};

// The form for adding a local shop; the new shop waits for an admin's approval and
// is shown to the person who added it straight away.
export function SupplierAddForm({
  country,
  city,
  locale,
  onAdded,
}: {
  country: string | null;
  city: string | null;
  locale: LocaleCode;
  onAdded: (supplier: SupplierView) => void;
}) {
  const t = useTranslations('regions');
  const nameId = useId();
  const cityId = useId();
  const categoriesId = useId();
  const urlId = useId();
  const phoneId = useId();
  const [form, setForm] = useState({
    name: '',
    city: city ?? '',
    categories: '',
    url: '',
    phone: '',
  });
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const addSupplier = async () => {
    if (adding) return;
    setFormError(null);
    setFormSuccess(null);
    if (form.name.trim().length === 0) {
      setFormError(t('suppliers.nameRequired'));
      return;
    }
    setAdding(true);
    try {
      const response = await fetch('/api/suppliers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          city: form.city.trim(),
          categories: form.categories.trim(),
          url: form.url.trim(),
          phone: form.phone.trim(),
          ...(country ? { country } : {}),
        }),
      });
      let payload: SupplierResponse = {};
      try {
        payload = (await response.json()) as SupplierResponse;
      } catch {
        payload = {};
      }
      if (!response.ok || !payload.supplier) {
        setFormError(payload.error?.message ?? t('suppliers.error'));
        setAdding(false);
        return;
      }
      onAdded(payload.supplier);
      setFormSuccess(t('suppliers.added'));
      setForm({ name: '', city: form.city, categories: '', url: '', phone: '' });
      setAdding(false);
    } catch {
      setFormError(t('suppliers.error'));
      setAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
      <h3 className="text-base font-semibold text-ink">
        {t('suppliers.addTitle')}
      </h3>
      {formSuccess ? (
        <Notice tone="success" live>
          {formSuccess}
        </Notice>
      ) : null}
      {formError ? (
        <div data-testid="supplier-form-error">
          <Notice tone="danger" live>
            {formError}
          </Notice>
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label
          htmlFor={nameId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.name')}</span>
          <Input
            id={nameId}
            name="supplierName"
            value={form.name}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, name: event.target.value }))
            }
            dir="auto"
            required
            maxLength={200}
            data-testid="supplier-name"
          />
        </label>
        <label
          htmlFor={cityId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.city')}</span>
          <Input
            id={cityId}
            name="supplierCity"
            value={form.city}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, city: event.target.value }))
            }
            dir="auto"
            maxLength={100}
            data-testid="supplier-city"
          />
        </label>
        <label
          htmlFor={categoriesId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink sm:col-span-2"
        >
          <span>{t('suppliers.categories')}</span>
          <Input
            id={categoriesId}
            name="supplierCategories"
            value={form.categories}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                categories: event.target.value,
              }))
            }
            dir="auto"
            maxLength={500}
            data-testid="supplier-categories"
          />
          <span className="text-xs font-normal text-muted">
            {t('suppliers.categoriesHint')}
          </span>
        </label>
        <label
          htmlFor={urlId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.website')}</span>
          <Input
            id={urlId}
            name="supplierUrl"
            type="url"
            dir="ltr"
            value={form.url}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, url: event.target.value }))
            }
            maxLength={2048}
            data-testid="supplier-url"
          />
          <span className="text-xs font-normal text-muted">
            {t('suppliers.websiteHint')}
          </span>
        </label>
        <label
          htmlFor={phoneId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.phone')}</span>
          <Input
            id={phoneId}
            name="supplierPhone"
            type="tel"
            dir="ltr"
            value={form.phone}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, phone: event.target.value }))
            }
            maxLength={40}
            data-testid="supplier-phone"
          />
          <span className="text-xs font-normal text-muted">
            {t('suppliers.phoneHint')}
          </span>
        </label>
      </div>
      <div>
        <Button
          variant="primary"
          loading={adding}
          disabled={adding}
          onClick={() => void addSupplier()}
          data-testid="supplier-submit"
        >
          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{adding ? t('suppliers.adding') : t('suppliers.submit')}</span>
        </Button>
      </div>
    </div>
  );
}
