'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Field, Input, Notice } from '@/components/ui';
import type { GroupPayloadView } from './ui-types';
import { GroupJoinPanel } from './GroupJoinPanel';
import { formatDate, postJson, type JsonResult } from './format';
import { limitErrorFromPayload, type LimitErrorInfo } from '../limit-error';
import { LimitNotice } from './LimitNotice';

type GroupPanelProps = {
  group: GroupPayloadView;
  canCreate: boolean;
  onReload: () => Promise<void>;
};

export function GroupPanel({ group, canCreate, onReload }: GroupPanelProps) {
  const t = useTranslations('plans');
  const tUi = useTranslations('ui');
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const [name, setName] = useState(group.organization?.name ?? '');
  const [email, setEmail] = useState('');
  const [createdCode, setCreatedCode] = useState<{ code: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [left, setLeft] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  /** The server's own words where they help, else a plain "try again". */
  const explain = (result: JsonResult<unknown>): string => {
    if (result.detail === 'already_in_group') return t('group.alreadyInGroup');
    if (result.detail === 'group_not_in_plan') return t('group.notInPlan');
    if (result.detail === 'invalid_email') return t('group.emailWrong');
    return result.message ?? t('group.failed');
  };

  const createGroup = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const result = await postJson('/api/plans/group', 'POST', { name });
      if (!result.ok) {
        setError(explain(result));
        return;
      }
      setLeft(false);
      await onReload();
    });
  };

  const renameGroup = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const result = await postJson('/api/plans/group', 'PATCH', { name });
      if (!result.ok) setError(explain(result));
      else {
        setNotice(t('group.renamed'));
        await onReload();
      }
    });
  };

  const deleteGroup = () => {
    void run(async () => {
      const result = await postJson('/api/plans/group', 'DELETE');
      if (!result.ok) setError(explain(result));
      else {
        setConfirmAction(null);
        await onReload();
      }
    });
  };

  const invite = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      setLimitError(null);
      const result = await postJson<{ invite?: { code: string; email: string } }>(
        '/api/plans/group/invites',
        'POST',
        { email },
      );
      if (!result.ok) {
        const limit = limitErrorFromPayload(result.data);
        if (limit) setLimitError(limit);
        else setError(explain(result));
        return;
      }
      const created = result.data?.invite;
      if (!created) {
        setError(t('group.failed'));
        return;
      }
      setCreatedCode({ code: created.code, email: created.email });
      setCopied(false);
      setEmail('');
      await onReload();
    });
  };

  const copyCode = () => {
    if (!createdCode || !navigator.clipboard) return;
    void navigator.clipboard.writeText(createdCode.code).then(() => setCopied(true));
  };

  const cancelInvite = (id: string) => {
    void run(async () => {
      const result = await postJson(`/api/plans/group/invites/${id}`, 'DELETE');
      if (!result.ok) setError(explain(result));
      else await onReload();
    });
  };

  const removeMember = (id: string) => {
    void run(async () => {
      const result = await postJson(`/api/plans/group/members/${id}`, 'DELETE');
      if (!result.ok) setError(explain(result));
      else {
        setConfirmAction(null);
        await onReload();
      }
    });
  };

  const leave = () => {
    void run(async () => {
      const result = await postJson('/api/plans/group/leave', 'POST');
      if (!result.ok) setError(explain(result));
      else {
        setConfirmAction(null);
        setLeft(true);
        await onReload();
      }
    });
  };

  // The plan can change after the group was made; invitations need a group plan.
  const planHasGroup = canCreate;

  if (group.role === 'owner' && group.organization) {
    return (
      <Card padding="lg" className="flex flex-col gap-5" data-testid="group-panel">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-ink">{t('group.title')}</h3>
          <p className="text-sm text-muted">{t('group.intro')}</p>
        </div>
        {notice ? <Notice tone="success" live>{notice}</Notice> : null}
        {error ? <Notice tone="danger" live>{error}</Notice> : null}
        {!planHasGroup ? <Notice tone="warning">{t('group.planEnded')}</Notice> : null}
        {limitError ? <LimitNotice {...limitError} /> : null}
        <form onSubmit={renameGroup} className="flex flex-wrap items-end gap-3">
          <Field label={t('group.name')} className="min-w-[220px] flex-1">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('group.namePlaceholder')}
              maxLength={80}
              required
            />
          </Field>
          <Button type="submit" variant="secondary" loading={busy}>{t('group.rename')}</Button>
        </form>

        <div className="flex flex-col gap-2">
          <h4 className="text-base font-semibold text-ink">{t('group.members')}</h4>
          {planHasGroup ? (
            <p className="text-sm text-muted">
              {t('group.memberCount', {
                count: group.members.length,
                limit: group.entitlements.limits.members,
              })}
            </p>
          ) : null}
          {group.members.length === 0 ? (
            <p className="text-sm text-muted">{t('group.noMembers')}</p>
          ) : (
            <ul className="flex flex-col gap-3" data-testid="group-members">
              {group.members.map((member) => (
                <li key={member.id} className="rounded-card border border-line p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="auto" className="font-medium text-ink" data-testid="group-member-name">
                      {member.displayName}
                    </span>
                    {confirmAction === `member:${member.id}` ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted">
                          {t('group.removeConfirm', { name: member.displayName })}
                        </span>
                        <Button type="button" variant="danger" size="md" loading={busy} onClick={() => removeMember(member.id)}>
                          {t('group.removeMember')}
                        </Button>
                        <Button type="button" variant="quiet" size="md" onClick={() => setConfirmAction(null)}>
                          {tUi('actions.cancel')}
                        </Button>
                      </span>
                    ) : (
                      <Button type="button" variant="quiet" size="md" onClick={() => setConfirmAction(`member:${member.id}`)}>
                        {t('group.removeMember')}
                      </Button>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <p className="font-medium text-ink">{t('group.progressCourses')}</p>
                      {member.finishedCourses.length === 0 ? (
                        <p className="text-muted">{t('group.progressNone')}</p>
                      ) : (
                        <ul className="list-disc ps-4 text-muted">
                          {member.finishedCourses.map((course, index) => (
                            <li key={`${course.title.en}-${index}`}>
                              <span>{course.title[locale]}</span>
                              {course.completedAt ? (
                                <time dateTime={course.completedAt} className="block text-xs text-muted">
                                  {t('group.completedOn', { date: formatDate(course.completedAt, locale) })}
                                </time>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-ink">{t('group.progressTasks')}</p>
                      {member.approvedPracticalTasks.length === 0 ? (
                        <p className="text-muted">{t('group.progressNone')}</p>
                      ) : (
                        <ul className="list-disc ps-4 text-muted">
                          {member.approvedPracticalTasks.map((task, index) => (
                            <li key={`${task.title.en}-${index}`}>
                              <span>{task.title[locale]}</span>
                              {task.approvedAt ? (
                                <time dateTime={task.approvedAt} className="block text-xs text-muted">
                                  {t('group.approvedOn', { date: formatDate(task.approvedAt, locale) })}
                                </time>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {planHasGroup ? (
            <>
              <h4 className="text-base font-semibold text-ink">{t('group.inviteTitle')}</h4>
              <form onSubmit={invite} className="flex flex-wrap items-end gap-3">
                <Field label={t('group.inviteEmail')} hint={t('group.inviteEmailHelp')} className="min-w-[240px] flex-1">
                  <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required dir="ltr" />
                </Field>
                <Button type="submit" variant="primary" loading={busy}>{t('group.invite')}</Button>
              </form>
            </>
          ) : null}
          {createdCode ? (
            <Notice tone="info" live title={t('group.codeTitle')}>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-lg tracking-widest" data-testid="group-invite-code" dir="ltr">
                  {createdCode.code}
                </p>
                <p>{t('group.codeOnce', { email: createdCode.email })}</p>
                <p>{t('group.noEmail')}</p>
                <div>
                  <Button type="button" variant="secondary" size="md" onClick={copyCode}>
                    {copied ? t('group.copied') : t('group.copyCode')}
                  </Button>
                </div>
              </div>
            </Notice>
          ) : null}
          {group.invites.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h5 className="font-medium text-ink">{t('group.openInvites')}</h5>
              <ul className="flex flex-col gap-2">
                {group.invites.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line p-2">
                    <span dir="ltr" className="text-sm text-ink">{item.email}</span>
                    <span className="text-sm text-muted">
                      {t('group.inviteExpires', { date: formatDate(item.expiresAt, locale) })}
                    </span>
                    <Button type="button" variant="quiet" size="md" loading={busy} onClick={() => cancelInvite(item.id)}>
                      {t('group.cancelInvite')}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="border-t border-line pt-4">
          {confirmAction === 'delete' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">
                {t('group.deleteConfirm', { group: group.organization.name })}
              </span>
              <Button type="button" variant="danger" loading={busy} onClick={deleteGroup}>
                {t('group.delete')}
              </Button>
              <Button type="button" variant="quiet" onClick={() => setConfirmAction(null)}>
                {tUi('actions.cancel')}
              </Button>
            </div>
          ) : (
            <Button type="button" variant="danger" onClick={() => setConfirmAction('delete')}>
              {t('group.delete')}
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (group.role === 'member' && group.organization) {
    return (
      <Card padding="lg" className="flex flex-col gap-4" data-testid="group-panel">
        {notice ? <Notice tone="success" live>{notice}</Notice> : null}
        {error ? <Notice tone="danger" live>{error}</Notice> : null}
        <p className="text-base text-ink">
          {t('group.memberOf', { group: group.organization.name })}
        </p>
        {confirmAction === 'leave' ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">
              {t('group.leaveConfirm', { group: group.organization.name })}
            </span>
            <Button type="button" variant="danger" loading={busy} onClick={leave}>
              {t('group.leave')}
            </Button>
            <Button type="button" variant="quiet" onClick={() => setConfirmAction(null)}>
              {tUi('actions.cancel')}
            </Button>
          </div>
        ) : (
          <div>
            <Button type="button" variant="secondary" onClick={() => setConfirmAction('leave')}>
              {t('group.leave')}
            </Button>
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="group-panel">
      {left ? <Notice tone="info" live>{t('group.left')}</Notice> : null}
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {canCreate ? (
        <form onSubmit={createGroup} className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-ink">{t('group.title')}</h3>
          <Field label={t('group.name')}>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={t('group.namePlaceholder')} maxLength={80} required />
          </Field>
          <div>
            <Button type="submit" variant="primary" loading={busy}>{t('group.create')}</Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted">{t('group.notInPlan')}</p>
      )}
      <GroupJoinPanel
        onReload={onReload}
        onJoined={(groupName) => {
          setLeft(false);
          setError(null);
          setNotice(t('group.joined', { group: groupName }));
        }}
      />
    </Card>
  );
}
