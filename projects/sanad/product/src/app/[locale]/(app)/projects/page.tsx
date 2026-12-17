import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ChevronRight, Wrench } from 'lucide-react';
import {
  EmptyState,
  LinkButton,
  PageHeader,
} from '@/components/ui';
import type { LocaleCode, ProjectStatus } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listTopCategories } from '@/modules/categories/service';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import { ProjectFilters } from '@/modules/projects/components/ProjectFilters';
import { listProjects } from '@/modules/projects/service';
import { PROJECT_STATUSES } from '@/modules/projects/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ProjectsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export default async function ProjectsPage({
  params,
  searchParams,
}: ProjectsPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('projects');

  const rawStatus = firstParam(query.status);
  const status =
    rawStatus && (PROJECT_STATUSES as readonly string[]).includes(rawStatus)
      ? (rawStatus as ProjectStatus)
      : undefined;
  const category = firstParam(query.category);
  const q = firstParam(query.q);
  const cursor = firstParam(query.cursor);

  const [categories, result] = await Promise.all([
    listTopCategories(),
    listProjects(user.id, { status, category, q, cursor }),
  ]);

  const hasFilters = Boolean(status || category || q);

  const nextParams = new URLSearchParams();
  if (status) {
    nextParams.set('status', status);
  }
  if (category) {
    nextParams.set('category', category);
  }
  if (q) {
    nextParams.set('q', q);
  }
  if (result.nextCursor) {
    nextParams.set('cursor', result.nextCursor);
  }
  const nextHref = result.nextCursor
    ? `/projects?${nextParams.toString()}`
    : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('list.eyebrow')}
        title={t('list.title')}
        description={t('list.description')}
        action={
          <LinkButton href="/projects/new" variant="action">
            <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('actions.startProject')}</span>
          </LinkButton>
        }
      />

      <ProjectFilters
        categories={categories}
        locale={pageLocale}
        current={{ q, status, category }}
      />

      {result.items.length > 0 ? (
        <>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="projects-list">
            {result.items.map((project) => (
              <li key={project.id} className="min-w-0">
                <ProjectCard project={project} locale={pageLocale} />
              </li>
            ))}
          </ul>

          {nextHref ? (
            <div className="flex justify-center">
              <LinkButton href={nextHref} variant="secondary" size="lg">
                <span>{t('list.nextPage')}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
              </LinkButton>
            </div>
          ) : null}
        </>
      ) : hasFilters ? (
        <EmptyState
          icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
          title={t('list.noMatches')}
          text={t('list.noMatchesText')}
          action={
            <LinkButton href="/projects" variant="secondary">
              <span>{t('list.noMatchesAction')}</span>
            </LinkButton>
          }
        />
      ) : (
        <EmptyState
          icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
          title={t('list.emptyTitle')}
          text={t('list.emptyText')}
          action={
            <LinkButton href="/projects/new" variant="action">
              <span>{t('list.emptyAction')}</span>
            </LinkButton>
          }
        />
      )}
    </div>
  );
}
