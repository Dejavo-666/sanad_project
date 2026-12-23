import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { seedDatabase } from '@/db/seed';
import { addManufacturerDomain, removeManufacturerDomain } from '@/modules/admin/domains';
import { listAdminUsers, pauseSharingByAdmin, resumeSharingByAdmin } from '@/modules/admin/users';
import { applyTestEnv, seedUser } from '../senior/27-studio-plans/helpers';

describe('people and manufacturer websites in the admin area', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let admin: string;
  const now = new Date('2026-12-23T10:00:00.000Z');

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    admin = await seedUser(db, { role: 'admin', name: 'Huda Admin' });
  });

  afterEach(() => restoreEnv());

  const profileOf = async (userId: string) =>
    (
      await db
        .select()
        .from(schema.communityProfiles)
        .where(eq(schema.communityProfiles.userId, userId))
    )[0];

  it('pauses somebody without a community profile without making them visible', async () => {
    const person = await seedUser(db, { name: 'Rana Haddad' });
    await pauseSharingByAdmin(admin, person, 7, 'Repeated spam links', { db, now });
    const profile = await profileOf(person);
    expect(profile?.visibility).toBe('nobody');
    expect(profile?.seenAt).toBeNull();
    expect(profile?.handle).not.toMatch(/rana/i);
    expect(profile?.sharingSuspendedUntil?.toISOString()).toBe('2026-12-30T10:00:00.000Z');

    const notices = await db
      .select()
      .from(schema.moderationNotices)
      .where(eq(schema.moderationNotices.userId, person));
    expect(notices).toHaveLength(1);
    expect(notices[0]).toMatchObject({ kind: 'suspension', reason: 'Repeated spam links' });
  });

  it('makes no profile when there is nothing to resume, and an old pause is no pause', async () => {
    const untouched = await seedUser(db);
    await resumeSharingByAdmin(admin, untouched, { db, now });
    expect(await profileOf(untouched)).toBeUndefined();

    const person = await seedUser(db, { name: 'Sami Pause' });
    await pauseSharingByAdmin(admin, person, 1, 'Insulting a member', { db, now });
    const pauseShown = async (at: Date) =>
      (await listAdminUsers({ query: 'Sami Pause' }, { db, now: at })).items[0]
        ?.sharingPausedUntil;
    expect(await pauseShown(now)).toBe('2026-12-24T10:00:00.000Z');
    expect(await pauseShown(new Date('2026-12-25T10:00:00.000Z'))).toBeNull();
  });

  it('searches for the typed characters, not for a pattern', async () => {
    await seedUser(db, { name: 'Omar 100% Fix' });
    await seedUser(db, { name: 'Omar 1000 Fix' });
    const found = async (query: string) =>
      (await listAdminUsers({ query }, { db, now })).items.map((item) => item.name);
    expect(await found('100%')).toEqual(['Omar 100% Fix']);
    expect(await found('\\')).toEqual([]);
  });

  it('keeps a removed website removed and an added one unchanged when the app starts again', async () => {
    await seedDatabase(db);
    const seeded = await db.select().from(schema.manufacturerDomains);
    const [gone, kept] = seeded;
    await removeManufacturerDomain(admin, gone!.domain, { db });
    await removeManufacturerDomain(admin, kept!.domain, { db });
    await addManufacturerDomain(
      admin,
      { domain: kept!.domain, manufacturer: 'Checked by us', note: 'Official site' },
      { db },
    );
    await seedDatabase(db);
    const after = new Map(
      (await db.select().from(schema.manufacturerDomains)).map((row) => [
        row.domain,
        row.manufacturer,
      ]),
    );
    expect(after.has(gone!.domain)).toBe(false);
    expect(after.get(kept!.domain)).toBe('Checked by us');
    expect(after.size).toBe(seeded.length - 1);
  });
});
