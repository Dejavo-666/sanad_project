import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createProject } from '@/modules/projects/service';
import {
  createGroup,
  createGroupInvite,
  deleteGroup,
  getEntitlements,
  getGroupPageData,
  getGroupProgress,
  joinGroupWithCode,
  leaveGroup,
  previewGroupInvite,
} from '@/modules/plans/service';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-studio-groups-test-secret-0123456789';

async function seedUser(
  db: Db,
  email: string,
  name = 'Group User',
  planId: 'free' | 'premium' | 'business' | 'farm' | 'school' = 'free',
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name,
    email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'user',
    country: 'JO',
    locale: 'en',
    planId,
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

describe('plans groups, invites and member consent', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };
  let db: Db;
  let owner: string;
  let now: Date;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
    db = await createTestDb();
    owner = await seedUser(db, 'owner@example.com', 'Noor Al-Noor', 'business');
    now = new Date('2026-12-22T09:00:00.000Z');
  });

  afterEach(() => {
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('invites by email without revealing an account, and accepts the code only for that address', async () => {
    const group = await createGroup(
      owner,
      { name: 'Al-Noor vocational training centre' },
      { db, now },
    );
    const invite = await createGroupInvite(
      owner,
      'Huda.Nasser@Example.com',
      { db, now },
    );
    expect(invite.code).toHaveLength(10);
    expect(invite.email).toBe('huda.nasser@example.com');
    const [stored] = await db
      .select()
      .from(schema.organizationInvites)
      .where(eq(schema.organizationInvites.id, invite.id));
    expect(stored?.emailNormalized).toBe('huda.nasser@example.com');
    expect(stored?.codeHash).not.toBe(invite.code);
    expect(stored?.codeHash).toHaveLength(64);

    const wrongPerson = await seedUser(db, 'other.person@example.com', 'Omar Salem');
    await expect(
      previewGroupInvite(wrongPerson, invite.code, { db, now }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'invite_invalid' } });
    await expect(
      joinGroupWithCode(wrongPerson, invite.code, { agreed: true }, { db, now }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'invite_invalid' } });

    const member = await seedUser(db, 'huda.nasser@example.com', 'Huda Nasser');
    const preview = await previewGroupInvite(member, invite.code, { db, now });
    expect(preview.organizationName).toBe('Al-Noor vocational training centre');
    expect(preview.organizationId).toBe(group.id);

    await expect(
      joinGroupWithCode(member, invite.code, { agreed: false }, { db, now }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'agreement_required' } });

    const joined = await joinGroupWithCode(
      member,
      invite.code,
      { agreed: true },
      { db, now },
    );
    expect(joined.organizationId).toBe(group.id);

    const [memberRow] = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.userId, member));
    expect(memberRow?.agreedAt).toBeInstanceOf(Date);
    expect(memberRow?.agreementVersion).toBe(1);

    await expect(
      joinGroupWithCode(member, invite.code, { agreed: true }, { db, now }),
    ).rejects.toMatchObject({ status: 400 });
    const entitlements = await getEntitlements(member, { db });
    expect(entitlements.source).toBe('group');
    expect(entitlements.planId).toBe('business');
  });

  it('refuses an expired invite and lets only one of two people with the same address use a code', async () => {
    await createGroup(owner, { name: 'Al-Noor evening workshop' }, { db, now });
    const expired = await createGroupInvite(
      owner,
      'late@example.com',
      { db, now },
    );
    const lateUser = await seedUser(db, 'late@example.com', 'Late Learner');
    const later = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    await expect(
      previewGroupInvite(lateUser, expired.code, { db, now: later }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'invite_invalid' } });

    const shared = await createGroupInvite(
      owner,
      'same@example.com',
      { db, now },
    );
    const first = await seedUser(db, 'Same@Example.com', 'First Twin');
    const second = await seedUser(db, 'same@example.com', 'Second Twin');
    const results = await Promise.allSettled([
      joinGroupWithCode(first, shared.code, { agreed: true }, { db, now }),
      joinGroupWithCode(second, shared.code, { agreed: true }, { db, now }),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((item) => item.status === 'rejected')).toHaveLength(1);
    const memberRows = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.organizationId, (
        await db
          .select({ id: schema.organizations.id })
          .from(schema.organizations)
          .where(eq(schema.organizations.ownerId, owner))
          .limit(1)
      )[0]!.id));
    expect(memberRows).toHaveLength(1);
  });

  it('shows the owner only names and finished work, never member emails', async () => {
    const group = await createGroup(
      owner,
      { name: 'Al-Noor vocational training centre' },
      { db, now },
    );
    const invite = await createGroupInvite(
      owner,
      'layla.mansour@example.com',
      { db, now },
    );
    const member = await seedUser(
      db,
      'layla.mansour@example.com',
      'Layla Mansour',
    );
    await joinGroupWithCode(member, invite.code, { agreed: true }, { db, now });

    const progress = await getGroupProgress(owner, { db });
    expect(progress).toEqual({
      organizationId: group.id,
      name: 'Al-Noor vocational training centre',
      members: [
        {
          id: member,
          displayName: 'Layla Mansour',
          finishedCourses: [],
          approvedPracticalTasks: [],
        },
      ],
    });
    expect(Object.keys(progress!.members[0]!).sort()).toEqual([
      'approvedPracticalTasks',
      'displayName',
      'finishedCourses',
      'id',
    ]);
    expect(JSON.stringify(progress)).not.toContain('layla.mansour@example.com');

    const page = await getGroupPageData(owner, { db, now });
    expect(page.role).toBe('owner');
    expect(page.members).toHaveLength(1);
    expect(page.invites).toEqual([]);
  });

  it('stops group access at once when a member leaves or is removed, and keeps their work', async () => {
    const group = await createGroup(
      owner,
      { name: 'Al-Noor evening workshop' },
      { db, now },
    );
    const memberInvite = await createGroupInvite(
      owner,
      'rana@example.com',
      { db, now },
    );
    const member = await seedUser(db, 'rana@example.com', 'Rana Ahmad');
    await joinGroupWithCode(member, memberInvite.code, { agreed: true }, { db, now });
    const project = await createProject(
      member,
      {
        title: 'Fix the kitchen tap',
        goal: 'The hot tap drips after the washer was replaced.',
        kind: 'repair',
        categorySlug: 'plumbing',
      },
      { db },
    );

    const left = await leaveGroup(member, { db });
    expect(left.left).toBe(true);
    const afterLeave = await getEntitlements(member, { db });
    expect(afterLeave.source).toBe('own');
    expect(afterLeave.planId).toBe('free');
    expect((await getGroupProgress(owner, { db }))?.members).toEqual([]);
    const [projectStillThere] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, project.id));
    expect(projectStillThere?.title).toBe('Fix the kitchen tap');

    const secondInvite = await createGroupInvite(
      owner,
      'omar@example.com',
      { db, now },
    );
    const secondMember = await seedUser(db, 'omar@example.com', 'Omar Salem');
    await joinGroupWithCode(
      secondMember,
      secondInvite.code,
      { agreed: true },
      { db, now },
    );
    const deleted = await deleteGroup(owner, { db });
    expect(deleted.deleted).toBe(true);
    expect((await getEntitlements(secondMember, { db })).source).toBe('own');
    const [remainingOrg] = await db
      .select()
      .from(schema.organizations)
      .where(eq(schema.organizations.id, group.id));
    expect(remainingOrg).toBeUndefined();
  });

  it('keeps the first members under the group plan after a downgrade and refuses new invites', async () => {
    const schoolOwner = await seedUser(
      db,
      'school.owner@example.com',
      'School Owner',
      'school',
    );
    const group = await createGroup(
      schoolOwner,
      { name: 'Al-Noor vocational college' },
      { db, now },
    );
    const memberIds: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      const id = await seedUser(
        db,
        `learner-${index}@example.com`,
        `Learner ${index + 1}`,
      );
      memberIds.push(id);
      await db.insert(schema.organizationMembers).values({
        organizationId: group.id,
        userId: id,
        agreedAt: now,
        agreementVersion: 1,
        joinedAt: new Date(now.getTime() + index * 60_000),
      });
    }
    await db
      .update(schema.userProfiles)
      .set({ planId: 'business' })
      .where(eq(schema.userProfiles.userId, schoolOwner));

    const early = await getEntitlements(memberIds[0]!, { db });
    expect(early.source).toBe('group');
    expect(early.planId).toBe('business');
    const late = await getEntitlements(memberIds[11]!, { db });
    expect(late.source).toBe('own');
    expect(late.planId).toBe('free');
    const members = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.organizationId, group.id));
    expect(members).toHaveLength(12);

    await expect(
      createGroupInvite(schoolOwner, 'new.learner@example.com', { db, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'members' },
    });
  });
});
