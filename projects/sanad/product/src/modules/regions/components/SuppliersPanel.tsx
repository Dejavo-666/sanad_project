'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Badge, Card, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { SupplierSearchView, SupplierView } from '../types';
import { SupplierAddForm } from './SupplierAddForm';
import { SupplierSearchPanel } from './SupplierSearchPanel';

export type SuppliersPanelProps = {
  country: string | null;
  city: string | null;
  initialSuppliers: readonly SupplierView[];
  initialSearch: SupplierSearchView | null;
  locale: LocaleCode;
};

export function SuppliersPanel({
  country,
  city,
  initialSuppliers,
  initialSearch,
  locale,
}: SuppliersPanelProps) {
  const t = useTranslations('regions');
  const [suppliers, setSuppliers] = useState<SupplierView[]>([
    ...initialSuppliers,
  ]);

  return (
    <div className="flex flex-col gap-5" data-testid="suppliers-panel">
      <SupplierSearchPanel
        country={country}
        city={city}
        initialSearch={initialSearch}
        locale={locale}
      />

      <div className="flex flex-col gap-3" data-testid="suppliers-list-section">
        {suppliers.length === 0 ? (
          <p className="text-sm text-muted" data-testid="suppliers-empty">
            {t('suppliers.empty')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="suppliers-list">
            {suppliers.map((supplier) => (
              <li key={supplier.id} data-testid="supplier-item">
                <Card padding="sm" className="flex flex-col gap-2 bg-page">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-ink" dir="auto">
                      {supplier.name}
                    </span>
                    {supplier.waitingForApproval ? (
                      <Badge tone="warning">
                        {t('suppliers.waitingForApproval')}
                      </Badge>
                    ) : supplier.status === 'approved' ? (
                      <Badge tone="success">{t('suppliers.approved')}</Badge>
                    ) : null}
                  </div>
                  {supplier.city ? (
                    <p className="text-sm text-muted" dir="auto">
                      {supplier.city}
                    </p>
                  ) : null}
                  {supplier.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {supplier.categories.map((category) => (
                        <Badge key={category} tone="neutral">
                          <span dir="auto">{category}</span>
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    {supplier.url ? (
                      <a
                        href={supplier.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="break-all font-medium text-primary underline underline-offset-2"
                      >
                        {supplier.url}
                      </a>
                    ) : null}
                    {supplier.phone ? (
                      <Tech mono className="text-muted">
                        {supplier.phone}
                      </Tech>
                    ) : null}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      <SupplierAddForm
        country={country}
        city={city}
        locale={locale}
        onAdded={(supplier) =>
          setSuppliers((previous) => [supplier, ...previous])
        }
      />
    </div>
  );
}

export default SuppliersPanel;
