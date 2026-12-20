import { Award } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import {
  Badge,
  Card,
  CardContent,
  LinkButton,
  Section,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { selectTopCategories } from '@/modules/skills/rules';
import { getSkillProfile } from '@/modules/skills/service';

export type SkillsSlotProps = {
  userId: string;
  locale: LocaleCode;
};

export async function SkillsSlot({ userId, locale }: SkillsSlotProps) {
  const [t, tLevels, profile] = await Promise.all([
    getTranslations('skills.homeSlot'),
    getTranslations('skills.levels'),
    getSkillProfile(userId),
  ]);
  const top = selectTopCategories(profile.categories, 3);
  if (top.length === 0) {
    return null;
  }

  const completed = profile.experience.completedProjects;
  const days = profile.experience.daysWorked;

  return (
    <Section
      id="home-skills"
      title={t('title')}
      description={t('description')}
      action={
        <LinkButton href="/skills" variant="secondary" size="md">
          <span>{t('all')}</span>
        </LinkButton>
      }
    >
      <div data-testid="skills-slot" className="flex flex-col gap-3">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {top.map((category) => (
            <li key={category.slug} className="min-w-0">
              <Card as="article" padding="md" className="h-full">
                <CardContent className="mt-0 flex flex-col gap-2">
                  <Badge tone="primary" icon={<Award className="h-3.5 w-3.5" />}>
                    {tLevels(category.level)}
                  </Badge>
                  <h3 className="min-w-0 text-base font-semibold text-ink">
                    <Link
                      href="/skills"
                      dir="auto"
                      className="inline-flex min-h-11 items-center break-words text-ink hover:text-primary"
                    >
                      {category.name[locale]}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted">
                    {t('approvedTasksCount', {
                      count: category.approvedTasks.length,
                    })}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
        {completed > 0 || days > 0 ? (
          <p className="text-xs text-muted" dir="auto">
            {t('summary', { completed, days })}
          </p>
        ) : null}
      </div>
    </Section>
  );
}
