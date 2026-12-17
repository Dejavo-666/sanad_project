import 'server-only';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { categories, type LocalizedText } from '@/db/schema';

export type CategoryView = {
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
  sort: number;
};

export type CategoryDetailView = {
  category: CategoryView;
  children: CategoryView[];
};

const CATEGORY_COLUMNS = {
  slug: categories.slug,
  icon: categories.icon,
  name: categories.name,
  description: categories.description,
  sort: categories.sort,
} as const;

export async function listTopCategories(
  dbOverride?: Db,
): Promise<CategoryView[]> {
  const db = dbOverride ?? (await getDb());
  return db
    .select(CATEGORY_COLUMNS)
    .from(categories)
    .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
    .orderBy(asc(categories.sort), asc(categories.slug));
}

/**
 * Popular-fields ordering: the user's interests first, then the catalogue
 * order. Used by the home screen.
 */
export function orderCategoriesByInterests(
  list: readonly CategoryView[],
  interests: readonly string[],
): CategoryView[] {
  const interestSet = new Set(interests);
  return [...list].sort((a, b) => {
    const aInterest = interestSet.has(a.slug) ? 0 : 1;
    const bInterest = interestSet.has(b.slug) ? 0 : 1;
    if (aInterest !== bInterest) {
      return aInterest - bInterest;
    }
    if (a.sort !== b.sort) {
      return a.sort - b.sort;
    }
    return a.slug.localeCompare(b.slug);
  });
}

export async function getCategoryDetail(
  slug: string,
  dbOverride?: Db,
): Promise<CategoryDetailView | null> {
  const db = dbOverride ?? (await getDb());

  const [category] = await db
    .select(CATEGORY_COLUMNS)
    .from(categories)
    .where(and(eq(categories.slug, slug), eq(categories.active, true)))
    .limit(1);

  if (!category) {
    return null;
  }

  const children = await db
    .select(CATEGORY_COLUMNS)
    .from(categories)
    .where(
      and(
        eq(categories.parentSlug, slug),
        eq(categories.active, true),
      ),
    )
    .orderBy(asc(categories.sort), asc(categories.slug));

  return { category, children };
}
