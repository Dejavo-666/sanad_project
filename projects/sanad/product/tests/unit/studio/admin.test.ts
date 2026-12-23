import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  listAdminUsers,
  pauseSharingByAdmin,
  resumeSharingByAdmin,
  setUserPlan,
  setUserRole,
} from '@/modules/admin/users';
import { getAdminOverview } from '@/modules/admin/overview';
import {
  addManufacturerDomain,
  listManufacturerDomains,
  normalizeManufacturerDomain,
  removeManufacturerDomain,
} from '@/modules/admin/domains';
import {
  confirmDocumentSource,
  listPendingDocumentSources,
} from '@/modules/admin/sources';
import { getAiUsageReport } from '@/modules/admin/usage';
import {
  getDefaultArabicFont,
  isAutoPublishLowEnabled,
  saveDefaultArabicFont,
  setAutoPublishLow,
  setDefaultArabicFontCacheForTests,
} from '@/modules/settings/service';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-studio-admin-test-secret-0123456789';

async function seedUser(
  db: Db,
  email: string,
  name: string,
  role: 'user' | 'reviewer' | 'admin' = 'user',
  planId: 'free' | 'premium' | 'business' = 'free',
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
    role,
    country: 'JO',
    locale: 'en',
    planId,
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

describe('administration users, roles, domains, sources and settings', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };
  let db: Db;
  let admin: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
    setDefaultArabicFontCacheForTests(null);
    db = await createTestDb();
    admin = await seedUser(db, 'admin@example.com', 'Laila Admin', 'admin');
  });

  afterEach(() => {
    setDefaultArabicFontCacheForTests(null);
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('refuses removing the last administrator, including when two administrators race', async () => {
    await expect(
      setUserRole(admin, admin, 'user', { db }),
    ).rejects.toMatchObject({ status: 409, details: { detail: 'last_admin' } });

    const second = await seedUser(
      db,
      'second.admin@example.com',
      'Omar Admin',
      'admin',
    );
    const results = await Promise.allSettled([
      setUserRole(admin, second, 'user', { db }),
      setUserRole(second, admin, 'user', { db }),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter((item) => item.status === 'rejected');
    expect(rejected).toHaveLength(1);
    const remaining = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.role, 'admin'));
    expect(Number(remaining[0]?.count ?? 0)).toBe(1);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'admin.user_role'));
    expect(audits.length).toBeGreaterThanOrEqual(1);
  });

  it('changes plans, pauses sharing even without a community profile, searches users and counts without private text', async () => {
    const target = await seedUser(
      db,
      'layla.mansour@example.com',
      'Layla Mansour',
    );
    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId: target,
      title: 'PRIVATE_PROJECT_TITLE_WORD',
      goal: 'PRIVATE_GOAL_WORD',
      categorySlug: 'plumbing',
      kind: 'repair',
      status: 'active',
    });
    const conversationId = crypto.randomUUID();
    await db.insert(schema.conversations).values({
      id: conversationId,
      userId: target,
      title: 'PRIVATE_CONVERSATION_WORD',
    });
    await db.insert(schema.messages).values({
      id: crypto.randomUUID(),
      conversationId,
      role: 'user',
      content: { text: 'PRIVATE_MESSAGE_WORD' },
      uploadIds: [],
    });
    await db.insert(schema.documents).values({
      id: crypto.randomUUID(),
      ownerId: target,
      title: 'PRIVATE_DOCUMENT_WORD',
      sourceType: 'user',
      status: 'ready',
    });
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(),
      projectId,
      userId: target,
      summary: { summary: 'PRIVATE_RECORD_WORD' },
    });

    const planResult = await setUserPlan(admin, target, 'premium', { db });
    expect(planResult.planId).toBe('premium');
    await expect(
      setUserPlan(admin, target, 'bogus' as never, { db }),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'invalid_plan' } });

    const paused = await pauseSharingByAdmin(
      admin,
      target,
      7,
      'Repeated unsafe advice in shared comments.',
      { db },
    );
    expect(paused.days).toBe(7);
    const [profile] = await db
      .select()
      .from(schema.communityProfiles)
      .where(eq(schema.communityProfiles.userId, target));
    expect(profile?.sharingSuspendedUntil).toBeInstanceOf(Date);

    const page = await listAdminUsers({ query: 'layla' }, { db });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({
      id: target,
      email: 'layla.mansour@example.com',
      planId: 'premium',
      projectCount: 1,
      conversationCount: 1,
    });
    expect(page.items[0]?.sharingPausedUntil).toBeTruthy();

    const resumed = await resumeSharingByAdmin(admin, target, { db });
    expect(resumed.id).toBe(target);
    const [profileAfter] = await db
      .select()
      .from(schema.communityProfiles)
      .where(eq(schema.communityProfiles.userId, target));
    expect(profileAfter?.sharingSuspendedUntil).toBeNull();

    const overview = await getAdminOverview({ db });
    const usage = await getAiUsageReport({ db });
    const domains = await listManufacturerDomains({ db });
    const sources = await listPendingDocumentSources({ db });
    const combined = JSON.stringify({ page, overview, usage, domains, sources });
    for (const secret of [
      'PRIVATE_PROJECT_TITLE_WORD',
      'PRIVATE_GOAL_WORD',
      'PRIVATE_CONVERSATION_WORD',
      'PRIVATE_MESSAGE_WORD',
      'PRIVATE_DOCUMENT_WORD',
      'PRIVATE_RECORD_WORD',
    ]) {
      expect(combined).not.toContain(secret);
    }
  });

  it('normalizes manufacturer domains, refuses broad or malformed names, and updates document source types', async () => {
    expect(normalizeManufacturerDomain('Acme-Climate.COM')).toBe('acme-climate.com');
    expect(normalizeManufacturerDomain('Bücher.de')).toBe('xn--bcher-kva.de');
    for (const bad of [
      'https://acme-climate.com',
      'acme-climate.com/manual.pdf',
      'localhost',
      '127.0.0.1',
      'acme',
      'com',
      'co.uk',
      'someone.github.io',
    ]) {
      expect(() => normalizeManufacturerDomain(bad)).toThrow();
    }

    const user = await seedUser(db, 'doc.owner@example.com', 'Doc Owner');
    const webDocId = crypto.randomUUID();
    await db.insert(schema.documents).values({
      id: webDocId,
      ownerId: user,
      title: 'Acme split unit manual',
      sourceType: 'user',
      sourceUrl: 'https://manuals.acme-climate.com/split-100.pdf',
      status: 'ready',
    });
    const ownDocId = crypto.randomUUID();
    await db.insert(schema.documents).values({
      id: ownDocId,
      ownerId: user,
      title: 'PRIVATE_UPLOADED_MANUAL',
      sourceType: 'user',
      sourceUrl: null,
      status: 'ready',
    });

    await expect(
      addManufacturerDomain(
        admin,
        { domain: 'acme-climate.com', manufacturer: 'Acme Climate', note: 'ok' },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400, details: { detail: 'note_required' } });
    await expect(
      addManufacturerDomain(
        user,
        {
          domain: 'acme-climate.com',
          manufacturer: 'Acme Climate',
          note: 'The address is printed in the manual.',
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 403 });

    const added = await addManufacturerDomain(
      admin,
      {
        domain: 'acme-climate.com',
        manufacturer: 'Acme Climate',
        note: 'The address is printed in the manual.',
      },
      { db },
    );
    expect(added.domain).toBe('acme-climate.com');
    expect(added.refreshedDocuments).toBe(1);
    const [afterAdd] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, webDocId));
    expect(afterAdd?.sourceType).toBe('manufacturer');
    expect(afterAdd?.publisher).toBe('Acme Climate');
    await expect(
      addManufacturerDomain(
        admin,
        {
          domain: 'acme-climate.com',
          manufacturer: 'Acme Climate',
          note: 'Checked the manual footer.',
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 409, details: { detail: 'domain_exists' } });

    const pending = await listPendingDocumentSources({ db });
    expect(pending.map((item) => item.id)).toEqual([webDocId]);
    expect(JSON.stringify(pending)).not.toContain('PRIVATE_UPLOADED_MANUAL');
    await expect(
      confirmDocumentSource(user, webDocId, { db }),
    ).rejects.toMatchObject({ status: 403 });
    const confirmed = await confirmDocumentSource(admin, webDocId, { db });
    expect(confirmed.verifiedBy).toBe(admin);
    expect(await listPendingDocumentSources({ db })).toEqual([]);
    await expect(
      confirmDocumentSource(admin, webDocId, { db }),
    ).rejects.toMatchObject({ status: 409, details: { detail: 'already_verified' } });

    const removed = await removeManufacturerDomain(
      admin,
      'acme-climate.com',
      { db },
    );
    expect(removed.domain).toBe('acme-climate.com');
    const [afterRemove] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, webDocId));
    expect(afterRemove?.sourceType).toBe('user');
    expect(
      (await db.select().from(schema.documents).where(eq(schema.documents.id, ownDocId)))
        .length,
    ).toBe(1);
  });

  it('shows masked value counts and uses the default font and auto-publish settings', async () => {
    const user = await seedUser(db, 'guide.owner@example.com', 'Guide Owner');
    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId: user,
      title: 'Leaking tap',
      goal: 'Fix a dripping mixer tap',
      categorySlug: 'plumbing',
      kind: 'repair',
      status: 'active',
    });
    await db.insert(schema.guides).values({
      id: crypto.randomUUID(),
      projectId,
      version: 1,
      locale: 'en',
      content: { overview: { goal: 'Tighten to {{check}} and check {{check}}.' } },
      riskLevel: 'low',
      status: 'ready',
      trust: 'general_ai',
    });
    await db.insert(schema.aiCalls).values({
      id: crypto.randomUUID(),
      userId: user,
      purpose: 'studio.generate',
      model: 'gemini-4-hydrogen',
      inputTokens: 100,
      outputTokens: 50,
      costMicros: 1200,
      ok: false,
      createdAt: new Date(),
    });
    const report = await getAiUsageReport({ db });
    expect(report.masked.count).toBe(2);
    expect(report.projects.total).toBe(1);
    expect(report.outcomes).toBeDefined();
    expect(report.byPurpose.some((bucket) => bucket.key === 'studio.generate')).toBe(true);
    expect(JSON.stringify(report)).not.toContain(user);

    expect(await getDefaultArabicFont({ db })).toBe('cairo');
    expect(await isAutoPublishLowEnabled(db)).toBe(false);
    await expect(saveDefaultArabicFont('comic-sans', admin, db)).rejects.toThrow();
    expect(await saveDefaultArabicFont('tajawal', admin, db)).toBe('tajawal');
    expect(await getDefaultArabicFont({ db })).toBe('tajawal');
    await db.delete(schema.appSettings).where(eq(schema.appSettings.key, 'default_arabic_font'));
    setDefaultArabicFontCacheForTests(null);
    expect(await getDefaultArabicFont({ db })).toBe('cairo');
    await setAutoPublishLow(true, admin, db);
    expect(await isAutoPublishLowEnabled(db)).toBe(true);
    await setAutoPublishLow(false, admin, db);
    expect(await isAutoPublishLowEnabled(db)).toBe(false);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.actorId, admin),
          eq(schema.auditLog.action, 'admin.user_plan'),
        ),
      );
    expect(audits).toEqual([]);
  });
});
