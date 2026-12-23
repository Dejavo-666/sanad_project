// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import fs from 'node:fs';
import { eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from './client';
import { loadAcademyContent } from '../modules/academy/loader';
import { resolveProductPath } from './migrate';
import {
  auditLog,
  categories,
  manufacturerDomains,
  plans,
} from './schema';
import { loadPlanTexts, loadPlansConfig } from '../modules/plans/limits';

const localizedTextSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1),
});

const categorySeedSchema = z.array(
  z.object({
    slug: z.string().min(1),
    parentSlug: z.string().min(1).nullable(),
    icon: z.string().min(1),
    name: localizedTextSchema,
    description: localizedTextSchema,
    sort: z.number().int(),
  }),
);

const manufacturerDomainSeedSchema = z.array(
  z.object({
    domain: z.string().min(1),
    manufacturer: z.string().min(1),
  }),
);

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as unknown;
}

export async function seedDatabase(db: Db): Promise<void> {
  const categoriesPath = resolveProductPath('content', 'categories.json');
  const domainsPath = resolveProductPath(
    'content',
    'manufacturer-domains.json',
  );

  const parsedCategories = categorySeedSchema.parse(
    readJsonFile(categoriesPath),
  );
  const parsedDomains = manufacturerDomainSeedSchema.parse(
    readJsonFile(domainsPath),
  );

  const plansConfig = loadPlansConfig();
  const planTextsEn = loadPlanTexts('en');
  const planTextsAr = loadPlanTexts('ar');
  const seedPlans = plansConfig.plans.map((plan) => ({
    id: plan.id,
    name: {
      en: planTextsEn.plans[plan.id].name,
      ar: planTextsAr.plans[plan.id].name,
    },
    limits: plan.limits,
    sort: plan.sort,
  }));
  const topCategories = parsedCategories.filter((c) => c.parentSlug === null);
  const childCategories = parsedCategories.filter((c) => c.parentSlug !== null);
  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .insert(plans)
      .values(
        seedPlans.map((plan) => ({
          id: plan.id,
          name: plan.name,
          limits: plan.limits,
          sort: plan.sort,
          updatedAt: now,
        })),
      )
      .onConflictDoUpdate({
        target: plans.id,
        set: {
          name: sql`excluded.name`,
          limits: sql`excluded.limits`,
          sort: sql`excluded.sort`,
          updatedAt: now,
        },
      });

    if (topCategories.length > 0) {
      await tx
        .insert(categories)
        .values(
          topCategories.map((c) => ({
            slug: c.slug,
            parentSlug: null,
            icon: c.icon,
            name: c.name,
            description: c.description,
            sort: c.sort,
            active: true,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: categories.slug,
          set: {
            parentSlug: sql`excluded.parent_slug`,
            icon: sql`excluded.icon`,
            name: sql`excluded.name`,
            description: sql`excluded.description`,
            sort: sql`excluded.sort`,
            updatedAt: now,
          },
        });
    }

    if (childCategories.length > 0) {
      await tx
        .insert(categories)
        .values(
          childCategories.map((c) => ({
            slug: c.slug,
            parentSlug: c.parentSlug,
            icon: c.icon,
            name: c.name,
            description: c.description,
            sort: c.sort,
            active: true,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: categories.slug,
          set: {
            parentSlug: sql`excluded.parent_slug`,
            icon: sql`excluded.icon`,
            name: sql`excluded.name`,
            description: sql`excluded.description`,
            sort: sql`excluded.sort`,
            updatedAt: now,
          },
        });
    }

    // An administrator's decision is stronger than the seed list: a website they
    // removed stays removed, and one they added keeps their manufacturer name.
    const removed = new Set(
      (
        await tx
          .select({ target: auditLog.target })
          .from(auditLog)
          .where(eq(auditLog.action, 'admin.domain_removed'))
      ).map((row) => row.target),
    );
    const seedDomains = parsedDomains.filter(
      (entry) => !removed.has(`domain:${entry.domain.trim().toLowerCase()}`),
    );
    if (seedDomains.length > 0) {
      await tx
        .insert(manufacturerDomains)
        .values(
          seedDomains.map((entry) => ({
            domain: entry.domain.trim().toLowerCase(),
            manufacturer: entry.manufacturer.trim(),
          })),
        )
        .onConflictDoUpdate({
          target: manufacturerDomains.domain,
          set: {
            manufacturer: sql`excluded.manufacturer`,
          },
          setWhere: isNull(manufacturerDomains.addedBy),
        });
    }
  });

  await loadAcademyContent(db);
}
