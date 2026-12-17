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
import { createProject } from '@/modules/projects/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';

const TEST_SECRET = 'sanad-senior-facts-edge-secret-0123456789abcdef';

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
    name: `Fact User ${label}`,
    email: `senior-facts-${label}-${userId.slice(0, 8)}@example.com`,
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

async function insertFactRow(
  db: Db,
  input: {
    projectId: string;
    documentId?: string | null;
    page?: number | null;
    name: string;
    value: string;
    unit: string;
    quote: string;
    verified?: boolean;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.facts).values({
    id,
    projectId: input.projectId,
    documentId: input.documentId ?? null,
    page: input.page ?? null,
    name: input.name,
    value: input.value,
    unit: input.unit,
    quote: input.quote,
    trust: 'user_document',
    verified: input.verified ?? true,
  });
  return id;
}

describe('senior claims fact verification edge cases', () => {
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

  it('rejects a quote shorter than 15 characters', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Torque is 2 Nm for the cover.'],
    });
    const result = await verifyFact(
      {
        name: 'Cover torque',
        value: '2',
        unit: 'Nm',
        quote: 'Torque is 2 Nm',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('quote_too_short');
  });

  it('accepts a quote of exactly 15 characters', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Torque is 25 Nm for the cover.'],
    });
    const result = await verifyFact(
      {
        name: 'Cover torque',
        value: '25',
        unit: 'Nm',
        quote: 'Torque is 25 Nm',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
  });

  it('refuses 25 when the quote only contains 250', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['The motor draws up to 250 watts at full speed.'],
    });
    const result = await verifyFact(
      {
        name: 'Motor power',
        value: '25',
        unit: 'W',
        quote: 'The motor draws up to 250 watts at full speed',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('value_not_in_quote');
  });

  it('refuses 25 when the quote only contains 25.4', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Clearance must be at least 25.4 mm from the edge.'],
    });
    const result = await verifyFact(
      {
        name: 'Edge clearance',
        value: '25',
        unit: 'mm',
        quote: 'Clearance must be at least 25.4 mm from the edge',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('value_not_in_quote');
  });

  it('refuses 25 when the quote only contains 2.5', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Set the water pressure to 2.5 bar before the test.'],
    });
    const result = await verifyFact(
      {
        name: 'Water pressure',
        value: '25',
        unit: 'bar',
        quote: 'Set the water pressure to 2.5 bar before the test',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('value_not_in_quote');
  });

  it('accepts mixed Arabic digits, Arabic decimal separator and decimal comma', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['اضبط الضغط على ٢٫٥ بار قبل الاختبار.'],
    });
    const result = await verifyFact(
      {
        name: 'ضغط الماء',
        value: '2,5',
        unit: 'بار',
        quote: 'اضبط الضغط على ٢٫٥ بار قبل الاختبار',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
    expect(result.trust).toBe('user_document');
  });

  it('corrects the page to the one before the stated page', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: [
        'Tighten the cover screw to 25 Nm after refitting the seal.',
        'This page shows only the parts list.',
      ],
    });
    const result = await verifyFact(
      {
        name: 'Cover screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the cover screw to 25 Nm',
        documentId,
        page: 2,
      },
      { db },
    );
    expect(result.verified).toBe(true);
    expect(result.page).toBe(1);
  });

  it('accepts uF when the document writes the unit with a micro sign', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Replace the capacitor rated 470 µF before testing the board.'],
    });
    const result = await verifyFact(
      {
        name: 'Capacitor value',
        value: '470',
        unit: 'uF',
        quote: 'Replace the capacitor rated 470 µF before testing the board',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
  });

  it('accepts degrees Celsius when the document uses the ordinal look-alike', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Set the thermostat to 60 º C before running the test.'],
    });
    const result = await verifyFact(
      {
        name: 'Thermostat setting',
        value: '60',
        unit: '°C',
        quote: 'Set the thermostat to 60 º C before running the test',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
  });

  it('does not accept the ampere unit A from the English article a', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Replace the filter after a short pause of 25 seconds before use.'],
    });
    const result = await verifyFact(
      {
        name: 'Filter current',
        value: '25',
        unit: 'A',
        quote: 'Replace the filter after a short pause of 25 seconds',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('unit_not_in_quote_or_heading');
  });

  it('does not accept the inch unit in from the English word in', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Tighten the bolt in 25 steps before testing the assembly.'],
    });
    const result = await verifyFact(
      {
        name: 'Bolt length',
        value: '25',
        unit: 'in',
        quote: 'Tighten the bolt in 25 steps before testing the assembly',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('unit_not_in_quote_or_heading');
  });

  it('does not treat an ordinary previous sentence as a table heading line', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: [
        'Warning: do not use on a 230 V supply.\nTighten the screw to 25 before refitting the cover.',
      ],
    });
    const result = await verifyFact(
      {
        name: 'Screw setting',
        value: '25',
        unit: 'V',
        quote: 'Tighten the screw to 25 before refitting the cover',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('unit_not_in_quote_or_heading');
  });

  it('refuses a quote whose section names a different model than the product', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Tighten the cover screw to 25 Nm after refitting the seal.'],
    });
    const result = await verifyFact(
      {
        name: 'Cover screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the cover screw to 25 Nm after refitting the seal',
        documentId,
        page: 1,
        section: 'Model WAE24460GC/08 service data',
      },
      { db, product: { model: 'WAU28T90' } },
    );
    expect(result.verified).toBe(false);
    expect(result.reason).toBe('model_mismatch');
  });

  it('maps a professional source document to the user_document trust label', async () => {
    const documentId = await seedDocument(db, userA, {
      sourceType: 'professional',
      pages: ['Tighten the cover screw to 25 Nm after refitting the seal.'],
    });
    const result = await verifyFact(
      {
        name: 'Cover screw torque',
        value: '25',
        unit: 'Nm',
        quote: 'Tighten the cover screw to 25 Nm',
        documentId,
        page: 1,
      },
      { db },
    );
    expect(result.verified).toBe(true);
    expect(result.trust).toBe('user_document');
  });

  it('never links an extracted fact to another user document or reveals its title', async () => {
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
          name: 'Leaked torque',
          value: '25',
          unit: 'Nm',
          quote: 'Secret manual says tighten the secret bolt to 25 Nm now',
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

    const stored = await listFacts(projectId, { db });
    const leakedRows = stored.filter(
      (fact) =>
        fact.documentId === secretDoc ||
        fact.documentTitle === 'B Secret Manual',
    );
    expect(leakedRows).toEqual([]);
  });

  it('treats Arabic digits and decimal comma as the same value for conflict detection', () => {
    const conflicts = detectFactConflicts([
      { id: '1', name: 'Water pressure', value: '2,5', verified: true },
      { id: '2', name: 'Water pressure', value: '٢٫٥', verified: true },
      { id: '3', name: 'Water pressure', value: '3', verified: false },
    ]);
    expect(conflicts).toEqual([]);
  });

  it('builds allowed numbers from verified non-conflicting facts with canonical Arabic units', () => {
    const allowed = factsToAllowed([
      { name: 'Water pressure', value: '2,5', unit: 'بار', verified: true },
      { name: 'Water pressure', value: '2.5', unit: 'bar', verified: true },
      { name: 'Supply voltage', value: '٢٣٠', unit: 'فولت', verified: true },
      { name: 'Power', value: '100', unit: 'W', verified: false },
      { name: 'Screw torque', value: '25', unit: 'Nm', verified: true, conflict: true },
    ]);
    expect(allowed).toEqual([
      { value: 2.5, unit: 'bar', source: 'fact' },
      { value: 230, unit: 'V', source: 'fact' },
    ]);
  });

  it('resolves a conflict by unverifying the other verified value', async () => {
    const winnerId = await insertFactRow(db, {
      projectId,
      name: 'Drain screw torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 25 Nm',
    });
    const loserId = await insertFactRow(db, {
      projectId,
      name: 'Drain screw torque',
      value: '30',
      unit: 'Nm',
      quote: 'Tighten the drain screw to 30 Nm',
    });

    await resolveFactConflict(projectId, winnerId, { db });

    const remaining = await listFacts(projectId, { verified: true, db });
    expect(remaining.map((fact) => fact.id)).toEqual([winnerId]);
    const all = await listFacts(projectId, { db });
    expect(all.find((fact) => fact.id === loserId)?.verified).toBe(false);
  });

  it('returns no facts and does not throw when the extraction AI returns malformed JSON', async () => {
    const documentId = await seedDocument(db, userA, {
      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
    });
    registerScript('facts.extract', () => 'this is not json');

    const extracted = await extractFacts(
      { id: projectId },
      ['tightening torque'],
      [documentId],
      { db, userId: userA },
    );
    expect(extracted).toEqual([]);
    expect(await listFacts(projectId, { db })).toEqual([]);
  });
});
