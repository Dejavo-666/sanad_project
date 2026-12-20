import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { LocaleCode } from '@/db/schema';
import type { MissingRequirement } from '../types';

export type MissingRequirementsListProps = {
  items: readonly MissingRequirement[];
  locale: LocaleCode;
};

export async function MissingRequirementsList({
  items,
  locale,
}: MissingRequirementsListProps) {
  const t = await getTranslations('skills.missing');
  if (items.length === 0) return null;

  return (
    <ul className="flex flex-col gap-2" data-testid="missing-list">
      {items.map((item, index) => {
        const category = item.categoryName[locale];
        let text = '';
        if (item.key === 'level') {
          text = t('level', { level: item.level ?? 1, category });
        } else if (item.key === 'module') {
          text = t('module', {
            module: item.moduleTitle?.[locale] ?? item.moduleSlug ?? '',
          });
        } else if (item.key === 'module_not_written') {
          text = t('moduleNotWritten', {
            module: item.moduleTitle?.[locale] ?? item.moduleSlug ?? '',
          });
        } else if (item.key === 'finish_lessons') {
          text = t('finishLesson', { count: item.count ?? 1, category });
        } else if (item.key === 'start_project') {
          text = t('startProject', { count: item.count ?? 1, category });
        } else if (item.key === 'complete_project') {
          text = t('completeProject', { count: item.count ?? 1, category });
        } else if (item.key === 'solved_project') {
          text = t('solvedProject', { count: item.count ?? 1, category });
        } else if (item.key === 'approved_practical') {
          text = t('approvedPractical', { count: item.count ?? 1, category });
        } else if (item.key === 'practical_level2') {
          text = t('practicalLevel2', { category });
        } else if (item.key === 'reviewers') {
          text = t('reviewers', { count: item.count ?? 1, category });
        }
        return (
          <li key={`${item.key}-${item.href}-${index}`} className="min-w-0">
            <Link
              href={item.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-medium text-primary hover:underline"
            >
              <span dir="auto" className="break-words">
                {text}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rtl:-scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
