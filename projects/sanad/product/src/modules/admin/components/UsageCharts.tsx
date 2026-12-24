import { Card } from '@/components/ui';
import type { AiUsageReport, UsageBucket } from '@/modules/admin/usage';
import { formatNumber } from '@/modules/plans/components/format';

function formatCost(micros: number): string {
  return `$${(micros / 1_000_000).toFixed(4)}`;
}

type Translate = (key: string, values?: Record<string, string | number>) => string;

function BucketTable({
  buckets,
  keyHeader,
  t,
}: {
  buckets: UsageBucket[];
  keyHeader: string;
  t: Translate;
}) {
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label={keyHeader}
      tabIndex={0}
    >
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-start">
            <th className="py-2 pe-3 text-start font-semibold text-ink">{keyHeader}</th>
            <th className="py-2 pe-3 text-start font-semibold text-ink">{t('usage.calls')}</th>
            <th className="py-2 pe-3 text-start font-semibold text-ink">{t('usage.failures')}</th>
            <th className="py-2 pe-3 text-start font-semibold text-ink">{t('usage.tokens')}</th>
            <th className="py-2 text-start font-semibold text-ink">{t('usage.cost')}</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.key} className="border-b border-line/60">
              <td className="py-2 pe-3 text-ink">{bucket.key}</td>
              <td className="py-2 pe-3 text-muted">{formatNumber(bucket.calls)}</td>
              <td className="py-2 pe-3 text-muted">{formatNumber(bucket.failures)}</td>
              <td className="py-2 pe-3 text-muted">{formatNumber(bucket.tokens)}</td>
              <td className="py-2 text-muted">{formatCost(bucket.costMicros)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function UsageCharts({ report, t }: { report: AiUsageReport; t: Translate }) {
  const hasAny = report.byDay.some((day) => day.calls > 0);
  const maxCost = Math.max(1, ...report.byDay.map((day) => day.costMicros));
  const highest = report.byDay.reduce(
    (best, day) => (day.costMicros > best.costMicros ? day : best),
    report.byDay[0] ?? { key: report.to, costMicros: 0, calls: 0, failures: 0, tokens: 0 },
  );
  const chartWidth = 660;
  const barSlot = chartWidth / Math.max(1, report.byDay.length);
  const barWidth = Math.max(4, barSlot - 4);
  const chartHeight = 140;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card padding="md" className="flex flex-col gap-1">
          <p className="text-sm text-muted">{t('usage.budgetToday', {
            spent: formatCost(report.budget.spentMicros),
            budget: formatCost(report.budget.budgetMicros),
          })}</p>
          <p className="text-sm font-medium text-ink">
            {t('usage.budgetLeft', { amount: formatCost(report.budget.leftMicros) })}
          </p>
        </Card>
        <Card padding="md" className="flex flex-col gap-1">
          <p className="text-sm font-medium text-ink">{t('usage.projectsTitle')}</p>
          <p className="text-sm text-muted">
            {t('usage.projectsTotal')}: {formatNumber(report.projects.total)} ·{' '}
            {t('usage.projectsRunning')}: {formatNumber(report.projects.running)} ·{' '}
            {t('usage.projectsFinished')}: {formatNumber(report.projects.finished)}
          </p>
        </Card>
        <Card padding="md" className="flex flex-col gap-1">
          <p className="text-sm font-medium text-ink">{t('usage.maskedTitle')}</p>
          <p className="text-sm text-muted">
            {formatNumber(report.masked.count)}
          </p>
          <p className="text-xs text-muted">{t('usage.maskedHelp')}</p>
        </Card>
      </div>

      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-ink">{t('usage.byDay')}</h2>
          <p className="text-sm text-muted">{t('usage.dayNote')}</p>
        </div>
        {!hasAny ? (
          <p className="text-sm text-muted">{t('usage.empty')}</p>
        ) : (
          <svg
            role="img"
            aria-label={t('usage.chartLabel', {
              cost: formatCost(highest.costMicros),
              date: highest.key,
            })}
            viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`}
            className="h-48 w-full"
          >
            {report.byDay.map((day, index) => {
              const height = Math.round((day.costMicros / maxCost) * chartHeight);
              return (
                <g key={day.key}>
                  <rect
                    x={index * barSlot + 2}
                    y={chartHeight - height}
                    width={barWidth}
                    height={Math.max(day.costMicros > 0 ? 2 : 0, height)}
                    className="fill-primary"
                  />
                  {index % 5 === 0 ? (
                    <text
                      x={index * barSlot + 2}
                      y={chartHeight + 18}
                      className="fill-muted text-[10px]"
                    >
                      {day.key.slice(5)}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        )}
        <BucketTable buckets={report.byDay} keyHeader={t('usage.day')} t={t} />
      </Card>

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-ink">{t('usage.byPurpose')}</h2>
        {report.byPurpose.length === 0 ? (
          <p className="text-sm text-muted">{t('usage.empty')}</p>
        ) : (
          <BucketTable buckets={report.byPurpose} keyHeader={t('usage.purpose')} t={t} />
        )}
      </Card>

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-ink">{t('usage.byModel')}</h2>
        <p className="text-sm text-muted">{t('usage.tokensHelp')}</p>
        {report.byModel.length === 0 ? (
          <p className="text-sm text-muted">{t('usage.empty')}</p>
        ) : (
          <BucketTable buckets={report.byModel} keyHeader={t('usage.model')} t={t} />
        )}
      </Card>

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-ink">{t('usage.outcomesTitle')}</h2>
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <li>
            {t('usage.outcomeSolved')}: <strong>{formatNumber(report.outcomes.solved)}</strong>
          </li>
          <li>
            {t('usage.outcomePartly')}: <strong>{formatNumber(report.outcomes.partly)}</strong>
          </li>
          <li>
            {t('usage.outcomeNotSolved')}: <strong>{formatNumber(report.outcomes.notSolved)}</strong>
          </li>
          <li>
            {t('usage.outcomeHanded')}:{' '}
            <strong>{formatNumber(report.outcomes.handedToProfessional)}</strong>
          </li>
        </ul>
      </Card>
    </div>
  );
}
