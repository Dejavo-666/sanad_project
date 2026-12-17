import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { registerIdentificationJobs } from '@/modules/identification/jobs';
import {
  addMeasurement,
  confirmIdentification,
  getConfirmedProduct,
  getLatestIdentification,
  listIdentifications,
  listMeasurements,
  runIdentification,
} from '@/modules/identification/service';
import type { IdentificationRead, IdentificationResult } from '@/modules/identification/types';
import { addProjectUploads, createProject, getProject } from '@/modules/projects/service';
import { createUpload } from '@/modules/uploads/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import { createSmallJpeg, createWavFixture } from '../../fixtures/uploads';

const TEST_SECRET = 'sanad-identification-unit-test-secret-0123456789abcdef';

const READ_FIXTURE: IdentificationRead = {
  labels: [
    {
      uploadIndex: 0,
      lines: ['Front panel', '?odel covered by shadow'],
      codes: [],
    },
    {
      uploadIndex: 1,
      lines: ['Zenith', 'ZX-4410B', '220 V ~ 50 Hz'],
      codes: [
        { text: 'ZX-4410B', kind: 'model', legible: 'clear' },
      ],
    },
  ],
  visible: [{ uploadIndex: 0, observations: ['White box-shaped appliance'] }],
};

const MATCH_FIXTURE: IdentificationResult = {
  itemType: 'Washing machine',
  attributes: [
    {
      key: 'category',
      label: 'Category',
      value: 'Home appliances',
      confidence: 80,
      basis: 'seen_in_photo',
      evidence: 'Box-shaped appliance',
    },
    {
      key: 'manufacturer',
      label: 'Manufacturer',
      value: 'Zenith',
      confidence: 99,
      basis: 'read_from_label',
      evidence: 'Top of label',
    },
    {
      key: 'model',
      label: 'Model',
      value: 'ZX-4410B',
      confidence: 99,
      basis: 'read_from_label',
      evidence: 'Printed model code',
    },
  ],
  candidates: [
    {
      name: 'Washing machine ZX-4410B',
      confidence: 99,
      reasons: ['Front-loading shape'],
      against: ['Unknown brand'],
    },
    {
      name: 'Washer-dryer',
      confidence: 55,
      reasons: ['Similar shape'],
      against: ['No dryer controls'],
    },
  ],
  possibleFaults: [],
  needed: [
    {
      what: 'Rating plate photo',
      why: 'Confirms the exact model',
      how: 'photo',
      example: 'A sharp close-up of the label',
      separates: ['Washing machine', 'Washer-dryer'],
    },
  ],
  enoughToProceed: true,
  reasonIfNot: 'The model code is not clear enough.',
  safetyNow: 'Unplug the appliance before opening any panel.',
};

