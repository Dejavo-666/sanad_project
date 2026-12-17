'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Checkbox,
  Notice,
  Tech,
} from '@/components/ui';
import type { ChecklistItemView } from '../progress';
import type { GuideTool } from '../types';
import { GUIDE_TOOL_GROUPS } from '../types';
import {
  subscribeQueueEvents,
  usePendingQueue,
} from './pending-queue';

export type GuideToolsPanelProps = {
  projectId: string;
  guideId: string;
  tools: readonly GuideTool[];
  initialChecklist: readonly ChecklistItemView[];
  readOnly?: boolean;
};

export function GuideToolsPanel({
  projectId,
  guideId,
  tools,
  initialChecklist,
  readOnly = false,
}: GuideToolsPanelProps) {
  const t = useTranslations('workspace');
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const item of initialChecklist) {
      if (item.kind === 'tool' && item.guideId === guideId) {
        map[item.itemKey] = item.checked;
      }
    }
    return map;
  });
  const [error, setError] = useState(false);
  const { pending, enqueue, retryNow } = usePendingQueue(projectId);

  useEffect(() => {
    return subscribeQueueEvents(projectId, (event) => {
      const { mutation } = event;
      if (
        mutation.kind !== 'checklist' ||
        mutation.body.guideId !== guideId ||
        mutation.body.kind !== 'tool'
      ) {
        return;
      }
      if (!event.ok) {
        setError(true);
        return;
      }
      const payload = event.payload as {
        item?: { itemKey?: string; checked?: boolean };
        checklist?: ChecklistItemView[];
      } | null;
      if (!payload) {
        return;
      }
      setError(false);
      if (payload.item?.itemKey) {
        const key = payload.item.itemKey;
        const value = payload.item.checked === true;
        setChecked((previous) => ({ ...previous, [key]: value }));
      } else if (Array.isArray(payload.checklist)) {
        setChecked((previous) => {
          const next = { ...previous };
          for (const item of payload.checklist ?? []) {
            if (item.kind === 'tool' && item.guideId === guideId) {
              next[item.itemKey] = item.checked;
            }
          }
          return next;
        });
      }
    });
  }, [projectId, guideId]);

  const pendingTools = pending.filter(
    (mutation) =>
      mutation.kind === 'checklist' &&
      mutation.body.guideId === guideId &&
      mutation.body.kind === 'tool',
  );
  const pendingKeys = new Set(
    pendingTools.map((mutation) => String(mutation.body.itemKey ?? '')),
  );
  const effectiveChecked: Record<string, boolean> = { ...checked };
  for (const mutation of pendingTools) {
    const key = String(mutation.body.itemKey ?? '');
    if (key) {
      effectiveChecked[key] = mutation.body.checked === true;
    }
  }

  const toggle = (key: string, value: boolean) => {
    if (readOnly) {
      return;
    }
    setError(false);
    setChecked((previous) => ({ ...previous, [key]: value }));
    enqueue({
      kind: 'checklist',
      url: `/api/projects/${encodeURIComponent(projectId)}/checklist`,
      method: 'PUT',
      body: {
        guideId,
        kind: 'tool',
        itemKey: key,
        checked: value,
      },
    });
  };

  const missingEssential = tools.filter(
    (tool) => tool.group === 'essential' && effectiveChecked[tool.key] !== true,
  ).length;

  const grouped = GUIDE_TOOL_GROUPS.map((group) => ({
    group,
    items: tools.filter((tool) => tool.group === group),
  })).filter((entry) => entry.items.length > 0);

  return (
    <div className="flex flex-col gap-4" data-testid="guide-tools">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          data-testid="missing-essential-tools"
          className="text-sm font-medium text-ink"
        >
          {t('tools.missingEssential', { count: missingEssential })}
        </p>
        {pendingTools.length > 0 ? (
          <Badge tone="warning">{t('step.notSavedYet')}</Badge>
        ) : null}
      </div>

      {error ? (
        <Notice tone="danger" live>
          {t('step.saveError')}
        </Notice>
      ) : null}

      {pendingTools.length > 0 ? (
        <div
          data-testid="pending-save-indicator-tools"
          className="flex flex-wrap items-center gap-2 rounded-card border border-warning/30 bg-warning-soft p-3 text-sm text-ink"
        >
          <span>{t('step.notSavedYet')}</span>
          <Button variant="secondary" size="md" onClick={retryNow}>
            {t('step.retryNow')}
          </Button>
        </div>
      ) : null}

      {tools.length === 0 ? (
        <p className="text-sm text-muted">{t('tools.empty')}</p>
      ) : null}

      {grouped.map(({ group, items }) => (
        <section key={group} className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-ink">
            {t(`toolGroups.${group}`)}
          </h3>
          <ul className="flex flex-col gap-3">
            {items.map((tool) => {
              const checkedValue = effectiveChecked[tool.key] === true;
              const pendingItem = pendingKeys.has(tool.key);
              const checkboxId = `tool-${guideId}-${tool.key}`.replace(
                /[^a-zA-Z0-9_-]/g,
                '-',
              );
              return (
                <li
                  key={tool.key}
                  data-testid={`tool-item-${tool.key}`}
                  className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
                >
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-semibold text-ink">
                          {tool.name}
                        </h4>
                        {tool.size ? (
                          <Badge tone="neutral">
                            <span>
                              {t('tools.size')}: <Tech>{tool.size}</Tech>
                            </span>
                          </Badge>
                        ) : null}
                        {pendingItem ? (
                          <Badge tone="warning">
                            {t('step.notSavedYet')}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-muted">{tool.purpose}</p>
                    </div>
                    <Checkbox
                      id={checkboxId}
                      data-testid={`tool-check-${tool.key}`}
                      aria-label={`${tool.name}: ${t('tools.haveIt')}`}
                      label={t('tools.haveIt')}
                      checked={checkedValue}
                      disabled={readOnly}
                      onChange={(event) =>
                        toggle(tool.key, event.target.checked)
                      }
                    />
                  </div>

                  <details className="rounded-control border border-line bg-page p-3">
                    <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-primary">
                      <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{t('tools.details')}</span>
                    </summary>
                    <div className="mt-2 flex flex-col gap-2 text-sm text-ink">
                      {tool.why ? (
                        <div>
                          <p className="font-semibold">{t('tools.why')}</p>
                          <p className="text-muted">{tool.why}</p>
                        </div>
                      ) : null}
                      {tool.alternatives.length > 0 ? (
                        <div>
                          <p className="font-semibold">
                            {t('tools.alternatives')}
                          </p>
                          <ul className="list-disc space-y-1 ps-5 text-muted">
                            {tool.alternatives.map((alternative, index) => (
                              <li key={`${tool.key}-alt-${index}`}>
                                {alternative}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {tool.buyingTips ? (
                        <div>
                          <p className="font-semibold">
                            {t('tools.buyingTips')}
                          </p>
                          <p className="text-muted">{tool.buyingTips}</p>
                        </div>
                      ) : null}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
