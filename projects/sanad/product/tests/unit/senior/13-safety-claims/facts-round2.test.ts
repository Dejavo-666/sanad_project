import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  extractFacts,
  verifyFact,
} from '@/modules/claims/facts';
import { createProject } from '@/modules/projects/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';

const TEST_SECRET = 'sanad-senior-facts-round2-secret-0123456789abcdef';

type SeedDocOptions = {
  sourceType?: schema.DocumentSourceType;
  models?: string[];
  title?: string;
  pages: string[];
};

async function seedUser(db: Db, label: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Round Two Fact User ${label}`,
    email: `senior-r2-facts-${label}-${userId.slice(0, 8)}@example.com`,
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Check the drain pump tightening torque and temperature range',
      kind: 'repair',
      categorySlug: 'appliances',
    },
    { db },
  );
  return project.id;
}

async function seedDocument(
  db: Db,
  ownerId: string,
  options: SeedDocOptions,
): Promise<string> {
  const documentId = crypto.randomUUID();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId,
    title: options.title ?? 'Washer service manual',
    sourceType: options.sourceType ?? 'user',
    models: options.models ?? [],
    status: 'ready',
    pages: options.pages.length,
  });
  await db.insert(schema.documentPages).values(
    options.pages.map((text, index) => ({
      id: crypto.randomUUID(),
      documentId,
      page: index + 1,
      text,
    })),
  );
  return documentId;
}

describe('senior claims fact verification round 2 edge cases', () => {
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
  let projectId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    db = await createTestDb();
    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');
    projectId = await seedProject(db, userA);
  });

  afterEach(() => {
    clearScripts();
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

  it('refuses a negative value that only appears as the second bound of a range', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Storage temperature range is 10–12 °C for the sensor.'],
    });
    const result = await verifyFact(
      {
        name: 'Storage temperature',
        value: '-12',
        unit: '°C',
        quote: 'Storage temperature range is 10–12 °C',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('value_not_in_quote');
  });

  it('accepts a curly apostrophe in the quote when the page uses a straight apostrophe', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ["The charger's output is 12 V at 2 A."],
    });
    const result = await verifyFact(
      {
        name: 'Charger output voltage',
        value: '12',
        unit: 'V',
        quote: 'The charger’s output is 12 V at 2 A.',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
  });

  it('accepts the inch unit when the quote uses a curly inch mark', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Clearance is 2” at the rear of the casing.'],
    });
    const result = await verifyFact(
      {
        name: 'Rear clearance',
        value: '2',
        unit: 'in',
        quote: 'Clearance is 2” at the rear of the casing',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
  });

  it('does not take the unit from an earlier table separated by a blank line', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: [
        'Voltage    230 V\nTorque    25 Nm\n\nTighten the screw    25',
      ],
    });
    const result = await verifyFact(
      {
        name: 'Screw setting',
        value: '25',
        unit: 'V',
        quote: 'Tighten the screw    25',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('unit_not_in_quote_or_heading');
  });

  it('does not return another user document id for a quote that is too short', async () => {
    const allowedDoc = await seedDocument(db, userA, {
      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
    });
    const secretDoc = await seedDocument(db, userB, {
      title: 'B Secret Manual',
      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
    });
    const result = await verifyFact(
      {
        name: 'Leaked torque',
        value: '25',
        unit: 'Nm',
        quote: 'Use 25 Nm',
        documentId: secretDoc,
        page: 1,
      },
      { db, userId: userA, allowedDocumentIds: [allowedDoc] },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('quote_too_short');
    expect(result.documentId).toBeNull();
  });

  it('does not store a foreign document link or page for a short quote', async () => {
    const allowedDoc = await seedDocument(db, userA, {
      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
    });
    const secretDoc = await seedDocument(db, userB, {
      title: 'B Secret Manual',
      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
    });

    registerScript('facts.extract', () => ({
      facts: [
        {
          name: 'Leaked short torque',
          value: '25',
          unit: 'Nm',
          quote: 'Use 25 Nm',
          documentId: secretDoc,
          page: 1,
        },
      ],
    }));

    await extractFacts(
      { id: projectId },
      ['tightening torque'],
      [allowedDoc],
      { db, userId: userA },
    );

    const rows = await db.select().from(schema.facts);
    const leaked = rows.find((row) => row.name === 'Leaked short torque');
    expect(leaked).toBeDefined();
    expect(leaked?.documentId).toBeNull();
    expect(leaked?.page).toBeNull();
  });
});
