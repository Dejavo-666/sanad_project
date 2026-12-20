import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';
import { setChecklistItem, setStepStatus } from '@/modules/guides/progress';
import {
  getGuideState,
  getProgress,
  saveGuideVersion,
} from '@/modules/guides/service';
import { createProject } from '@/modules/projects/service';
import {
  switchGuideLanguage,
  translateGuide,
} from '@/modules/regions/service';
import type { Env } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { createAi, type Ai } from '@/server/ai';
import plumbingEn from '../../fixtures/guides/plumbing.en.json';

const SCRIPTED_ENV: Env = {
  APP_URL: 'http://localhost:3000',
  DATA_DIR: '.data',
  AI_DAILY_BUDGET_USD: 1,
  AI_PROVIDER: 'scripted',
  ALLOW_TEST_AI: true,
  RELAX_AUTH_LIMITS: false,
  AI_MODEL_MAIN: 'gemini-4-hydrogen',
  AI_MODEL_LITE: 'gemini-3.5-flash-lite',
  AI_MODEL_EMBED: 'gemini-embedding-2',
  AI_MODEL_IMAGE: 'gemini-3.1-flash-lite-image',
  AI_MODEL_SPEECH: 'gemini-3.8-flash-lite-tts',
};

function fixtureContent(): GuideContent {
  return guideContentSchema.parse(plumbingEn);
}

function extractRequested(text: string): Record<string, string> {
  const marker = /Requested fields \(JSON\):\s*/i.exec(text);
  const rest = marker ? text.slice(marker.index + marker[0].length) : text;
  const first = rest.indexOf('{');
  const last = rest.lastIndexOf('}');
  return JSON.parse(rest.slice(first, last + 1)) as Record<string, string>;
}

function makeFakeAi(calls: Array<Record<string, string>>): Ai {
  const ai = {
    json: async () => ({}),
    async generate(_ctx: unknown, options: { parts?: Array<{ kind: string; text?: string }> }) {
      const text = (options.parts ?? [])
        .filter((part) => part.kind === 'text')
        .map((part) => part.text ?? '')
        .join('\n');
      if (text.includes('Requested fields (JSON):') || text.includes('Requested fields')) {
        const requested = extractRequested(text);
        calls.push(requested);
        const answer: Record<string, string> = { ...requested };
        if ('overview.limitations[0]' in requested) {
          answer['overview.limitations[0]'] = 'Short.';
        }
        if ('steps[0].warnings[0]' in requested) {
          if (Object.keys(requested).length > 1) {
            answer['steps[0].warnings[0]'] = '';
          }
        }
        return answer;
      }
      return {};
    },
  };
  return ai as unknown as Ai;
}

