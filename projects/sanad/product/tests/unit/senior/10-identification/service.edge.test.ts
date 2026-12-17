import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { registerIdentificationJobs } from '@/modules/identification/jobs';
import {
  addMeasurement,
  applyAttributeCorrections,
  confirmIdentification,
  deleteMeasurement,
  getConfirmedProduct,
  getIdentification,
  getLatestIdentification,
  listIdentifications,
  listMeasurements,
  startIdentification,
} from '@/modules/identification/service';
import type { IdentificationResult } from '@/modules/identification/types';
import { createProject } from '@/modules/projects/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-identification-senior-service-secret-0123456789';

function makeResult(
  overrides: Partial<IdentificationResult> = {},
): IdentificationResult {
  return {
    itemType: 'Washing machine',
    attributes: [
      {
        key: 'manufacturer',
        label: 'Manufacturer',
        value: 'Zenith',
        confidence: 90,
        basis: 'user_said',
        evidence: 'You said',
      },
      {
        key: 'model',
        label: 'Model',
        value: 'ZX-4410B',
        confidence: 90,
        basis: 'user_said',
        evidence: 'You said',
      },
    ],
    candidates: [
      {
        name: 'Washing machine ZX-4410B',
        confidence: 90,
        reasons: ['Model code'],
        against: [],
      },
      {
        name: 'Washer-dryer',
        confidence: 50,
        reasons: ['Similar shape'],
        against: [],
      },
    ],
    possibleFaults: [],
    needed: [],
    enoughToProceed: true,
    reasonIfNot: null,
    safetyNow: null,
    ...overrides,
  };
}

async function seedUser(db: Db, suffix: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Senior tester user ${suffix}`,
    email: `senior-ident-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  return userId;
}

