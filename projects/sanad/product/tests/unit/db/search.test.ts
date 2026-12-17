import crypto from 'node:crypto';
import { cosineDistance, sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { documentChunks, documents, user } from '@/db/schema';
import { normalizeSearch, toSearchQuery, toSearchVector } from '@/db/text';

function makeBasisVector(index: number, secondaryIndex?: number): number[] {
  const vec = new Array<number>(768).fill(0);
  vec[index] = 1;
  if (secondaryIndex !== undefined) {
    vec[secondaryIndex] = 0.2;
  }
  return vec;
}

describe('Arabic search normalisation, full-text search, and pgvector nearest-neighbour', () => {
  it('normalises case, Arabic diacritics, tatweel, alef/ya/ta-marbuta, and Arabic-Indic digits', () => {
    expect(normalizeSearch('مُضَخَّة المِيَاه')).toBe('مضخه المياه');
    expect(normalizeSearch('أَحْمَد إِبْرَاهِيم آدَم')).toBe(
      'احمد ابراهيم ادم',
    );
    expect(normalizeSearch('مُسْتَشْفَى — تـطـويـل')).toBe(
      'مستشفي — تطويل',
    );
    expect(normalizeSearch('ضغط ٣.٥ بار - ١٢٠ فولت')).toBe(
      'ضغط 3.5 بار - 120 فولت',
    );
    expect(normalizeSearch('Bosch WAU28')).toBe('bosch wau28');
  });

  it('finds diacritized Arabic text when searching without diacritics', async () => {
    const db = await createTestDb();

    const userId = crypto.randomUUID();
    const documentId = crypto.randomUUID();
    const pumpChunkId = crypto.randomUUID();
    const batteryChunkId = crypto.randomUUID();

    await db.insert(user).values({
      id: userId,
      name: 'Search Tester',
      email: 'search@example.com',
    });

    await db.insert(documents).values({
      id: documentId,
      ownerId: userId,
      title: 'دليل صيانة المضخة',
      sourceType: 'user',
      status: 'ready',
    });

    const pumpText = 'صِيَانَة مُضَخَّة المِيَاه الزِّرَاعِيَّة ضَغْط ٣ بار';
    const batteryText = 'فَحْص بَطَّارِيَّة السَّيَّارَة ١٢ فولت';

    await db.insert(documentChunks).values([
      {
        id: pumpChunkId,
        documentId,
        pageFrom: 1,
        pageTo: 1,
        section: 'Pumps',
        text: pumpText,
        search: toSearchVector(pumpText),
      },
      {
        id: batteryChunkId,
        documentId,
        pageFrom: 2,
        pageTo: 2,
        section: 'Battery',
        text: batteryText,
        search: toSearchVector(batteryText),
      },
    ]);

    const pumpMatches = await db
      .select({ id: documentChunks.id })
      .from(documentChunks)
      .where(sql`${documentChunks.search} @@ ${toSearchQuery('مضخة')}`);

    expect(pumpMatches.map((row) => row.id)).toEqual([pumpChunkId]);

    const digitMatches = await db
      .select({ id: documentChunks.id })
      .from(documentChunks)
      .where(sql`${documentChunks.search} @@ ${toSearchQuery('12 فولت')}`);

    expect(digitMatches.map((row) => row.id)).toEqual([batteryChunkId]);
  });

  it('returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query', async () => {
    const db = await createTestDb();

    const userId = crypto.randomUUID();
    const documentId = crypto.randomUUID();
    const chunkA = crypto.randomUUID();
    const chunkB = crypto.randomUUID();
    const chunkC = crypto.randomUUID();

    await db.insert(user).values({
      id: userId,
      name: 'Vector Tester',
      email: 'vector@example.com',
    });

    await db.insert(documents).values({
      id: documentId,
      ownerId: userId,
      title: 'Torque Spec Sheet',
      sourceType: 'manufacturer',
      status: 'ready',
    });

    await db.insert(documentChunks).values([
      {
        id: chunkA,
        documentId,
        pageFrom: 1,
        pageTo: 1,
        text: 'Wheel lug torque specification',
        embedding: makeBasisVector(0),
      },
      {
        id: chunkB,
        documentId,
        pageFrom: 2,
        pageTo: 2,
        text: 'Drip emitter flow rate specification',
        embedding: makeBasisVector(1),
      },
      {
        id: chunkC,
        documentId,
        pageFrom: 3,
        pageTo: 3,
        text: 'Solar inverter charge voltage',
        embedding: makeBasisVector(2),
      },
    ]);

    const queryEmbedding = makeBasisVector(1, 0);
    const nearest = await db
      .select({
        id: documentChunks.id,
        distance: cosineDistance(documentChunks.embedding, queryEmbedding),
      })
      .from(documentChunks)
      .orderBy(cosineDistance(documentChunks.embedding, queryEmbedding))
      .limit(1);

    expect(nearest.length).toBe(1);
    expect(nearest[0]?.id).toBe(chunkB);
  });
});
