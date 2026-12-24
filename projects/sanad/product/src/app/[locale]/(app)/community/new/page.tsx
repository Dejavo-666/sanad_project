import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import {
  ShareForm,
  type SharePhotoOption,
} from '@/modules/community/components/ShareForm';
import {
  getCommunitySetupState,
  listOwnProjectPosts,
} from '@/modules/community/service';
import { getProject, listProjects } from '@/modules/projects/service';
import { getProjectPhotoRoles } from '@/modules/records/service';
import { requirePageUser } from '@/server/auth';
import { logEvent } from '@/server/log';

export const dynamic = 'force-dynamic';

type NewPostPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function NewCommunityPostPage({
  params,
  searchParams,
}: NewPostPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('community');

  const [projectList, earlierPosts, setup] = await Promise.all([
    listProjects(user.id, {}),
    listOwnProjectPosts(user.id),
    getCommunitySetupState(user.id),
  ]);
  const listedProjects = projectList.items.slice(0, 20);
  const details = await Promise.all(
    listedProjects.map(async (project) => {
      try {
        const [detail, roles] = await Promise.all([
          getProject(user.id, project.id),
          getProjectPhotoRoles(user.id, project.id),
        ]);
        return { project, detail, roles };
      } catch (error) {
        logEvent('warn', 'community.share_page_project_failed', {
          projectId: project.id,
          message: error instanceof Error ? error.message : String(error),
        });
        return null;
      }
    }),
  );
  const projectPhotos: Record<string, SharePhotoOption[]> = {};
  for (const entry of details) {
    if (!entry) continue;
    const photos: SharePhotoOption[] = [];
    for (const upload of entry.detail.uploads) {
      const role = entry.roles[upload.id];
      if (role !== 'before' && role !== 'after') continue;
      if (upload.kind !== 'image') continue;
      photos.push({
        id: upload.id,
        role,
        url: upload.url,
        thumbUrl: upload.thumbUrl,
        mime: upload.mime,
        width: upload.width,
        height: upload.height,
      });
    }
    projectPhotos[entry.project.id] = photos;
  }

  const queryKind = first(query.kind);
  const initialKind =
    queryKind === 'progress' ||
    queryKind === 'tip' ||
    queryKind === 'video'
      ? queryKind
      : 'project';
  const requestedProject = first(query.project);
  const initialProjectId =
    listedProjects.find((project) => project.id === requestedProject)?.id ??
    listedProjects[0]?.id ??
    '';
  const initialParentId = first(query.parent);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PageHeader
        title={t('share.title')}
        backHref="/community"
        backLabel={t('feed.eyebrow')}
      />
      <ShareForm
        projects={listedProjects.map((project) => ({
          id: project.id,
          title: project.title,
          status: project.status,
        }))}
        earlierPosts={earlierPosts}
        projectPhotos={projectPhotos}
        initialKind={initialKind}
        initialProjectId={initialProjectId}
        initialParentId={initialParentId}
        initialProfileRequired={setup.profileRequired}
        initialRulesRequired={setup.rulesRequired}
      />
    </div>
  );
}
