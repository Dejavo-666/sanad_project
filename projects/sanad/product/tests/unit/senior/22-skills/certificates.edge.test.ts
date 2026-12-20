import crypto from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getAchievementsForUser,
  getLearningRecord,
  getOwnedCertificateByCode,
  getPublicSkills,
  getSkillProfile,
  lookupPublicCertificate,
  setAchievementVisibility,
  syncAchievements,
  withdrawSubmission,
} from '@/modules/skills/service';
import {
  markLevelDone,
  seedApprovedSubmission,
  seedProject,
  seedSkillsUser,
  tasksForField,
} from './helpers';

const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

describe('senior certificates, codes and learning record', () => {
  let db: Db;

  beforeAll(async () => {
    db = await createTestDb();
  });

  it('verifies a code despite lowercase, spacing, dashes, full-width forms and Arabic or Persian digits', async () => {
    const user = await seedSkillsUser(db, { name: 'Layla Mansour' });
    const row = {
      id: crypto.randomUUID(),
      userId: user.id,
      kind: 'skill' as const,
      refId: 'automotive:1',
      publicCode: 'K7M2PQ9X4RTZ',
      data: { field: 'automotive', level: 1, earnedAt: '2026-02-01T10:00:00.000Z' },
      public: true,
      revokedAt: null,
    };
    await db.insert(schema.achievements).values(row);

    const variants = [
      'k7m2-pq9x-4rtz',
      ' K7M2 pq9x\t4rtz ',
      'K7M2–PQ9X—4RTZ',
      'K7M2−PQ9X-4RTZ',
      'K7M2\u200bPQ9X\u200f4RTZ\ufeff',
      'Ｋ７Ｍ２-PQ9X 4RTZ',
      'K٧M٢PQ٩X٤RTZ',
      'K۷M۲PQ۹X۴RTZ',
    ];
    for (const raw of variants) {
      const certificate = await lookupPublicCertificate(raw, 'en', { db });
      expect(certificate, raw).not.toBeNull();
      expect(certificate?.holderName).toBe('Layla Mansour');
      expect(certificate?.code).toBe('K7M2PQ9X4RTZ');
      expect(certificate?.codeFormatted).toBe('K7M2-PQ9X-4RTZ');
      expect(certificate?.kindKey).toBe('skill');
      expect(certificate?.statement).toBe(EN_STATEMENT);
      expect(certificate?.title).toContain('Automotive');
    }
    const arabic = await lookupPublicCertificate('k7m2-pq9x-4rtz', 'ar', { db });
    expect(arabic?.statement).toBe(AR_STATEMENT);

    for (const bad of [
      'K7M2-PQ9X-4RT0',
      'K7M2-PQ9X-4RTO',
      'K7M2-PQ9X-4RT1',
      'K7M2-PQ9X-4RTI',
      'K7M2-PQ9X-4RTL',
      'K7M2_PQ9X4RTZ',
      'K7M2-PQ9X-4RT',
      'K7M2-PQ9X-4RTZA',
      'not-a-code',
      '',
      '   ',
    ]) {
      expect(
        await lookupPublicCertificate(bad, 'en', { db }),
        bad,
      ).toBeNull();
    }
    expect(
      await lookupPublicCertificate(42 as unknown as string, 'en', { db }),
    ).toBeNull();
  });

  it('toggles visibility by id or messy code only for the holder and hides hidden or revoked records from verification', async () => {
    const learner = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      tasksForField('automotive')[0]!.id,
      reviewer.id,
    );
    await syncAchievements(learner.id, { db });
    const achievement = (
      await getAchievementsForUser(learner.id, { db })
    ).find((entry) => entry.kind === 'practical' && entry.refId === submissionId)!;
    const code = achievement.publicCode!;
    expect(await lookupPublicCertificate(code, 'en', { db })).not.toBeNull();

    await expect(
      setAchievementVisibility(other.id, { id: achievement.id, public: false }, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      setAchievementVisibility(other.id, { code, public: false }, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      setAchievementVisibility(learner.id, { id: achievement.id }, { db }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      setAchievementVisibility(learner.id, { public: false }, { db }),
    ).rejects.toMatchObject({ status: 400 });

    const hidden = await setAchievementVisibility(
      learner.id,
      { code: ` ${code.slice(0, 4).toLowerCase()}-${code.slice(4, 8)} ${code.slice(8)} `, public: false },
      { db },
    );
    expect(hidden.id).toBe(achievement.id);
    expect(hidden.public).toBe(false);
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();
    const ownedHidden = await getOwnedCertificateByCode(learner.id, code, 'en', { db });
    expect(ownedHidden?.public).toBe(false);
    expect(ownedHidden?.statement).toBe(EN_STATEMENT);
    expect(await getOwnedCertificateByCode(other.id, code, 'en', { db })).toBeNull();

    const shown = await setAchievementVisibility(
      learner.id,
      { id: achievement.id, isPublic: true },
      { db },
    );
    expect(shown.public).toBe(true);
    expect(await lookupPublicCertificate(code, 'en', { db })).not.toBeNull();

    await db
      .update(schema.achievements)
      .set({ revokedAt: new Date('2026-12-19T12:00:00.000Z') })
      .where(eq(schema.achievements.id, achievement.id));
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();
    expect(await lookupPublicCertificate('ABCDEFGH2345', 'en', { db })).toBeNull();
  });

  it('puts the exact statement on course, skill and practical certificates in both languages', async () => {
    const learner = await seedSkillsUser(db, { name: 'Omar Haddad' });
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    await markLevelDone(db, learner.id, 'automotive', 1, {
      mode: 'tested_out',
      at: new Date('2026-02-03T08:00:00.000Z'),
    });
    const task = tasksForField('automotive')[1]!;
    await seedApprovedSubmission(db, learner.id, task.id, reviewer.id, {
      decidedAt: new Date('2026-02-04T09:00:00.000Z'),
    });
    await syncAchievements(learner.id, { db });
    const achievements = await getAchievementsForUser(learner.id, { db });
    const kinds = ['course', 'skill', 'practical'] as const;
    for (const kind of kinds) {
      const entry = achievements.find((item) => item.kind === kind);
      expect(entry, kind).toBeDefined();
      expect(entry!.publicCode).toBeTruthy();
      for (const locale of ['en', 'ar'] as const) {
        const owned = await getOwnedCertificateByCode(
          learner.id,
          entry!.publicCode!,
          locale,
          { db },
        );
        expect(owned?.statement).toBe(locale === 'en' ? EN_STATEMENT : AR_STATEMENT);
        expect(owned?.holderName).toBe('Omar Haddad');
        expect(owned?.codeFormatted).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
        expect(owned?.title.length).toBeGreaterThan(0);
        const publicView = await lookupPublicCertificate(
          entry!.publicCode!,
          locale,
          { db },
        );
        expect(publicView?.statement).toBe(
          locale === 'en' ? EN_STATEMENT : AR_STATEMENT,
        );
        expect(publicView?.holderName).toBe('Omar Haddad');
      }
    }
  });

  it('does not reveal email, user id or reviewer id on a public certificate', async () => {
    const learner = await seedSkillsUser(db, {
      name: 'Noor Saleh',
      email: 'noor.private@example.com',
    });
    const reviewer = await seedSkillsUser(db, {
      role: 'reviewer',
      name: 'Private Reviewer',
      email: 'reviewer.private@example.com',
    });
    await seedApprovedSubmission(
      db,
      learner.id,
      tasksForField('automotive')[0]!.id,
      reviewer.id,
    );
    await syncAchievements(learner.id, { db });
    const achievement = (
      await getAchievementsForUser(learner.id, { db })
    ).find((entry) => entry.kind === 'practical')!;
    const view = await lookupPublicCertificate(
      achievement.publicCode!,
      'en',
      { db },
    );
    const serialized = JSON.stringify(view);
    expect(view?.holderName).toBe('Noor Saleh');
    expect(serialized).not.toContain('noor.private@example.com');
    expect(serialized).not.toContain(learner.id);
    expect(serialized).not.toContain(reviewer.id);
    expect(serialized).not.toContain('reviewer.private@example.com');
    expect(view).not.toHaveProperty('feedback');
    expect(view).not.toHaveProperty('notes');
    expect(view).not.toHaveProperty('uploadIds');
  });

  it('builds the learning record sections for finished, tested-out, levels, approved and withdrawn work', async () => {
    const learner = await seedSkillsUser(db, { name: 'Huda Nasser' });
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    await markLevelDone(db, learner.id, 'automotive', 1, {
      mode: 'tested_out',
      at: new Date('2026-01-10T09:00:00.000Z'),
    });
    await markLevelDone(db, learner.id, 'automotive', 2, {
      mode: 'finished',
      at: new Date('2026-01-20T09:00:00.000Z'),
    });
    const keptSubmission = await seedApprovedSubmission(
      db,
      learner.id,
      tasksForField('automotive')[1]!.id,
      reviewer.id,
      { decidedAt: new Date('2026-01-25T09:00:00.000Z') },
    );
    const withdrawnSubmission = await seedApprovedSubmission(
      db,
      learner.id,
      tasksForField('automotive')[2]!.id,
      reviewer.id,
      { decidedAt: new Date('2026-01-26T09:00:00.000Z') },
    );
    await syncAchievements(learner.id, { db });
    await withdrawSubmission(
      reviewer.id,
      withdrawnSubmission,
      { reason: 'The close-up was taken from a different car than stated.' },
      { db },
    );

    const record = await getLearningRecord(learner.id, 'en', { db });
    expect(record.holderName).toBe('Huda Nasser');
    expect(record.statement).toBe(EN_STATEMENT);
    expect(record.modulesFinished.length).toBeGreaterThan(0);
    expect(
      record.modulesFinished.every((entry) => entry.courseStatus === 'finished'),
    ).toBe(true);
    expect(record.modulesTestedOut.length).toBeGreaterThan(0);
    expect(
      record.modulesTestedOut.every(
        (entry) => entry.courseStatus === 'tested_out',
      ),
    ).toBe(true);
    expect(record.levelsDone.map((entry) => entry.refId)).toEqual(
      expect.arrayContaining(['automotive:1', 'automotive:2']),
    );
    expect(
      record.practicalsApproved.some(
        (entry) => entry.refId === keptSubmission,
      ),
    ).toBe(true);
    expect(
      record.practicalsApproved.some(
        (entry) => entry.refId === withdrawnSubmission,
      ),
    ).toBe(false);
    const withdrawn = record.practicalsWithdrawn.find(
      (entry) => entry.refId === withdrawnSubmission,
    );
    expect(withdrawn).toBeDefined();
    expect(withdrawn?.revokedAt).not.toBeNull();
    expect(record.achievements.length).toBeGreaterThan(
      record.practicalsApproved.length,
    );
    const arabicRecord = await getLearningRecord(learner.id, 'ar', { db });
    expect(arabicRecord.statement).toBe(AR_STATEMENT);
    expect(arabicRecord.holderName).toBe('Huda Nasser');
  });

  it('keeps hidden practical work and another learner out of public skills but keeps public categories', async () => {
    const learner = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    await seedProject(db, learner.id, {
      categorySlug: 'automotive-brakes',
      status: 'completed',
      outcome: 'solved',
    });
    await seedApprovedSubmission(
      db,
      learner.id,
      tasksForField('automotive')[0]!.id,
      reviewer.id,
    );
    const profile = await getSkillProfile(learner.id, { db });
    const publicBefore = await getPublicSkills(learner.id, { db });
    expect(publicBefore.categories.map((entry) => entry.slug)).toContain(
      'automotive',
    );
    const practicalAchievement = profile.achievements.find(
      (entry) => entry.kind === 'practical',
    )!;
    await setAchievementVisibility(
      learner.id,
      { id: practicalAchievement.id, public: false },
      { db },
    );
    const publicAfter = await getPublicSkills(learner.id, { db });
    expect(publicAfter.categories.map((entry) => entry.slug)).not.toContain(
      'automotive',
    );
    const otherPublic = await getPublicSkills(other.id, { db });
    expect(otherPublic.categories).toEqual([]);
    expect(otherPublic.experience.completedProjects).toBe(0);
  });
});
