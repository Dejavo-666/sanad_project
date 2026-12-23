import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Wrench } from 'lucide-react';
import {
  EmptyState,
  LinkButton,
  PageHeader,
  Section,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { CourseCard } from '@/modules/academy/components/CourseCard';
import { listCourses } from '@/modules/academy/service';
import { listPublishedPiecesForCategory, publishedPieceHref } from '@/modules/studio/reader';
import { getCategoryDetail } from '@/modules/categories/service';
import { ExamplesPanel } from '@/modules/examples/components/ExamplesPanel';
import {
  getExamplesForCategory,
  localizeScenarioText,
} from '@/modules/examples/service';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import { listProjects } from '@/modules/projects/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ExploreCategoryPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function ExploreCategoryPage({
  params,
}: ExploreCategoryPageProps) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('explore');
  const tProjects = await getTranslations('projects');
  const tStudio = await getTranslations('studio');

  const [detail, projectsResult, courses, guidePieces] = await Promise.all([
    getCategoryDetail(slug),
    listProjects(user.id, { category: slug }),
    listCourses(slug, user.id),
    listPublishedPiecesForCategory(slug, 6),
  ]);

  if (!detail) {
    notFound();
  }

  const categoryExamples = getExamplesForCategory(slug).map((scenario) => ({
    key: scenario.id,
    category: scenario.category,
    kind: scenario.kind,
    expectedRiskLevel: scenario.expectedRiskLevel,
    title: localizeScenarioText(scenario.title, pageLocale),
    description: localizeScenarioText(scenario.description, pageLocale),
  }));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={detail.category.name[pageLocale]}
        description={detail.category.description[pageLocale]}
        backHref="/explore"
        backLabel={t('backToExplore')}
      />

      <div>
        <LinkButton href={`/projects/new?category=${slug}`} variant="action" size="lg">
          <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{t('startInField')}</span>
        </LinkButton>
      </div>

      <ExamplesPanel
        examples={categoryExamples}
        locale={pageLocale}
        context="category"
      />

      {detail.children.length > 0 ? (
        <Section id="explore-subcategories" title={t('subcategoriesTitle')}>
          <ul className="flex flex-wrap gap-2" data-testid="explore-subcategories">
            {detail.children.map((child) => (
              <li key={child.slug}>
                <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink">
                  <span className="break-words">{child.name[pageLocale]}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        id="explore-projects"
        title={t('projectsTitle')}
        action={
          <LinkButton href={`/projects?category=${slug}`} variant="secondary">
            <span>{t('allProjectsInField')}</span>
          </LinkButton>
        }
      >
        {projectsResult.items.length > 0 ? (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {projectsResult.items.map((project) => (
              <li key={project.id} className="min-w-0">
                <ProjectCard project={project} locale={pageLocale} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
            title={t('projectsEmptyTitle')}
            text={t('projectsEmptyText')}
            action={
              <LinkButton href={`/projects/new?category=${slug}`} variant="action">
                <span>{tProjects('actions.startProject')}</span>
              </LinkButton>
            }
          />
        )}
      </Section>

      {guidePieces.length > 0 ? (
        <Section
          id="explore-guides"
          title={tStudio('library.sectionTitle')}
          action={
            <LinkButton href={`/library?field=${slug}`} variant="secondary">
              <span>{tStudio('library.showAll')}</span>
            </LinkButton>
          }
        >
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="explore-guide-pieces">
            {guidePieces.map((piece) => (
              <li key={piece.id} className="min-w-0">
                <Link
                  href={publishedPieceHref(piece)}
                  className="block rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60"
                >
                  <span className="block text-base font-semibold text-ink">
                    {piece.title[pageLocale]}
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    {tStudio(`kinds.${piece.kind}`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {courses.length > 0 ? (
        <Section
          id="explore-courses"
          title={t('coursesTitle')}
          description={t('coursesDescription')}
        >
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id} className="min-w-0">
                <CourseCard course={course} locale={pageLocale} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
