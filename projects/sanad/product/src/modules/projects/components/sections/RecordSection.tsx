import { getLocale, getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { getActiveGuide } from '@/modules/guides/service';
import {
  RecordClient,
  type RecordClientPhoto,
} from '@/modules/records/components/RecordClient';
import type { PhotoRole } from '@/modules/records/types';
import {
  getProjectPhotoRoles,
  getRecord,
  listMaintenanceReminders,
} from '@/modules/records/service';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';

export type RecordSectionProps = {
  project: ProjectDetailView;
};

export async function RecordSection({ project }: RecordSectionProps) {
  let user;
  try {
    user = await getSessionUser();
  } catch {
    return null;
  }
  if (!user) {
    return null;
  }
  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;
  const t = await getTranslations('records');

  const [record, reminders, photoRoles, activeGuide] = await Promise.all([
    getRecord(user.id, project.id).catch(() => null),
    listMaintenanceReminders(user.id, project.id).catch(() => []),
    getProjectPhotoRoles(user.id, project.id).catch(
      (): Record<string, PhotoRole> => ({}),
    ),
    getActiveGuide(user.id, project.id).catch(() => null),
  ]);

  const photos: RecordClientPhoto[] = project.uploads
    .filter((upload) => upload.kind === 'image')
    .map((upload) => ({
      id: upload.id,
      name: upload.originalName,
      url: upload.url,
      thumbUrl: upload.thumbUrl,
      role:
        photoRoles[upload.id] ??
        record?.summary.photoRoles?.[upload.id] ??
        null,
    }));

  const guideMaintenance =
    activeGuide?.content.finalCheck.maintenance ?? [];
  const professionalInspectionText =
    activeGuide?.content.finalCheck.professionalInspection ?? null;

  return (
    <Section id="project-record" title={t('recordActions.title')}>
      <RecordClient
        key={`${record?.updatedAt ?? 'none'}:${project.status}:${photos
          .map((photo) => `${photo.id}:${photo.role ?? ''}`)
          .join(',')}`}
        projectId={project.id}
        projectStatus={project.status}
        locale={locale}
        record={record}
        guideMaintenance={guideMaintenance}
        reminders={reminders}
        photos={photos}
        professionalInspectionText={professionalInspectionText}
        hasActiveGuide={activeGuide !== null}
      />
    </Section>
  );
}
