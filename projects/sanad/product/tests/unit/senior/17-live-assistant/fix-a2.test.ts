import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  addAssistantChangeToGuide,
  detectEmergencyActions,
  setAssistantJobDepsForTests,
} from '@/modules/assistant/service';
import { AssistantMessageCard } from '@/modules/assistant/components/AssistantMessageCard';
import type { AssistantCheckMessageView } from '@/modules/assistant/types';
import enAssistant from '../../../../messages/en/assistant.json';
import arAssistant from '../../../../messages/ar/assistant.json';
import enClaims from '../../../../messages/en/claims.json';
import arClaims from '../../../../messages/ar/claims.json';
import enExpert from '../../../../messages/en/expert.json';
import arExpert from '../../../../messages/ar/expert.json';
import enSafety from '../../../../messages/en/safety.json';
import arSafety from '../../../../messages/ar/safety.json';
import enUi from '../../../../messages/en/ui.json';
import arUi from '../../../../messages/ar/ui.json';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  MemoryStorage,
  makeAi,
  seedGuide,
  seedProject,
  seedUpload,
  seedUser,
} from '../../assistant/helpers';
import { baseCheck, runCheckJob, sendCheck } from './helpers';

const TEST_SECRET = 'sanad-assistant-senior-fix-a2-secret-0123456789abcd';

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
}>;

function wrap(element: ReactNode, locale: 'en' | 'ar' = 'en'): string {
  const messages =
    locale === 'ar'
      ? {
          assistant: arAssistant,
          claims: arClaims,
          expert: arExpert,
          safety: arSafety,
          ui: arUi,
        }
      : {
          assistant: enAssistant,
          claims: enClaims,
          expert: enExpert,
          safety: enSafety,
          ui: enUi,
        };
  return renderToStaticMarkup(
    createElement(Provider, { locale, messages }, element),
  );
}

function checkMessage(
  overrides: Partial<AssistantCheckMessageView> = {},
): AssistantCheckMessageView {
  return {
    id: 'check-1',
    conversationId: 'conv-1',
    role: 'assistant',
    kind: 'check',
    check: baseCheck(),
    trust: 'general_ai',
    checks: { hits: [], rewritten: false, masked: false },
    inReplyToMessageId: 'user-1',
    stepKey: 'fit_cartridge',
    createdAt: '2026-12-16T00:00:00.000Z',
    locale: 'en',
    photoUploadId: null,
    expectedPhotoUploadId: null,
    feedback: null,
    feedbackAt: null,
    addedToGuide: false,
    guideId: null,
    safetyChecks: [],
    ...overrides,
  };
}

describe('senior assistant fix attempt 2 edge checks', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storage: MemoryStorage;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setAssistantJobDepsForTests(null);
    await db.delete(schema.user);
    storage = new MemoryStorage();
  });

  afterEach(() => {
    setAssistantJobDepsForTests(null);
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('renders a re-identify link for a check that reports another product', () => {
    const message = checkMessage({
      check: baseCheck({
        decision: 'check_first',
        decisionReason: 'The photo shows a different product than the confirmed one.',
      }),
    });
    const enHtml = wrap(
      createElement(AssistantMessageCard, {
        projectId: 'project-1',
        locale: 'en',
        message,
        facts: [],
      }),
      'en',
    );
    expect(enHtml).toContain('data-testid="assistant-reidentify-link"');
    expect(enHtml).toContain(
      '/en/projects/project-1#project-identification',
    );
    const arHtml = wrap(
      createElement(AssistantMessageCard, {
        projectId: 'project-1',
        locale: 'ar',
        message: { ...message, locale: 'ar' },
        facts: [],
      }),
      'ar',
    );
    expect(arHtml).toContain('data-testid="assistant-reidentify-link"');
    expect(arHtml).toContain(
      '/ar/projects/project-1#project-identification',
    );

    const normalHtml = wrap(
      createElement(AssistantMessageCard, {
        projectId: 'project-1',
        locale: 'en',
        message: checkMessage(),
        facts: [],
      }),
      'en',
    );
    expect(normalHtml).not.toContain('data-testid="assistant-reidentify-link"');
  });

  it('does not treat a passing decisionReason that says it cannot see any problems as a photo problem', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: true,
        whyNot: '',
        decision: 'continue',
        decisionReason: 'I cannot see any problems; everything looks right.',
        correct: ['The new cartridge is in place.'],
      }),
    );
    const sent = await sendCheck(
      db,
      storage,
      userId,
      projectId,
      {
        uploadIds: [uploadId],
        guideId: guide.id,
        stepKey: 'fit_cartridge',
      },
      ai,
    );
    const message = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.check.canJudge).toBe(true);
    expect(message.check.decision).toBe('continue');
  });

  it('does not add a passing check decisionReason as a guide instruction', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: true,
        whyNot: '',
        decision: 'continue',
        decisionReason: 'Everything matches the step, so you can go on.',
        correct: ['The new cartridge is in place.'],
        incorrect: [],
        missing: [],
        inspectCloser: [],
      }),
    );
    const sent = await sendCheck(
      db,
      storage,
      userId,
      projectId,
      {
        uploadIds: [uploadId],
        guideId: guide.id,
        stepKey: 'fit_cartridge',
      },
      ai,
    );
    const check = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    await expect(
      addAssistantChangeToGuide(
        userId,
        projectId,
        { messageId: check.id, kind: 'correction' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'nothing_to_add' },
    });
  });

  it('does not treat unrelated leak or bleach safety wording as an emergency', () => {
    expect(
      detectEmergencyActions('There is a water leak near the gas stove.'),
    ).toEqual([]);
    expect(
      detectEmergencyActions('Keep bleach away from your eyes.'),
    ).toEqual([]);
  });

  it('does not treat a past fire alarm test as a fire emergency', () => {
    expect(detectEmergencyActions('We tested the fire alarm today.')).toEqual(
      [],
    );
  });
});
