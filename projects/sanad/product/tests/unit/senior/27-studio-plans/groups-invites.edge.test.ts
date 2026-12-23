import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getPlanLimits } from '@/modules/plans/limits';
import {
  cancelGroupInvite,
  createGroup,
  createGroupInvite,
  getEntitlements,
  getGroupPageData,
  getGroupProgress,
  joinGroupWithCode,
  previewGroupInvite,
} from '@/modules/plans/service';
import { PLAN_LIMIT_KEYS } from '@/modules/plans/types';
import {
  INVITE_CODE_ALPHABET,
  INVITE_CODE_LENGTH,
} from '@/modules/plans/groups';
import { normalizeInviteCode } from '@/modules/plans/invites';
import { exportPlansUserData } from '@/modules/plans/user-data';
import { applyTestEnv, seedProject, seedUser } from './helpers';

describe('senior groups, invites and consent', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let now: Date;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    now = new Date('2026-12-22T10:00:00.000Z');
  });

  afterEach(() => {
    restoreEnv();
  });

  it('generates unambiguous codes, normalises email and stores only a hash', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    await createGroup(owner, { name: 'Al-Noor vocational training centre' }, { db, now });
    const invite = await createGroupInvite(
      owner,
      '  Huda.Nasser@Example.com ',
      { db, now },
    );
    expect(invite.email).toBe('huda.nasser@example.com');
    expect(invite.code).toHaveLength(INVITE_CODE_LENGTH);
    expect(invite.code).toMatch(new RegExp(`^[${INVITE_CODE_ALPHABET}]+$`));
    expect(invite.code).not.toMatch(/[IO01]/);

    const [stored] = await db
      .select()
      .from(schema.organizationInvites)
      .where(eq(schema.organizationInvites.id, invite.id));
    expect(stored?.codeHash).toHaveLength(64);
    expect(stored?.codeHash).not.toBe(invite.code);
    expect(stored?.expiresAt.toISOString()).toBe(
      new Date(now.getTime() + 14 * 86_400_000).toISOString(),
    );

    for (let index = 0; index < 20; index += 1) {
      const code = normalizeInviteCode(` ${invite.code.slice(0, 5)}-${invite.code.slice(5)} `);
      expect(code).toBe(invite.code);
    }
  });

  it('gives the same answer for a wrong person, unknown user, expired and revoked code', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    await createGroup(
      owner,
      { name: 'Al-Noor evening workshop' },
      { db, now },
    );
    const invite = await createGroupInvite(owner, 'huda@example.com', { db, now });
    const wrong = await seedUser(db);
    const strangerId = crypto.randomUUID();

    for (const [userId, code, at] of [
      [wrong, invite.code, now],
      [strangerId, invite.code, now],
      [wrong, 'ZZZZZZZZZZ', now],
      [wrong, invite.code, new Date(now.getTime() + 15 * 86_400_000)],
    ] as const) {
      await expect(previewGroupInvite(userId, code, { db, now: at })).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'invite_invalid' },
      });
    }

    await cancelGroupInvite(owner, invite.id, { db, now });
    const member = await seedUser(db, { email: 'huda@example.com' });
    await expect(
      previewGroupInvite(member, invite.code, { db, now }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'invite_invalid' },
    });
  });

  it('accepts a lower-case code with spaces only after consent, then grants the group plan', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    await createGroup(owner, { name: 'Al-Noor workshop team' }, { db, now });
    const invite = await createGroupInvite(owner, 'Omar@Example.com', { db, now });
    const member = await seedUser(db, { email: 'omar@example.com', planId: 'free' });
    const typed = ` ${invite.code.toLowerCase().slice(0, 4)}-${invite.code.toLowerCase().slice(4)} `;
    const preview = await previewGroupInvite(member, typed, { db, now });
    expect(preview.organizationName).toBe('Al-Noor workshop team');

    await expect(
      joinGroupWithCode(member, typed, { agreed: false }, { db, now }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'agreement_required' },
    });
    const [stillOpen] = await db
      .select()
      .from(schema.organizationInvites)
      .where(eq(schema.organizationInvites.id, invite.id));
    expect(stillOpen?.usedAt).toBeNull();

    const joined = await joinGroupWithCode(member, typed, { agreed: true }, { db, now });
    expect(joined.organizationId).toBe(preview.organizationId);
    const [row] = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.userId, member));
    expect(row?.agreedAt.toISOString()).toBe(now.toISOString());
    expect(row?.agreementVersion).toBe(1);
    const entitlements = await getEntitlements(member, { db });
    expect(entitlements).toMatchObject({
      planId: 'business',
      source: 'group',
      organizationId: preview.organizationId,
    });
    expect(entitlements.limits).toEqual(getPlanLimits('business'));
  });

  it('lets only one of two open invites for the same address be used when two owners compete', async () => {
    const email = 'same.person@example.com';
    const ownerA = await seedUser(db, { planId: 'business' });
    const ownerB = await seedUser(db, { planId: 'business' });
    await createGroup(ownerA, { name: 'First training centre' }, { db, now });
    await createGroup(ownerB, { name: 'Second training centre' }, { db, now });
    const inviteA = await createGroupInvite(ownerA, email, { db, now });
    const inviteB = await createGroupInvite(ownerB, email, { db, now });
    const target = await seedUser(db, { email });

    const results = await Promise.allSettled([
      joinGroupWithCode(target, inviteA.code, { agreed: true }, { db, now }),
      joinGroupWithCode(target, inviteB.code, { agreed: true }, { db, now }),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((item) => item.status === 'rejected')).toHaveLength(1);

    const memberships = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.userId, target));
    expect(memberships).toHaveLength(1);
    const invites = await db
      .select()
      .from(schema.organizationInvites)
      .where(
        eq(
          schema.organizationInvites.emailNormalized,
          email,
        ),
      );
    expect(invites.filter((row) => row.usedAt !== null)).toHaveLength(1);
    expect(invites.filter((row) => row.usedAt === null)).toHaveLength(1);
  });

  it('refuses joining a full group with limit_reached and leaves the invite unused', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    const group = await createGroup(owner, { name: 'Full workshop group' }, { db, now });
    const limit = getPlanLimits('business').members;
    for (let index = 0; index < limit - 1; index += 1) {
      const member = await seedUser(db);
      await db.insert(schema.organizationMembers).values({
        organizationId: group.id,
        userId: member,
        agreedAt: now,
        agreementVersion: 1,
        joinedAt: new Date(now.getTime() + index * 1000),
      });
    }
    const invite = await createGroupInvite(owner, 'late@example.com', { db, now });
    const overflow = await seedUser(db);
    await db.insert(schema.organizationMembers).values({
      organizationId: group.id,
      userId: overflow,
      agreedAt: now,
      agreementVersion: 1,
      joinedAt: new Date(now.getTime() + limit * 1000),
    });
    const late = await seedUser(db, { email: 'late@example.com' });

    await expect(
      joinGroupWithCode(late, invite.code, { agreed: true }, { db, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'members', limit, resetsAt: null },
    });
    const [stillOpen] = await db
      .select()
      .from(schema.organizationInvites)
      .where(eq(schema.organizationInvites.id, invite.id));
    expect(stillOpen?.usedAt).toBeNull();
  });

  it('refuses owners joining another group and members joining a second group', async () => {
    const ownerA = await seedUser(db, { planId: 'business', email: 'owner-a@example.com' });
    const ownerB = await seedUser(db, { planId: 'business', email: 'owner-b@example.com' });
    await createGroup(ownerA, { name: 'Group A' }, { db, now });
    await createGroup(ownerB, { name: 'Group B' }, { db, now });
    const inviteForOwnerA = await createGroupInvite(ownerB, 'owner-a@example.com', {
      db,
      now,
    });
    await expect(
      joinGroupWithCode(ownerA, inviteForOwnerA.code, { agreed: true }, { db, now }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409, details: { detail: 'owner_cannot_join' } });

    const member = await seedUser(db, { email: 'member@example.com' });
    const inviteA = await createGroupInvite(ownerA, 'member@example.com', { db, now });
    await joinGroupWithCode(member, inviteA.code, { agreed: true }, { db, now });
    const inviteB = await createGroupInvite(ownerB, 'member@example.com', { db, now });
    await expect(
      joinGroupWithCode(member, inviteB.code, { agreed: true }, { db, now }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'already_in_group' },
    });
  });

  it('returns only consented progress fields and hides private project and email data', async () => {
    const owner = await seedUser(db, { planId: 'business', email: 'owner-progress@example.com' });
    const group = await createGroup(owner, { name: 'Al-Noor vocational training centre' }, { db, now });
    const member = await seedUser(db, {
      email: 'layla.private@example.com',
      name: 'Layla Mansour',
    });
    const invite = await createGroupInvite(owner, 'layla.private@example.com', { db, now });
    await joinGroupWithCode(member, invite.code, { agreed: true }, { db, now });
    await db.insert(schema.communityProfiles).values({
      userId: member,
      handle: 'layla-mansour-progress',
      displayName: 'Layla M.',
      visibility: 'everyone',
    });
    await seedProject(db, member, { title: 'PRIVATE_BOILER_PROJECT_TITLE' });

    const progress = await getGroupProgress(owner, { db });
    expect(progress).toEqual({
      organizationId: group.id,
      name: 'Al-Noor vocational training centre',
      members: [
        {
          id: member,
          displayName: 'Layla M.',
          finishedCourses: [],
          approvedPracticalTasks: [],
        },
      ],
    });
    const raw = JSON.stringify(progress);
    expect(raw).not.toContain('layla.private@example.com');
    expect(raw).not.toContain('PRIVATE_BOILER_PROJECT_TITLE');
    const page = await getGroupPageData(member, { db, now });
    expect(page.role).toBe('member');
    expect(page.members).toEqual([]);
    expect(page.invites).toEqual([]);
  });

  it('gives a group member the higher limit for each metric and falls back after a downgrade', async () => {
    const owner = await seedUser(db, { planId: 'farm' });
    const member = await seedUser(db, { planId: 'premium' });
    const group = await createGroup(owner, { name: 'Al-Noor farm team' }, { db, now });
    await db.insert(schema.organizationMembers).values({
      organizationId: group.id,
      userId: member,
      agreedAt: now,
      agreementVersion: 1,
      joinedAt: now,
    });
    const own = getPlanLimits('premium');
    const groupLimits = getPlanLimits('farm');
    const expected = Object.fromEntries(
      PLAN_LIMIT_KEYS.map((key) => [key, Math.max(own[key], groupLimits[key])]),
    );
    const entitlements = await getEntitlements(member, { db });
    expect(entitlements.source).toBe('group');
    expect(entitlements.planId).toBe('farm');
    expect(entitlements.limits).toEqual(expected);

    await db
      .update(schema.userProfiles)
      .set({ planId: 'free' })
      .where(eq(schema.userProfiles.userId, owner));
    const fallen = await getEntitlements(member, { db });
    expect(fallen.source).toBe('own');
    expect(fallen.planId).toBe('premium');
    expect(fallen.limits).toEqual(own);
  });

  it('exports own use, charges and invites without the invite code hash', async () => {
    const owner = await seedUser(db, { planId: 'business', email: 'export-owner@example.com' });
    await createGroup(owner, { name: 'Al-Noor export group' }, { db, now });
    const invite = await createGroupInvite(owner, 'invited@example.com', { db, now });
    const [stored] = await db
      .select()
      .from(schema.organizationInvites)
      .where(eq(schema.organizationInvites.id, invite.id));
    await db.insert(schema.usageCharges).values({
      id: crypto.randomUUID(),
      userId: owner,
      metric: 'guides',
      period: '2026-12',
      amount: 1,
      jobId: 'export-job',
      status: 'charged',
      createdAt: now,
    });

    const exported = await exportPlansUserData(owner, db);
    const raw = JSON.stringify(exported);
    expect(raw).not.toContain(invite.code);
    if (stored?.codeHash) {
      expect(raw).not.toContain(stored.codeHash);
    }
    const data = exported as {
      groupMembership: unknown;
      ownedGroups: Array<{ name: string }>;
      invites: Array<{ email: string }>;
      usageCharges: Array<{ jobId: string }>;
      usage: Array<{ metric: string }>;
    };
    expect(data.groupMembership).toBeNull();
    expect(data.ownedGroups).toEqual([{ id: expect.any(String), name: 'Al-Noor export group' }]);
    expect(data.invites.map((item) => item.email)).toEqual(['invited@example.com']);
    expect(data.usageCharges.map((item) => item.jobId)).toEqual(['export-job']);
    expect(data.usage.map((item) => item.metric)).toContain('guides');
  });

  it('limits join attempts to ten an hour per person', async () => {
    const user = await seedUser(db);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await expect(
        previewGroupInvite(user, 'ZZZZZZZZZZ', { db, now }),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }
    await expect(
      previewGroupInvite(user, 'ZZZZZZZZZZ', { db, now }),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });
  });

  it('validates group names and does not accept a second group for the same owner', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    await expect(
      createGroup(owner, { name: '   ' }, { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      createGroup(owner, { name: 'x'.repeat(81) }, { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    const created = await createGroup(
      owner,
      { name: '  Al-Noor   evening workshop  ' },
      { db, now },
    );
    expect(created.name).toBe('Al-Noor evening workshop');
    await expect(
      createGroup(owner, { name: 'Another group' }, { db, now }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'already_have_group' },
    });
  });
});
