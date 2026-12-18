import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { IdentificationWorkspace } from '@/modules/identification/components/IdentificationWorkspace';
import { maskResultPersonalData } from '@/modules/identification/normalize';
import { getIdentificationProjectState } from '@/modules/identification/service';
import { aiStatus } from '@/server/ai';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';

export type IdentificationSectionProps = {
  project: ProjectDetailView;
};

export async function IdentificationSection({
  project,
}: IdentificationSectionProps) {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;

  const state = await getIdentificationProjectState(user.id, project.id, {
    locale,
  });
  const latest = state.latest
    ? {
        ...state.latest,
        result: maskResultPersonalData(state.latest.result),
      }
    : null;
  const photos = project.uploads.filter((upload) => upload.kind === 'image');
  // Remount only for another project. A change in the data is passed as dataKey, so a refresh after a run or a
  // confirmation updates the workspace without closing what the person has open (task 10's flaky browser step).
  const dataKey = [
    project.id,
    latest?.id ?? '',
    latest?.updatedAt ?? '',
    latest?.status ?? '',
    state.confirmedId ?? '',
    state.versions
      .map((version) => `${version.id}:${version.updatedAt}:${version.status}`)
      .join(','),
    state.measurements
      .map(
        (measurement) =>
          `${measurement.id}:${measurement.value}:${measurement.unit}:${measurement.updatedAt}`,
      )
      .join(','),
    photos.map((photo) => photo.id).join(','),
  ].join('|');

  return (
    <IdentificationWorkspace
      key={project.id}
      dataKey={dataKey}
      projectId={project.id}
      locale={locale}
      aiStatus={aiStatus()}
      initialLatest={latest}
      initialVersions={state.versions}
      initialMeasurements={state.measurements}
      initialConfirmedId={state.confirmedId}
      initialPhotos={photos}
    />
  );
}
