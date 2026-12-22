import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import { practicalHrefForCategory } from '@/modules/skills/profile-missing';
import { getSkillProfile, withdrawSubmission } from '@/modules/skills/service';
import {
  seedApprovedSubmission,
  seedSkillsUser,
  tasksForField,
} from './helpers';

const AUTOMOTIVE = 'automotive';

describe('senior practical next-step links and approved profile facts', () => {
  let db: Db;

  beforeAll(async () => {
    db = await createTestDb();
  });

  it('chooses an unapproved task and a level 2 task for practical links', () => {
    const definitions = listPracticalDefinitions().filter(
      (entry) => entry.field === 'automotive',
    );
    const first = definitions[0]!;
    const second = definitions[1]!;
    const level2 = definitions.find((entry) => entry.level >= 2)!;
    const ctx = {
      categorySlug: 'automotive',
      fieldHref: '/academy/automotive',
      approvedTaskIds: new Set([first.id]),
    };
    expect(practicalHrefForCategory(ctx)).toBe(
      `/skills/record?task=${encodeURIComponent(second.id)}`,
    );
    expect(practicalHrefForCategory(ctx, { minLevel: 2 })).toBe(
      `/skills/record?task=${encodeURIComponent(level2.id)}`,
    );
    expect(practicalHrefForCategory(ctx, { taskId: first.id })).toBe(
      `/skills/record?task=${encodeURIComponent(first.id)}`,
    );
    // A field with no practicals yet falls back to its academy page. Real fields gain
    // practicals as their lessons are written, so pick one that has none.
    const fieldsWithPracticals = new Set(listPracticalDefinitions().map((entry) => entry.field));
    const emptyField = ['carpentry', 'painting', 'masonry', 'hvac', 'example-empty-field'].find(
      (field) => !fieldsWithPracticals.has(field),
    )!;
    expect(
      practicalHrefForCategory({
        categorySlug: emptyField,
        fieldHref: `/academy/${emptyField}`,
        approvedTaskIds: new Set<string>(),
      }),
    ).toBe(`/academy/${emptyField}`);
  });

  it('keeps the profile approved task and withdrawal facts consistent', async () => {
    const user = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const task = tasksForField(AUTOMOTIVE)[0]!;
    const submissionId = await seedApprovedSubmission(
      db,
      user.id,
      task.id,
      reviewer.id,
    );
    const profile = await getSkillProfile(user.id, { db });
    const automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.approvedTasks).toHaveLength(1);
    expect(automotive.approvedTasks[0]?.submissionId).toBe(submissionId);
    expect(automotive.approvedTasks[0]?.title.en).toBe(task.title.en);
    expect(automotive.approvedTasks[0]?.publicCode).toMatch(
      /^[A-HJ-KM-NP-Z2-9]{12}$/,
    );

    await withdrawSubmission(
      reviewer.id,
      submissionId,
      { reason: 'The photos were of another vehicle from a stock photo site.' },
      { db },
    );
    const after = await getSkillProfile(user.id, { db });
    const afterAutomotive = after.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(afterAutomotive.approvedTasks).toHaveLength(0);
    expect(
      after.achievements.find(
        (entry) => entry.kind === 'practical' && entry.refId === submissionId,
      )?.revokedAt,
    ).not.toBeNull();
  });
});
