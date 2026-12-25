'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Field, Input, Notice, Select } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { PLAN_IDS, type PlanId } from '@/modules/plans/types';
import { formatDate, postJson } from '@/modules/plans/components/format';
import type { AdminUsersPageView, AdminUserRowView } from '../ui-types';

export function AdminUsersClient({
  initial,
  planNames = {},
}: {
  initial: AdminUsersPageView;
  planNames?: Partial<Record<string, string>>;
}) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('admin');
  const tUi = useTranslations('ui');
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState(initial.query);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [roleChoice, setRoleChoice] = useState<Record<string, string>>({});
  const [planChoice, setPlanChoice] = useState<Record<string, string>>({});
  const [pendingRole, setPendingRole] = useState<{ row: AdminUserRowView; role: string } | null>(null);
  const [sharingTarget, setSharingTarget] = useState<string | null>(null);
  const [days, setDays] = useState<1 | 7 | 30>(7);
  const [reason, setReason] = useState('');

  const load = async (text: string, page: number) => {
    setError(null);
    setSavedId(null);
    const result = await postJson<AdminUsersPageView>(
      `/api/admin/users?q=${encodeURIComponent(text)}&page=${page}`,
      'GET',
    );
    if (result.ok && result.data) setData(result.data);
    else setError(result.message ?? t('users.error'));
  };

  const search = (event: FormEvent) => {
    event.preventDefault();
    void load(query.trim(), 1);
  };

  /** Sends one change and, when it worked, shows it in the list. */
  const change = async <T,>(
    row: AdminUserRowView,
    path: 'role' | 'plan' | 'sharing',
    body: unknown,
    patch: (data: T | null) => Partial<AdminUserRowView>,
  ): Promise<boolean> => {
    setBusyId(row.id);
    setError(null);
    setSavedId(null);
    try {
      const result = await postJson<T>(`/api/admin/users/${row.id}/${path}`, 'POST', body);
      if (!result.ok) {
        setError(
          result.detail === 'last_admin'
            ? t('users.lastAdmin')
            : result.detail === 'reason_required'
              ? t('users.reasonRequired')
              : (result.message ?? t('users.error')),
        );
        return false;
      }
      const changed = patch(result.data);
      setData((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === row.id ? { ...item, ...changed } : item,
        ),
      }));
      setSavedId(row.id);
      return true;
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (row: AdminUserRowView, role: string) => {
    await change(row, 'role', { role }, () => ({ role: role as AdminUserRowView['role'] }));
    setPendingRole(null);
  };

  const changePlan = (row: AdminUserRowView, planId: string) =>
    change(row, 'plan', { planId }, () => ({ planId }));

  const resumeSharing = (row: AdminUserRowView) =>
    change(row, 'sharing', { action: 'resume' }, () => ({ sharingPausedUntil: null }));

  const pauseSharing = async (event: FormEvent, row: AdminUserRowView) => {
    event.preventDefault();
    const saved = await change<{ until?: string }>(
      row,
      'sharing',
      { action: 'pause', days, reason: reason.trim() },
      (result) => ({ sharingPausedUntil: result?.until ?? null }),
    );
    if (saved) {
      setSharingTarget(null);
      setReason('');
    }
  };

  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="flex flex-col gap-4" data-testid="admin-users-page">
      <form onSubmit={search} className="flex flex-wrap items-end gap-3">
        <Field label={t('users.search')} className="min-w-[220px] flex-1">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={200} />
        </Field>
        <Button type="submit" variant="primary">{t('users.searchButton')}</Button>
      </form>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <p className="text-sm text-muted" data-testid="admin-users-privacy">{t('users.privacy')}</p>
      {data.items.length === 0 ? (
        <Card padding="lg">
          <p className="text-sm text-muted">{t('users.noResults')}</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.items.map((row) => {
            const chosenRole = roleChoice[row.id] ?? row.role;
            const chosenPlan = planChoice[row.id] ?? row.planId;
            return (
              <li key={row.id}>
                <Card padding="lg" className="flex flex-col gap-4" data-testid={`admin-user-${row.id}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <bdi className="break-words text-base font-semibold text-ink">{row.name}</bdi>
                      <span dir="ltr" className="break-words text-sm text-muted">{row.email}</span>
                      <span className="text-sm text-muted">
                        {t('users.joined', { date: formatDate(row.joinedAt, locale) })}
                      </span>
                      <span className="text-sm text-muted">
                        {t('users.projects', { count: row.projectCount })} ·{' '}
                        {t('users.conversations', { count: row.conversationCount })}
                      </span>
                    </div>
                    <span className="text-sm text-muted">{t(`users.roles.${row.role}`)}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-wrap items-end gap-2">
                      <Field label={t('users.role')} className="min-w-[150px] flex-1">
                        <Select
                          value={chosenRole}
                          onChange={(event) =>
                            setRoleChoice((current) => ({
                              ...current,
                              [row.id]: event.target.value,
                            }))
                          }
                          options={[
                            { value: 'user', label: t('users.roles.user') },
                            { value: 'reviewer', label: t('users.roles.reviewer') },
                            { value: 'admin', label: t('users.roles.admin') },
                          ]}
                        />
                      </Field>
                      <Button
                        type="button"
                        variant="secondary"
                        loading={busyId === row.id}
                        disabled={chosenRole === row.role}
                        onClick={() => setPendingRole({ row, role: chosenRole })}
                      >
                        {t('users.save')}
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <Field label={t('users.plan')} className="min-w-[150px] flex-1">
                        <Select
                          value={chosenPlan}
                          onChange={(event) =>
                            setPlanChoice((current) => ({
                              ...current,
                              [row.id]: event.target.value,
                            }))
                          }
                          options={PLAN_IDS.map((id) => ({
                            value: id,
                            label: planNames[id] ?? id,
                          }))}
                        />
                      </Field>
                      <Button
                        type="button"
                        variant="secondary"
                        loading={busyId === row.id}
                        disabled={chosenPlan === row.planId}
                        onClick={() => changePlan(row, chosenPlan as PlanId)}
                      >
                        {t('users.save')}
                      </Button>
                    </div>
                  </div>

                  {pendingRole && pendingRole.row.id === row.id ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-card border border-line p-3">
                      <span className="text-sm text-ink">
                        {t('users.roleConfirm', {
                          name: row.name,
                          role: t(`users.roles.${pendingRole.role}`),
                        })}
                      </span>
                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        loading={busyId === row.id}
                        onClick={() => changeRole(row, pendingRole.role)}
                      >
                        {t('users.save')}
                      </Button>
                      <Button type="button" variant="quiet" size="md" onClick={() => setPendingRole(null)}>
                        {tUi('actions.cancel')}
                      </Button>
                    </div>
                  ) : null}

                  <div className="border-t border-line pt-3">
                    {row.sharingPausedUntil ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-ink">
                          {t('users.sharingPaused', {
                            date: formatDate(row.sharingPausedUntil, locale),
                          })}
                        </span>
                        <Button type="button" variant="secondary" size="md" loading={busyId === row.id} onClick={() => resumeSharing(row)}>
                          {t('users.resumeSharing')}
                        </Button>
                      </div>
                    ) : sharingTarget === row.id ? (
                      <form onSubmit={(event) => pauseSharing(event, row)} className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-end gap-2">
                          <Field label={t('users.pauseLength')}>
                            <Select
                              value={String(days)}
                              onChange={(event) => setDays(Number(event.target.value) as 1 | 7 | 30)}
                              options={[1, 7, 30].map((value) => ({
                                value: String(value),
                                label: t('users.pauseDays', { count: value }),
                              }))}
                            />
                          </Field>
                          <Field label={t('users.pauseReason')} className="min-w-[220px] flex-1">
                            <Input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} required />
                          </Field>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button type="submit" variant="primary" size="md" loading={busyId === row.id}>
                            {t('users.pauseSharing')}
                          </Button>
                          <Button type="button" variant="quiet" size="md" onClick={() => setSharingTarget(null)}>
                            {tUi('actions.cancel')}
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <Button type="button" variant="secondary" size="md" onClick={() => setSharingTarget(row.id)}>
                        {t('users.pauseSharing')}
                      </Button>
                    )}
                  </div>
                  {savedId === row.id ? (
                    <Notice tone="success" live>{t('users.saved')}</Notice>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 ? (
        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label={t('users.pages')}>
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={data.page <= 1}
            onClick={() => void load(data.query, data.page - 1)}
          >
            {t('users.previous')}
          </Button>
          <span className="text-sm text-muted">
            {t('users.page', { page: data.page, pages })}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={data.page >= pages}
            onClick={() => void load(data.query, data.page + 1)}
          >
            {t('users.next')}
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
