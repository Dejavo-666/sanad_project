import { ChevronRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Card, CardContent, LinkButton } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import type { CategoryView } from '../service';

export type CategoryCardProps = {
  category: CategoryView;
  locale: LocaleCode;
  highlighted?: boolean;
};

export async function CategoryCard({
  category,
  locale,
  highlighted = false,
}: CategoryCardProps) {
  const t = await getTranslations('explore');

  return (
    <Card
      as="article"
      padding="md"
      className="flex h-full flex-col justify-between gap-4"
      data-category-slug={category.slug}
    >
      <CardContent className="mt-0">
        <h3 className="text-lg font-semibold text-ink">
          <Link
            href={`/explore/${category.slug}`}
            className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
          >
            <span className="break-words">{category.name[locale]}</span>
          </Link>
        </h3>
        <p className="mt-1.5 max-w-[46ch] text-sm text-muted">
          {category.description[locale]}
        </p>
        {highlighted ? (
          <p className="mt-2 text-xs font-medium text-primary">{t('inYourInterests')}</p>
        ) : null}
      </CardContent>

      <div className="mt-0">
        <LinkButton
          href={`/explore/${category.slug}`}
          variant="secondary"
          size="md"
        >
          <span>{t('openField')}</span>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 rtl:-scale-x-100"
          />
        </LinkButton>
      </div>
    </Card>
  );
}