async function seedUser(db: Db, suffix: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `User ${suffix}`,
    email: `identification-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  return userId;
}

describe('identification service', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let storage: LocalStorage;
  let tempFilesDir: string;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();

    db = await createTestDb();
    tempFilesDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-identification-test-'));
    storage = new LocalStorage(tempFilesDir);
    setStorageForTests(storage);

    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');
    registerIdentificationJobs();
    registerScript('identify.read', () => READ_FIXTURE);
    registerScript('identify.match', () => MATCH_FIXTURE);
  });

  afterEach(async () => {
    clearScripts();
    clearJobsRegistryForTests();
    resetStorageForTests();
    resetAiForTests();
    await fs.rm(tempFilesDir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  async function seedProjectWithPhoto(): Promise<{ projectId: string; uploadId: string }> {
    const project = await createProject(
      userA,
      {
        goal: 'The washing machine will not drain',
        kind: 'repair',
        categorySlug: 'appliances',
      },
      { db },
    );
    const upload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(240, 180, { r: 11, g: 85, b: 97 }),
        originalName: 'front.jpg',
      },
      { db, storage },
    );
    await addProjectUploads(userA, project.id, [upload.id], { db });
    return { projectId: project.id, uploadId: upload.id };
  }

  it('asks for a rating plate from an unclear photo, becomes confident with a second photo, and confirms', async () => {
    const { projectId } = await seedProjectWithPhoto();

    const first = await runIdentification(
      userA,
      projectId,
      { locale: 'en' },
      { db, storage },
    );
    expect(first.version).toBe(1);
    expect(first.result.enoughToProceed).toBe(false);
    expect(first.result.candidates[0]?.confidence).toBeLessThan(70);
    expect(first.result.needed.length).toBeGreaterThan(0);

    const secondUpload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(240, 180, { r: 40, g: 40, b: 40 }),
        originalName: 'label.jpg',
      },
      { db, storage },
    );
    await addProjectUploads(userA, projectId, [secondUpload.id], { db });

    const second = await runIdentification(
      userA,
      projectId,
      { locale: 'en' },
      { db, storage },
    );
    expect(second.version).toBe(2);
    expect(second.result.enoughToProceed).toBe(true);
    expect(second.result.candidates[0]?.confidence).toBeGreaterThanOrEqual(70);

    await expect(
      confirmIdentification(userB, projectId, second.id, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const confirmed = await confirmIdentification(
      userA,
      projectId,
      second.id,
      {},
      { db },
    );
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.project.status).toBe('ready');

    const versions = await listIdentifications(userA, projectId, { db });
    expect(versions.map((version) => version.version)).toEqual([2, 1]);

    const product = await getConfirmedProduct(projectId, { db });
    expect(product?.manufacturer).toBe('Zenith');
    expect(product?.model).toBe('ZX-4410B');
    expect(product?.doubt).toBe(false);
    expect(product?.searchTerms).toContain('ZX-4410B');
  });

  it('requires a second confirmation for an uncertain result and records doubt', async () => {
    const { projectId } = await seedProjectWithPhoto();
    const first = await runIdentification(
      userA,
      projectId,
      { locale: 'ar' },
      { db, storage },
    );

    await expect(
      confirmIdentification(userA, projectId, first.id, {}, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const confirmed = await confirmIdentification(
      userA,
      projectId,
      first.id,
      { confirmedWithDoubt: true },
      { db },
    );
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.result.confirmedWithDoubt).toBe(true);

    const product = await getConfirmedProduct(userA, projectId, { db });
    expect(product?.doubt).toBe(true);
  });

  it('stores and lists measurements with unusual input and localized how-to text', async () => {
    const { projectId } = await seedProjectWithPhoto();

    const added = await addMeasurement(
      userA,
      projectId,
      { name: 'Outside diameter', value: '٣٢', unit: 'millimeters' },
      { db, locale: 'en' },
    );
    expect(added.value).toBe(32);
    expect(added.unit).toBe('mm');
    expect(added.howTo.toLowerCase()).toContain('caliper');

    const arabic = await addMeasurement(
      userA,
      projectId,
      { name: 'تدفق الماء', value: '12,5', unit: 'لتر/دقيقة' },
      { db, locale: 'ar' },
    );
    expect(arabic.value).toBe(12.5);
    expect(arabic.unit).toBe('L/min');
    expect(arabic.howTo).toContain('دلو');

    const list = await listMeasurements(userA, projectId, { db });
    expect(list).toHaveLength(2);

    await expect(
      listMeasurements(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('keeps voice notes when an image is present and sends both to identify.match', async () => {
    const { projectId } = await seedProjectWithPhoto();
    const voiceUpload = await createUpload(
      {
        userId: userA,
        data: createWavFixture(512),
        originalName: 'voice-note.wav',
        intent: 'audio',
      },
      { db, storage },
    );
    await addProjectUploads(userA, projectId, [voiceUpload.id], { db });

    let matchPartKinds: string[] = [];
    registerScript('identify.match', (input) => {
      matchPartKinds = (input.parts ?? []).map((part) => part.kind);
      return MATCH_FIXTURE;
    });

    await runIdentification(userA, projectId, { locale: 'en' }, { db, storage });

    expect(matchPartKinds).toContain('image');
    expect(matchPartKinds).toContain('audio');
  });

  it('stores a new version and keeps old versions, and checks ownership on identify', async () => {
    const { projectId } = await seedProjectWithPhoto();

    await expect(
      runIdentification(userB, projectId, { locale: 'en' }, { db, storage }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    await runIdentification(userA, projectId, { locale: 'en' }, { db, storage });
    await runIdentification(userA, projectId, { locale: 'en' }, { db, storage });
    const latest = await getLatestIdentification(userA, projectId, { db });
    expect(latest?.version).toBe(2);
    const project = await getProject(userA, projectId, { db });
    expect(project.status).toBe('identifying');
  });
});
