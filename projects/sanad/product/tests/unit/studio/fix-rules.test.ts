import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  editSharedFix,
  restoreSharedFix,
  runFixEditableChecks,
  setSharedFixAction,
} from '@/modules/studio/fixes-admin';
import { loadGuideFixture } from '../assistant/helpers';
import { applyTestEnv, insertSharedFix, seedUser } from '../senior/27-studio-plans/helpers';

describe('rules for changing a shared fix', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: string;
  let author: string;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    reviewer = await seedUser(db, { role: 'reviewer' });
    author = await seedUser(db);
  });

  afterEach(() => restoreEnv());

  function edited(text: string) {
    const content = loadGuideFixture('plumbing.en.json');
    content.overview.howItWorks = text;
    return content;
  }

  it('refuses an edit or a restore made from an older version', async () => {
    const fixId = await insertSharedFix(db, author, loadGuideFixture('plumbing.en.json'));
    await editSharedFix(
      reviewer,
      fixId,
      { content: edited('Close the water, then fit the cartridge.'), expectedVersion: 1 },
      { db },
    );
    const conflict = { status: 409, details: { detail: 'fix_changed' } };
    await expect(
      editSharedFix(
        reviewer,
        fixId,
        { content: edited('Fit the cartridge by hand.'), expectedVersion: 1 },
        { db },
      ),
    ).rejects.toMatchObject(conflict);
    await expect(
      restoreSharedFix(reviewer, fixId, 1, { db, expectedVersion: 1 }),
    ).rejects.toMatchObject(conflict);
    const [row] = await db
      .select({ version: schema.fixLibrary.version })
      .from(schema.fixLibrary)
      .where(eq(schema.fixLibrary.id, fixId));
    expect(row?.version).toBe(2);
  });

  it('brings back a version whose number was edited away, and nothing private', async () => {
    const first = edited('Fit the cartridge by hand.');
    first.finalCheck.expected = ['The nut is tightened to 12 N·m and nothing drips.'];
    const fixId = await insertSharedFix(db, author, first);
    const second = structuredClone(first);
    second.finalCheck.expected = ['Nothing drips.'];
    await editSharedFix(reviewer, fixId, { content: second, expectedVersion: 1 }, { db });
    const back = await restoreSharedFix(reviewer, fixId, 1, { db, expectedVersion: 2 });
    expect(back.version).toBe(3);
    expect(back.content.finalCheck.expected).toEqual(first.finalCheck.expected);

    const withPhone = structuredClone(first);
    withPhone.finalCheck.expected = ['Call Omar on 0791234567 when nothing drips.'];
    await db
      .update(schema.fixLibraryVersions)
      .set({ content: withPhone as never })
      .where(eq(schema.fixLibraryVersions.version, 1));
    await expect(
      restoreSharedFix(reviewer, fixId, 1, { db, expectedVersion: 3 }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'fix_check_failed' } });
  });

  it('leaves the decision to the moderation page while a case is waiting there', async () => {
    const fixId = await insertSharedFix(db, author, loadGuideFixture('plumbing.en.json'), {
      status: 'hidden',
    });
    await db.insert(schema.moderationCases).values({
      id: crypto.randomUUID(),
      targetType: 'fix',
      targetId: fixId,
      version: 1,
      authorId: author,
      status: 'waiting',
      trigger: 'reports',
    });
    await expect(setSharedFixAction(reviewer, fixId, 'approve', { db })).rejects.toMatchObject({
      status: 409,
      details: { detail: 'open_case' },
    });
    const [row] = await db
      .select({ status: schema.fixLibrary.status })
      .from(schema.fixLibrary)
      .where(eq(schema.fixLibrary.id, fixId));
    expect(row?.status).toBe('hidden');
  });

  it('keeps a number that already stood in the text and refuses a new one', () => {
    const before = loadGuideFixture('plumbing.en.json');
    before.finalCheck.expected = ['The nut is tightened to 12 N·m and nothing drips.'];
    const reworded = structuredClone(before);
    reworded.finalCheck.expected = ['Nothing drips and the nut is tightened to 12 N·m.'];
    const claims = (after: typeof before) =>
      runFixEditableChecks(before, after, 'caution').filter((issue) => issue.code === 'claims');
    expect(claims(reworded)).toEqual([]);
    const changed = structuredClone(before);
    changed.finalCheck.expected = ['Nothing drips and the nut is tightened to 25 N·m.'];
    expect(claims(changed)).toHaveLength(1);
  });
});
