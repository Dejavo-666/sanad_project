import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createConversation, sendMessage } from '@/modules/expert/service';
import { registerExpertJobs } from '@/modules/expert/jobs';
import { requestGuide } from '@/modules/guides/service';
import { startManualSearch } from '@/modules/manual-search/service';
import { getPlanLimits } from '@/modules/plans/limits';
import { consume } from '@/modules/plans/service';
import { createUpload } from '@/modules/uploads/service';
import { ingestUpload } from '@/modules/documents/service';
import { requestIllustration } from '@/modules/visuals/service';
import { sendAssistantMessage } from '@/modules/assistant/service';
import { createMinimalPdf } from '../../fixtures/uploads';
import {
  loadGuideFixture,
  makeAi,
  MemoryStorage,
  seedConfirmedProduct,
  seedGuide,
  seedHighRisk,
  seedProject,
} from '../assistant/helpers';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-plans-entry-points-test-secret-0123456789';

async function seedUser(db: Db, suffix: string): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name: `Limit User ${suffix}`,
    email: `limit-${suffix}-${id.slice(0, 8)}@example.com`,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'user',
    country: 'JO',
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
    planId: 'free',
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

async function fillCounter(
  db: Db,
  userId: string,
  metric: 'guides' | 'expert_messages' | 'manual_searches' | 'illustrations',
  now: Date,
): Promise<number> {
  const key =
    metric === 'guides'
      ? 'guides_per_month'
      : metric === 'expert_messages'
        ? 'expert_messages_per_day'
        : metric === 'manual_searches'
          ? 'manual_searches_per_day'
          : 'illustrations_per_month';
  const limit = getPlanLimits('free')[key];
  for (let index = 0; index < limit; index += 1) {
    await consume(userId, metric, 1, { db, now });
  }
  return limit;
}

async function countRows(db: Db, table: 'jobs' | 'guides' | 'messages' | 'documents'): Promise<number> {
  if (table === 'jobs') return (await db.select({ id: schema.jobs.id }).from(schema.jobs)).length;
  if (table === 'guides') return (await db.select({ id: schema.guides.id }).from(schema.guides)).length;
  if (table === 'messages') return (await db.select({ id: schema.messages.id }).from(schema.messages)).length;
  return (await db.select({ id: schema.documents.id }).from(schema.documents)).length;
}