async function seedIdentification(
  db: Db,
  projectId: string,
  version: number,
  result: IdentificationResult,
  status: 'proposed' | 'confirmed' | 'rejected' = 'proposed',
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version,
    result: result as unknown as Record<string, unknown>,
    status,
    confirmedByUserAt: status === 'confirmed' ? now : null,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

describe('identification service ownership, confirmations and measurements', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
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
    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');
    registerIdentificationJobs();
  });

  afterEach(async () => {
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  async function makeProject(userId = userA): Promise<string> {
    const project = await createProject(
      userId,
      {
        goal: 'The washing machine will not drain',
        kind: 'repair',
        categorySlug: 'appliances',
      },
      { db },
    );
    return project.id;
  }

  it('returns the same active identification job id when the request is repeated', async () => {
    const projectId = await makeProject();
    const first = await startIdentification(
      userA,
      projectId,
      { text: 'It will not drain' },
      { db },
    );
    const second = await startIdentification(
      userA,
      projectId,
      { text: 'It will not drain' },
      { db },
    );
    expect(first.jobId).toBeTruthy();
    expect(second.jobId).toBe(first.jobId);
  });

  it('refuses to start identification for another user\'s project', async () => {
    const projectId = await makeProject();
    await expect(
      startIdentification(userB, projectId, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('reports AI unavailable and budget reached when starting identification', async () => {
    const projectId = await makeProject();
    await expect(
      startIdentification(
        userA,
        projectId,
        {},
        {
          db,
          aiStatusOverride: {
            available: false,
            reason: 'no_key',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });

    await expect(
      startIdentification(
        userA,
        projectId,
        {},
        {
          db,
          aiStatusOverride: {
            available: false,
            reason: 'budget_reached',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
  });

  it('stores a normalized Arabic measurement and returns localized how-to text', async () => {
    const projectId = await makeProject();
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'الجهد', value: '٢٣٠', unit: 'فولت' },
      { db, locale: 'ar' },
    );

    expect(measurement.value).toBe(230);
    expect(measurement.unit).toBe('V');
    expect(measurement.howTo).toContain('جهاز القياس');
  });

  it('infers an Arabic trailing unit written inside the value', async () => {
    const projectId = await makeProject();
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Voltage', value: '230 فولت' },
      { db },
    );

    expect(measurement.value).toBe(230);
    expect(measurement.unit).toBe('V');
  });

  it('accepts "230 volts" as a value with its unit when no separate unit is sent', async () => {
    const projectId = await makeProject();
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Voltage', value: '230 volts' },
      { db },
    );

    expect(measurement.value).toBe(230);
    expect(measurement.unit).toBe('V');
  });

  it('keeps the kilo prefix when the unit is written inside a voltage value', async () => {
    const projectId = await makeProject();
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Voltage', value: '0.23 kV' },
      { db },
    );

    expect(measurement.value).toBe(0.23);
    expect(measurement.unit).toBe('kV');
  });

  it('rejects a measurement with no unit when none can be inferred', async () => {
    const projectId = await makeProject();
    await expect(
      addMeasurement(
        userA,
        projectId,
        { name: 'Length', value: '32' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'measurement_unit_required' },
    });
  });

  it('rejects a measurement value without a number and a blank name', async () => {
    const projectId = await makeProject();
    await expect(
      addMeasurement(
        userA,
        projectId,
        { name: 'Length', value: 'not a number', unit: 'mm' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'invalid_measurement_value' },
    });

    await expect(
      addMeasurement(
        userA,
        projectId,
        { name: '   ', value: '32', unit: 'mm' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'measurement_name_required' },
    });
  });

  it('deletes a measurement once, then answers 404 on a repeated delete', async () => {
    const projectId = await makeProject();
    const added = await addMeasurement(
      userA,
      projectId,
      { name: 'Outside diameter', value: '32', unit: 'mm' },
      { db },
    );

    const deleted = await deleteMeasurement(userA, projectId, added.id, { db });
    expect(deleted).toEqual({ deleted: true, id: added.id });

    await expect(
      deleteMeasurement(userA, projectId, added.id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('refuses deleting a measurement through a different project of the same user', async () => {
    const projectId = await makeProject();
    const otherProjectId = await makeProject();
    const added = await addMeasurement(
      userA,
      projectId,
      { name: 'Outside diameter', value: '32', unit: 'mm' },
      { db },
    );

    await expect(
      deleteMeasurement(userA, otherProjectId, added.id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const list = await listMeasurements(userA, projectId, { db });
    expect(list.map((measurement) => measurement.id)).toEqual([added.id]);
  });

  it('refuses listing, adding and deleting measurements for another user', async () => {
    const projectId = await makeProject();
    const added = await addMeasurement(
      userA,
      projectId,
      { name: 'Outside diameter', value: '32', unit: 'mm' },
      { db },
    );

    await expect(
      listMeasurements(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      addMeasurement(
        userB,
        projectId,
        { name: 'Outside diameter', value: '25', unit: 'mm' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      deleteMeasurement(userB, projectId, added.id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('requires a doubt confirmation for an uncertain result and records the doubt flag', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(
      db,
      projectId,
      1,
      makeResult({
        enoughToProceed: false,
        reasonIfNot: 'The model code is not clear enough.',
        needed: [
          {
            what: 'Rating plate photo',
            why: 'Confirms the model',
            how: 'photo',
            example: 'Close-up of the label',
            separates: ['Models'],
          },
        ],
      }),
    );

    await expect(
      confirmIdentification(userA, projectId, id, {}, { db }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: {
        detail: 'doubt_confirmation_required',
        requiresDoubtConfirmation: true,
      },
    });

    const confirmed = await confirmIdentification(
      userA,
      projectId,
      id,
      { doubt: true },
      { db },
    );
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.result.confirmedWithDoubt).toBe(true);
    expect(confirmed.project.status).toBe('ready');
    expect(confirmed.confirmedProduct.doubt).toBe(true);
  });

  it('applies a single attribute correction with basis user_said and confidence 90', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(db, projectId, 1, makeResult());

    const confirmed = await confirmIdentification(
      userA,
      projectId,
      id,
      {
        attributes: [
          { key: 'model', label: 'Model', value: 'ZX-9999' },
        ],
      },
      { db },
    );

    const model = confirmed.result.attributes.find(
      (attribute) => attribute.key === 'model',
    );
    expect(model?.value).toBe('ZX-9999');
    expect(model?.basis).toBe('user_said');
    expect(model?.confidence).toBe(90);
    expect(confirmed.confirmedProduct.model).toBe('ZX-9999');
  });

  it('updates the attribute whose label matches when two attributes share the same key', () => {
    const result = makeResult({
      attributes: [
        {
          key: 'other',
          label: 'Electrical rating',
          value: '220 V',
          confidence: 80,
          basis: 'seen_in_photo',
          evidence: '',
        },
        {
          key: 'other',
          label: 'Cord length',
          value: '1 m',
          confidence: 80,
          basis: 'seen_in_photo',
          evidence: '',
        },
      ],
    });

    const corrected = applyAttributeCorrections(result, [
      { key: 'other', label: 'Cord length', value: '1.5 m' },
    ]);

    expect(corrected.attributes[0]?.value).toBe('220 V');
    expect(corrected.attributes[1]?.value).toBe('1.5 m');
    expect(corrected.attributes[1]?.basis).toBe('user_said');
  });

  it('records the chosen alternative candidate and searches for it', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(
      db,
      projectId,
      1,
      makeResult({
        candidates: [
          {
            name: 'Washing machine ZX-4410B',
            confidence: 95,
            reasons: [],
            against: [],
          },
          {
            name: 'Washer-dryer ZX-4410BD',
            confidence: 55,
            reasons: [],
            against: [],
          },
        ],
      }),
    );

    const confirmed = await confirmIdentification(
      userA,
      projectId,
      id,
      { candidateIndex: 1 },
      { db },
    );
    expect(confirmed.result.selectedCandidate).toBe('Washer-dryer ZX-4410BD');

    const product = await getConfirmedProduct(userA, projectId, { db });
    expect(product?.searchTerms).toContain('Washer-dryer ZX-4410BD');
  });

  it('rejects the earlier confirmed version when another version is confirmed', async () => {
    const projectId = await makeProject();
    const firstId = await seedIdentification(db, projectId, 1, makeResult());
    const secondId = await seedIdentification(db, projectId, 2, makeResult());

    await confirmIdentification(userA, projectId, firstId, {}, { db });
    await confirmIdentification(userA, projectId, secondId, {}, { db });

    const versions = await listIdentifications(userA, projectId, { db });
    const byVersion = new Map(versions.map((version) => [version.version, version.status]));
    expect(byVersion.get(2)).toBe('confirmed');
    expect(byVersion.get(1)).toBe('rejected');
  });

  it('supports all getConfirmedProduct overloads while isolating another user', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(db, projectId, 1, makeResult());
    await confirmIdentification(userA, projectId, id, {}, { db });

    expect(await getConfirmedProduct(projectId, { db })).not.toBeNull();
    expect(await getConfirmedProduct(db, projectId)).not.toBeNull();
    expect(await getConfirmedProduct(userA, projectId, { db })).not.toBeNull();
    expect(await getConfirmedProduct(userB, projectId, { db })).toBeNull();
  });

  it('masks serial attribute values and excludes them from confirmed search terms', async () => {
    const projectId = await makeProject();
    const serial = 'SN123456789';
    const id = await seedIdentification(
      db,
      projectId,
      1,
      makeResult({
        attributes: [
          {
            key: 'manufacturer',
            label: 'Manufacturer',
            value: 'Zenith',
            confidence: 90,
            basis: 'user_said',
            evidence: '',
          },
          {
            key: 'model',
            label: 'Model',
            value: 'ZX-4410B',
            confidence: 90,
            basis: 'user_said',
            evidence: '',
          },
          {
            key: 'serial',
            label: 'Serial number',
            value: serial,
            confidence: 90,
            basis: 'user_said',
            evidence: '',
          },
        ],
      }),
    );
    await confirmIdentification(userA, projectId, id, {}, { db });

    const product = await getConfirmedProduct(userA, projectId, { db });
    const serialAttribute = product?.attributes.find(
      (attribute) => attribute.key === 'serial',
    );
    expect(serialAttribute?.value).toBe('*******6789');
    expect(product?.searchTerms.join(' ')).not.toContain(serial);
  });

  it('answers another user with 404 for every identification read function', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(db, projectId, 1, makeResult());

    await expect(
      getLatestIdentification(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getIdentification(userB, projectId, id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      listIdentifications(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      confirmIdentification(userB, projectId, id, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });
});
