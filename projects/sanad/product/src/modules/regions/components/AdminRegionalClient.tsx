'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Badge, Button, Card, Notice, Tech } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { formatMoney } from '@/lib/units';
import type { PriceNoteView, SupplierStatus, SupplierView } from '../types';

export type AdminRegionalClientProps = {
  initialSuppliers: readonly SupplierView[];
  initialPriceNotes: readonly PriceNoteView[];
};

export function AdminRegionalClient({
  initialSuppliers,
  initialPriceNotes,
}: AdminRegionalClientProps) {
  const t = useTranslations('regions');
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<SupplierView[]>([
    ...initialSuppliers,
  ]);
  const [priceNotes, setPriceNotes] = useState<PriceNoteView[]>([
    ...initialPriceNotes,
  ]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const statusLabel = (status: SupplierStatus) => {
    if (status === 'approved') return t('admin.statusApproved');
    if (status === 'rejected') return t('admin.statusRejected');
    return t('admin.statusPending');
  };

  const review = async (
    kind: 'supplier' | 'price',
    id: string,
    status: 'approved' | 'rejected',
  ) => {
    const key = `${kind}:${id}`;
    if (busyKey) return;
    setBusyKey(key);
    setNotice(null);
    setError(null);
    try {
      const response = await fetch('/api/admin/regional', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, id, status }),
      });
      if (!response.ok) {
        setError(t('admin.error'));
        setBusyKey(null);
        return;
      }
      if (kind === 'supplier') {
        setSuppliers((previous) => previous.filter((item) => item.id !== id));
      } else {
        setPriceNotes((previous) => previous.filter((item) => item.id !== id));
      }
      setNotice(
        status === 'approved'
          ? t('admin.approvedNotice')
          : t('admin.rejectedNotice'),
      );
      setBusyKey(null);
      router.refresh();
    } catch {
      setError(t('admin.error'));
      setBusyKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="admin-regional">
      {notice ? (
        <Notice tone="success" live>
          {notice}
        </Notice>
      ) : null}
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-ink">
          {t('admin.suppliersTitle')}
        </h2>
        {suppliers.length === 0 ? (
          <p className="text-sm text-muted">{t('admin.emptySuppliers')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {suppliers.map((supplier) => (
              <li key={supplier.id} data-testid="admin-supplier-item">
                <Card padding="sm" className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink" dir="auto">
                      {supplier.name}
                    </span>
                    <Badge tone="warning">{statusLabel(supplier.status)}</Badge>
                    <Tech className="text-xs text-muted">
                      {supplier.country}
                    </Tech>
                  </div>
                  {supplier.city ? (
                    <p className="text-sm text-muted">{supplier.city}</p>
                  ) : null}
                  {supplier.categories.length > 0 ? (
                    <p className="text-sm text-muted">
                      {supplier.categories.join(', ')}
                    </p>
                  ) : null}
                  {supplier.url ? (
                    <a
                      href={supplier.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="break-all text-sm text-primary underline"
                    >
                      {supplier.url}
                    </a>
                  ) : null}
                  {supplier.phone ? (
                    <p className="text-sm text-muted">
                      <Tech>{supplier.phone}</Tech>
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      loading={busyKey === `supplier:${supplier.id}`}
                      disabled={busyKey !== null}
                      onClick={() =>
                        void review('supplier', supplier.id, 'approved')
                      }
                      data-testid="admin-approve-supplier"
                    >
                      {t('admin.approve')}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={busyKey !== null}
                      onClick={() =>
                        void review('supplier', supplier.id, 'rejected')
                      }
                      data-testid="admin-reject-supplier"
                    >
                      {t('admin.reject')}
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-ink">
          {t('admin.pricesTitle')}
        </h2>
        {priceNotes.length === 0 ? (
          <p className="text-sm text-muted">{t('admin.emptyPrices')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {priceNotes.map((note) => (
              <li key={note.id} data-testid="admin-price-item">
                <Card padding="sm" className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink" dir="auto">
                      {note.item}
                    </span>
                    <Badge tone="warning">{statusLabel(note.status)}</Badge>
                    <Tech>
                      {`${formatMoney(
                        note.amountMinor ?? note.amount,
                        note.currency,
                        'en',
                      )} ${note.currency}`}
                    </Tech>
                  </div>
                  <p className="text-sm text-muted">
                    <Tech>{note.notedOn.slice(0, 10)}</Tech>
                    {note.shop ? ` · ${note.shop}` : ''}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      loading={busyKey === `price:${note.id}`}
                      disabled={busyKey !== null}
                      onClick={() => void review('price', note.id, 'approved')}
                      data-testid="admin-approve-price"
                    >
                      {t('admin.approve')}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={busyKey !== null}
                      onClick={() => void review('price', note.id, 'rejected')}
                      data-testid="admin-reject-price"
                    >
                      {t('admin.reject')}
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default AdminRegionalClient;
