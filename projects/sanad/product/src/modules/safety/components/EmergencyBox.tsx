'use client';

import { OctagonAlert } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { emergencyLocalized, getEmergencyInfo } from '../rules';

export type EmergencyBoxProps = {
  country?: string | null;
  locale?: LocaleCode;
  className?: string;
  compact?: boolean;
};

export function EmergencyBox({
  country = null,
  locale: localeProp,
  className,
  compact = false,
}: EmergencyBoxProps) {
  const t = useTranslations('safety');
  const intlLocale = useLocale();
  const locale: LocaleCode =
    localeProp ?? (intlLocale === 'ar' ? 'ar' : 'en');
  const info = getEmergencyInfo(country);

  const numberRows: { key: string; label: string; value: string }[] = [];
  if (info.known && info.numbers) {
    numberRows.push({
      key: 'police',
      label: t('emergency.police'),
      value: info.numbers.police,
    });
    numberRows.push({
      key: 'ambulance',
      label: t('emergency.ambulance'),
      value: info.numbers.ambulance,
    });
    numberRows.push({
      key: 'fire',
      label: t('emergency.fire'),
      value: info.numbers.fire,
    });
    if (info.numbers.civilDefence) {
      numberRows.push({
        key: 'civilDefence',
        label: t('emergency.civilDefence'),
        value: info.numbers.civilDefence,
      });
    }
  }

  return (
    <div
      data-testid="emergency-box"
      data-country={info.countryCode ?? ''}
      className={cn(
        'flex flex-col gap-4 rounded-card border border-danger/30 border-s-4 border-s-danger bg-danger-soft/50 p-4 text-start',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <OctagonAlert
          aria-hidden="true"
          className="mt-0.5 h-5 w-5 shrink-0 text-danger"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-danger">
            {t('emergency.heading')}
          </h3>
          {info.known && info.emergency ? (
            <p className="mt-1 text-sm text-ink">
              {t('emergency.callNumber')}{' '}
              <Tech mono className="text-lg font-semibold text-danger">
                {info.emergency}
              </Tech>
              {info.alternative ? (
                <>
                  {' '}
                  {t('emergency.or')}{' '}
                  <Tech mono className="text-base font-semibold text-danger">
                    {info.alternative}
                  </Tech>
                </>
              ) : null}
            </p>
          ) : (
            <p className="mt-1 text-sm font-medium text-ink">
              {emergencyLocalized(info.generalText, locale)}
            </p>
          )}
        </div>
      </div>

      {info.known && info.countryName ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t('emergency.countryNumbers', {
              country: emergencyLocalized(info.countryName, locale),
            })}
          </p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {numberRows.map((row) => (
              <li
                key={row.key}
                className="flex items-center justify-between gap-2 rounded-control border border-line bg-card px-3 py-2 text-sm"
              >
                <span className="text-ink">{row.label}</span>
                <Tech mono className="font-semibold text-danger">
                  {row.value}
                </Tech>
              </li>
            ))}
          </ul>
          {info.source ? (
            <p className="text-xs text-muted">
              {t('emergency.source', {
                source: info.source.name,
                date: info.checkedAt ?? info.source.checkedAt,
              })}
            </p>
          ) : null}
          {info.note ? (
            <div
              data-testid="emergency-note"
              className="rounded-control border border-line bg-card px-3 py-2"
            >
              <p className="text-sm text-ink">
                {emergencyLocalized(info.note.text, locale)}
              </p>
              {info.note.source && info.note.source.id !== info.source?.id ? (
                <p className="mt-1 text-xs text-muted">
                  {t('emergency.source', {
                    source: info.note.source.name,
                    date: info.note.source.checkedAt,
                  })}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {!compact ? (
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-ink">
            {t('emergency.firstActions')}
          </h4>
          <ul className="flex flex-col gap-3">
            {info.actions.map((action) => (
              <li
                key={emergencyLocalized(action.title, locale)}
                className="rounded-control border border-line bg-card p-3"
              >
                <p className="text-sm font-semibold text-ink">
                  {emergencyLocalized(action.title, locale)}
                </p>
                <ol className="mt-1.5 flex list-decimal flex-col gap-1 ps-5 text-sm text-ink">
                  {action.steps[locale].map((step, index) => (
                    <li key={`${action.title.en}-${index}`}>{step}</li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
