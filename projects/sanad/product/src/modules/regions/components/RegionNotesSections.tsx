import { getTranslations } from 'next-intl/server';
import { Card, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
import {
  RegionStatementMeta,
  localizedPackText,
} from '@/modules/regions/components/RegionStatementMeta';
import type { RegionPack } from '@/modules/regions/types';

// The climate, water, building and farming notes of the region page; a group with
// no notes is left out.
export async function RegionNotesSections({
  pack,
  locale,
  reportCountry,
}: {
  pack: RegionPack;
  locale: LocaleCode;
  reportCountry: string | null;
}) {
  const t = await getTranslations('regions');
  const pageLocale = locale;
  return (
    <>
      {(
        [
          ['climate', pack.climateNotes, t('sections.climate')],
          ['water', pack.waterNotes, t('sections.water')],
          ['building', pack.buildingPractices, t('sections.building')],
          ['agriculture', pack.agricultureNotes, t('sections.agriculture')],
        ] as const
      ).map(([key, notes, title]) =>
        notes.length > 0 ? (
          <Section key={key} title={title}>
            <div className="flex flex-col gap-3">
              {notes.map((note, index) => (
                <Card key={`${key}-${index}`} padding="md">
                  <div className="flex flex-col gap-3 text-sm text-ink">
                    <p className="max-w-[68ch]" dir="auto">
                      {localizedPackText(note.text, note.textAr, pageLocale)}
                    </p>
                    <RegionStatementMeta
                      certainty={note.certainty}
                      source={note.source}
                      checkedOn={note.checkedOn}
                    />
                    <RegionReportForm
                      country={reportCountry}
                      statementKey={`${key}[${index}]`}
                    />
                  </div>
                </Card>
              ))}
            </div>
          </Section>
        ) : null,
      )}
    </>
  );
}
