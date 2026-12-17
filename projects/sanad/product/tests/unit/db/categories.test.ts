import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { resolveProductPath } from '@/db/migrate';
import { categories, manufacturerDomains } from '@/db/schema';

type CategoryEntry = {
  slug: string;
  parentSlug: string | null;
  icon: string;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  sort: number;
};

const EXPECTED_TOP_SLUGS = [
  'automotive',
  'appliances',
  'plumbing',
  'electrical',
  'carpentry',
  'metalwork',
  'construction',
  'agriculture',
  'gardening',
  'solar',
  'electronics',
  'workshop-business',
  'sewing',
  'food',
  'landscaping',
  'home-maintenance',
] as const;

const REQUIRED_AGRICULTURE_SUBSLUGS = [
  'agriculture-crops',
  'agriculture-soil',
  'agriculture-irrigation',
  'agriculture-water-infrastructure',
  'agriculture-greenhouses',
  'agriculture-machinery',
  'agriculture-pumps',
  'agriculture-water-storage',
  'agriculture-filtration',
  'agriculture-fertigation',
  'agriculture-drainage',
  'agriculture-livestock',
  'agriculture-poultry',
  'agriculture-orchards',
  'agriculture-greenhouse-automation',
  'agriculture-hydroponics',
  'agriculture-pests-diseases',
  'agriculture-farm-planning',
  'agriculture-farm-economics',
] as const;

const REQUIRED_AUTOMOTIVE_SUBSLUGS = [
  'automotive-engine',
  'automotive-transmission',
  'automotive-brakes',
  'automotive-electrical',
  'automotive-cooling',
  'automotive-suspension',
  'automotive-tyres',
  'automotive-maintenance',
] as const;

describe('categories and manufacturer domain seed data', () => {
  it('has unique slugs, valid parents, required counts, and English + Arabic text', () => {
    const filePath = resolveProductPath('content', 'categories.json');
    const items = JSON.parse(
      fs.readFileSync(filePath, 'utf8'),
    ) as CategoryEntry[];

    const slugs = new Set<string>();
    for (const item of items) {
      expect(item.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(slugs.has(item.slug), `Duplicate slug: ${item.slug}`).toBe(false);
      slugs.add(item.slug);

      expect(item.icon).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(item.icon).not.toBe('filter');
      expect(item.name.en.trim().length).toBeGreaterThan(0);
      expect(item.name.ar.trim().length).toBeGreaterThan(0);
      expect(item.description.en.trim().length).toBeGreaterThan(0);
      expect(item.description.ar.trim().length).toBeGreaterThan(0);
    }

    const topCategories = items.filter((item) => item.parentSlug === null);
    const topSlugs = new Set(topCategories.map((item) => item.slug));
    expect(topCategories.length).toBe(16);
    for (const expectedSlug of EXPECTED_TOP_SLUGS) {
      expect(topSlugs.has(expectedSlug), `Missing top category: ${expectedSlug}`).toBe(true);
    }

    const childrenByParent = new Map<string, CategoryEntry[]>();
    for (const item of items) {
      if (item.parentSlug === null) {
        continue;
      }
      expect(
        topSlugs.has(item.parentSlug),
        `Invalid parentSlug "${item.parentSlug}" on "${item.slug}"`,
      ).toBe(true);
      const list = childrenByParent.get(item.parentSlug) ?? [];
      list.push(item);
      childrenByParent.set(item.parentSlug, list);
    }

    for (const topSlug of EXPECTED_TOP_SLUGS) {
      const children = childrenByParent.get(topSlug) ?? [];
      if (topSlug === 'agriculture') {
        expect(children.length).toBeGreaterThanOrEqual(15);
      } else {
        expect(
          children.length,
          `Subcategory count out of range for ${topSlug}`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          children.length,
          `Subcategory count out of range for ${topSlug}`,
        ).toBeLessThanOrEqual(10);
      }
    }

    for (const requiredSlug of REQUIRED_AGRICULTURE_SUBSLUGS) {
      expect(slugs.has(requiredSlug), `Missing agriculture subcategory: ${requiredSlug}`).toBe(true);
    }

    for (const requiredSlug of REQUIRED_AUTOMOTIVE_SUBSLUGS) {
      expect(slugs.has(requiredSlug), `Missing automotive subcategory: ${requiredSlug}`).toBe(true);
    }
  });

  it('loads all categories and manufacturer domains into a seeded test database', async () => {
    const db = await createTestDb();

    const fileCategories = JSON.parse(
      fs.readFileSync(
        resolveProductPath('content', 'categories.json'),
        'utf8',
      ),
    ) as CategoryEntry[];
    const fileDomains = JSON.parse(
      fs.readFileSync(
        resolveProductPath('content', 'manufacturer-domains.json'),
        'utf8',
      ),
    ) as { domain: string; manufacturer: string }[];

    const dbCategories = await db.select().from(categories);
    const dbDomains = await db.select().from(manufacturerDomains);

    expect(dbCategories.length).toBe(fileCategories.length);
    expect(dbDomains.length).toBe(fileDomains.length);
    expect(dbDomains.length).toBeGreaterThanOrEqual(35);

    const domainSet = new Set(dbDomains.map((d) => d.domain));
    expect(domainSet.has('bosch-home.com')).toBe(true);
    expect(domainSet.has('grundfos.com')).toBe(true);
    expect(domainSet.has('netafim.com')).toBe(true);
  });
});
