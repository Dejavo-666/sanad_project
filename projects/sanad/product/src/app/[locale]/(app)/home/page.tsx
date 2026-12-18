import { Wrench } from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  LinkButton,
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import { routing } from '@/i18n/routing';
import { CategoryCard } from '@/modules/categories/components/CategoryCard';
import {
  listTopCategories,
  orderCategoriesByInterests,
} from '@/modules/categories/service';
import { ExamplesPanel } from '@/modules/examples/components/ExamplesPanel';
import { listScenarios, localizeScenarioText } from '@/modules/examples/service';
import { HomeSearchBar } from '@/modules/home/components/HomeSearchBar';
import { CommunitySlot } from '@/modules/home/components/slots/CommunitySlot';
import { LessonsSlot } from '@/modules/home/components/slots/LessonsSlot';
import { SkillsSlot } from '@/modules/home/components/slots/SkillsSlot';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import { listProjects } from '@/modules/projects/service';
import type { ProjectView } from '@/modules/projects/types';
import { requirePageUser } from '@/server/auth';
import type { LocaleCode } from '@/db/schema';

export const dynamic = 'force-dynamic';

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('home');
  const tAccounts = await getTranslations('accounts');

  const [topCategories, recent, active, ready, paused] = await Promise.all([
    listTopCategories(),
    listProjects(user.id, {}),
    listProjects(user.id, { status: 'active' }),
    listProjects(user.id, { status: 'ready' }),
    listProjects(user.id, { status: 'paused' }),
  ]);

  const continueProjects: ProjectView[] = [
    ...active.items,
    ...ready.items,
    ...paused.items,
  ]
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 3);

  const firstTime = recent.items.length === 0;
  const popularFields = orderCategoriesByInterests(
    topCategories,
    user.profile.interests,
  );
  const exampleScenarios = listScenarios().map((scenario) => ({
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
        title={t('greeting', { name: user.name })}
        description={t('subtitle')}
        action={
          <LinkButton href="/profile" variant="secondary">
            <span>{tAccounts('home.manageProfile')}</span>
          </LinkButton>
        }
      />

      <HomeSearchBar />

      {firstTime ? (
        <>
          <Card padding="lg" data-testid="home-first-time">
            <CardHeader>
              <h2 className="text-lg font-semibold text-ink">{t('firstTimeTitle')}</h2>
            </CardHeader>
            <CardContent className="mt-2">
              <ol className="flex flex-col gap-3">
                {[1, 2, 3].map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-control border border-line bg-page p-3 text-start"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-solid">
                      <Tech>{step}</Tech>
                    </span>
                    <span className="text-sm text-ink">
                      {t(`firstTimeStep${step}`)}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
          <ExamplesPanel
            examples={exampleScenarios}
            locale={pageLocale}
            context="home"
          />
        </>
      ) : (
        <Section
          id="home-continue"
          title={t('continueTitle')}
          description={t('continueDescription')}
          action={
            <LinkButton href="/projects" variant="secondary">
              <span>{t('allProjects')}</span>
            </LinkButton>
          }
        >
          {continueProjects.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {continueProjects.map((project) => (
                <li key={project.id} className="min-w-0">
                  <ProjectCard project={project} locale={pageLocale} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
              title={t('continueEmptyTitle')}
              text={t('continueEmptyText')}
              action={
                <LinkButton href="/projects/new" variant="action">
                  <span>{t('startProject')}</span>
                </LinkButton>
              }
            />
          )}
        </Section>
      )}

      <Section
        id="home-fields"
        title={t('fieldsTitle')}
        description={t('fieldsDescription')}
        action={
          <LinkButton href="/explore" variant="secondary">
            <span>{t('allFields')}</span>
          </LinkButton>
        }
      >
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popularFields.slice(0, 6).map((category) => (
            <li key={category.slug} className="min-w-0">
              <CategoryCard
                category={category}
                locale={pageLocale}
                highlighted={user.profile.interests.includes(category.slug)}
              />
            </li>
          ))}
        </ul>
      </Section>

      {!firstTime ? (
        <Section id="home-recent" title={t('recentTitle')}>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {recent.items.slice(0, 4).map((project) => (
              <li key={project.id} className="min-w-0">
                <ProjectCard project={project} locale={pageLocale} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <LessonsSlot
        userId={user.id}
        interests={user.profile.interests}
        locale={pageLocale}
      />

      <SkillsSlot userId={user.id} locale={pageLocale} />

      <CommunitySlot userId={user.id} locale={pageLocale} />
    </div>
  );
}
