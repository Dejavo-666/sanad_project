import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { setAutoPublishLow, isAutoPublishLowEnabled } from '@/modules/settings/service';
import {
  approvePiece,
  createStudioPieces,
  publishPiece,
  saveStudioVersion,
  sendBackPiece,
} from '@/modules/studio/service';
import {
  STUDIO_CRITIC_PURPOSE,
  STUDIO_TRANSLATE_PURPOSE,
  STUDIO_WRITE_PURPOSE,
} from '@/modules/studio/types';
import { canPublishWithoutPerson, runStudioChecks } from '@/modules/studio/checks';
import { runStudioGenerateJob } from '@/modules/studio/jobs';
import { cleanFilterLesson, generalContent } from '@/server/ai/scripted-studio-content';
import { makeAi } from '../assistant/helpers';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-studio-publishing-test-secret-0123456789';

async function seedUser(
  db: Db,
  role: 'user' | 'reviewer' | 'admin' = 'reviewer',
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name: `Studio ${role} ${id.slice(0, 4)}`,
    email: `studio-${role}-${id.slice(0, 8)}@example.com`,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    country: 'JO',
    locale: 'en',
    planId: 'free',
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

const PIECE_INPUT = {
  kind: 'tool_guide' as const,
  categorySlug: 'plumbing',
  level: 1,
  title: {
    en: 'Check a tap washer before replacing it',
    ar: 'افحص حشوة الحنفية قبل استبدالها',
  },
  objectives: {
    en: ['Find the cause of a drip', 'Choose the right washer size'],
    ar: ['اعرف سبب التنقيط', 'اختر مقاس الحشوة الصحيح'],
  },
  languageFirst: 'en' as const,
  documentIds: [],
};

const CHECKLIST = {
  correct: true as const,
  complete: true as const,
  safe: true as const,
  sources: true as const,
  language: true as const,
};

function toolGuidePair() {
  return {
    en: generalContent('en', 2, false),
    ar: generalContent('ar', 2, false),
  };
}

function neutralContent(locale: 'en' | 'ar') {
  const en = locale === 'en';
  const flow = {
    type: 'flow' as const,
    direction: 'horizontal' as const,
    nodes: [
      { id: 'one', label: en ? 'Open the drawer' : 'افتح الدرج', kind: 'part' as const },
      { id: 'two', label: en ? 'Wipe it dry' : 'امسحه حتى يجف', kind: 'part' as const },
      { id: 'three', label: en ? 'Close it slowly' : 'أغلقه ببطء', kind: 'outlet' as const },
    ],
    edges: [
      { from: 'one', to: 'two', kind: 'mechanical' as const },
      { from: 'two', to: 'three', kind: 'mechanical' as const },
    ],
  };
  const blocks = [
    {
      type: 'text' as const,
      heading: en ? 'A tidy desk' : 'مكتب مرتب',
      body: en
        ? 'Open the top drawer of a tidy desk and look at how the rail sits in its groove.'
        : 'افتح الدرج العلوي في مكتب مرتب وانظر كيف يستقر المجرى في أخدوده.',
    },
    {
      type: 'terms' as const,
      items: [
        {
          term: en ? 'Drawer' : 'الدرج',
          original: 'Drawer',
          meaning: en ? 'The sliding box in a desk.' : 'الصندوق المنزلق في المكتب.',
        },
      ],
    },
    {
      type: 'steps' as const,
      heading: en ? 'Three simple moves' : 'ثلاث حركات بسيطة',
      items: en
        ? ['Open the drawer slowly.', 'Wipe the inside with a dry cloth.', 'Close the drawer.']
        : ['افتح الدرج ببطء.', 'امسح داخله بقماش جاف.', 'أغلق الدرج.'],
    },
    {
      type: 'diagram' as const,
      heading: en ? 'Order of moves' : 'ترتيب الحركات',
      spec: flow,
    },
  ];
  return {
    minutes: 5,
    recap: '',
    objectiveBlocks: [0, 1],
    intro: en
      ? 'A short practical guide to looking after a tidy desk drawer.'
      : 'دليل عملي قصير للعناية بدرج مكتب مرتب.',
    blocks,
    keyPoints: en
      ? ['Move the drawer slowly.', 'Use a dry cloth.']
      : ['حرّك الدرج ببطء.', 'استخدم قماشاً جافاً.'],
    exercise: {
      title: en ? 'Describe the drawer' : 'صف الدرج',
      steps: en
        ? ['Look at the rail and write two sentences about it.']
        : ['انظر إلى المجرى واكتب جملتين عنه.'],
      doneWhen: en ? 'Your note describes the rail.' : 'تصف ملاحظتك المجرى.',
      safety: en ? ['Observe only.'] : ['لاحظ فقط.'],
    },
    quiz: [],
  };
}

describe('studio publishing workflow', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
  };
  let db: Db;
  let reviewer: string;
  let secondReviewer: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    resetEnvForTests();
    db = await createTestDb();
    reviewer = await seedUser(db, 'reviewer');
    secondReviewer = await seedUser(db, 'reviewer');
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('moves a piece through draft, checking, review and published and blocks a second reviewer', async () => {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, {
      db,
      start: false,
    });
    expect(piece?.status).toBe('draft');

    const saved = await saveStudioVersion(
      piece!.id,
      { content: toolGuidePair(), note: 'First version', actorId: reviewer },
      { db },
    );
    expect(saved.piece.status).toBe('review');
    expect(saved.version.version).toBe(1);
    expect(saved.version.checks).toMatchObject({ ok: true });

    const results = await Promise.allSettled([
      publishPiece({
        pieceId: piece!.id,
        actorId: reviewer,
        version: 1,
        options: { db },
      }),
      publishPiece({
        pieceId: piece!.id,
        actorId: secondReviewer,
        version: 1,
        options: { db },
      }),
    ]);
    const fulfilled = results.filter((item) => item.status === 'fulfilled');
    const rejected = results.filter((item) => item.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    if (rejected[0]?.status === 'rejected') {
      expect(rejected[0].reason).toMatchObject({ code: 'conflict', status: 409 });
    }

    const [row] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece!.id));
    expect(row?.status).toBe('published');
    expect(row?.trust).toBe('general_ai');
    expect(row?.publishedVersion).toBe(1);

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.target, `piece:${piece!.id}`),
          eq(schema.auditLog.action, 'studio.publish'),
        ),
      );
    expect(audits).toHaveLength(1);
  });

  it('sends two concurrent send-backs through only once', async () => {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, {
      db,
      start: false,
    });
    await saveStudioVersion(piece!.id, { content: toolGuidePair(), actorId: reviewer }, { db });
    const reason = 'The step about the capacitor must say to wait five minutes after unplugging.';
    const results = await Promise.allSettled([
      sendBackPiece({ pieceId: piece!.id, actorId: reviewer, version: 1, reason, options: { db } }),
      sendBackPiece({
        pieceId: piece!.id,
        actorId: secondReviewer,
        version: 1,
        reason,
        options: { db },
      }),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((item) => item.status === 'rejected')).toHaveLength(1);
    const [row] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece!.id));
    expect(row?.status).toBe('returned');
    expect(row?.returnReason).toBe(reason);
  });

  it('requires all five checklist boxes to approve as expert and a new version loses expert', async () => {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, {
      db,
      start: false,
    });
    await saveStudioVersion(piece!.id, { content: toolGuidePair(), actorId: reviewer }, { db });

    await expect(
      approvePiece({
        pieceId: piece!.id,
        actorId: reviewer,
        version: 1,
        checklist: { ...CHECKLIST, safe: false },
        options: { db },
      }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const approved = await approvePiece({
      pieceId: piece!.id,
      actorId: reviewer,
      version: 1,
      checklist: CHECKLIST,
      options: { db },
    });
    expect(approved.trust).toBe('expert');
    expect(approved.status).toBe('published');

    const next = await saveStudioVersion(
      piece!.id,
      {
        content: toolGuidePair(),
        note: 'Clarify one step',
        actorId: secondReviewer,
      },
      { db },
    );
    expect(next.version.version).toBe(2);
    expect(next.piece.trust).toBe('general_ai');
    expect(next.piece.status).toBe('review');
    expect(next.piece.publishedVersion).toBe(1);
  });

  it('refuses automatic publishing for every reason in canPublishWithoutPerson', () => {
    const cleanVersion = {
      checks: { ok: true, errors: [], warnings: [], issues: [] },
      critic: [],
      criticError: null,
    };
    expect(canPublishWithoutPerson({ riskLevel: 'low' }, cleanVersion)).toBe(true);
    expect(canPublishWithoutPerson({ riskLevel: 'caution' }, cleanVersion)).toBe(false);
    expect(canPublishWithoutPerson({ riskLevel: 'high' }, cleanVersion)).toBe(false);
    expect(canPublishWithoutPerson({ riskLevel: 'professional_only' }, cleanVersion)).toBe(false);
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        { ...cleanVersion, checks: { ok: false, errors: [{ severity: 'error' }] } },
      ),
    ).toBe(false);
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        { ...cleanVersion, critic: null },
      ),
    ).toBe(false);
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        { ...cleanVersion, criticError: 'critic_failed' },
      ),
    ).toBe(false);
    expect(
      canPublishWithoutPerson(
        { riskLevel: 'low' },
        {
          ...cleanVersion,
          critic: [
            {
              category: 'unsafe_advice',
              severity: 'high',
              quote: 'Leave the unit running',
              explanation: 'Unsafe.',
            },
          ],
        },
      ),
    ).toBe(false);
  });

  it('runs the generate job, auto-publishes only when switched on, and sends a critic failure to review', async () => {
    const neutralAi = makeAi((input) => {
      if (input.purpose === STUDIO_WRITE_PURPOSE) return neutralContent('en');
      if (input.purpose === STUDIO_TRANSLATE_PURPOSE) return neutralContent('ar');
      if (input.purpose === STUDIO_CRITIC_PURPOSE) return { findings: [] };
      return {};
    });
    const ai = neutralAi.ai;
    const [first] = await createStudioPieces([PIECE_INPUT], reviewer, { db, start: false });
    const handle = { jobId: 'direct', userId: reviewer, setProgress: async () => {} };
    const firstResult = await runStudioGenerateJob(
      { pieceId: first!.id },
      handle,
      { db, ai, now: new Date('2026-12-22T10:00:00.000Z') },
    );
    expect(firstResult.status).toBe('review');
    expect(firstResult.published).toBe(false);

    await setAutoPublishLow(true, reviewer, db);
    expect(await isAutoPublishLowEnabled(db)).toBe(true);
    const pair = { en: neutralContent('en'), ar: neutralContent('ar') };
    const lowRiskInput = {
      ...PIECE_INPUT,
      title: {
        en: 'Keep a desk drawer sliding smoothly',
        ar: 'حافظ على انزلاق درج المكتب بسلاسة',
      },
    };
    const precheck = runStudioChecks({
      kind: 'tool_guide',
      slug: 'auto',
      categorySlug: 'plumbing',
      level: 1,
      title: lowRiskInput.title,
      objectives: [
        { en: PIECE_INPUT.objectives.en[0]!, ar: PIECE_INPUT.objectives.ar[0]! },
        { en: PIECE_INPUT.objectives.en[1]!, ar: PIECE_INPUT.objectives.ar[1]! },
      ],
      content: pair,
    });
    expect(precheck.errors).toEqual([]);
    expect(precheck.safetyRuleIds).toEqual([]);
    expect(precheck.safetyLevel).toBe('low');
    const [second] = await createStudioPieces([lowRiskInput], reviewer, { db, start: false });
    const secondResult = await runStudioGenerateJob(
      { pieceId: second!.id },
      handle,
      { db, ai, now: new Date('2026-12-22T11:00:00.000Z') },
    );
    expect(secondResult.status).toBe('published');
    expect(secondResult.published).toBe(true);
    const [published] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, second!.id));
    expect(published?.trust).toBe('general_ai');
    expect(published?.publishedVersion).toBe(1);

    const { ai: failingCriticAi } = makeAi((input) => {
      if (input.purpose === STUDIO_WRITE_PURPOSE) return neutralContent('en');
      if (input.purpose === STUDIO_TRANSLATE_PURPOSE) return neutralContent('ar');
      if (input.purpose === STUDIO_CRITIC_PURPOSE) throw new Error('critic unavailable');
      return {};
    });
    const [third] = await createStudioPieces([PIECE_INPUT], reviewer, { db, start: false });
    const thirdResult = await runStudioGenerateJob(
      { pieceId: third!.id },
      handle,
      { db, ai: failingCriticAi, now: new Date('2026-12-22T12:00:00.000Z') },
    );
    expect(thirdResult.status).toBe('review');
    const [thirdVersion] = await db
      .select()
      .from(schema.studioVersions)
      .where(eq(schema.studioVersions.pieceId, third!.id));
    expect(thirdVersion?.criticError).toBe('critic_failed');
  });

  it('passes the clean scripted lesson and flags raw fact/check codes', () => {
    const clean = runStudioChecks({
      kind: 'lesson',
      slug: 'clean-split-filter',
      categorySlug: 'plumbing',
      level: 1,
      title: { en: 'Clean a split air conditioner filter', ar: 'تنظيف فلتر مكيف سبليت' },
      objectives: [
        { en: 'Remove the filter safely', ar: 'انزع الفلتر بأمان' },
        { en: 'Refit it when dry', ar: 'أعده بعد أن يجف' },
      ],
      content: {
        en: cleanFilterLesson('en', 2),
        ar: cleanFilterLesson('ar', 2),
      },
    });
    expect(clean.errors).toEqual([]);

    const contaminated = structuredClone(generalContent('en', 2, false));
    const firstBlock = contaminated.blocks[0];
    if (firstBlock && firstBlock.type === 'text') {
      firstBlock.body = `${firstBlock.body} Check {{check}} and {{fact:abc}} before you start.`;
    }
    const checked = runStudioChecks({
      kind: 'tool_guide',
      slug: 'raw-code',
      categorySlug: 'plumbing',
      level: 1,
      title: PIECE_INPUT.title,
      objectives: [
        { en: PIECE_INPUT.objectives.en[0]!, ar: PIECE_INPUT.objectives.ar[0]! },
        { en: PIECE_INPUT.objectives.en[1]!, ar: PIECE_INPUT.objectives.ar[1]! },
      ],
      content: { en: contaminated, ar: generalContent('ar', 2, false) },
    });
    expect(checked.errors.some((issue) => issue.code === 'raw_code')).toBe(true);
  });
});
