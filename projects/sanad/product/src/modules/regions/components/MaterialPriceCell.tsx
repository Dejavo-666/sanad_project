'use client';

import { useTranslations } from 'next-intl';
import { Badge, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatMoney } from '@/lib/units';
import { isOwnPriceNote } from '../material-prices';
import type { PriceNoteView } from '../types';

// One material's price in the guide's materials table: the amount, when it was
// noted and whose note it is, or a short "no price" line.
export function MaterialPriceCell({
  materialKey,
  priceNote,
  currentUserId,
  locale,
}: {
  materialKey: string;
  priceNote: PriceNoteView | null;
  currentUserId?: string;
  locale?: LocaleCode;
}) {
  const tRegions = useTranslations('regions');
  const own = priceNote ? isOwnPriceNote(priceNote, currentUserId) : false;
  return (
    <div
      className="flex min-w-[9rem] flex-col gap-1"
      data-testid={`material-price-${materialKey}`}
    >
      {priceNote ? (
        <>
          <span className="text-sm font-medium text-ink">
            <Tech>
              {`${formatMoney(
                priceNote.amountMinor ?? priceNote.amount,
                priceNote.currency,
                locale ?? 'en',
              )} ${priceNote.currency}`}
            </Tech>
          </span>
          <span className="text-xs text-muted">
            <Tech>{priceNote.notedOn.slice(0, 10)}</Tech>
          </span>
          <Badge
            tone={own ? 'info' : 'neutral'}
          >
            {own
              ? tRegions('prices.yourNote')
              : tRegions('prices.fromOthers')}
          </Badge>
          {priceNote.status === 'pending' &&
          own ? (
            <Badge tone="warning">
              {tRegions('prices.waitingForApproval')}
            </Badge>
          ) : null}
        </>
      ) : (
        <span className="text-xs text-muted">
          {tRegions('prices.noPrice')}
        </span>
      )}
    </div>
  );
}
