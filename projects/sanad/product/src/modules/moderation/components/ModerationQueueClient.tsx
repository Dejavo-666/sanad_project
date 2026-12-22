'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Field,
  Notice,
  Select,
  Textarea,
} from '@/components/ui';
import type { UserRole } from '@/db/schema';
import { readJsonSafe } from '@/modules/community/http-client';
import type {
  AllowedHumanAction,
  ModerationCaseList,
  ModerationCaseQueueItem,
} from '@/modules/moderation/types';
import { formatModerationDate, toLatinDigits } from '../format';
import { QueueEvidence, QueueTargetView } from './ModerationQueueParts';

const ACTIONS: AllowedHumanAction[] = [
  'publish',
  'limit',
  'reject',
  'remove',
  'warn',
  'suspend',
  'dismiss',
  'release',
];

type ApiError = {
  error?: {
    message?: string;
    details?: { detail?: string; until?: string };
  };
};

export function ModerationQueueClient({
  initial,
  viewerRole,
}: {
  initial: ModerationCaseList;
  viewerRole: UserRole;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const [items, setItems] = useState<ModerationCaseQueueItem[]>(initial.items);
  const [nextCursor, setNextCursor] = useState<string | null>(initial.nextCursor);
  const [typeFilter, setTypeFilter] = useState('');
  const [reasonFilter, setReasonFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decided, setDecided] = useState<Record<string, AllowedHumanAction>>({});
  // Decided for good; a warning alone leaves a waiting item open.
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [activeAction, setActiveAction] = useState<{
    caseId: string;
    action: AllowedHumanAction;
  } | null>(null);
  const [reason, setReason] = useState('');
  const [days, setDays] = useState(7);
  const [busy, setBusy] = useState(false);

  const load = async (
    cursor?: string,
    overrides?: { type?: string; reason?: string },
  ) => {
    setLoading(true);
    setError(null);
    try {
      const activeType = overrides?.type ?? typeFilter;
      const activeReason = overrides?.reason ?? reasonFilter;
      const params = new URLSearchParams({ status: 'waiting' });
      if (activeType) params.set('type', activeType);
      if (activeReason) params.set('reason', activeReason);
      if (cursor) params.set('cursor', cursor);
      const response = await fetch(
        `/api/admin/moderation/cases?${params.toString()}`,
        { headers: { 'x-locale': locale }, cache: 'no-store' },
      );
      if (!response.ok) throw new Error('load_failed');
      const payload = (await response.json()) as ModerationCaseList;
      if (cursor) {
        setItems((current) => [...current, ...payload.items]);
      } else {
        setItems(payload.items);
      }
      setNextCursor(payload.nextCursor);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const mapError = (payload: ApiError | null): string => {
    const detail = payload?.error?.details?.detail;
    if (detail === 'own_content') return t('errors.ownContent');
    if (detail === 'already_decided') return t('errors.alreadyDecided');
    if (detail === 'reason_required') {
      return toLatinDigits(t('errors.reasonRequired', { min: 5, max: 500 }));
    }
    if (detail === 'professional_only_actions') return t('queue.onlyLimit');
    if (detail === 'sharing_suspended') {
      return t('errors.sharingSuspended', {
        until: formatModerationDate(
          locale === 'ar' ? 'ar' : 'en',
          payload?.error?.details?.until,
        ),
      });
    }
    return payload?.error?.message ?? t('errors.generic');
  };

  const confirm = async () => {
    if (!activeAction) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/moderation/cases/${encodeURIComponent(activeAction.caseId)}/decision`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({
            action: activeAction.action,
            reason: reason.trim(),
            ...(activeAction.action === 'suspend' ? { days } : {}),
          }),
        },
      );
      const payload = await readJsonSafe<
        ApiError & { case?: { status?: string } }
      >(response);
      if (!response.ok) {
        setError(mapError(payload));
        if (payload?.error?.details?.detail === 'already_decided') {
          setActiveAction(null);
          await load();
        }
        return;
      }
      setDecided((current) => ({
        ...current,
        [activeAction.caseId]: activeAction.action,
      }));
      if (payload?.case?.status !== 'waiting') {
        setClosed((current) => ({ ...current, [activeAction.caseId]: true }));
      }
      setActiveAction(null);
      setReason('');
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4" data-testid="moderation-queue">
      <div className="flex flex-wrap items-end gap-4 rounded-card border border-line bg-card p-4">
        <Field label={t('queue.typeFilterLabel')}>
          <Select
            name="type"
            value={typeFilter}
            onChange={(event) => {
              const nextType = event.target.value;
              setTypeFilter(nextType);
              void load(undefined, { type: nextType });
            }}
            data-testid="moderation-filter-type"
            options={[
              { value: '', label: t('queue.filters.allTypes') },
              { value: 'post', label: t('queue.filters.posts') },
              { value: 'comment', label: t('queue.filters.comments') },
              { value: 'lesson', label: t('queue.filters.lessons') },
              { value: 'fix', label: t('queue.filters.fixes') },
            ]}
          />
        </Field>
        <Field label={t('queue.reasonFilterLabel')}>
          <Select
            name="reason"
            value={reasonFilter}
            onChange={(event) => {
              const nextReason = event.target.value;
              setReasonFilter(nextReason);
              void load(undefined, { reason: nextReason });
            }}
            data-testid="moderation-filter-reason"
            options={[
              { value: '', label: t('queue.filters.allReasons') },
              { value: 'reports', label: t('queue.filters.reported') },
              { value: 'ai', label: t('queue.filters.aiFlagged') },
              { value: 'rules', label: t('queue.filters.rulesFlagged') },
              { value: 'request', label: t('queue.filters.requested') },
            ]}
          />
        </Field>
        <Button
          type="button"
          variant="secondary"
          loading={loading}
          onClick={() => void load()}
          data-testid="moderation-apply-filters"
        >
          {t('queue.confirm')}
        </Button>
      </div>

      {error ? (
        <Notice tone="danger" live>
          <span data-testid="moderation-queue-error">{error}</span>
        </Notice>
      ) : null}

      {loading && items.length === 0 ? (
        <p className="text-sm text-muted" role="status">
          {t('queue.loading')}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted" data-testid="moderation-empty">
          {t('queue.empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const doneAction = decided[item.id];
            const actionState =
              activeAction?.caseId === item.id ? activeAction.action : null;
            const allowed = item.allowedHumanActions.filter(
              (action) =>
                ACTIONS.includes(action) &&
                (action !== 'suspend' || viewerRole === 'admin'),
            );
            return (
              <li key={item.id}>
                <Card padding="md" as="article" data-testid={`moderation-case-${item.id}`}>
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="primary">
                        {t(
                          item.targetType === 'post'
                            ? 'queue.filters.posts'
                            : item.targetType === 'comment'
                              ? 'queue.filters.comments'
                              : item.targetType === 'lesson'
                                ? 'queue.filters.lessons'
                                : 'queue.filters.fixes',
                        )}
                      </Badge>
                      {item.authorHandle ? (
                        <span className="text-sm text-muted">
                          {t('queue.author', { handle: item.authorHandle })}
                        </span>
                      ) : null}
                      <span className="text-xs text-muted">
                        {toLatinDigits(
                          t('queue.version', { count: item.version }),
                        )}
                      </span>
                      <span className="text-xs text-muted" data-testid="moderation-open-reports">
                        {toLatinDigits(
                          t('queue.reports', { count: item.reports.count }),
                        )}
                      </span>
                      {item.reviewRequested ? (
                        <Badge tone="warning">{t('queue.reviewRequested')}</Badge>
                      ) : null}
                      {doneAction ? (
                        <Badge tone="success">
                          <span data-testid={`moderation-done-${item.id}`}>
                            {t('queue.done')}
                          </span>
                        </Badge>
                      ) : null}
                    </div>

                    <QueueTargetView item={item} />
                    <QueueEvidence item={item} />

                    {item.isOwn ? (
                      <p className="text-sm text-muted" data-testid="moderation-own-item">
                        {t('queue.ownItem')}
                      </p>
                    ) : closed[item.id] ? null : (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2">
                          {allowed.map((action) => (
                            <Button
                              key={action}
                              type="button"
                              variant={
                                action === 'publish'
                                  ? 'action'
                                  : action === 'remove' || action === 'reject'
                                    ? 'danger'
                                    : 'secondary'
                              }
                              onClick={() => {
                                setActiveAction({ caseId: item.id, action });
                                setReason('');
                                setError(null);
                              }}
                              data-testid={`moderation-action-${action}`}
                            >
                              {t(`queue.actions.${action}` as never)}
                            </Button>
                          ))}
                        </div>
                        {actionState ? (
                          <div
                            className="flex flex-col gap-3 rounded-control border border-line bg-page p-3"
                            data-testid="moderation-decision-form"
                          >
                            <Field label={t('queue.reasonLabel')} required>
                              <Textarea
                                name="reason"
                                dir="auto"
                                placeholder={t('queue.reasonPlaceholder')}
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                data-testid="moderation-reason-input"
                              />
                            </Field>
                            {actionState === 'suspend' ? (
                              <Field label={t('queue.actions.suspend')}>
                                <Select
                                  name="days"
                                  value={String(days)}
                                  onChange={(event) =>
                                    setDays(Number(event.target.value))
                                  }
                                  data-testid="moderation-suspend-days"
                                  options={[1, 7, 30].map((value) => ({
                                    value: String(value),
                                    label: toLatinDigits(
                                      t('queue.actions.suspendDays', {
                                        days: value,
                                      }),
                                    ),
                                  }))}
                                />
                              </Field>
                            ) : null}
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="action"
                                loading={busy}
                                onClick={() => void confirm()}
                                data-testid="moderation-confirm-button"
                              >
                                {t('queue.confirm')}
                              </Button>
                              <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setActiveAction(null)}
                                data-testid="moderation-cancel-button"
                              >
                                {t('queue.cancel')}
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {nextCursor ? (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="secondary"
            loading={loading}
            onClick={() => void load(nextCursor)}
            data-testid="moderation-load-more"
          >
            {t('queue.loadMore')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
