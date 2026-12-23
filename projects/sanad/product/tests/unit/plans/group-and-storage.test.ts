import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { createGroup, createGroupInvite, joinGroupWithCode } from '@/modules/plans/service';
import { limitFromUsage } from '@/modules/plans/limit-error';
import { formatStorage } from '@/modules/plans/components/format';
import { liveUsed } from '@/modules/plans/usage';
import type { Storage } from '@/server/storage';
import { applyTestEnv, seedUser } from '../senior/27-studio-plans/helpers';

describe('one group for each person, and storage counted once', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  const now = new Date('2026-12-23T10:00:00.000Z');

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
  });

  afterEach(() => restoreEnv());

  it('refuses a new group from somebody who is a member of another one', async () => {
    const owner = await seedUser(db, { planId: 'business' });
    const member = await seedUser(db, { planId: 'business', email: 'huda@example.com' });
    await createGroup(owner, { name: 'Al-Noor workshop' }, { db, now });
    const invite = await createGroupInvite(owner, 'huda@example.com', { db, now });
    await joinGroupWithCode(member, invite.code, { agreed: true }, { db, now });
    await expect(createGroup(member, { name: 'Second' }, { db, now })).rejects.toMatchObject({
      status: 409,
      details: { detail: 'already_in_group' },
    });
  });

  it('lets a person into one group only when two codes are used at once', async () => {
    const codes: string[] = [];
    const member = await seedUser(db, { email: 'huda@example.com' });
    for (const name of ['First workshop', 'Second workshop']) {
      const owner = await seedUser(db, { planId: 'business' });
      await createGroup(owner, { name }, { db, now });
      codes.push((await createGroupInvite(owner, 'huda@example.com', { db, now })).code);
    }
    const results = await Promise.allSettled(
      codes.map((code) => joinGroupWithCode(member, code, { agreed: true }, { db, now })),
    );
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    const memberships = await db
      .select()
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.userId, member));
    expect(memberships).toHaveLength(1);
    const used = (await db.select().from(schema.organizationInvites)).filter((row) => row.usedAt);
    expect(used).toHaveLength(1);
  });

  it('asks the storage for the size and leaves out the document being stored again', async () => {
    const owner = await seedUser(db);
    const ids = [crypto.randomUUID(), crypto.randomUUID()];
    for (const id of ids) {
      await db.insert(schema.documents).values({
        id,
        ownerId: owner,
        title: 'Service manual',
        storageKey: `documents/${id}.pdf`,
      } as typeof schema.documents.$inferInsert);
    }
    const get = vi.fn(async () => Buffer.alloc(0));
    const storage = { size: async () => 500, get } as unknown as Storage;
    expect(await liveUsed(db, owner, 'storage', { storage })).toBe(1000);
    expect(await liveUsed(db, owner, 'storage', { storage, exceptDocumentId: ids[0] })).toBe(500);
    expect(get).not.toHaveBeenCalled();
  });

  it('writes the size of a plan the same way everywhere', () => {
    const MB = 1024 * 1024;
    expect(formatStorage(1000 * MB, 'en')).toMatch(/^1\sGB$/);
    expect(formatStorage(300 * MB, 'en')).toMatch(/^300\sMB$/);
  });

  it('shows the numbers of the limit that was met, not of another one', () => {
    const usage = [
      { metric: 'documents', limit: 5, used: 2, resetsAt: null },
      { metric: 'storage', limit: 300, used: 299, resetsAt: null },
    ];
    expect(limitFromUsage({ usage }, 'storage')).toMatchObject({ metric: 'storage', used: 299 });
    expect(limitFromUsage({ usage }, 'documents')).toMatchObject({ metric: 'documents', used: 2 });
    expect(limitFromUsage({ usage: [] }, 'storage')).toBeNull();
    expect(limitFromUsage(null, 'storage')).toBeNull();
  });
});
