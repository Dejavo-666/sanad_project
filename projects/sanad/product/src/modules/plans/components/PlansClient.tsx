'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge, Card, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { UsageMetric } from '../types';
import { GroupPanel } from './GroupPanel';
import { formatDate, formatMetricValue, formatStorage, postJson } from './format';
import type { PlanCardView, PlansPagePayloadView } from './ui-types';

const METRICS: UsageMetric[] = [
  'guides',
  'expert_messages',
  'manual_searches',
  'illustrations',
  'documents',
  'storage',
  'members',
];

const LIMIT_KEY: Record<UsageMetric, string> = {
  guides: 'guides_per_month',
  expert_messages: 'expert_messages_per_day',
  manual_searches: 'manual_searches_per_day',
  illustrations: 'illustrations_per_month',
  documents: 'documents_total',
  storage: 'storage_mb',
  members: 'members',
};

export function PlansClient({ initial }: { initial: PlansPagePayloadView }) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('plans');
  const [payload, setPayload] = useState<PlansPagePayloadView>(initial);
  const [reloading, setReloading] = useState(false);

  const reload = async () => {
    setReloading(true);
    try {
      const result = await postJson<PlansPagePayloadView>('/api/plans', 'GET');
      if (result.ok && result.data) setPayload(result.data);
    } finally {
      setReloading(false);
    }
  };

  const { entitlements, usage, group, plans } = payload;
  const currentPlan = plans.find((plan) => plan.id === entitlements.planId);
  const groupName =
    entitlements.source === 'group' && group.organization
      ? group.organization.name
      : null;

  const amountFor = (plan: PlanCardView, metric: UsageMetric): string => {
    const limit = plan.limits[LIMIT_KEY[metric]] ?? 0;
    if (metric === 'storage') {
      return t('amounts.storage', {
        size: formatStorage(limit * 1024 * 1024, locale),
      });
    }
    if (metric === 'members' && limit === 0) return t('amounts.noMembers');
    switch (metric) {
      case 'guides':
        return t('amounts.guides', { count: limit });
      case 'expert_messages':
        return t('amounts.expert_messages', { count: limit });
      case 'manual_searches':
        return t('amounts.manual_searches', { count: limit });
      case 'illustrations':
        return t('amounts.illustrations', { count: limit });
      case 'documents':
        return t('amounts.documents', { count: limit });
      default:
        return t('amounts.members', { count: limit });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="plans-page">
      <PageHeader
        eyebrow={t('page.eyebrow')}
        title={t('page.title')}
        description={t('page.description')}
      />

      <Card padding="lg" className="flex flex-col gap-3" aria-busy={reloading}>
        <p className="text-lg font-semibold text-ink" data-testid="current-plan">
          {t('page.currentPlan', {
            plan: currentPlan ? currentPlan.texts[locale].name : entitlements.planId,
          })}
        </p>
        {groupName ? (
          <Badge tone="primary">{t('page.throughGroup', { group: groupName })}</Badge>
        ) : null}
        {entitlements.unlimited ? (
          <p className="text-sm text-muted">{t('page.adminUnlimited')}</p>
        ) : null}
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-ink">{t('page.usageTitle')}</h2>
        <Card padding="lg" className="flex flex-col gap-5" data-testid="usage-list">
          {usage.filter((item) => item.metric !== 'members' || group.role === 'owner').map((item) => {
            const label = t(`metrics.${item.metric}`);
            const usedText = formatMetricValue(item.metric, item.used, locale);
            const limitText = formatMetricValue(item.metric, item.limit, locale);
            const percent =
              item.limit > 0
                ? Math.min(100, Math.round((item.used / item.limit) * 100))
                : 100;
            return (
              <div key={item.metric} className="flex flex-col gap-1.5" data-testid={`usage-${item.metric}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium text-ink">{label}</span>
                  <span className="text-sm text-ink" data-testid={`usage-value-${item.metric}`}>
                    {t('usage.usedOf', { used: usedText, limit: limitText })}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t('usage.barLabel', { metric: label, used: usedText, limit: limitText })}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-line"
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                </div>
                <p className="text-sm text-muted">
                  {item.resetsAt ? (
                    <time dateTime={item.resetsAt}>
                      {t('usage.resets', { date: formatDate(item.resetsAt, locale, { timeZone: item.timeZone }) })}
                    </time>
                  ) : (
                    t('usage.noReset')
                  )}
                </p>
              </div>
            );
          })}
        </Card>
      </section>

      <GroupPanel
        group={group}
        canCreate={entitlements.limits.members > 0}
        onReload={reload}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-ink">{t('page.allPlansTitle')}</h2>
        <p className="text-sm text-muted">{t('page.perPersonNote')}</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} padding="lg" className="flex flex-col gap-3" data-testid={`plan-card-${plan.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-ink">{plan.texts[locale].name}</h3>
                {plan.id === entitlements.planId ? (
                  <Badge tone="primary">{t('page.yourPlanBadge')}</Badge>
                ) : null}
              </div>
              <p className="text-sm text-ink">{plan.texts[locale].description}</p>
              <p className="text-sm text-muted">{plan.texts[locale].forWhom}</p>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-ink">{t('page.includes')}</h4>
                <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
                  {METRICS.map((metric) => (
                    <li key={metric}>{amountFor(plan, metric)}</li>
                  ))}
                </ul>
              </div>
              <p className="text-sm font-medium text-muted">{t('page.priceNotSet')}</p>
              <p className="text-sm text-muted">{t('page.noPayment')}</p>
            </Card>
          ))}
        </div>
        <p className="text-sm text-muted">{t('page.howToChange')}</p>
      </section>

      <Card padding="lg" className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-ink">{t('page.alwaysFreeTitle')}</h2>
        <p className="text-sm text-ink">{t('page.alwaysFree')}</p>
      </Card>
    </div>
  );
}
