import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ImagePlus } from 'lucide-react';
import { Button, PageHeader, Select } from '@/components/ui';
import { getDb } from '@/db/client';
import { routing } from '@/i18n/routing';
import { getLatestPictureImportJob } from '@/modules/academy/jobs';
import { countReadyPictures } from '@/modules/academy/picture-import';
import {
  PicturesWantedClient,
  type PicturesWantedData,
} from '@/modules/lesson-editor/components/PicturesWantedClient';
import { listMissingPictures } from '@/modules/lesson-editor/service';
import type { LessonEditorLocale } from '@/modules/lesson-editor/types';
import { requireRole } from '@/server/auth';

export const dynamic = 'force-dynamic';

type LessonPicturesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | undefined): number {
  if (!value || !/^\d+$/.test(value.trim())) return 1;
  const parsed = Number.parseInt(value.trim(), 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
}

async function requireAdminOrNotFound(): Promise<void> {
  try {
    await requireRole('admin');
  } catch {
    notFound();
  }
}

export default async function LessonPicturesPage({
  params,
  searchParams,
}: LessonPicturesPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requireAdminOrNotFound();
  const pageLocale = locale as LessonEditorLocale;
  const query = await searchParams;
  const field = firstParam(query.field)?.trim() || undefined;
  const page = parsePage(firstParam(query.page));
  const t = await getTranslations('lessonEditor');
  const db = await getDb();
  const [result, readyCount, latestJob] = await Promise.all([
    listMissingPictures({
      locale: pageLocale,
      field: field ?? null,
      page,
    }),
    countReadyPictures(db),
    getLatestPictureImportJob(db),
  ]);
  const activeJob =
    latestJob && (latestJob.status === 'queued' || latestJob.status === 'running')
      ? latestJob
      : null;
  const initial: PicturesWantedData = {
    items: result.items,
    totalPictures: result.totalPictures,
    addedPictures: result.addedPictures,
    missingPictures: result.missingPictures,
    filteredPictures: result.filteredPictures,
    filteredMissingPictures: result.filteredMissingPictures,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
    field: result.field,
    locale: result.locale,
    groups: result.groups,
    fields: result.fields,
  };

  const fieldOptions = [
    { value: '', label: t('picturesWanted.allFields') },
    ...result.fields.map((entry) => ({
      value: entry.slug,
      label: entry.name[pageLocale] || entry.slug,
    })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('picturesWanted.eyebrow')}
        title={t('picturesWanted.title')}
        description={t('picturesWanted.description')}
      />
      <form
        method="get"
        action={`/${locale}/admin/lesson-pictures`}
        className="flex flex-wrap items-end gap-3 rounded-card border border-line bg-card p-4"
      >
        <label className="flex min-w-[220px] flex-1 flex-col gap-1.5 text-sm text-start">
          <span className="font-medium text-ink">{t('picturesWanted.filterLabel')}</span>
          <Select name="field" defaultValue={result.field ?? ''} options={fieldOptions} />
        </label>
        <Button type="submit" variant="secondary">
          <ImagePlus className="h-4 w-4" />
          <span>{t('picturesWanted.applyFilter')}</span>
        </Button>
      </form>
      <PicturesWantedClient
        initial={initial}
        importState={{ ready: readyCount, job: activeJob }}
        locale={pageLocale}
      />
    </div>
  );
}
