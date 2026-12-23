'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Field, Input, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatDate, postJson, type JsonResult } from '@/modules/plans/components/format';
import type { AdminDomainView } from '../ui-types';

export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] }) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('admin');
  const tUi = useTranslations('ui');
  const [domains, setDomains] = useState(initial);
  const [domain, setDomain] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const errorMessage = ({ detail, message }: JsonResult<unknown>): string => {
    if (detail === 'domain_invalid') return t('domains.invalid');
    if (detail === 'domain_too_broad') return t('domains.tooBroad');
    if (detail === 'domain_exists') return t('domains.exists');
    if (detail === 'note_required') return t('domains.noteRequired');
    return message ?? t('domains.error');
  };

  const add = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setAdded(null);
    try {
      const result = await postJson<{ domain?: string; refreshedDocuments?: number }>('/api/admin/domains', 'POST', {
        domain,
        manufacturer,
        note,
      });
      if (!result.ok || !result.data?.domain) {
        setError(errorMessage(result));
        return;
      }
      setAdded(result.data.refreshedDocuments ?? 0);
      const refreshed = await postJson<{ domains: AdminDomainView[] }>('/api/admin/domains', 'GET');
      if (refreshed.ok && refreshed.data) setDomains(refreshed.data.domains);
      setDomain('');
      setManufacturer('');
      setNote('');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (value: string) => {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson(`/api/admin/domains/${encodeURIComponent(value)}`, 'DELETE');
      if (!result.ok) {
        setError(errorMessage(result));
        return;
      }
      setDomains((current) => current.filter((item) => item.domain !== value));
      setConfirmRemove(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="admin-domains-page">
      <p className="text-sm text-muted">{t('domains.help')}</p>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {added !== null ? (
        <Notice tone="success" live title={t('domains.added')}>
          {t('domains.addedDocuments', { count: added })}
        </Notice>
      ) : null}
      <Card padding="lg">
        <form onSubmit={add} className="flex flex-col gap-4">
          <Field label={t('domains.domain')}>
            <Input
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder={t('domains.domainPlaceholder')}
              dir="ltr"
              required
            />
          </Field>
          <Field label={t('domains.manufacturer')}>
            <Input value={manufacturer} onChange={(event) => setManufacturer(event.target.value)} required maxLength={120} />
          </Field>
          <Field label={t('domains.note')}>
            <Input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t('domains.notePlaceholder')}
              required
              maxLength={500}
            />
          </Field>
          <div>
            <Button type="submit" variant="primary" loading={busy}>{t('domains.add')}</Button>
          </div>
        </form>
      </Card>
      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-ink">{t('domains.listTitle')}</h2>
        {domains.length === 0 ? (
          <p className="text-sm text-muted">{t('domains.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {domains.map((item) => (
              <li key={item.domain} className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-2">
                <div className="flex min-w-0 flex-col">
                  <span dir="ltr" className="font-medium text-ink">{item.domain}</span>
                  <span className="text-sm text-muted">{item.manufacturer}</span>
                  {item.note ? (
                    <span className="text-xs text-muted" dir="auto">{item.note}</span>
                  ) : null}
                  {item.addedAt ? (
                    <span className="text-xs text-muted">{formatDate(item.addedAt, locale)}</span>
                  ) : null}
                </div>
                {confirmRemove === item.domain ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted">
                      {t('domains.removeConfirm', { domain: item.domain })}
                    </span>
                    <Button type="button" variant="danger" size="md" loading={busy} onClick={() => remove(item.domain)}>
                      {t('domains.remove')}
                    </Button>
                    <Button type="button" variant="quiet" size="md" onClick={() => setConfirmRemove(null)}>
                      {tUi('actions.cancel')}
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="quiet" size="md" onClick={() => setConfirmRemove(item.domain)}>
                    {t('domains.remove')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
