'use client';

import { useTranslations } from 'next-intl';
import type { LocaleCode } from '@/db/schema';
import { formatMoney } from '@/lib/units';

// The line under the guide's materials table: the total of the prices found in one
// currency, how many materials have no price, and a note when some prices are in
// another currency.
export function MaterialPriceTotal({
  totalMinor,
  totalCurrency,
  missingPriceCount,
  otherCurrencyCount,
  locale,
}: {
  totalMinor: number;
  totalCurrency: string;
  missingPriceCount: number;
  otherCurrencyCount: number;
  locale?: LocaleCode;
}) {
  const tRegions = useTranslations('regions');
  return (
  <div
    className="flex flex-col gap-1 rounded-card border border-line bg-page p-3 text-sm text-ink"
    data-testid="materials-price-total"
  >
    <p className="font-semibold">
      {tRegions('prices.total', {
        amount: formatMoney(totalMinor, totalCurrency, locale ?? 'en'),
        currency: totalCurrency,
      })}
    </p>
    <p className="text-xs text-muted">
      {tRegions('prices.totalNote', { currency: totalCurrency })}
    </p>
    <p className="text-xs text-muted">
      {tRegions('prices.missingCount', { count: missingPriceCount })}
    </p>
    {otherCurrencyCount > 0 ? (
      <p className="text-xs text-muted">
        {tRegions('prices.otherCurrencyNote')}
      </p>
    ) : null}
  </div>
  );
}
