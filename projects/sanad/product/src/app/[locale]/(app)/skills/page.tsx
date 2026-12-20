import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Card,
  LinkButton,
  PageHeader,
  Section,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { SkillCategoryCard } from '@/modules/skills/components/SkillCategoryCard';
import { getSkillProfile } from '@/modules/skills/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type SkillsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SkillsPage({ params }: SkillsPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const [t, profile] = await Promise.all([
    getTranslations('skills'),
    getSkillProfile(user.id),
  ]);

  return (
    <div className="flex flex-col gap-8" data-testid="skills-page">
      <PageHeader
        eyebrow={t('page.eyebrow')}
        title={t('page.title')}
        description={t('page.description')}
        action={
          <LinkButton href="/skills/record" variant="secondary" size="md">
            <span>{t('page.recordLink')}</span>
          </LinkButton>
        }
      />

      <Card padding="lg" data-testid="skills-experience">
        <h2 className="text-lg font-semibold text-ink">
          {t('page.experienceTitle')}
        </h2>
        <div className="mt-3 flex flex-col gap-1 text-sm text-ink">
          <p dir="auto">
            {t('page.completedProjects', {
              count: profile.experience.completedProjects,
            })}
          </p>
          <p dir="auto">
            {t('page.solvedProjects', {
              count: profile.experience.solvedProjects,
            })}
          </p>
          <p dir="auto">
            {t('page.daysWorked', {
              count: profile.experience.daysWorked,
            })}
          </p>
        </div>
      </Card>

      <Section
        id="skills-categories"
        title={t('page.categoriesTitle')}
        description={t('page.categoriesDescription')}
      >
        <div className="flex flex-col gap-4">
          {profile.categories.map((category) => (
            <SkillCategoryCard
              key={category.slug}
              category={category}
              locale={pageLocale}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
