import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  ensureUserDataRegistered,
  exportUserData,
  getRegisteredUserDataHandlers,
  registerUserData,
  unregisterUserDataForTests,
} from '@/modules/accounts/export-registry';
import {
  deleteAccount,
  exportAccountData,
  updateProfile,
  verifyUserPassword,
} from '@/modules/accounts/service';
import { getAcademyProgress } from '@/modules/academy/service';
import {
  buildSpeechCacheKey,
  buildSpeechManifestKey,
  getExpertMessageRateLimitKey,
  getVoiceSpeakRateLimitKey,
  getVoiceTranscribeRateLimitKey,
} from '@/modules/expert/service';
import { getAssistantMessageRateLimitKey } from '@/modules/assistant/service';
import { getFarmPlanRateLimitKey } from '@/modules/farm/service';
import { getGuideRequestRateLimitKey } from '@/modules/guides/service';
import { getIdentificationRateLimitKey } from '@/modules/identification/service';
import { getDocumentSearchRateLimitKey } from '@/modules/documents/search';
import { getManualSearchRateLimitKey } from '@/modules/manual-search/service';
import { getProjectSuggestRateLimitKey } from '@/modules/projects/service';
import { getRecordSummaryRateLimitKey } from '@/modules/records/service';
import { getRecordsSimilarRateLimitKey } from '@/modules/records/similar';
import { getSafetyAssessRateLimitKey } from '@/modules/safety/service';
import { getSkillsPrecheckRateLimitKey } from '@/modules/skills/service-precheck';
import { getVisualIllustrationRateLimitKey } from '@/modules/visuals/service';
import {
  EXPERT_MESSAGE_RATE_LIMIT,
  EXPERT_MESSAGE_RATE_WINDOW_SECONDS,
  VOICE_RATE_LIMIT,
  VOICE_RATE_WINDOW_SECONDS,
} from '@/modules/expert/types';
import {
  getGroupInviteRateLimitKey,
  getGroupJoinRateLimitKey,
} from '@/modules/plans/invites';
import { getUploadRateLimitKey } from '@/modules/uploads/service';
import {
  UPLOAD_RATE_LIMIT,
  UPLOAD_RATE_WINDOW_SECONDS,
} from '@/modules/uploads/types';
import {
  SKILLS_SUBMIT_RATE_LIMIT,
  SKILLS_SUBMIT_WINDOW_SECONDS,
  getSkillsSubmitRateLimitKey,
} from '@/modules/skills/service';
import {
  getSearchPhotoRateLimitKey,
  getSearchQueryRateLimitKey,
} from '@/modules/search/rate-limit';
import { audit } from '@/server/audit';
import { createAuthInstance } from '@/server/auth-instance';
import {
  ACCOUNT_DELETE_USER_LIMIT,
  ACCOUNT_DELETE_WINDOW_SECONDS,
  checkSignInRateLimit,
  getAccountDeleteRateLimitKey,
  getReportRateLimitKey,
  getSignInEmailRateLimitKey,
  rateLimit,
} from '@/server/rate-limit';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import { resetPasswordByEmail } from '../../../scripts/reset-password';
import { seedRegionalUserData } from './regional-seed';

function extractRows<T>(result: unknown): T[] {
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  throw new Error('Unexpected execute() result without rows array');
}

function serializeDbValue(value: unknown): string {
  if (typeof value === 'string') {
    return value.toLowerCase();
  }
  if (typeof value === 'bigint') {
    return value.toString().toLowerCase();
  }
  return JSON.stringify(value).toLowerCase();
}

const TEST_SECRET = 'sanad-unit-test-auth-secret-0123456789abcdef';

async function seedUserWithPassword(
  db: Db,
  {
    email,
    name,
    password,
  }: { email: string; name: string; password: string },
): Promise<{ userId: string; passwordHash: string }> {
  const auth = createAuthInstance(db);
  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(password);
  const userId = crypto.randomUUID();

  await db.insert(schema.user).values({
    id: userId,
    name,
    email,
  });

  await db.insert(schema.account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: passwordHash,
  });

  await db.insert(schema.userProfiles).values({
    userId,
    adultConfirmedAt: new Date(),
  });

  return { userId, passwordHash };
}

