'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Field,
  IconButton,
  Input,
  Notice,
  Select,
  Tech,
} from '@/components/ui';
import { calculateFarmCostSheet } from '../cost';
import type { FarmCostItemInput, FarmYieldInput } from '../types';

type CostRow = FarmCostItemInput & { id: string };
type YieldRow = FarmYieldInput & { id: string };

const CATEGORIES = [
  'feed',
  'seed',
  'fertilizer',
  'labour',
  'water',
  'energy',
  'equipment',
  'other',
] as const;

function formatNumber(value: number | null, locale: 'en' | 'ar'): string {
  if (value === null || !Number.isFinite(value)) {
    return '';
  }
  try {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}

export function FarmCostSheet({ locale = 'en' }: { locale?: 'en' | 'ar' }) {
  const t = useTranslations('farm');
  const [currency, setCurrency] = useState('JOD');
  const [otherCosts, setOtherCosts] = useState('');
  const [items, setItems] = useState<CostRow[]>([
    { id: 'item-1', name: '', category: 'other', quantity: '', unit: '', unitCost: '' },
  ]);
  const [yields, setYields] = useState<YieldRow[]>([
    { id: 'yield-1', name: '', quantity: '', unit: '', unitPrice: '' },
  ]);

  const result = useMemo(
    () =>
      calculateFarmCostSheet({
        currency,
        items,
        yields,
        otherCosts,
      }),
    [currency, items, yields, otherCosts],
  );

  const updateItem = (id: string, patch: Partial<CostRow>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };
  const updateYield = (id: string, patch: Partial<YieldRow>) => {
    setYields((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const categoryOptions = CATEGORIES.map((value) => ({
    value,
    label: t(`cost.categories.${value}`),
  }));

  return (
    <Card padding="lg" data-testid="farm-cost-sheet">
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-semibold text-ink">{t('cost.title')}</h3>
          <p className="mt-1 max-w-[68ch] text-sm text-muted">
            {t('cost.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t('cost.currencyLabel')}>
            {(control) => (
              <Input
                id={control.id}
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                maxLength={12}
              />
            )}
          </Field>
          <Field label={t('cost.otherCostsLabel')}>
            {(control) => (
              <Input
                id={control.id}
                inputMode="decimal"
                value={otherCosts}
                onChange={(event) => setOtherCosts(event.target.value)}
              />
            )}
          </Field>
        </div>

        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-3 rounded-card border border-line bg-page p-3 sm:grid-cols-2 lg:grid-cols-6"
            >
              <Field label={t('cost.itemNameLabel')} className="lg:col-span-2">
                {(control) => (
                  <Input
                    id={control.id}
                    value={item.name ?? ''}
                    onChange={(event) =>
                      updateItem(item.id, { name: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.categoryLabel')}>
                {(control) => (
                  <Select
                    id={control.id}
                    options={categoryOptions}
                    value={item.category ?? 'other'}
                    onChange={(event) =>
                      updateItem(item.id, { category: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.quantityLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    inputMode="decimal"
                    value={String(item.quantity ?? '')}
                    onChange={(event) =>
                      updateItem(item.id, { quantity: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.unitLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    value={item.unit ?? ''}
                    onChange={(event) =>
                      updateItem(item.id, { unit: event.target.value })
                    }
                  />
                )}
              </Field>
              <div className="flex items-end gap-2">
                <Field label={t('cost.unitCostLabel')} className="flex-1">
                  {(control) => (
                    <Input
                      id={control.id}
                      inputMode="decimal"
                      value={String(item.unitCost ?? '')}
                      onChange={(event) =>
                        updateItem(item.id, { unitCost: event.target.value })
                      }
                    />
                  )}
                </Field>
                {items.length > 1 ? (
                  <IconButton
                    label={`${t('cost.removeItem')} ${index + 1}`}
                    variant="quiet"
                    onClick={() =>
                      setItems((current) =>
                        current.filter((row) => row.id !== item.id),
                      )
                    }
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </IconButton>
                ) : null}
              </div>
            </div>
          ))}
          <div>
            <Button
              variant="secondary"
              size="md"
              onClick={() =>
                setItems((current) => [
                  ...current,
                  {
                    id: `item-${Date.now()}-${current.length}`,
                    name: '',
                    category: 'other',
                    quantity: '',
                    unit: '',
                    unitCost: '',
                  },
                ])
              }
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              {t('cost.addItem')}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="text-base font-semibold text-ink">
            {t('cost.yieldsTitle')}
          </h4>
          {yields.map((line) => (
            <div
              key={line.id}
              className="grid grid-cols-1 gap-3 rounded-card border border-line bg-page p-3 sm:grid-cols-2 lg:grid-cols-5"
            >
              <Field label={t('cost.yieldNameLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    value={line.name ?? ''}
                    onChange={(event) =>
                      updateYield(line.id, { name: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.yieldQuantityLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    inputMode="decimal"
                    value={String(line.quantity ?? '')}
                    onChange={(event) =>
                      updateYield(line.id, { quantity: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.yieldUnitLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    value={line.unit ?? ''}
                    onChange={(event) =>
                      updateYield(line.id, { unit: event.target.value })
                    }
                  />
                )}
              </Field>
              <Field label={t('cost.pricePerUnitLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    inputMode="decimal"
                    value={String(line.unitPrice ?? '')}
                    onChange={(event) =>
                      updateYield(line.id, { unitPrice: event.target.value })
                    }
                  />
                )}
              </Field>
              <div className="flex items-end">
                {yields.length > 1 ? (
                  <IconButton
                    label={t('cost.removeItem')}
                    variant="quiet"
                    onClick={() =>
                      setYields((current) =>
                        current.filter((row) => row.id !== line.id),
                      )
                    }
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </IconButton>
                ) : null}
              </div>
            </div>
          ))}
          <div>
            <Button
              variant="secondary"
              size="md"
              onClick={() =>
                setYields((current) => [
                  ...current,
                  {
                    id: `yield-${Date.now()}-${current.length}`,
                    name: '',
                    quantity: '',
                    unit: '',
                    unitPrice: '',
                  },
                ])
              }
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              {t('cost.addYield')}
            </Button>
          </div>
        </div>

        {!result.ok ? (
          <Notice tone="danger" live>
            {t('cost.errors.invalid')}
          </Notice>
        ) : null}

        {result.items.length === 0 && result.yields.every((line) => line.quantity <= 0) ? (
          <p className="text-sm text-muted">{t('cost.empty')}</p>
        ) : (
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { key: 'totalCost', value: result.totalCost },
              { key: 'totalRevenue', value: result.totalRevenue },
              { key: 'profit', value: result.profit },
              { key: 'costPerUnit', value: result.costPerUnit },
              { key: 'breakEvenQuantity', value: result.breakEvenQuantity },
              { key: 'breakEvenPrice', value: result.breakEvenPricePerUnit },
            ].map((row) => (
              <div
                key={row.key}
                className="rounded-card border border-line bg-card p-3"
              >
                <dt className="text-sm text-muted">{t(`cost.${row.key}`)}</dt>
                <dd className="mt-1 text-base font-semibold text-ink">
                  <Tech>
                    {formatNumber(row.value, locale)}
                    {row.value !== null ? ` ${currency}` : ''}
                  </Tech>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Card>
  );
}