async function seed(db: Db): Promise<{
  userId: string;
  projectId: string;
  guideId: string;
}> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Translator User',
    email: `translator-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    country: 'JO',
    city: 'Amman',
    currency: 'JOD',
    locale: 'en',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  const project = await createProject(
    userId,
    {
      goal: 'Replace the leaking kitchen tap cartridge under the sink',
      kind: 'repair',
      categorySlug: 'plumbing',
    },
    { db },
  );
  const content = fixtureContent();
  const saved = await saveGuideVersion(project.id, content, 'first', { db });
  return { userId, projectId: project.id, guideId: saved.id };
}

describe('guide translation job and language switching', () => {
  let db: Db;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it('translates, retries a field once, marks untranslated fields, copies progress and visuals', async () => {
    const { userId, projectId, guideId } = await seed(db);
    const content = fixtureContent();
    const firstKey = content.steps[0]!.key;
    const toolKey = content.tools[0]!.key;
    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: firstKey,
        status: 'done',
        note: 'English note',
      },
      { db },
    );
    await setChecklistItem(
      projectId,
      {
        guideId,
        kind: 'tool',
        itemKey: toolKey,
        checked: true,
      },
      { db },
    );
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/png',
      size: 10,
      storageKey: `${userId}/${uploadId}/file.png`,
      originalName: 'ready.png',
      sha256: 'abc',
    });
    await db.insert(schema.visuals).values([
      {
        id: crypto.randomUUID(),
        projectId,
        guideId,
        stepKey: firstKey,
        kind: 'diagram',
        uploadId,
        spec: { type: 'sequence', boxes: [] },
        label: 'Diagram',
        nameKey: 'old-name-key',
        status: 'ready',
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId,
        stepKey: firstKey,
        kind: 'diagram',
        uploadId: null,
        spec: {},
        label: 'Pending',
        nameKey: null,
        status: 'pending',
      },
    ]);

    const calls: Array<Record<string, string>> = [];
    const ai = makeFakeAi(calls);
    const result = await translateGuide(userId, projectId, 'ar', { db, ai });

    expect(result.status).toBe('translated');
    expect(result.locale).toBe('ar');
    expect(result.untranslatedPaths).toContain('overview.limitations[0]');
    expect(result.untranslatedPaths).not.toContain('steps[0].warnings[0]');
    expect(
      calls.filter((call) => 'overview.limitations[0]' in call).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      calls.filter(
        (call) =>
          Object.keys(call).length === 1 &&
          'overview.limitations[0]' in call,
      ).length,
    ).toBe(1);
    expect(
      result.guide.content.overview.limitations[0],
    ).toBe(content.overview.limitations[0]);
    expect(result.guide.content.steps[0]!.warnings[0]).toBe(
      content.steps[0]!.warnings[0],
    );
    const translation = result.guide.checks.translation as {
      sourceGuideId: string;
      untranslatedPaths: string[];
    };
    expect(translation.sourceGuideId).toBe(guideId);
    expect(translation.untranslatedPaths).toContain(
      'overview.limitations[0]',
    );

    const rows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectId));
    expect(rows).toHaveLength(2);
    const translatedRow = rows.find((row) => row.locale === 'ar');
    expect(translatedRow?.version).toBe(1);
    expect(translatedRow?.status).toBe('ready');

    const projectRow = (
      await db
        .select({ activeGuideId: schema.projects.activeGuideId })
        .from(schema.projects)
        .where(eq(schema.projects.id, projectId))
    )[0];
    expect(projectRow?.activeGuideId).toBe(result.guideId);

    const progress = await getProgress(projectId, { db });
    expect(progress.guideId).toBe(result.guideId);
    expect(progress.steps.find((step) => step.stepKey === firstKey)?.status).toBe(
      'done',
    );
    expect(progress.steps.find((step) => step.stepKey === firstKey)?.note).toBe(
      'English note',
    );
    const checklist = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'tool'),
          eq(schema.checklistItems.itemKey, toolKey),
        ),
      );
    expect(checklist.some((item) => item.checked)).toBe(true);

    const copiedVisuals = await db
      .select()
      .from(schema.visuals)
      .where(eq(schema.visuals.guideId, result.guideId));
    expect(copiedVisuals).toHaveLength(1);
    expect(copiedVisuals[0]?.uploadId).toBe(uploadId);
    expect(copiedVisuals[0]?.nameKey).toBeNull();
    expect(copiedVisuals[0]?.label).toBe('Diagram');

    // Switching back copies progress and checklist both ways.
    const switchedBack = await switchGuideLanguage(userId, projectId, 'en', {
      db,
    });
    expect(switchedBack.status).toBe('switched');
    expect(switchedBack.guideId).toBe(guideId);
    const backProgress = await getProgress(projectId, { db });
    expect(backProgress.guideId).toBe(guideId);
    expect(backProgress.steps.find((step) => step.stepKey === firstKey)?.status).toBe(
      'done',
    );

    // A write naming the old twin is redirected to the active guide instead of 409.
    const secondKey = content.steps[1]!.key;
    const twinWrite = await setStepStatus(
      projectId,
      {
        guideId: result.guideId,
        stepKey: secondKey,
        status: 'done',
        confirmOpenEarlier: true,
      },
      { db },
    );
    expect(twinWrite.step?.status).toBe('done');
    const activeProgress = await getProgress(projectId, { db });
    expect(activeProgress.guideId).toBe(guideId);
    expect(
      activeProgress.steps.find((step) => step.stepKey === secondKey)?.status,
    ).toBe('done');

    const state = await getGuideState(userId, projectId, { db });
    expect(state.guides).toHaveLength(2);
  });

  it('makes one translated guide row when two requests translate the same version at once', async () => {
    const { userId, projectId } = await seed(db);
    const calls: Array<Record<string, string>> = [];
    const ai = makeFakeAi(calls);
    const results = await Promise.all([
      translateGuide(userId, projectId, 'ar', { db, ai }),
      translateGuide(userId, projectId, 'ar', { db, ai }),
    ]);
    expect(results.every((result) => result.locale === 'ar')).toBe(true);
    const rows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectId));
    expect(rows.filter((row) => row.locale === 'ar')).toHaveLength(1);
    expect(rows).toHaveLength(2);
  });

  it('uses the scripted Arabic plumbing fixture when source text matches the English fixture', async () => {
    const { userId, projectId } = await seed(db);
    const ai = createAi({ db, env: SCRIPTED_ENV });
    const result = await translateGuide(userId, projectId, 'ar', { db, ai });
    expect(result.guide.content.overview.goal).toContain('خرطوشة');
    expect(result.guide.content.steps[3]?.title).toBe(
      'إعادة الماء وفحص التسريب',
    );
    expect(result.guide.content.steps[3]?.warnings[0]).toBe(
      'توقف وأغلق الصمام إذا تطاير الماء من وصلة.',
    );
  });
  it('fails the translation and saves nothing when the AI itself is unavailable', async () => {
    const { userId, projectId, guideId } = await seed(db);
    let generateCalls = 0;
    const ai = {
      json: async () => ({}),
      async generate() {
        generateCalls += 1;
        throw new AppError('ai_unavailable', 503);
      },
    } as unknown as Ai;

    await expect(
      translateGuide(userId, projectId, 'ar', { db, ai }),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });

    const arabicRows = await db
      .select()
      .from(schema.guides)
      .where(
        and(
          eq(schema.guides.projectId, projectId),
          eq(schema.guides.version, 1),
          eq(schema.guides.locale, 'ar'),
        ),
      );
    expect(arabicRows).toHaveLength(0);
    const [project] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, projectId));
    expect(project?.activeGuideId).toBe(guideId);
    expect(generateCalls).toBeLessThanOrEqual(2);
  });
});

