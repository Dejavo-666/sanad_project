'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Checkbox,
  Notice,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { FactView } from '@/modules/claims/types';
import type { ChecklistItemView } from '../progress';
import { flattenTokens } from '../tokens';
import type { GuideMaterial } from '../types';
import { GuideField } from './GuideText';
import { subscribeQueueEvents, usePendingQueue } from './pending-queue';

export type GuideMaterialsPanelProps = {
  projectId: string;
  guideId: string;
  materials: readonly GuideMaterial[];
  initialChecklist: readonly ChecklistItemView[];
  readOnly?: boolean;
  facts?: readonly FactView[];
  locale?: LocaleCode;
};

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied =
      typeof document.execCommand === 'function'
        ? document.execCommand('copy')
        : false;
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function GuideMaterialsPanel({
  projectId,
  guideId,
  materials,
  initialChecklist,
  readOnly = false,
  facts = [],
  locale,
}: GuideMaterialsPanelProps) {
  const t = useTranslations('workspace');
  const tClaims = useTranslations('claims');
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const item of initialChecklist) {
      if (item.kind === 'material' && item.guideId === guideId) {
        map[item.itemKey] = item.checked;
      }
    }
    return map;
  });
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const { pending, enqueue, retryNow } = usePendingQueue(projectId);

  useEffect(() => {
    return subscribeQueueEvents(projectId, (event) => {
      const { mutation } = event;
      if (
        mutation.kind !== 'checklist' ||
        mutation.body.guideId !== guideId ||
        mutation.body.kind !== 'material'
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
            if (item.kind === 'material' && item.guideId === guideId) {
              next[item.itemKey] = item.checked;
            }
          }
          return next;
        });
      }
    });
  }, [projectId, guideId]);

  const pendingMaterials = pending.filter(
    (mutation) =>
      mutation.kind === 'checklist' &&
      mutation.body.guideId === guideId &&
      mutation.body.kind === 'material',
  );
  const pendingKeys = new Set(
    pendingMaterials.map((mutation) => String(mutation.body.itemKey ?? '')),
  );
  const effectiveChecked: Record<string, boolean> = { ...checked };
  for (const mutation of pendingMaterials) {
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
        kind: 'material',
        itemKey: key,
        checked: value,
      },
    });
  };

  const buildShoppingList = (): string => {
    const unticked = materials.filter(
      (material) => effectiveChecked[material.key] !== true,
    );
    if (unticked.length === 0) {
      return t('materials.shoppingListEmpty');
    }
    const checkLabel = tClaims('checkManual');
    const plain = (value: string) => flattenTokens(value, facts, checkLabel);
    const lines = unticked.map((material) => {
      const quantity = [String(material.quantity ?? ''), material.unit]
        .map((value) => plain(value).trim())
        .filter((value) => value.length > 0)
        .join(' ');
      const parts = [plain(material.name)];
      if (quantity) {
        parts.push(quantity);
      }
      if (material.spec) {
        parts.push(`${t('materials.spec')}: ${plain(material.spec)}`);
      }
      if (material.compatibility) {
        parts.push(
          `${t('materials.compatibility')}: ${plain(material.compatibility)}`,
        );
      }
      if (material.note) {
        parts.push(`${t('materials.note')}: ${plain(material.note)}`);
      }
      return `- ${parts.join(' | ')}`;
    });
    return `${t('materials.shoppingListTitle')}:\n${lines.join('\n')}`;
  };

  const copyShoppingList = async () => {
    setCopyFailed(false);
    const text = buildShoppingList();
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(text);
      } else if (!fallbackCopy(text)) {
        setCopyFailed(true);
        return;
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      if (fallbackCopy(text)) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } else {
        setCopyFailed(true);
      }
    }
  };

  return (
    <div className="flex flex-col gap-4" data-testid="guide-materials">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => void copyShoppingList()}
          data-testid="copy-shopping-list"
        >
          {copied ? (
            <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
          ) : (
            <Copy aria-hidden="true" className="h-4 w-4 shrink-0" />
          )}
          <span>
            {copied ? t('materials.copied') : t('materials.copyShoppingList')}
          </span>
        </Button>
        {pendingMaterials.length > 0 ? (
          <Badge tone="warning">{t('step.notSavedYet')}</Badge>
        ) : null}
      </div>

      {error ? (
        <Notice tone="danger" live>
          {t('step.saveError')}
        </Notice>
      ) : null}
      {copyFailed ? (
        <Notice tone="warning" live>
          {t('materials.copyFailed')}
        </Notice>
      ) : null}

      {pendingMaterials.length > 0 ? (
        <div
          data-testid="pending-save-indicator-materials"
          className="flex flex-wrap items-center gap-2 rounded-card border border-warning/30 bg-warning-soft p-3 text-sm text-ink"
        >
          <span>{t('step.notSavedYet')}</span>
          <Button variant="secondary" size="md" onClick={retryNow}>
            {t('step.retryNow')}
          </Button>
        </div>
      ) : null}

      {materials.length === 0 ? (
        <p className="text-sm text-muted">{t('materials.empty')}</p>
      ) : (
        <Table
          label={t('sections.materials')}
          caption={t('sections.materials')}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>{t('materials.name')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.quantity')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.unit')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.spec')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.compatibility')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.haveIt')}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materials.map((material) => {
              const checkedValue = effectiveChecked[material.key] === true;
              const pendingItem = pendingKeys.has(material.key);
              const checkboxId =
                `material-${guideId}-${material.key}`.replace(
                  /[^a-zA-Z0-9_-]/g,
                  '-',
                );
              return (
                <TableRow
                  key={material.key}
                  data-testid={`material-row-${material.key}`}
                >
                  <TableCell>
                    <div className="flex min-w-[10rem] flex-col gap-1">
                      <span className="font-medium text-ink">
                        <GuideField
                          text={material.name}
                          facts={facts}
                          locale={locale}
                          as="span"
                        />
                      </span>
                      {material.note ? (
                        <GuideField
                          text={material.note}
                          facts={facts}
                          locale={locale}
                          as="span"
                          className="text-xs text-muted"
                        />
                      ) : null}
                      {pendingItem ? (
                        <Badge tone="warning">
                          {t('step.notSavedYet')}
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Tech>
                      <GuideField
                        text={String(material.quantity ?? '')}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    </Tech>
                  </TableCell>
                  <TableCell>
                    <Tech>
                      {material.unit ? (
                        <GuideField
                          text={material.unit}
                          facts={facts}
                          locale={locale}
                          as="span"
                        />
                      ) : (
                        '—'
                      )}
                    </Tech>
                  </TableCell>
                  <TableCell>
                    {material.spec ? (
                      <GuideField
                        text={material.spec}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    {material.compatibility ? (
                      <GuideField
                        text={material.compatibility}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    <Checkbox
                      id={checkboxId}
                      data-testid={`material-check-${material.key}`}
                      aria-label={`${flattenTokens(material.name, facts, tClaims('checkManual'))}: ${t('materials.haveIt')}`}
                      label={t('materials.haveIt')}
                      checked={checkedValue}
                      disabled={readOnly}
                      onChange={(event) =>
                        toggle(material.key, event.target.checked)
                      }
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