describe('plan limits at every entry point', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
  };
  let db: Db;
  let now: Date;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    resetEnvForTests();
    db = await createTestDb();
    now = new Date('2026-12-22T10:00:00.000Z');
    registerExpertJobs();
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('refuses a new guide at the monthly limit with no job or guide left behind', async () => {
    const userId = await seedUser(db, 'guide');
    const projectId = await seedProject(db, userId);
    await seedConfirmedProduct(db, userId, projectId);
    await seedHighRisk(db, projectId, { level: 'high', checked: true });
    await fillCounter(db, userId, 'guides', now);
    await expect(
      requestGuide(userId, projectId, { db, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'guides' },
    });
    expect(await countRows(db, 'jobs')).toBe(0);
    expect(await countRows(db, 'guides')).toBe(0);
  });

  it('refuses a normal expert message at the daily limit but still answers an emergency', async () => {
    const userId = await seedUser(db, 'expert');
    const conversation = await createConversation(userId, {}, { db });
    await fillCounter(db, userId, 'expert_messages', now);
    const fakeAi = makeAi(() => ({}));
    await expect(
      sendMessage(
        userId,
        conversation.id,
        { text: 'How do I replace the tap washer?', locale: 'en' },
        { db, ai: fakeAi.ai, now },
      ),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'expert_messages' },
    });
    const afterRefusal = await db
      .select()
      .from(schema.messages)
      .where(eq(schema.messages.conversationId, conversation.id));
    expect(afterRefusal).toEqual([]);
    expect(await countRows(db, 'jobs')).toBe(0);

    const emergency = await sendMessage(
      userId,
      conversation.id,
      { text: 'I smell gas and see sparks from the outlet', locale: 'en' },
      { db, ai: fakeAi.ai, now },
    );
    expect(emergency.jobId).toBeTruthy();
    expect(emergency.message.text).toContain('I smell gas');
  });

  it('refuses a normal assistant message at the limit but allows an active high-risk project', async () => {
    const draftUser = await seedUser(db, 'assistant-draft');
    const draftProject = await seedProject(db, draftUser);
    await fillCounter(db, draftUser, 'expert_messages', now);
    const fakeAi = makeAi(() => ({}));
    await expect(
      sendAssistantMessage(
        draftUser,
        draftProject,
        { text: 'What is the next step in the manual?', locale: 'en' },
        { db, ai: fakeAi.ai, now },
      ),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'expert_messages' },
    });
    expect(await countRows(db, 'messages')).toBe(0);
    expect(await countRows(db, 'jobs')).toBe(0);
    const emergency = await sendAssistantMessage(
      draftUser,
      draftProject,
      { text: 'I smell gas and see sparks from the outlet', locale: 'en' },
      { db, ai: fakeAi.ai, now },
    );
    expect(emergency.emergency).toBe(true);
    expect(emergency.jobId).toBeNull();
    expect(emergency.assistantMessage).toBeDefined();

    const highUser = await seedUser(db, 'assistant-high');
    const projectId = await seedProject(db, highUser);
    await db
      .update(schema.projects)
      .set({ status: 'active' })
      .where(eq(schema.projects.id, projectId));
    await seedHighRisk(db, projectId, { level: 'high', checked: true });
    const limit = await fillCounter(db, highUser, 'expert_messages', now);
    const sent = await sendAssistantMessage(
      highUser,
      projectId,
      { text: 'Check the isolation before I open the cover.', locale: 'en' },
      { db, ai: fakeAi.ai, now },
    );
    expect(sent.jobId).toBeTruthy();
    const [counter] = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, highUser));
    expect(counter?.used).toBe(limit);
  });

  it('refuses manual search and illustration at their limits with no job or row left behind', async () => {
    const searchUser = await seedUser(db, 'search');
    const searchProject = await seedProject(db, searchUser);
    await seedConfirmedProduct(db, searchUser, searchProject);
    await fillCounter(db, searchUser, 'manual_searches', now);
    const searchAi = makeAi(() => ({}));
    await expect(
      startManualSearch(searchUser, searchProject, { db, ai: searchAi.ai, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'manual_searches' },
    });
    expect(await countRows(db, 'jobs')).toBe(0);
    expect(
      (await db.select().from(schema.manualSearches)).length,
    ).toBe(0);

    const visualUser = await seedUser(db, 'visual');
    const projectId = await seedProject(db, visualUser);
    const guide = await seedGuide(db, projectId);
    const stepKey = loadGuideFixture('plumbing.en.json').steps[0]!.key;
    await fillCounter(db, visualUser, 'illustrations', now);
    await expect(
      requestIllustration(visualUser, projectId, guide.id, stepKey, { db, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'illustrations' },
    });
    expect(await countRows(db, 'jobs')).toBe(0);
    expect(
      (await db.select().from(schema.visuals)).length,
    ).toBe(0);
  });

  it('refuses a document at the total limit and two uploads that together pass storage', async () => {
    const storage = new MemoryStorage();
    const docUser = await seedUser(db, 'documents');
    const upload = await createUpload(
      {
        userId: docUser,
        data: createMinimalPdf(1),
        originalName: 'tap-manual.pdf',
      },
      { db, storage },
    );
    const docLimit = getPlanLimits('free').documents_total;
    await db.insert(schema.documents).values(
      Array.from({ length: docLimit }, (_, index) => ({
        id: crypto.randomUUID(),
        ownerId: docUser,
        title: `Saved manual ${index + 1}`,
        sourceType: 'user' as const,
        status: 'ready' as const,
      })),
    );
    await expect(
      ingestUpload(docUser, upload.id, {}, { db, storage }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { detail: 'document_limit_reached' },
    });
    expect(
      (await db.select().from(schema.documents).where(eq(schema.documents.ownerId, docUser)))
        .length,
    ).toBe(docLimit);
    expect(await countRows(db, 'jobs')).toBe(0);

    const uploadUser = await seedUser(db, 'storage');
    const uploadStorage = new MemoryStorage();
    const pdf = createMinimalPdf(1);
    const limitBytes = getPlanLimits('free').storage_mb * 1024 * 1024;
    await db.insert(schema.uploads).values({
      id: crypto.randomUUID(),
      userId: uploadUser,
      kind: 'document',
      mime: 'application/pdf',
      size: limitBytes - Math.floor(pdf.byteLength * 1.5),
      storageKey: 'existing/placeholder.pdf',
      originalName: 'existing.pdf',
      sha256: 'existing',
    });
    const results = await Promise.allSettled([
      createUpload(
        { userId: uploadUser, data: pdf, originalName: 'one.pdf' },
        { db, storage: uploadStorage },
      ),
      createUpload(
        { userId: uploadUser, data: pdf, originalName: 'two.pdf' },
        { db, storage: uploadStorage },
      ),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter((item) => item.status === 'rejected');
    expect(rejected).toHaveLength(1);
    if (rejected[0]?.status === 'rejected') {
      expect(rejected[0].reason).toMatchObject({
        code: 'limit_reached',
        details: { metric: 'storage' },
      });
    }
    const rows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, uploadUser));
    expect(rows).toHaveLength(2);
    expect(uploadStorage.files.size).toBe(1);
  });
});
