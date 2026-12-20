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
import type { LocaleCode, UnitsSystem } from '@/db/schema';
import type { FactView } from '@/modules/claims/types';
import { MaterialPriceCell } from '@/modules/regions/components/MaterialPriceCell';
import { MaterialPriceTotal } from '@/modules/regions/components/MaterialPriceTotal';
import { summarizeMaterialPrices } from '@/modules/regions/material-prices';
import type { PriceNoteView } from '@/modules/regions/types';
import type { ChecklistItemView } from '../progress';
import { flattenTokens } from '../tokens';
import type { GuideMaterial } from '../types';
import { GuideField } from './GuideText';
import { subscribeQueueEvents, usePendingQueue } from './pending-queue';
import { buildShoppingList, copyText } from './shopping-list';

export { findMaterialPriceNote } from '@/modules/regions/material-prices';

export type GuideMaterialsPanelProps = {
  projectId: string;
  guideId: string;
  materials: readonly GuideMaterial[];
  initialChecklist: readonly ChecklistItemView[];
  readOnly?: boolean;
  facts?: readonly FactView[];
  locale?: LocaleCode;
  guideLocale?: LocaleCode | null;
  units?: UnitsSystem;
  priceNotes?: readonly PriceNoteView[];
  currentUserId?: string;
  userCurrency?: string;
  userCountry?: string | null;
  twinMaterialNames?: Record<string, string>;
};

export function GuideMaterialsPanel({
  projectId,
  guideId,
  materials,
  initialChecklist,
  readOnly = false,
  facts = [],
  locale,
  guideLocale,
  units,
  priceNotes = [],
  currentUserId,
  userCurrency,
  userCountry,
  twinMaterialNames = {},
}: GuideMaterialsPanelProps) {
  const t = useTranslations('workspace');
  const tClaims = useTranslations('claims');
  const tRegions = useTranslations('regions');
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

  const copyShoppingList = async () => {
    setCopyFailed(false);
    const text = buildShoppingList(materials, effectiveChecked, facts, {
      empty: t('materials.shoppingListEmpty'),
      title: t('materials.shoppingListTitle'),
      spec: t('materials.spec'),
      compatibility: t('materials.compatibility'),
      note: t('materials.note'),
      checkManual: tClaims('checkManual'),
    });
    if (await copyText(text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyFailed(true);
    }
  };

  const {
    matchedPrices,
    totalMinor,
    totalCurrency,
    missingPriceCount,
    otherCurrencyCount,
  } = summarizeMaterialPrices(materials, priceNotes, {
    currentUserId,
    twinMaterialNames,
    userCountry,
    userCurrency,
  });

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
              <TableHeaderCell>{tRegions('prices.priceColumn')}</TableHeaderCell>
              <TableHeaderCell>{t('materials.haveIt')}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materials.map((material) => {
              const matched = matchedPrices.find(
                (entry) => entry.material.key === material.key,
              );
              const priceNote = matched?.note ?? null;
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
                          guideLocale={guideLocale}
                          units={units}
                          as="span"
                        />
                      </span>
                      {material.note ? (
                        <GuideField
                          text={material.note}
                          facts={facts}
                          locale={locale}
                          guideLocale={guideLocale}
                          units={units}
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
                        guideLocale={guideLocale}
                        units={units}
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
                          guideLocale={guideLocale}
                          units={units}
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
                        guideLocale={guideLocale}
                        units={units}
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
                        guideLocale={guideLocale}
                        units={units}
                        as="span"
                      />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    <MaterialPriceCell
                      materialKey={material.key}
                      priceNote={priceNote}
                      currentUserId={currentUserId}
                      locale={locale}
                    />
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

      {materials.length > 0 ? (
        <MaterialPriceTotal
          totalMinor={totalMinor}
          totalCurrency={totalCurrency}
          missingPriceCount={missingPriceCount}
          otherCurrencyCount={otherCurrencyCount}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
