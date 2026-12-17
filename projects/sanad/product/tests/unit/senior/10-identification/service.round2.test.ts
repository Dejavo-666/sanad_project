import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { addMeasurement } from '@/modules/identification/service';
import { createProject } from '@/modules/projects/service';

const TEST_SECRET = 'sanad-identification-senior-round2-service-secret-0123456789';

describe('identification measurement extraction round 2 edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userA: string;
  let projectId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();

    db = await createTestDb();
    userA = crypto.randomUUID();
    await db.insert(schema.user).values({
      id: userA,
      name: 'Senior tester round 2 user',
      email: `senior-ident-r2-${userA.slice(0, 6)}@example.com`,
    });
    const project = await createProject(
      userA,
      {
        goal: 'Identify the item in front of me',
        kind: 'repair',
        categorySlug: 'appliances',
      },
      { db },
    );
    projectId = project.id;
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('stores the metre unit as lowercase m, not the nominal M unit', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Cable length', value: '1.5', unit: 'm' },
      { db },
    );

    expect(measurement.value).toBe(1.5);
    expect(measurement.unit).toBe('m');
  });

  it('infers the metre unit from a value ending in m', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Cable length', value: '1.5 m' },
      { db },
    );

    expect(measurement.value).toBe(1.5);
    expect(measurement.unit).toBe('m');
  });

  it('keeps the kilo prefix for a value written with an Arabic kilovolt unit', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'الجهد', value: '٠٫٢٣ كيلوفولت' },
      { db, locale: 'ar' },
    );

    expect(measurement.value).toBe(0.23);
    expect(measurement.unit).toBe('kV');
  });

  it('infers the square millimetre unit written as mm2 in the value', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Wire cross-section', value: '2.5 mm2' },
      { db },
    );

    expect(measurement.value).toBe(2.5);
    expect(measurement.unit).toBe('mm²');
  });

  it('infers the square millimetre unit written as mm² with a decimal comma', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Wire cross-section', value: '2,5 mm²' },
      { db },
    );

    expect(measurement.value).toBe(2.5);
    expect(measurement.unit).toBe('mm²');
  });

  it('infers cubic metres per hour written as m³/h in the value', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Water flow', value: '12 m³/h' },
      { db },
    );

    expect(measurement.value).toBe(12);
    expect(measurement.unit).toBe('m³/h');
  });

  it('infers the torque unit written as Nm in the value', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Bolt torque', value: '10 Nm' },
      { db },
    );

    expect(measurement.value).toBe(10);
    expect(measurement.unit).toBe('Nm');
  });
});
