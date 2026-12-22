'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatDate, postJson } from '@/modules/plans/components/format';
import type { PendingSourceView } from '../ui-types';

export function AdminSourcesClient({ initial }: { initial: PendingSourceView[] }) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('admin');
  const [sources, setSources] = useState(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const confirm = async (id: string) => {
    setBusyId(id);
    setError(null);
    setConfirmed(null);
    try {
      const result = await postJson(`/api/admin/sources/${id}`, 'POST');
      if (!result.ok) {
        setError(t('sources.empty'));
        return;
      }
      setSources((current) => current.filter((item) => item.id !== id));
      setConfirmed(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4" data-testid="admin-sources-page">
      <p className="text-sm text-muted">{t('sources.help')}</p>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {confirmed ? <Notice tone="success" live>{t('sources.confirmed')}</Notice> : null}
      {sources.length === 0 ? (
        <Card padding="lg">
          <p className="text-sm text-muted">{t('sources.empty')}</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {sources.map((source) => (
            <li key={source.id}>
              <Card padding="lg" className="flex flex-col gap-2">
                <h2 className="text-base font-semibold text-ink">{source.title}</h2>
                <p className="text-sm text-muted">
                  {t('sources.document')}: {source.title}
                </p>
                <p className="text-sm text-muted">
                  {t('sources.manufacturer')}: {source.publisher ?? '—'}
                </p>
                <p className="text-sm text-muted">
                  {t('sources.model')}: {source.models.join(', ') || '—'}
                </p>
                <p className="break-all text-sm text-muted">
                  {t('sources.foundAt')}:{' '}
                  <a href={source.sourceUrl} target="_blank" rel="noreferrer" className="underline" dir="ltr">
                    {source.sourceUrl}
                  </a>
                </p>
                <p className="text-xs text-muted">{formatDate(source.createdAt, locale)}</p>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    loading={busyId === source.id}
                    onClick={() => void confirm(source.id)}
                  >
                    {t('sources.confirm')}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
