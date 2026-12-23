import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  listAdminUsers,
  pauseSharingByAdmin,
  resumeSharingByAdmin,
  setUserPlan,
  setUserRole,
} from '@/modules/admin/users';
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
  DEFAULT_ARABIC_FONT,
  parseArabicFont,
} from '@/modules/preferences/fonts';
import {
  getDefaultArabicFont,
  isAutoPublishLowEnabled,
  saveDefaultArabicFont,
  setAutoPublishLow,
  setDefaultArabicFontCacheForTests,
} from '@/modules/settings/service';
import { applyTestEnv, seedProject, seedUser } from './helpers';

describe('senior administration services', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let admin: string;
  const now = new Date('2026-12-22T10:00:00.000Z');

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    setDefaultArabicFontCacheForTests(null);
    db = await createTestDb();
    admin = await seedUser(db, { role: 'admin', name: 'Laila Admin' });
  });

  afterEach(() => {
    setDefaultArabicFontCacheForTests(null);
    restoreEnv();
  });

  it('searches users by literal wildcard characters, pages the results and hides private text', async () => {
    const underscore = await seedUser(db, {
      name: 'Rana_One',
      email: 'rana_one@example.com',
    });
    const plain = await seedUser(db, {
      name: 'RanaXOne',
      email: 'ranaxone@example.com',
    });
    const percent = await seedUser(db, {
      name: 'Percent%User',
      email: 'percent%user@example.com',
    });
    const projectId = await seedProject(db, underscore, {
      title: 'PRIVATE_PROJECT_WORD',
      goal: 'PRIVATE_GOAL_WORD',
    });
    const conversationId = crypto.randomUUID();
    await db.insert(schema.conversations).values({
      id: conversationId,
      userId: underscore,
      title: 'PRIVATE_CONVERSATION_WORD',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.messages).values({
      id: crypto.randomUUID(),
      conversationId,
      role: 'user',
      content: { text: 'PRIVATE_MESSAGE_WORD' },
      uploadIds: [],
      createdAt: now,
    });

    const literalUnderscore = await listAdminUsers({ query: '_' }, { db });
    expect(literalUnderscore.items.map((item) => item.id)).toEqual([underscore]);
    const literalPercent = await listAdminUsers({ query: '%' }, { db });
    expect(literalPercent.items.map((item) => item.id)).toEqual([percent]);

    const firstPage = await listAdminUsers(
      { query: 'rana', page: 1, pageSize: 1 },
      { db },
    );
    expect(firstPage.total).toBe(2);
    expect(firstPage.items).toHaveLength(1);
    const secondPage = await listAdminUsers(
      { query: 'rana', page: 2, pageSize: 1 },
      { db },
    );
    expect(secondPage.items).toHaveLength(1);
    expect(secondPage.items[0]?.id).not.toBe(firstPage.items[0]?.id);
    const allMatching = [...firstPage.items, ...secondPage.items];
    expect(allMatching.map((item) => item.id).sort()).toEqual(
      [underscore, plain].sort(),
    );
    const underscoreRow = allMatching.find((item) => item.id === underscore);
    expect(underscoreRow).toMatchObject({ projectCount: 1, conversationCount: 1 });
    expect(projectId).toBeTruthy();

    const serialized = JSON.stringify({ firstPage, secondPage });
    for (const secret of [
      'PRIVATE_PROJECT_WORD',
      'PRIVATE_GOAL_WORD',
      'PRIVATE_CONVERSATION_WORD',
      'PRIVATE_MESSAGE_WORD',
    ]) {
      expect(serialized).not.toContain(secret);
    }
  });

  it('guards roles and plans and writes an audit row in the same transaction', async () => {
    const target = await seedUser(db, { name: 'Omar Target' });
    const promoted = await setUserRole(admin, target, 'reviewer', { db, now });
    expect(promoted).toMatchObject({ role: 'reviewer', previousRole: 'user' });
    await expect(
      setUserRole(admin, target, 'owner' as never, { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      setUserRole(admin, crypto.randomUUID(), 'user', { db, now }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const plan = await setUserPlan(admin, target, 'premium', { db, now });
    expect(plan).toMatchObject({ planId: 'premium', previousPlanId: 'free' });
    await expect(
      setUserPlan(admin, target, 'gold' as never, { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      setUserPlan(target, target, 'free', { db, now }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    await expect(
      setUserRole(admin, admin, 'user', { db, now }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'last_admin' },
    });
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, `user:${target}`));
    expect(audits.map((row) => row.action).sort()).toEqual([
      'admin.user_plan',
      'admin.user_role',
    ]);
  });

  it('pauses sharing for users without a community profile and refuses bad days or reasons', async () => {
    const target = await seedUser(db, { name: 'Layla Mansour' });
    const paused = await pauseSharingByAdmin(
      admin,
      target,
      7,
      'Repeated unsafe advice in comments.',
      { db, now },
    );
    expect(paused.until).toBe(new Date(now.getTime() + 7 * 86_400_000).toISOString());
    const [profile] = await db
      .select()
      .from(schema.communityProfiles)
      .where(eq(schema.communityProfiles.userId, target));
    expect(profile?.sharingSuspendedUntil?.toISOString()).toBe(paused.until);
    expect(profile?.displayName).toBe('Layla Mansour');

    await expect(
      pauseSharingByAdmin(admin, target, 3, 'Three days is not allowed.', { db, now }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'invalid_days' },
    });
    await expect(
      pauseSharingByAdmin(admin, target, 1, 'no', { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      pauseSharingByAdmin(target, target, 1, 'Not an administrator.', { db, now }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    await resumeSharingByAdmin(admin, target, { db, now });
    const [afterResume] = await db
      .select()
      .from(schema.communityProfiles)
      .where(eq(schema.communityProfiles.userId, target));
    expect(afterResume?.sharingSuspendedUntil).toBeNull();
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, `user:${target}`));
    expect(audits.map((row) => row.action)).toEqual(
      expect.arrayContaining([
        'admin.user_sharing_paused',
        'admin.user_sharing_resumed',
      ]),
    );
  });

  it('normalises manufacturer domains, rejects broad names and refreshes web documents', async () => {
    expect(normalizeManufacturerDomain('Acme-Climate.COM.')).toBe('acme-climate.com');
    expect(normalizeManufacturerDomain('Bücher.DE')).toBe('xn--bcher-kva.de');
    for (const bad of [
      'localhost',
      'sub.localhost',
      '127.0.0.1',
      '127.1',
      '[::1]',
      'acme-climate.com/manual.pdf',
      'https://acme-climate.com',
      'acme-climate.com:443',
      'acme',
      'com',
      'co.uk',
      'com.jo',
      'someone.github.io',
      'shop.blogspot.com',
      'bad..example.com',
      'user@acme-climate.com',
    ]) {
      expect(() => normalizeManufacturerDomain(bad), bad).toThrow();
    }

    const owner = await seedUser(db);
    const webDocId = crypto.randomUUID();
    const uploadedDocId = crypto.randomUUID();
    await db.insert(schema.documents).values([
      {
        id: webDocId,
        ownerId: owner,
        title: 'Acme split unit manual',
        sourceType: 'user',
        sourceUrl: 'https://manuals.acme-climate.com/split-100.pdf',
        status: 'ready',
      },
      {
        id: uploadedDocId,
        ownerId: owner,
        title: 'Private uploaded manual',
        sourceType: 'user',
        sourceUrl: null,
        status: 'ready',
      },
    ]);
    await expect(
      addManufacturerDomain(
        admin,
        { domain: 'acme-climate.com', manufacturer: 'Acme Climate', note: 'ok' },
        { db, now },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'note_required' },
    });
    await expect(
      addManufacturerDomain(
        owner,
        { domain: 'acme-climate.com', manufacturer: 'Acme Climate', note: 'Checked the manual.' },
        { db, now },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    const added = await addManufacturerDomain(
      admin,
      {
        domain: 'Acme-Climate.com',
        manufacturer: 'Acme Climate',
        note: 'The address is printed in the manual.',
      },
      { db, now },
    );
    expect(added.domain).toBe('acme-climate.com');
    expect(added.refreshedDocuments).toBe(1);
    const [afterAdd] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, webDocId));
    expect(afterAdd).toMatchObject({
      sourceType: 'manufacturer',
      publisher: 'Acme Climate',
    });
    const listed = await listManufacturerDomains({ db });
    expect(listed.find((item) => item.domain === 'acme-climate.com')).toEqual(
      expect.objectContaining({
        domain: 'acme-climate.com',
        manufacturer: 'Acme Climate',
        note: 'The address is printed in the manual.',
      }),
    );
    await expect(
      addManufacturerDomain(
        admin,
        { domain: 'acme-climate.com', manufacturer: 'Acme Climate', note: 'Already there.' },
        { db, now },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const removed = await removeManufacturerDomain(admin, 'ACME-CLIMATE.COM', { db });
    expect(removed.domain).toBe('acme-climate.com');
    const [afterRemove] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, webDocId));
    expect(afterRemove?.sourceType).toBe('user');
    expect(
      (await db.select().from(schema.documents).where(eq(schema.documents.id, uploadedDocId))),
    ).toHaveLength(1);
  });

  it('lists only unconfirmed web document sources and confirms them with an audit row', async () => {
    const owner = await seedUser(db);
    const pendingWebId = crypto.randomUUID();
    const confirmedWebId = crypto.randomUUID();
    const uploadOnlyId = crypto.randomUUID();
    await db.insert(schema.documents).values([
      {
        id: pendingWebId,
        ownerId: owner,
        title: 'Acme wall mounted boiler manual',
        publisher: 'Acme',
        sourceType: 'user',
        sourceUrl: 'https://acme.example/boiler.pdf',
        models: ['AB-20'],
        status: 'ready',
      },
      {
        id: confirmedWebId,
        ownerId: owner,
        title: 'Already confirmed manual',
        sourceType: 'standard',
        sourceUrl: 'https://standards.example/confirmed.pdf',
        status: 'ready',
        verifiedBy: admin,
      },
      {
        id: uploadOnlyId,
        ownerId: owner,
        title: 'Person own uploaded manual',
        sourceType: 'user',
        sourceUrl: null,
        status: 'ready',
      },
    ]);
    const pending = await listPendingDocumentSources({ db });
    expect(pending.map((item) => item.id)).toEqual([pendingWebId]);
    expect(JSON.stringify(pending)).not.toContain('Person own uploaded manual');

    await expect(
      confirmDocumentSource(owner, pendingWebId, { db, now }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      confirmDocumentSource(admin, uploadOnlyId, { db, now }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    const confirmed = await confirmDocumentSource(admin, pendingWebId, { db, now });
    expect(confirmed.verifiedBy).toBe(admin);
    const [row] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, pendingWebId));
    expect(row?.verifiedBy).toBe(admin);
    await expect(
      confirmDocumentSource(admin, pendingWebId, { db, now }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'already_verified' },
    });
    expect(await listPendingDocumentSources({ db })).toEqual([]);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'admin.document_source_confirmed'));
    expect(audits).toHaveLength(1);
  });

  it('reports AI calls by day, purpose and model with project outcomes and masked values', async () => {
    const user = await seedUser(db);
    const today = new Date(2026, 11, 22, 12, 0, 0);
    const old = new Date(2026, 10, 10, 12, 0, 0);
    await db.insert(schema.aiCalls).values([
      {
        id: crypto.randomUUID(),
        userId: user,
        purpose: 'studio.generate',
        model: 'gemini-4-hydrogen',
        inputTokens: 100,
        outputTokens: 50,
        costMicros: 1200,
        ok: true,
        createdAt: new Date(today.getTime() - 30 * 60 * 1000),
      },
      {
        id: crypto.randomUUID(),
        userId: user,
        purpose: 'guides.generate',
        model: 'gemini-3.5-flash-lite',
        inputTokens: 10,
        outputTokens: 5,
        costMicros: 300,
        ok: false,
        createdAt: new Date(today.getTime() - 60 * 60 * 1000),
      },
      {
        id: crypto.randomUUID(),
        userId: user,
        purpose: 'old.purpose',
        model: 'gemini-4-hydrogen',
        inputTokens: 999,
        outputTokens: 999,
        costMicros: 9000,
        ok: true,
        createdAt: old,
      },
    ]);
    const projectIds: string[] = [];
    for (const [status, outcome] of [
      ['completed', 'solved'],
      ['completed', 'partly'],
      ['completed', 'not_solved'],
      ['completed', 'handed_to_professional'],
      ['active', null],
    ] as const) {
      projectIds.push(
        await seedProject(db, user, {
          status: status as 'completed' | 'active',
          outcome,
        }),
      );
    }
    await db.insert(schema.guides).values({
      id: crypto.randomUUID(),
      projectId: projectIds[0]!,
      version: 1,
      locale: 'en',
      content: {
        overview: {
          goal: 'Look up {{check}} and {{check}} in the manual.',
        },
      },
      riskLevel: 'low',
      status: 'ready',
      trust: 'general_ai',
    });

    const report = await getAiUsageReport({ db, now: today });
    expect(report.byDay).toHaveLength(30);
    const totalCalls = report.byDay.reduce((sum, bucket) => sum + bucket.calls, 0);
    expect(totalCalls).toBe(2);
    const totalFailures = report.byDay.reduce(
      (sum, bucket) => sum + bucket.failures,
      0,
    );
    expect(totalFailures).toBe(1);
    const totalTokens = report.byDay.reduce((sum, bucket) => sum + bucket.tokens, 0);
    expect(totalTokens).toBe(165);
    const totalCost = report.byDay.reduce(
      (sum, bucket) => sum + bucket.costMicros,
      0,
    );
    expect(totalCost).toBe(1500);
    expect(report.byPurpose.map((bucket) => bucket.key).sort()).toEqual([
      'guides.generate',
      'studio.generate',
    ]);
    expect(report.byModel.map((bucket) => bucket.key).sort()).toEqual([
      'gemini-3.5-flash-lite',
      'gemini-4-hydrogen',
    ]);
    expect(report.projects).toMatchObject({
      total: 5,
      running: 1,
      finished: 4,
      byStatus: { active: 1, completed: 4 },
    });
    expect(report.outcomes).toEqual({
      solved: 1,
      partly: 1,
      notSolved: 1,
      handedToProfessional: 1,
    });
    expect(report.masked.count).toBe(2);
    expect(report.budget.spentMicros).toBe(1500);
    expect(JSON.stringify(report)).not.toContain(user);
  });

  it('reads and saves the default Arabic font with cache refresh and fallbacks', async () => {
    expect(await getDefaultArabicFont({ db })).toBe(DEFAULT_ARABIC_FONT);
    expect(parseArabicFont('noto', 'tajawal')).toBe('noto');
    expect(parseArabicFont('unknown', 'tajawal')).toBe('tajawal');
    expect(parseArabicFont(null, 'tajawal')).toBe('tajawal');

    expect(await saveDefaultArabicFont('tajawal', admin, db)).toBe('tajawal');
    expect(await getDefaultArabicFont({ db })).toBe('tajawal');
    await expect(
      saveDefaultArabicFont('not-a-font', admin, db),
    ).rejects.toThrow();

    await db
      .update(schema.appSettings)
      .set({ value: 'broken-font' })
      .where(eq(schema.appSettings.key, 'default_arabic_font'));
    setDefaultArabicFontCacheForTests(null);
    expect(await getDefaultArabicFont({ db })).toBe(DEFAULT_ARABIC_FONT);

    await db
      .update(schema.appSettings)
      .set({ value: { font: 'noto' } })
      .where(eq(schema.appSettings.key, 'default_arabic_font'));
    setDefaultArabicFontCacheForTests(null);
    expect(await getDefaultArabicFont({ db })).toBe('noto');

    expect(await isAutoPublishLowEnabled(db)).toBe(false);
    await setAutoPublishLow(true, admin, db);
    expect(await isAutoPublishLowEnabled(db)).toBe(true);
    await setAutoPublishLow(false, admin, db);
    expect(await isAutoPublishLowEnabled(db)).toBe(false);
  });
});
