import 'server-only';
import { asc, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { categories, manufacturerDomains } from '@/db/schema';
import { getRegionPack } from '@/modules/regions/packs';
import type { QueryContext } from './types';

export async function loadQueryContext(
  db: Db,
  country: string | null | undefined,
): Promise<QueryContext> {
  const [domainRows, categoryRows] = await Promise.all([
    db
      .select({ manufacturer: manufacturerDomains.manufacturer })
      .from(manufacturerDomains),
    db
      .select({
        slug: categories.slug,
        name: categories.name,
        description: categories.description,
      })
      .from(categories)
      .where(eq(categories.active, true))
      .orderBy(asc(categories.sort), asc(categories.slug)),
  ]);

  const manufacturers = Array.from(
    new Set(
      domainRows
        .map((row) => row.manufacturer.trim())
        .filter((name) => name.length > 0),
    ),
  );
  const pack = getRegionPack(country ?? null);

  return {
    manufacturers,
    categories: categoryRows.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description,
    })),
    localTerms: pack.localTerms.map((term) => ({
      key: term.key,
      en: term.en,
      ar: term.ar,
      local: term.local,
    })),
  };
}
