import { getTranslations } from 'next-intl/server';
import { Card, Section, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
import {
  RegionStatementMeta,
  localizedPackText,
} from '@/modules/regions/components/RegionStatementMeta';
import type { RegionElectricity } from '@/modules/regions/types';

// The electricity section of the region page: voltage, frequency, plug types and
// the note, in the page's language.
export async function RegionElectricitySection({
  electricity,
  locale,
  reportCountry,
}: {
  electricity: RegionElectricity;
  locale: LocaleCode;
  reportCountry: string | null;
}) {
  const t = await getTranslations('regions');
  const pageLocale = locale;
  return (
    <Section title={t('sections.electricity')}>
      <Card padding="md">
        <div className="flex flex-col gap-3 text-sm text-ink">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold text-muted">
                {t('sections.voltage')}
              </dt>
              <dd className="mt-0.5 font-medium" dir="auto">
                {electricity.voltage !== null
                  ? t('sections.voltageValue', {
                      value: electricity.voltage,
                    })
                  : t('sections.unknownValue')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">
                {t('sections.frequency')}
              </dt>
              <dd className="mt-0.5 font-medium" dir="auto">
                {electricity.frequency !== null
                  ? t('sections.frequencyValue', {
                      value: electricity.frequency,
                    })
                  : t('sections.unknownValue')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">
                {t('sections.plugTypes')}
              </dt>
              <dd className="mt-0.5 font-medium">
                {electricity.plugTypes.length > 0 ? (
                  <Tech>
                    {electricity.plugTypes.join(', ')}
                  </Tech>
                ) : (
                  t('sections.unknownValue')
                )}
              </dd>
            </div>
          </dl>
          <p className="max-w-[68ch] text-sm text-muted" dir="auto">
            {localizedPackText(
              electricity.notes,
              electricity.notesAr,
              pageLocale,
            )}
          </p>
          <RegionStatementMeta
            certainty={electricity.certainty}
            source={electricity.source}
            checkedOn={electricity.checkedOn}
          />
          <RegionReportForm
            country={reportCountry}
            statementKey="electricity"
          />
        </div>
      </Card>
    </Section>
  );
}