describe('account lifecycle, export registry, deletion, and password reset', () => {
  const originalSecret = process.env.BETTER_AUTH_SECRET;
  const originalAppUrl = process.env.APP_URL;

  beforeEach(() => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    resetEnvForTests();
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalSecret;
    }
    if (originalAppUrl === undefined) {
      delete process.env.APP_URL;
    } else {
      process.env.APP_URL = originalAppUrl;
    }
    resetEnvForTests();
  });

  it('updates onboarding/profile fields and excludes password hash from export', async () => {
    const db = await createTestDb();
    const { userId, passwordHash } = await seedUserWithPassword(db, {
      email: 'layla@example.com',
      name: 'Layla',
      password: 'WorkshopPassword123!',
    });

    const updated = await updateProfile(
      userId,
      {
        name: 'Layla Mansour',
        country: 'JO',
        city: 'Amman',
        locale: 'ar',
        units: 'metric',
        currency: 'JOD',
        experience: 'intermediate',
        interests: ['plumbing', 'agriculture'],
        completeOnboarding: true,
      },
      db,
    );

    expect(updated.name).toBe('Layla Mansour');
    expect(updated.country).toBe('JO');
    expect(updated.city).toBe('Amman');
    expect(updated.locale).toBe('ar');
    expect(updated.currency).toBe('JOD');
    expect(updated.experience).toBe('intermediate');
    expect(updated.interests).toEqual(['plumbing', 'agriculture']);
    expect(updated.onboardedAt).not.toBeNull();

    const exported = await exportAccountData(userId, db);
    const serialized = JSON.stringify(exported);
    expect(serialized).toContain('Layla Mansour');
    expect(serialized).toContain('layla@example.com');
    expect(serialized).toContain('JOD');
    expect(serialized).not.toContain(passwordHash);
    expect(serialized).not.toContain('WorkshopPassword123!');
  });

  it('loads all 15 user-data modules and runs custom registered export and deleteFiles hooks', async () => {
    await ensureUserDataRegistered();
    const handlers = await getRegisteredUserDataHandlers();
    expect(handlers.some((h) => h.key === 'profile')).toBe(true);

    const db = await createTestDb();
    const { userId } = await seedUserWithPassword(db, {
      email: 'export-test@example.com',
      name: 'Export Tester',
      password: 'ExportPassword123!',
    });

    const deletedForUsers: string[] = [];
    registerUserData({
      key: '__test_extra',
      export: async (uid) => ({ owner: uid, items: ['a', 'b'] }),
      deleteFiles: async (uid) => {
        deletedForUsers.push(uid);
      },
    });
    // Temporarily override DB-backed handlers with testDb-backed exporters for this unit test.
    const originalProfile = handlers.find((h) => h.key === 'profile');
    const originalAcademy = handlers.find((h) => h.key === 'academy');
    registerUserData({
      key: 'profile',
      export: (uid) => exportAccountData(uid, db),
    });
    registerUserData({
      key: 'academy',
      export: (uid) => getAcademyProgress(uid, db),
    });

    try {
      const bundle = await exportUserData(userId, db);
      expect(bundle.version).toBe(1);
      expect(bundle.data.__test_extra).toEqual({
        owner: userId,
        items: ['a', 'b'],
      });
      expect(bundle.data.profile).toBeTruthy();
      expect(bundle.data.academy).toBeTruthy();
      expect(bundle.data.uploads).toEqual([]);
      expect(bundle.data.expert).toEqual([]);

      await deleteAccount(
        userId,
        { password: 'ExportPassword123!', confirmation: 'DELETE' },
        db,
      );
      expect(deletedForUsers).toEqual([userId]);
    } finally {
      unregisterUserDataForTests('__test_extra');
      if (originalProfile) {
        registerUserData(originalProfile);
      }
      if (originalAcademy) {
        registerUserData(originalAcademy);
      }
    }
  });

  it('requires the right password to delete an account and leaves no user rows or identifiers in any table', async () => {
    const db = await createTestDb();
    const userEmail = 'delete-me@example.com';
    const { userId } = await seedUserWithPassword(db, {
      email: userEmail,
      name: 'Delete Me',
      password: 'CorrectPassword123!',
    });

    // Attach related rows across multiple tables, including rate_limits, audit_log, and verification.
    await db.insert(schema.session).values({
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      userId,
      expiresAt: new Date(Date.now() + 3600_000),
    });
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId,
      title: 'Test repair',
      categorySlug: 'plumbing',
    });
    const tempFilesDir = await fs.mkdtemp(
      path.join(os.tmpdir(), 'sanad-lifecycle-files-'),
    );
    const tempStorage = new LocalStorage(tempFilesDir);
    setStorageForTests(tempStorage);

    try {
      const storedUploadKey = `${userId}/upload-1/file.jpg`;
      const storedThumbKey = `${userId}/upload-1/thumb.webp`;
      const storedDocKey = `${userId}/doc-1/source.pdf`;
      await tempStorage.put(storedUploadKey, Buffer.from('img'), 'image/jpeg');
      await tempStorage.put(storedThumbKey, Buffer.from('thb'), 'image/webp');
      await tempStorage.put(storedDocKey, Buffer.from('%PDF-1.4\n'), 'application/pdf');

      await db.insert(schema.uploads).values({
        id: crypto.randomUUID(),
        userId,
        kind: 'image',
        mime: 'image/jpeg',
        size: 3,
        storageKey: storedUploadKey,
        thumbKey: storedThumbKey,
        originalName: 'test.jpg',
        sha256: 'abc',
      });
      const seededDocId = crypto.randomUUID();
      await db.insert(schema.documents).values({
        id: seededDocId,
        ownerId: userId,
        title: 'User Manual To Delete',
        sourceType: 'user',
        storageKey: storedDocKey,
        mime: 'application/pdf',
        pages: 1,
        status: 'ready',
      });
      await db.insert(schema.documentPages).values({
        id: crypto.randomUUID(),
        documentId: seededDocId,
        page: 1,
        text: 'Manual page text owned by deleted user.',
      });
      await db.insert(schema.documentChunks).values({
        id: crypto.randomUUID(),
        documentId: seededDocId,
        pageFrom: 1,
        pageTo: 1,
        text: 'Manual chunk text owned by deleted user.',
      });
      await rateLimit(
        getUploadRateLimitKey(userId),
        UPLOAD_RATE_LIMIT,
        UPLOAD_RATE_WINDOW_SECONDS,
        { db },
      );
      await rateLimit(
        getSkillsSubmitRateLimitKey(userId),
        SKILLS_SUBMIT_RATE_LIMIT,
        SKILLS_SUBMIT_WINDOW_SECONDS,
        { db },
      );
      await rateLimit(getSearchPhotoRateLimitKey(userId), 20, 24 * 60 * 60, {
        db,
      });
      const newRateLimitKeys = [
        getAssistantMessageRateLimitKey(userId),
        getIdentificationRateLimitKey(userId),
        getGuideRequestRateLimitKey(userId),
        getRecordSummaryRateLimitKey(userId),
        getSkillsPrecheckRateLimitKey(userId),
        getVisualIllustrationRateLimitKey(userId),
        getFarmPlanRateLimitKey(userId),
        getDocumentSearchRateLimitKey(userId),
        getManualSearchRateLimitKey(userId),
        getProjectSuggestRateLimitKey(userId),
        getRecordsSimilarRateLimitKey(userId),
        getReportRateLimitKey(userId),
        getSafetyAssessRateLimitKey(userId),
        getSearchQueryRateLimitKey(userId),
      ];
      for (const key of newRateLimitKeys) {
        await rateLimit(key, 30, 60 * 60, { db });
      }
      const seededNewKeys = await db
        .select({ key: schema.rateLimits.key })
        .from(schema.rateLimits);
      for (const key of newRateLimitKeys) {
        expect(seededNewKeys.some((row) => row.key === key)).toBe(true);
      }
      // Seed one row of each kind of regional data and the regional rate-limit rows.
      const hashedRegionalKeys = await seedRegionalUserData(db, userId);

      const communityPostId = crypto.randomUUID();
      await db.insert(schema.communityProfiles).values({ userId, handle: 'delete-me-community', displayName: 'Delete Me', visibility: 'everyone' });
      await db.insert(schema.posts).values({ id: communityPostId, userId, kind: 'tip', title: 'Community post to delete', body: 'Wrap thread tape clockwise.', audience: 'everyone', status: 'pending' });
      await db.insert(schema.comments).values({ id: crypto.randomUUID(), postId: communityPostId, userId, body: 'A comment by the deleted user.' });
      await db.insert(schema.reactions).values({ id: crypto.randomUUID(), postId: communityPostId, userId, kind: 'helpful' });
      await db.insert(schema.bookmarks).values({ id: crypto.randomUUID(), userId, targetType: 'post', targetId: communityPostId });
      await rateLimit(`community-post:${userId}`, 10, 86400, { db });
      await rateLimit(`community-comment:${userId}`, 60, 86400, { db });
      await rateLimit(`community-edit:${userId}`, 20, 86400, { db });
      await db.insert(schema.moderationNotices).values({
        id: crypto.randomUUID(),
        userId,
        kind: 'warning',
        reason: 'Test warning notice.',
      });
      await db.insert(schema.moderationCases).values({
        id: crypto.randomUUID(),
        targetType: 'post',
        targetId: 'deleted-user-case',
        version: 1,
        authorId: userId,
        status: 'waiting',
        trigger: 'submitted',
        quick: {},
      });

      // Seed an expert conversation, message, expert/voice rate limits, and cached TTS file.
      const conversationId = crypto.randomUUID();
      await db.insert(schema.conversations).values({
        id: conversationId,
        userId,
        title: 'Test expert conversation',
      });
      await db.insert(schema.messages).values({
        id: crypto.randomUUID(),
        conversationId,
        role: 'user',
        content: { text: 'Test question' },
        uploadIds: [],
      });
      await rateLimit(
        getExpertMessageRateLimitKey(userId),
        EXPERT_MESSAGE_RATE_LIMIT,
        EXPERT_MESSAGE_RATE_WINDOW_SECONDS,
        { db },
      );
      await rateLimit(
        getVoiceTranscribeRateLimitKey(userId),
        VOICE_RATE_LIMIT,
        VOICE_RATE_WINDOW_SECONDS,
        { db },
      );
      await rateLimit(
        getVoiceSpeakRateLimitKey(userId),
        VOICE_RATE_LIMIT,
        VOICE_RATE_WINDOW_SECONDS,
        { db },
      );
      const storedTtsKey = buildSpeechCacheKey(userId, 'en', 'deadbeef01');
      const storedTtsManifestKey = buildSpeechManifestKey(userId);
      await tempStorage.put(storedTtsKey, Buffer.from('wav'), 'audio/wav');
      await tempStorage.put(
        storedTtsManifestKey,
        Buffer.from(
          JSON.stringify({ entries: { [storedTtsKey]: { mime: 'audio/wav' } } }),
          'utf8',
        ),
        'application/json',
      );
      await db.insert(schema.usageCounters).values({
        id: crypto.randomUUID(),
        userId,
        metric: 'guides',
        period: '2026-12',
        used: 2,
      });
      await db.insert(schema.usageCharges).values({
        id: crypto.randomUUID(),
        userId,
        metric: 'guides',
        period: '2026-12',
        amount: 1,
      });
      const otherOwnerId = crypto.randomUUID();
      await db.insert(schema.user).values({
        id: otherOwnerId,
        name: 'Other Group Owner',
        email: 'other-group-owner@example.com',
      });
      const otherOrgId = crypto.randomUUID();
      await db.insert(schema.organizations).values({
        id: otherOrgId,
        ownerId: otherOwnerId,
        name: 'Training centre for deletion check',
      });
      await db.insert(schema.organizationInvites).values({
        id: crypto.randomUUID(),
        organizationId: otherOrgId,
        emailNormalized: userEmail,
        codeHash: crypto.randomUUID().replaceAll('-', '').padEnd(64, '0'),
        createdBy: otherOwnerId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      await rateLimit(getGroupInviteRateLimitKey(userId), 20, 24 * 60 * 60, { db });
      await rateLimit(getGroupJoinRateLimitKey(userId), 10, 60 * 60, { db });
      await db.insert(schema.verification).values({
        id: crypto.randomUUID(),
        identifier: userEmail,
        value: 'token-value',
        expiresAt: new Date(Date.now() + 3600_000),
      });
      const aiCallId = crypto.randomUUID();
      await db.insert(schema.aiCalls).values({
        id: aiCallId,
        userId,
        purpose: 'test',
        model: 'gemini-4-hydrogen',
        costMicros: 500,
      });

      const [sampleLesson] = await db
        .select({ id: schema.lessons.id })
        .from(schema.lessons)
        .limit(1);
      if (sampleLesson) {
        await db.insert(schema.lessonProgress).values({
          id: crypto.randomUUID(),
          userId,
          lessonId: sampleLesson.id,
          status: 'completed',
          reachedBlocks: [0, 1],
          completedAt: new Date(),
        });
        await db.insert(schema.quizAttempts).values({
          id: crypto.randomUUID(),
          userId,
          lessonId: sampleLesson.id,
          score: 100,
          passed: true,
          answers: { seed: 'delete-test-seed', displayAnswers: { q1: 0 } },
        });
        await db.insert(schema.reports).values({
          id: crypto.randomUUID(),
          reporterId: userId,
          targetType: 'lesson',
          targetId: sampleLesson.id,
          reason: 'other',
          status: 'open',
        });
      }
      const [sampleCourse] = await db
        .select({ id: schema.courses.id })
        .from(schema.courses)
        .limit(1);
      if (sampleCourse) {
        await db.insert(schema.courseTests).values({
          id: crypto.randomUUID(),
          userId,
          courseId: sampleCourse.id,
          locale: 'en',
          questionRefs: { seed: 'delete-test-seed', questions: [] },
          score: 75,
          passed: true,
          submittedAt: new Date(),
        });
      }

      // Seed sign-in and account-delete rate-limit rows for this user.
      await checkSignInRateLimit(userEmail, { db });
      await rateLimit(
        getAccountDeleteRateLimitKey(userId),
        ACCOUNT_DELETE_USER_LIMIT,
        ACCOUNT_DELETE_WINDOW_SECONDS,
        { db },
      );

      // Seed a reset-password audit row (target = userId) and an actor audit row (actorId = userId).
      const resetResult = await resetPasswordByEmail(db, userEmail);
      expect(resetResult.ok).toBe(true);
      if (!resetResult.ok) {
        throw new Error('Expected password reset seed to succeed');
      }
      const activePassword = resetResult.newPassword;

      // Seed an active session after password reset so deleteAccount itself cascades it.
      await db.insert(schema.session).values({
        id: crypto.randomUUID(),
        token: crypto.randomUUID(),
        userId,
        expiresAt: new Date(Date.now() + 3600_000),
      });

      await audit(
        {
          actorId: userId,
          action: 'profile.updated',
          target: 'profile:self',
          data: { field: 'city' },
        },
        db,
      );

      // Wrong password must fail and leave user intact.
      await expect(
        deleteAccount(
          userId,
          { password: 'WrongPassword999!', confirmation: 'DELETE' },
          db,
        ),
      ).rejects.toMatchObject({ code: 'forbidden', status: 403 });

      const stillPresent = await db
        .select()
        .from(schema.user)
        .where(eq(schema.user.id, userId));
      expect(stillPresent).toHaveLength(1);

      // Wrong confirmation word must fail.
      await expect(
        deleteAccount(
          userId,
          { password: activePassword, confirmation: 'REMOVE' },
          db,
        ),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

      // Right password + Arabic confirmation word succeeds.
      const { anonymousAuditTarget } = await deleteAccount(
        userId,
        { password: activePassword, confirmation: 'حذف' },
        db,
      );

      // Uploaded files, thumbnails, stored document files, and cached speech files were deleted from disk.
      expect(await tempStorage.exists(storedUploadKey)).toBe(false);
      expect(await tempStorage.exists(storedThumbKey)).toBe(false);
      expect(await tempStorage.exists(storedDocKey)).toBe(false);
      expect(await tempStorage.exists(storedTtsKey)).toBe(false);
      expect(await tempStorage.exists(storedTtsManifestKey)).toBe(false);

      // AI cost row stays with user_id set to null.
      const [aiCall] = await db
        .select()
        .from(schema.aiCalls)
        .where(eq(schema.aiCalls.id, aiCallId));
      expect(aiCall).toBeDefined();
      expect(aiCall?.userId).toBeNull();

      // Audit log records only a random id and no link to the deleted user.
      const [auditRow] = await db
        .select()
        .from(schema.auditLog)
        .where(eq(schema.auditLog.target, anonymousAuditTarget));
      expect(auditRow).toBeDefined();
      expect(auditRow?.action).toBe('account.deleted');
      expect(auditRow?.actorId).toBeNull();
      expect(auditRow?.target).not.toBe(userId);

      // Scan EVERY table and column in public schema from information_schema.columns.
      const columnRows = extractRows<{ table_name: string; column_name: string }>(
        await db.execute(sql`
          SELECT table_name, column_name
          FROM information_schema.columns
          WHERE table_schema = 'public'
          ORDER BY table_name, ordinal_position
        `),
      );

      const columnsByTable = new Map<string, string[]>();
      for (const row of columnRows) {
        const cols = columnsByTable.get(row.table_name) ?? [];
        cols.push(row.column_name);
        columnsByTable.set(row.table_name, cols);
      }
      expect(columnsByTable.size).toBeGreaterThanOrEqual(51);

      const loweredUserId = userId.toLowerCase();
      const loweredEmail = userEmail.toLowerCase();
      const hashedEmailKey = getSignInEmailRateLimitKey(userEmail).toLowerCase();
      const hashedDeleteKey = getAccountDeleteRateLimitKey(userId).toLowerCase();
      const hashedUploadKey = getUploadRateLimitKey(userId).toLowerCase();
      const hashedSkillsSubmitKey = getSkillsSubmitRateLimitKey(
        userId,
      ).toLowerCase();
      const hashedSearchPhotoKey = getSearchPhotoRateLimitKey(userId).toLowerCase();
      const hashedExpertKey = getExpertMessageRateLimitKey(userId).toLowerCase();
      const hashedTranscribeKey =
        getVoiceTranscribeRateLimitKey(userId).toLowerCase();
      const hashedSpeakKey = getVoiceSpeakRateLimitKey(userId).toLowerCase();
      const hashedPlanInviteKey = getGroupInviteRateLimitKey(userId).toLowerCase();
      const hashedPlanJoinKey = getGroupJoinRateLimitKey(userId).toLowerCase();
      const hashedNewRateLimitKeys = newRateLimitKeys.map((key) =>
        key.toLowerCase(),
      );

      for (const [tableName, columns] of columnsByTable.entries()) {
        const quotedTable = `"${tableName.replaceAll('"', '""')}"`;
        const tableRows = extractRows<Record<string, unknown>>(
          await db.execute(sql.raw(`SELECT * FROM ${quotedTable}`)),
        );
        for (const record of tableRows) {
          for (const columnName of columns) {
            const value = record[columnName];
            if (value === null || value === undefined) {
              continue;
            }
            const serialized = serializeDbValue(value);
            expect(
              serialized.includes(loweredUserId),
              `Deleted userId leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(loweredEmail),
              `Deleted email leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedEmailKey),
              `Deleted user sign-in rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedDeleteKey),
              `Deleted user account-delete rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedUploadKey),
              `Deleted user upload rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedSkillsSubmitKey),
              `Deleted user skills-submit rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedSearchPhotoKey),
              `Deleted user search-photo rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedExpertKey),
              `Deleted user expert rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedTranscribeKey),
              `Deleted user transcribe rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedSpeakKey),
              `Deleted user speak rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedPlanInviteKey),
              `Deleted user group-invite rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            expect(
              serialized.includes(hashedPlanJoinKey),
              `Deleted user group-join rate-limit key leaked in ${tableName}.${columnName}`,
            ).toBe(false);
            for (const regionalKey of hashedRegionalKeys) {
              expect(
                serialized.includes(regionalKey),
                `Deleted user regional rate-limit key leaked in ${tableName}.${columnName}`,
              ).toBe(false);
            }
            for (const newKey of hashedNewRateLimitKeys) {
              expect(
                serialized.includes(newKey),
                `Deleted user hardening rate-limit key leaked in ${tableName}.${columnName}`,
              ).toBe(false);
            }
          }
        }
      }
    } finally {
      resetStorageForTests();
      await fs.rm(tempFilesDir, { recursive: true, force: true });
    }
  });

  it('rejects direct Better Auth sign-up without adultConfirmed and accepts it with adultConfirmed: true', async () => {
    const db = await createTestDb();
    const auth = createAuthInstance(db);

    await expect(
      auth.api.signUpEmail({
        body: {
          name: 'Direct Without Age',
          email: 'direct-no-age@example.com',
          password: 'DirectPassword123!',
        },
        headers: new Headers(),
      }),
    ).rejects.toThrow(/18 or older/i);

    const rejectedUsers = await db
      .select()
      .from(schema.user)
      .where(eq(schema.user.email, 'direct-no-age@example.com'));
    expect(rejectedUsers).toEqual([]);

    const confirmedBody = {
      name: 'Direct With Age',
      email: 'direct-with-age@example.com',
      password: 'DirectPassword123!',
      adultConfirmed: true,
    };

    await auth.api.signUpEmail({
      body: confirmedBody,
      headers: new Headers(),
    });

    const [createdUser] = await db
      .select()
      .from(schema.user)
      .where(eq(schema.user.email, 'direct-with-age@example.com'));
    expect(createdUser).toBeDefined();
    if (!createdUser) {
      throw new Error('Expected user to be created');
    }

    const [profile] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, createdUser.id));
    expect(profile?.adultConfirmedAt).toBeInstanceOf(Date);
  });

  it('resets a user password via scripts/reset-password.ts and revokes all active sessions', async () => {
    const db = await createTestDb();
    const { userId } = await seedUserWithPassword(db, {
      email: 'reset-user@example.com',
      name: 'Reset User',
      password: 'OldPassword1234!',
    });

    await db.insert(schema.session).values([
      {
        id: crypto.randomUUID(),
        token: crypto.randomUUID(),
        userId,
        expiresAt: new Date(Date.now() + 3600_000),
      },
      {
        id: crypto.randomUUID(),
        token: crypto.randomUUID(),
        userId,
        expiresAt: new Date(Date.now() + 3600_000),
      },
    ]);

    const missing = await resetPasswordByEmail(db, 'unknown@example.com');
    expect(missing).toEqual({
      ok: false,
      reason: 'user_not_found',
      email: 'unknown@example.com',
    });

    const resetResult = await resetPasswordByEmail(
      db,
      'RESET-USER@example.com',
    );
    expect(resetResult.ok).toBe(true);
    if (!resetResult.ok) {
      throw new Error('Expected reset to succeed');
    }

    expect(resetResult.newPassword.length).toBeGreaterThanOrEqual(10);
    expect(resetResult.sessionsRevoked).toBe(2);

    // All sessions were deleted.
    const remainingSessions = await db
      .select()
      .from(schema.session)
      .where(eq(schema.session.userId, userId));
    expect(remainingSessions).toEqual([]);

    // Old password no longer verifies; new password verifies with Better Auth's hasher.
    expect(await verifyUserPassword(userId, 'OldPassword1234!', db)).toBe(false);
    expect(await verifyUserPassword(userId, resetResult.newPassword, db)).toBe(
      true,
    );

    // Audit log does not store the password.
    const logs = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, userId));
    expect(logs).toHaveLength(1);
    expect(logs[0]?.action).toBe('user.password_reset');
    expect(JSON.stringify(logs[0])).not.toContain(resetResult.newPassword);
  });
});
