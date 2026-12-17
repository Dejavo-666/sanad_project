import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { extractFacts, verifyFact } from '@/modules/claims/facts';
import {
  normalizeForComparison,
  unitOccursInHeadingLine,
} from '@/modules/claims/numbers';
import { createProject } from '@/modules/projects/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';

const TEST_SECRET = 'sanad-facts-review-test-secret-0123456789abcdef';

async function seedUser(db: Db, label: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Review Fact User ${label}`,
    email: `review-facts-${label}-${userId.slice(0, 8)}@example.com`,
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Check the drain pump tightening torque',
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
  pages: string[],
): Promise<string> {
  const documentId = crypto.randomUUID();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId,
    title: 'Service manual',
    sourceType: 'user',
    models: [],
    status: 'ready',
    pages: pages.length,
  });
  await db.insert(schema.documentPages).values(
    pages.map((text, index) => ({
      id: crypto.randomUUID(),
      documentId,
      page: index + 1,
      text,
    })),
  );
  return documentId;
}

describe('normalisation fixes from the final review', () => {
  it('maps the double prime and curly double quotes to a straight quote', () => {
    expect(normalizeForComparison('2″ gap')).toBe('2" gap');
    expect(normalizeForComparison('“2”')).toBe('"2"');
  });

  it('treats a line with only non-breaking or zero-width spaces as blank', () => {
    const page = 'Voltage    230 V\n ​\nTighten the screw    25';
    expect(unitOccursInHeadingLine('V', page, 'Tighten the screw    25')).toBe(false);
  });
});

describe('fact ownership fixes from the final review', () => {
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
  let projectA: string;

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
    projectA = await seedProject(db, userA);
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

  const fact = (documentId: string) => ({
    name: 'Bolt torque',
    value: '25',
    unit: 'Nm',
    quote: 'Tighten the bolt to 25 Nm before closing',
    documentId,
    page: 1,
  });

  it('refuses a foreign document when only the project is named', async () => {
    const docB = await seedDocument(db, userB, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    const result = await verifyFact(fact(docB), { db, projectId: projectA });
    expect(result.verified).toBe(false);
    expect(result.documentId).toBeNull();
  });

  it('refuses a document when the named project does not exist', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    const result = await verifyFact(fact(docA), {
      db,
      userId: userA,
      projectId: crypto.randomUUID(),
    });
    expect(result.verified).toBe(false);
    expect(result.documentId).toBeNull();
  });

  it('still verifies the project owner document', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    const result = await verifyFact(fact(docA), {
      db,
      userId: userA,
      projectId: projectA,
    });
    expect(result.verified).toBe(true);
    expect(result.documentId).toBe(docA);
  });

  it('refuses the owner document when the caller is another user', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    const result = await verifyFact(fact(docA), {
      db,
      userId: userB,
      projectId: projectA,
    });
    expect(result.verified).toBe(false);
    expect(result.documentId).toBeNull();
  });

  it('extracts nothing for a caller who does not own the project, even with the owner document', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
    const extracted = await extractFacts(projectA, ['bolt torque'], [docA], {
      db,
      userId: userB,
    });
    expect(extracted).toEqual([]);
    const rows = await db.select().from(schema.facts);
    expect(rows).toEqual([]);
  });

  it('extracts nothing for a project that does not exist', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
    const extracted = await extractFacts(
      crypto.randomUUID(),
      ['bolt torque'],
      [docA],
      { db, userId: userA },
    );
    expect(extracted).toEqual([]);
  });

  it('still extracts and verifies facts for the project owner', async () => {
    const docA = await seedDocument(db, userA, [
      'Tighten the bolt to 25 Nm before closing the cover.',
    ]);
    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
    const extracted = await extractFacts(projectA, ['bolt torque'], [docA], {
      db,
      userId: userA,
    });
    expect(extracted).toHaveLength(1);
    expect(extracted[0]?.verified).toBe(true);
    expect(extracted[0]?.documentId).toBe(docA);
  });
});
