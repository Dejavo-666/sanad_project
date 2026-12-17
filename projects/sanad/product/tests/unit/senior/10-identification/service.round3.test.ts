import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { addMeasurement } from '@/modules/identification/service';
import { createProject } from '@/modules/projects/service';

const TEST_SECRET = 'sanad-identification-senior-round3-service-secret-0123456789';

describe('identification measurement extraction round 3 edge cases', () => {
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
      name: 'Senior tester round 3 user',
      email: `senior-ident-r3-${userA.slice(0, 6)}@example.com`,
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

  it('keeps the prefix for required Arabic prefixed units written after the number', async () => {
    const cases = [
      ['0.5 ملي فولت', 'mV'],
      ['2 كيلوواط', 'kW'],
      ['20 ملي أمبير', 'mA'],
      ['100 كيلو باسكال', 'kPa'],
      ['0.23 كيلوفولت', 'kV'],
    ] as const;

    for (const [value, expectedUnit] of cases) {
      const measurement = await addMeasurement(
        userA,
        projectId,
        { name: 'Reading', value },
        { db, locale: 'ar' },
      );
      expect(measurement.unit).toBe(expectedUnit);
    }
  });

  it('keeps the Arabic kilo prefix when a non-breaking space separates the words', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'الجهد', value: '0.23 كيلو\u00a0فولت' },
      { db, locale: 'ar' },
    );

    expect(measurement.value).toBe(0.23);
    expect(measurement.unit).toBe('kV');
  });

  it('keeps the Arabic kilo prefix when extra spaces separate the words', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'الجهد', value: '0.23 كيلو  فولت' },
      { db, locale: 'ar' },
    );

    expect(measurement.value).toBe(0.23);
    expect(measurement.unit).toBe('kV');
  });

  it('infers the metre unit from a value written as metres', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Cable length', value: '1.5 metres' },
      { db },
    );

    expect(measurement.value).toBe(1.5);
    expect(measurement.unit).toBe('m');
  });

  it('does not infer a trailing m from inside a longer word', async () => {
    await expect(
      addMeasurement(
        userA,
        projectId,
        { name: 'Length', value: '12 custom' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'measurement_unit_required' },
    });
  });

  it('infers mm2, m3/h and Nm when the unit is attached to the number', async () => {
    const cases = [
      ['2.5mm2', 'mm²'],
      ['12m3/h', 'm³/h'],
      ['10Nm', 'Nm'],
    ] as const;

    for (const [value, expectedUnit] of cases) {
      const measurement = await addMeasurement(
        userA,
        projectId,
        { name: 'Reading', value },
        { db },
      );
      expect(measurement.unit).toBe(expectedUnit);
    }
  });

  it('keeps uppercase M as the nominal thread unit in a value', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Thread size', value: '8 M' },
      { db },
    );

    expect(measurement.value).toBe(8);
    expect(measurement.unit).toBe('M');
  });

  it('normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value', async () => {
    const measurement = await addMeasurement(
      userA,
      projectId,
      { name: 'Outside diameter', value: '۱۲٫۵ سم' },
      { db },
    );

    expect(measurement.value).toBe(12.5);
    expect(measurement.unit).toBe('cm');
  });
});
