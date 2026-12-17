import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  detectFactConflicts,
  extractFacts,
  factsToAllowed,
  listFacts,
  resolveFactConflict,
  verifyFact,
} from '@/modules/claims/facts';
import { deleteDocument } from '@/modules/documents/service';
import { createProject } from '@/modules/projects/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';

const TEST_SECRET = 'sanad-facts-unit-test-secret-0123456789abcdef';

type SeedDocOptions = {
  sourceType?: schema.DocumentSourceType;
  models?: string[];
  pages: string[];
};

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Fact User',
    email: `facts-${userId.slice(0, 8)}@example.com`,
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Check the drain pump tightening torque and pressure',
      kind: 'repair',
      categorySlug: 'appliances',
    },
    { db },
  );
  return project.id;
}

async function seedDocument(
  db: Db,
  userId: string,
  options: SeedDocOptions,
): Promise<string> {
  const documentId = crypto.randomUUID();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: 'Washer service manual',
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

async function insertFactRow(
  db: Db,
  input: {
    projectId: string;
    documentId: string | null;
    page: number | null;
    name: string;
    value: string;
    unit: string;
    quote: string;
    trust?: schema.TrustLevel;
    verified?: boolean;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.facts).values({
    id,
    projectId: input.projectId,
    documentId: input.documentId,
    page: input.page,
    name: input.name,
    value: input.value,
    unit: input.unit,
    quote: input.quote,
    trust: input.trust ?? 'user_document',
    verified: input.verified ?? true,
  });
  return id;
}

describe('claims fact verification and storage', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userId: string;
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
    userId = await seedUser(db);
    projectId = await seedProject(db, userId);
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

  it('accepts a real fact and corrects the page to the one before or after', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'Cover page of the pump manual.',
        'First page without the torque value.',
        'Tighten the drain pump screw to 25 Nm after refitting the seal.',
      ],
    });

    const result = await verifyFact(
      {
        name: 'Drain pump screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the drain pump screw to 25 Nm',
        documentId,
        page: 2,
      },
      { db, userId },
    );

    expect(result.verified).toBe(true);
    expect(result.page).toBe(3);
    expect(result.correctedPage).toBe(3);
    expect(result.trust).toBe('user_document');
  });

  it('refuses a changed number, a number inside a longer number, and a missing quote', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'Maximum load of the appliance is 125 W on the rating plate.',
        'Tighten the drain pump screw to 25 Nm after refitting the seal.',
      ],
    });

    const changed = await verifyFact(
      {
        name: 'Pump torque',
        value: '30',
        unit: 'Nm',
        quote: 'Tighten the drain pump screw to 25 Nm',
        documentId,
        page: 2,
      },
      { db },
    );
    expect(changed.verified).toBe(false);
    expect(changed.reason).toBe('value_not_in_quote');

    const partOfLonger = await verifyFact(
      {
        name: 'Power',
        value: '25',
        unit: 'W',
        quote: 'Maximum load of the appliance is 125 W',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(partOfLonger.verified).toBe(false);
    expect(partOfLonger.reason).toBe('value_not_in_quote');

    const missingQuote = await verifyFact(
      {
        name: 'Pump torque',
        value: '25',
        unit: 'Nm',
        quote: 'This sentence does not exist anywhere in the manual',
        documentId,
        page: 2,
      },
      { db },
    );
    expect(missingQuote.verified).toBe(false);
    expect(missingQuote.reason).toBe('quote_not_found');
  });

  it('refuses a quote from a page more than one page away from the stated page', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'Page one lists general safety warnings only.',
        'Page two lists cleaning steps for the filter.',
        'Page three lists the drum bearing inspection.',
        'Tighten the drain pump screw to 25 Nm after refitting the seal.',
      ],
    });
    const result = await verifyFact(
      {
        name: 'Pump torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the drain pump screw to 25 Nm',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('quote_not_found');
  });

  it('accepts decimal commas, Arabic digits and words hyphenated at line ends', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'Set the water pressure to 2.5 bar before the test.',
        'Tight-\nening the drain pump screw to 25 Nm before use.',
        'الضغط المطلوب لمضخة الماء هو ٢٥ بار قبل التشغيل.',
      ],
    });

    const decimalComma = await verifyFact(
      {
        name: 'Water pressure',
        value: '2,5',
        unit: 'bar',
        quote: 'Set the water pressure to 2,5 bar',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(decimalComma.verified).toBe(true);

    const brokenLine = await verifyFact(
      {
        name: 'Pump torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tightening the drain pump screw to 25 Nm before use.',
        documentId,
        page: 2,
      },
      { db },
    );
    expect(brokenLine.verified).toBe(true);

    const arabicDigits = await verifyFact(
      {
        name: 'ضغط الماء',
        value: '25',
        unit: 'بار',
        quote: 'الضغط المطلوب لمضخة الماء هو ٢٥ بار قبل التشغيل.',
        documentId,
        page: 3,
      },
      { db },
    );
    expect(arabicDigits.verified).toBe(true);
  });

  it('accepts a unit on the same table heading line and refuses when the unit is absent', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'Table 4: Electrical specifications (V)\nMaximum load 2300',
        'Maximum load 2300',
      ],
    });

    const withHeading = await verifyFact(
      {
        name: 'Maximum load',
        value: '2300',
        unit: 'V',
        quote: 'Maximum load 2300',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(withHeading.verified).toBe(true);

    const withoutUnit = await verifyFact(
      {
        name: 'Maximum load',
        value: '2300',
        unit: 'V',
        quote: 'Maximum load 2300',
        documentId,
        page: 2,
      },
      { db },
    );
    expect(withoutUnit.verified).toBe(false);
    expect(withoutUnit.reason).toBe('unit_not_in_quote_or_heading');
  });

  it('refuses a quote that names a model different from the product model', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: [
        'For model WAE24460GC/08 tighten the drain screw to 25 Nm.',
      ],
    });
    const mismatch = await verifyFact(
      {
        name: 'Drain screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'For model WAE24460GC/08 tighten the drain screw to 25 Nm.',
        documentId,
        page: 1,
      },
      { db, product: { model: 'WAU28T90' } },
    );
    expect(mismatch.verified).toBe(false);
    expect(mismatch.reason).toBe('model_mismatch');

    const match = await verifyFact(
      {
        name: 'Drain screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'For model WAE24460GC/08 tighten the drain screw to 25 Nm.',
        documentId,
        page: 1,
      },
      { db, product: { model: 'WAE24460GC/08' } },
    );
    expect(match.verified).toBe(true);
  });

  it('follows document source type for trust and marks deleted-document facts unverified', async () => {
    const manufacturerDoc = await seedDocument(db, userId, {
      sourceType: 'manufacturer',
      pages: ['Tighten the drain pump screw to 25 Nm after refitting the seal.'],
    });
    const standardDoc = await seedDocument(db, userId, {
      sourceType: 'standard',
      pages: ['Set the water pressure to 2.5 bar before the test.'],
    });
    const userDoc = await seedDocument(db, userId, {
      sourceType: 'user',
      pages: ['Maximum load of the appliance is 125 W on the rating plate.'],
    });

    const makerFact = await verifyFact(
      {
        name: 'Pump torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the drain pump screw to 25 Nm',
        documentId: manufacturerDoc,
        page: 1,
      },
      { db },
    );
    expect(makerFact.trust).toBe('manufacturer');

    const standardFact = await verifyFact(
      {
        name: 'Water pressure',
        value: '2.5',
        unit: 'bar',
        quote: 'Set the water pressure to 2.5 bar',
        documentId: standardDoc,
        page: 1,
      },
      { db },
    );
    expect(standardFact.trust).toBe('standard');

    const userFact = await verifyFact(
      {
        name: 'Power',
        value: '125',
        unit: 'W',
        quote: 'Maximum load of the appliance is 125 W',
        documentId: userDoc,
        page: 1,
      },
      { db },
    );
    expect(userFact.trust).toBe('user_document');

    const factId = await insertFactRow(db, {
      projectId,
      documentId: userDoc,
      page: 1,
      name: 'Power',
      value: '125',
      unit: 'W',
      quote: 'Maximum load of the appliance is 125 W',
    });

    await deleteDocument(userId, userDoc, { db });

    const after = await listFacts(projectId, { db });
    const deletedFact = after.find((fact) => fact.id === factId);
    expect(deletedFact?.verified).toBe(false);
    expect(deletedFact?.documentId).toBeNull();
    expect(await listFacts(projectId, { verified: true, db })).not.toContainEqual(
      expect.objectContaining({ id: factId }),
    );
  });

  it('detects conflicts between verified facts and excludes conflicts from allowed numbers', async () => {
    const documentA = await seedDocument(db, userId, {
      pages: ['Tighten the drain screw to 25 Nm after refitting the seal.'],
    });
    const documentB = await seedDocument(db, userId, {
      pages: ['Tighten the drain screw to 30 Nm after refitting the seal.'],
    });

    await insertFactRow(db, {
      projectId,
      documentId: documentA,
      page: 1,
      name: 'Drain screw torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 25 Nm',
    });
    await insertFactRow(db, {
      projectId,
      documentId: documentB,
      page: 1,
      name: 'Drain screw torque',
      value: '30',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 30 Nm',
    });
    await insertFactRow(db, {
      projectId,
      documentId: documentA,
      page: 1,
      name: 'Maximum pressure',
      value: '2.5',
      unit: 'bar',
      quote: 'Pressure is 2.5 bar',
    });
    await insertFactRow(db, {
      projectId,
      documentId: documentA,
      page: 1,
      name: 'Unverified value',
      value: '99',
      unit: 'W',
      quote: 'Unverified value',
      verified: false,
    });

    const verified = await listFacts(projectId, { verified: true, db });
    const conflicts = detectFactConflicts(verified);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.factIds).toHaveLength(2);

    const conflicting = verified.filter((fact) => fact.conflict);
    expect(conflicting).toHaveLength(2);

    const allowed = factsToAllowed(verified);
    expect(allowed).toEqual([
      { value: 2.5, unit: 'bar', source: 'fact' },
    ]);
  });

  it('extracts facts only from allowed documents and stores verification results', async () => {
    const allowedDoc = await seedDocument(db, userId, {
      pages: ['Tighten the drain pump screw to 25 Nm after refitting the seal.'],
    });
    const otherDoc = await seedDocument(db, userId, {
      pages: ['The maximum load of the appliance is 125 W on the rating plate.'],
    });

    registerScript('facts.extract', () => ({
      facts: [
        {
          name: 'Drain pump screw torque',
          value: '25',
          unit: 'Nm',
          quote: 'Tighten the drain pump screw to 25 Nm',
          documentId: allowedDoc,
          page: 1,
        },
        {
          name: 'Maximum load',
          value: '125',
          unit: 'W',
          quote: 'The maximum load of the appliance is 125 W',
          documentId: otherDoc,
          page: 1,
        },
      ],
    }));

    const extracted = await extractFacts(
      { id: projectId },
      ['tightening torque drain pump'],
      [allowedDoc],
      { db },
    );

    expect(extracted).toHaveLength(2);
    expect(extracted.find((fact) => fact.name === 'Drain pump screw torque')?.verified).toBe(true);
    expect(extracted.find((fact) => fact.name === 'Maximum load')?.verified).toBe(false);

    const stored = await listFacts(projectId, { db });
    expect(stored).toHaveLength(2);
    expect((await listFacts(projectId, { verified: true, db })).map((fact) => fact.name)).toEqual([
      'Drain pump screw torque',
    ]);
  });

  it('refuses to resolve a conflict with an unverified chosen fact', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: ['Tighten the drain screw to 25 Nm after refitting the seal.'],
    });
    const verifiedId = await insertFactRow(db, {
      projectId,
      documentId,
      page: 1,
      name: 'Drain screw torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 25 Nm',
    });
    const unverifiedId = await insertFactRow(db, {
      projectId,
      documentId,
      page: 1,
      name: 'Drain screw torque',
      value: '30',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 30 Nm',
      verified: false,
    });

    await expect(
      resolveFactConflict(projectId, unverifiedId, { db }),
    ).rejects.toMatchObject({ code: 'bad_request' });

    const all = await listFacts(projectId, { db });
    expect(all.find((fact) => fact.id === verifiedId)?.verified).toBe(true);
    expect(all.find((fact) => fact.id === unverifiedId)?.verified).toBe(false);
  });

  it('refuses to resolve a conflict when no verified conflicting fact exists', async () => {
    const documentId = await seedDocument(db, userId, {
      pages: ['Tighten the drain screw to 25 Nm after refitting the seal.'],
    });
    const chosenId = await insertFactRow(db, {
      projectId,
      documentId,
      page: 1,
      name: 'Drain screw torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 25 Nm',
    });

    await expect(
      resolveFactConflict(projectId, chosenId, { db }),
    ).rejects.toMatchObject({ code: 'bad_request' });

    const all = await listFacts(projectId, { db });
    expect(all.find((fact) => fact.id === chosenId)?.verified).toBe(true);
  });
});
