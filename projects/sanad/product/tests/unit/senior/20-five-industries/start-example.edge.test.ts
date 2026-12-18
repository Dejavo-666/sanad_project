import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { listScenarios, requireScenario, startExample } from '@/modules/examples/service';
import {
  deleteProject,
  getProject,
  listProjects,
} from '@/modules/projects/service';
import { seedUser } from './helpers';

describe('senior startExample edge cases', () => {
  it('starts every launch example as a real draft project in both languages', async () => {
    const db = await createTestDb();
    const userEn = await seedUser(db, 'en');
    const userAr = await seedUser(db, 'ar');
    for (const scenario of listScenarios()) {
      const enProject = await startExample(userEn, scenario.id, { db });
      expect(enProject.title, scenario.id).toBe(scenario.title.en);
      expect(enProject.goal, scenario.id).toBe(scenario.description.en);
      expect(enProject.categorySlug, scenario.id).toBe(scenario.category);
      expect(enProject.kind, scenario.id).toBe(scenario.kind);
      expect(enProject.status, scenario.id).toBe('draft');
      expect(enProject.category?.slug, scenario.id).toBe(scenario.category);

      const arProject = await startExample(
        userAr,
        ` ${scenario.id.toUpperCase()} `,
        { db },
      );
      expect(arProject.title, scenario.id).toBe(scenario.title.ar);
      expect(arProject.goal, scenario.id).toBe(scenario.description.ar);
      expect(arProject.categorySlug, scenario.id).toBe(scenario.category);
      expect(arProject.kind, scenario.id).toBe(scenario.kind);
      expect(arProject.status, scenario.id).toBe('draft');
    }
  });

  it('uses the profile locale by default, falls back to English and accepts an explicit override', async () => {
    const db = await createTestDb();
    const car = requireScenario('car');
    const userAr = await seedUser(db, 'ar');
    const userWithoutProfile = await seedUser(db, 'en', false);

    const fromProfile = await startExample(userAr, 'car', { db });
    expect(fromProfile.title).toBe(car.title.ar);
    expect(fromProfile.goal).toBe(car.description.ar);

    const overrideToEn = await startExample(userAr, 'car', { db, locale: 'en' });
    expect(overrideToEn.title).toBe(car.title.en);
    expect(overrideToEn.goal).toBe(car.description.en);

    const fallback = await startExample(userWithoutProfile, 'car', { db });
    expect(fallback.title).toBe(car.title.en);

    const overrideToAr = await startExample(userWithoutProfile, 'car', {
      db,
      locale: 'ar',
    });
    expect(overrideToAr.title).toBe(car.title.ar);
  });

  it('rejects unknown, blank and non-string keys without creating a project', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    await expect(startExample(userId, 'unknown', { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(startExample(userId, '   ', { db })).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
    });
    await expect(
      startExample(userId, 123 as unknown as string, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    const listed = await listProjects(userId, {}, { db });
    expect(listed.items).toEqual([]);
  });

  it('does not expose, list or delete one user example project from another user', async () => {
    const db = await createTestDb();
    const owner = await seedUser(db, 'en');
    const other = await seedUser(db, 'ar');
    const project = await startExample(owner, 'plumbing', { db });

    await expect(getProject(other, project.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    const otherList = await listProjects(other, {}, { db });
    expect(otherList.items.map((item) => item.id)).not.toContain(project.id);
    await expect(
      deleteProject(other, project.id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    const stillThere = await getProject(owner, project.id, { db });
    expect(stillThere.id).toBe(project.id);
  });

  it('creates separate projects for repeated startExample calls', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    const first = await startExample(userId, 'appliance', { db });
    const second = await startExample(userId, 'appliance', { db });
    expect(second.id).not.toBe(first.id);
    const listed = await listProjects(userId, {}, { db });
    expect(listed.items.map((item) => item.id)).toEqual(
      expect.arrayContaining([first.id, second.id]),
    );
  });
});
