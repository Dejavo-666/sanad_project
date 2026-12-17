import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { DnsLookupFn, HttpTransportFn } from '@/modules/documents/fetcher';
import {
  createDocumentByIdDeleteRoute,
  createDocumentByIdGetRoute,
  createDocumentFileGetRoute,
} from '@/modules/documents/http';
import { clearRobotsCacheForTests } from '@/modules/documents/robots';
import {
  deleteDocument,
  ensureDocumentsJobsRegistered,
  exportUserDocuments,
  getPageText,
  ingestFromUrl,
  ingestUpload,
  linkDocument,
  listProjectDocuments,
  processDocumentIngest,
  searchPassages,
  setDocumentsJobDepsForTests,
  updateDocumentMetadata,
} from '@/modules/documents/service';
import { createUpload } from '@/modules/uploads/service';
import {
  clearScripts,
  createAi,
  registerScript,
  type Ai,
} from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { runPendingJobsForTests } from '@/server/jobs';
import { LocalStorage } from '@/server/storage';
import {
  buildArabicManualPdf,
  buildBrokenPdf,
  buildTextPdf,
  buildTwelvePageManualPdf,
} from '../../fixtures/pdf';

const TEST_SECRET = 'sanad-doc-unit-test-auth-secret-0123456789abcdef';

function makeSessionUser(id: string, email: string): SessionUser {
  return {
    id,
    email,
    name: email.split('@')[0] ?? 'User',
    role: 'user',
    locale: 'en',
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  };
}

async function seedUser(db: Db, email: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: email.split('@')[0] ?? 'User',
    email,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

function makeScriptedAi(db: Db): Ai {
  return createAi({
    db,
    env: {
      APP_URL: 'http://localhost:3000',
      DATA_DIR: '.data',
      AI_PROVIDER: 'scripted',
      ALLOW_TEST_AI: true,
      RELAX_AUTH_LIMITS: false,
      AI_DAILY_BUDGET_USD: 1,
      AI_MODEL_MAIN: 'gemini-4-hydrogen',
      AI_MODEL_LITE: 'gemini-3.5-flash-lite',
      AI_MODEL_EMBED: 'gemini-embedding-2',
      AI_MODEL_IMAGE: 'gemini-3.1-flash-lite-image',
      AI_MODEL_SPEECH: 'gemini-3.8-flash-lite-tts',
    },
  });
}

const publicLookup: DnsLookupFn = async () => [
  { address: '93.184.216.34', family: 4 },
];

describe('documents service, ingestion job, search, isolation, and deletion', () => {
  let tempDir: string;
  let storage: LocalStorage;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    resetEnvForTests();
    clearRobotsCacheForTests();
    clearScripts();
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-docs-test-'));
    storage = new LocalStorage(tempDir);
    ensureDocumentsJobsRegistered();
  });

  afterEach(async () => {
    setDocumentsJobDepsForTests(null);
    clearScripts();
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('ingests a 12-page PDF, reports accurate page numbers, finds exact codes, prioritizes models, and supports suggestions', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'alice@example.com');

    registerScript('documents.describe', () => ({
      title: 'Bosch Washing Machine Service Manual',
      publisher: 'Bosch Home Appliances',
      language: 'en',
      models: ['WAE24460GC/08', 'WAU28T90'],
    }));

    const pdf = buildTwelvePageManualPdf();
    const upload = await createUpload(
      {
        userId,
        data: pdf,
        originalName: 'bosch-washer.pdf',
      },
      { db, storage },
    );

    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId,
      title: 'Washing machine E18',
      kind: 'repair',
      status: 'active',
    });

    setDocumentsJobDepsForTests({ db, storage, ai });
    const ingested = await ingestUpload(
      userId,
      upload.id,
      {
        publisher: 'Bosch Home Appliances', // user typed publisher — must stay sourceType='user'
        projectId,
      },
      { db, storage },
    );

    expect(ingested.deduplicated).toBe(false);
    expect(ingested.jobId).toBeTruthy();
    expect(ingested.document.sourceType).toBe('user');

    // Deduplicating the same upload returns the existing document row.
    const dup = await ingestUpload(userId, upload.id, {}, { db, storage });
    expect(dup.deduplicated).toBe(true);
    expect(dup.restarted).toBe(false);
    expect(dup.document.id).toBe(ingested.document.id);

    const ran = await runPendingJobsForTests({ db });
    expect(ran).toBe(1);

    // Linked to the project and ready.
    const linkedDocs = await listProjectDocuments(projectId, { userId, db });
    expect(linkedDocs).toHaveLength(1);
    expect(linkedDocs[0]?.status).toBe('ready');
    expect(linkedDocs[0]?.pages).toBe(12);
    expect(linkedDocs[0]?.sourceType).toBe('user');
    expect(linkedDocs[0]?.suggestedMeta?.title).toBe(
      'Bosch Washing Machine Service Manual',
    );

    // Accepting suggestion updates metadata without elevating sourceType.
    const accepted = await updateDocumentMetadata(
      userId,
      ingested.document.id,
      { acceptSuggestion: true },
      { db },
    );
    expect(accepted.title).toBe('Bosch Washing Machine Service Manual');
    expect(accepted.models).toContain('WAE24460GC/08');
    expect(accepted.suggestedMeta).toBeNull();
    expect(accepted.sourceType).toBe('user');

    // Page text helper returns the exact page.
    const page7Text = await getPageText(ingested.document.id, 7, { userId, db });
    expect(page7Text).toContain('E18');
    expect(page7Text).toContain('impeller');

    // Searching for page 7 drain pump / error E18 returns page 7.
    const drainHits = await searchPassages(
      userId,
      { query: 'drain pump impeller error E18', projectId },
      { db, ai },
    );
    expect(drainHits.length).toBeGreaterThan(0);
    expect(drainHits[0]?.pageFrom).toBe(7);
    expect(drainHits[0]?.pageTo).toBe(7);

    // Exact model/part code search finds literal code on page 11.
    const codeHits = await searchPassages(
      userId,
      { query: 'WAE24460GC/08' },
      { db, ai },
    );
    expect(codeHits.some((p) => p.text.includes('WAE24460GC/08'))).toBe(true);

    const partHits = await searchPassages(
      userId,
      { query: 'E16 door latch' },
      { db, ai },
    );
    expect(partHits[0]?.pageFrom).toBe(10);

    // Passages mentioning the requested model come first.
    const secondPdf = buildTextPdf([
      'Generic Drain Pump Guide\n\nDrain pump impeller maintenance and filter cleaning instructions for general machines.',
    ]);
    const secondUpload = await createUpload(
      { userId, data: secondPdf, originalName: 'generic.pdf' },
      { db, storage },
    );
    const secondIngest = await ingestUpload(
      userId,
      secondUpload.id,
      {},
      { db, storage },
    );
    await runPendingJobsForTests({ db });

    const modelPrioritized = await searchPassages(
      userId,
      {
        query: 'drain pump filter impeller',
        models: ['WAE24460GC/08'],
      },
      { db, ai },
    );
    expect(modelPrioritized.length).toBeGreaterThan(0);
    expect(modelPrioritized[0]?.text).toContain('WAE24460GC/08');
    expect(modelPrioritized[0]?.documentId).toBe(ingested.document.id);
    expect(secondIngest.document.id).not.toBe(ingested.document.id);
  });

  it('finds Arabic passages from an Arabic question and translates cross-language queries', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'layla@example.com');

    registerScript('documents.describe', () => ({
      title: 'دليل صيانة مضخة المياه',
      publisher: null,
      language: 'ar',
      models: ['AR-900X'],
    }));

    registerScript('documents.translate_query', () => ({
      translatedQuery: 'مفتاح الضغط مضخة المياه',
    }));

    const arabicPdf = buildArabicManualPdf();
    const upload = await createUpload(
      { userId, data: arabicPdf, originalName: 'pump-ar.pdf' },
      { db, storage },
    );

    const { document } = await ingestUpload(
      userId,
      upload.id,
      { language: 'ar' },
      { db, storage },
    );
    await processDocumentIngest(document.id, userId, undefined, {
      db,
      storage,
      ai,
    });

    // Arabic question (with question words not in the manual) finds page 2.
    const arabicResults = await searchPassages(
      userId,
      { query: 'كيف أضبط مفتاح الضغط في المضخة؟' },
      { db, ai },
    );
    expect(arabicResults.length).toBeGreaterThan(0);
    expect(arabicResults[0]?.pageFrom).toBe(2);
    expect(arabicResults[0]?.text).toContain('مفتاح الضغط');

    // Exact code in Arabic manual is found on page 1.
    const codeResults = await searchPassages(
      userId,
      { query: 'AR-900X' },
      { db, ai },
    );
    expect(codeResults[0]?.pageFrom).toBe(1);

    // English query against Arabic manual triggers translation and finds page 2.
    const crossLangResults = await searchPassages(
      userId,
      { query: 'How to adjust water pump pressure switch?' },
      { db, ai },
    );
    expect(crossLangResults.length).toBeGreaterThan(0);
    expect(crossLangResults.some((p) => p.pageFrom === 2)).toBe(true);
  });

  it('isolates documents strictly per user (user B finds nothing and gets 404 everywhere)', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userA = await seedUser(db, 'user-a@example.com');
    const userB = await seedUser(db, 'user-b@example.com');

    const uploadA = await createUpload(
      {
        userId: userA,
        data: buildTwelvePageManualPdf(),
        originalName: 'private-a.pdf',
      },
      { db, storage },
    );
    const { document: docA } = await ingestUpload(
      userA,
      uploadA.id,
      {},
      { db, storage },
    );
    await processDocumentIngest(docA.id, userA, undefined, { db, storage, ai });

    // User B searching gets zero results.
    const searchB = await searchPassages(
      userB,
      { query: 'WAE24460GC/08 E18 drain pump' },
      { db, ai },
    );
    expect(searchB).toEqual([]);

    // User B API routes return 404.
    const sessionB = makeSessionUser(userB, 'user-b@example.com');
    const getDocRoute = createDocumentByIdGetRoute({
      db,
      storage,
      getSession: async () => sessionB,
    });
    const getFileRoute = createDocumentFileGetRoute({
      db,
      storage,
      getSession: async () => sessionB,
    });
    const deleteDocRoute = createDocumentByIdDeleteRoute({
      db,
      storage,
      getSession: async () => sessionB,
    });

    const getRes = await getDocRoute(
      new Request(`http://localhost:3000/api/documents/${docA.id}`),
      { params: Promise.resolve({ id: docA.id }) },
    );
    expect(getRes.status).toBe(404);

    const fileRes = await getFileRoute(
      new Request(`http://localhost:3000/api/documents/${docA.id}/file`),
      { params: Promise.resolve({ id: docA.id }) },
    );
    expect(fileRes.status).toBe(404);

    const delRes = await deleteDocRoute(
      new Request(`http://localhost:3000/api/documents/${docA.id}`, {
        method: 'DELETE',
        headers: { origin: 'http://localhost:3000' },
      }),
      { params: Promise.resolve({ id: docA.id }) },
    );
    expect(delRes.status).toBe(404);

    // User B cannot link User A's document to User B's project.
    const projectB = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectB,
      userId: userB,
      title: 'B project',
      kind: 'repair',
      status: 'draft',
    });
    await expect(
      linkDocument(projectB, docA.id, { userId: userB, db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('sets manufacturer sourceType only for official manufacturer domains and rejects spoofs', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'domains@example.com');

    const pdfBytes = buildTextPdf([
      'Official Service Manual\n\nCheck pump filter and impeller clearance before reassembly.',
    ]);

    const transport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return {
          statusCode: 404,
          headers: {},
          stream: Readable.from([]),
          abort: () => {},
        };
      }
      return {
        statusCode: 200,
        headers: { 'content-type': 'application/pdf' },
        stream: Readable.from([pdfBytes]),
        abort: () => {},
      };
    };

    const fetchOptions = {
      lookup: publicLookup,
      transport,
      sleep: async () => {},
      bypassRobotsCache: true,
    };

    // 1. Official subdomain www.bosch-home.com -> manufacturer
    const official = await ingestFromUrl(
      userId,
      'https://www.bosch-home.com/manual.pdf',
      {},
      { db, storage },
    );
    await processDocumentIngest(official.document.id, userId, undefined, {
      db,
      storage,
      ai,
      fetchOptions,
    });

    const [officialRow] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, official.document.id));
    expect(officialRow?.sourceType).toBe('manufacturer');
    expect(officialRow?.publisher).toBe('Bosch Home Appliances');

    // Same URL deduplicates for same user.
    const dupUrl = await ingestFromUrl(
      userId,
      'https://www.bosch-home.com/manual.pdf',
      {},
      { db, storage },
    );
    expect(dupUrl.deduplicated).toBe(true);
    expect(dupUrl.document.id).toBe(official.document.id);

    // 2. Spoofed prefix notbosch-home.com -> user
    const spoof1 = await ingestFromUrl(
      userId,
      'https://notbosch-home.com/manual.pdf',
      { publisher: 'Bosch Home Appliances' },
      { db, storage },
    );
    await processDocumentIngest(spoof1.document.id, userId, undefined, {
      db,
      storage,
      ai,
      fetchOptions,
    });
    const [spoof1Row] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, spoof1.document.id));
    expect(spoof1Row?.sourceType).toBe('user');

    // 3. Spoofed suffix bosch-home.com.example.org -> user
    const spoof2 = await ingestFromUrl(
      userId,
      'https://bosch-home.com.example.org/manual.pdf',
      {},
      { db, storage },
    );
    await processDocumentIngest(spoof2.document.id, userId, undefined, {
      db,
      storage,
      ai,
      fetchOptions,
    });
    const [spoof2Row] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, spoof2.document.id));
    expect(spoof2Row?.sourceType).toBe('user');
  });

  it('marks broken PDFs as failed with pdf_corrupt during ingest', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'broken@example.com');

    const brokenBytes = buildBrokenPdf();
    const transport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return {
          statusCode: 404,
          headers: {},
          stream: Readable.from([]),
          abort: () => {},
        };
      }
      return {
        statusCode: 200,
        headers: { 'content-type': 'application/pdf' },
        stream: Readable.from([brokenBytes]),
        abort: () => {},
      };
    };

    const { document } = await ingestFromUrl(
      userId,
      'https://example.com/broken.pdf',
      {},
      { db, storage },
    );

    await expect(
      processDocumentIngest(document.id, userId, undefined, {
        db,
        storage,
        ai,
        fetchOptions: {
          lookup: publicLookup,
          transport,
          sleep: async () => {},
          bypassRobotsCache: true,
        },
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'pdf_corrupt' },
    });

    const [row] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, document.id));
    expect(row?.status).toBe('failed');
    expect(row?.errorCode).toBe('pdf_corrupt');
  });

  it('deletes file, pages, chunks, and marks facts unverified on document deletion', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'deleter@example.com');

    const upload = await createUpload(
      {
        userId,
        data: buildTwelvePageManualPdf(),
        originalName: 'to-delete.pdf',
      },
      { db, storage },
    );

    const [uploadRow] = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, upload.id));
    expect(uploadRow).toBeDefined();
    expect(await storage.exists(uploadRow!.storageKey)).toBe(true);

    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId,
      title: 'Fact check project',
      kind: 'repair',
      status: 'active',
    });

    const { document } = await ingestUpload(
      userId,
      upload.id,
      { projectId },
      { db, storage },
    );
    await processDocumentIngest(document.id, userId, undefined, {
      db,
      storage,
      ai,
    });

    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      documentId: document.id,
      page: 4,
      name: 'Max load',
      value: '2300',
      unit: 'W',
      quote: 'maximum connected load of 2300 W',
      trust: 'user_document',
      verified: true,
    });

    const exportedBefore = await exportUserDocuments(userId, { db });
    expect(exportedBefore).toHaveLength(1);

    await deleteDocument(userId, document.id, { db, storage });

    // Document, pages, chunks, and stored upload file are removed.
    expect(
      await db
        .select()
        .from(schema.documents)
        .where(eq(schema.documents.id, document.id)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.documentPages)
        .where(eq(schema.documentPages.documentId, document.id)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.documentChunks)
        .where(eq(schema.documentChunks.documentId, document.id)),
    ).toEqual([]);
    expect(await storage.exists(uploadRow!.storageKey)).toBe(false);

    // Facts taken from it become unverified (document_id null, verified false).
    const [factAfter] = await db
      .select()
      .from(schema.facts)
      .where(eq(schema.facts.id, factId));
    expect(factAfter).toBeDefined();
    expect(factAfter?.documentId).toBeNull();
    expect(factAfter?.verified).toBe(false);
  });

  it('enforces the 50-document limit on the free plan', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'limit@example.com');

    const rows = Array.from({ length: 50 }, (_, idx) => ({
      id: crypto.randomUUID(),
      ownerId: userId,
      title: `Manual ${idx + 1}`,
      sourceType: 'user' as const,
      sourceUrl: `https://example.com/manual-${idx + 1}.pdf`,
      status: 'ready' as const,
    }));
    await db.insert(schema.documents).values(rows);

    await expect(
      ingestFromUrl(
        userId,
        'https://example.com/manual-51.pdf',
        {},
        { db, storage },
      ),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { detail: 'document_limit_reached' },
    });
  });

  it('deletes the new duplicate upload row and stored file when ingesting a duplicate PDF upload', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'dup-upload@example.com');

    const pdfBytes = buildTextPdf([
      'Duplicate Upload Test Manual\n\nInspect the main inlet strainer before restarting the pump.',
    ]);

    const firstUpload = await createUpload(
      { userId, data: pdfBytes, originalName: 'first.pdf' },
      { db, storage },
    );
    const [firstUploadRow] = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, firstUpload.id));
    expect(firstUploadRow).toBeDefined();

    const firstIngest = await ingestUpload(
      userId,
      firstUpload.id,
      {},
      { db, storage },
    );
    await processDocumentIngest(firstIngest.document.id, userId, undefined, {
      db,
      storage,
      ai,
    });

    const duplicateUpload = await createUpload(
      { userId, data: pdfBytes, originalName: 'second-copy.pdf' },
      { db, storage },
    );
    expect(duplicateUpload.id).not.toBe(firstUpload.id);

    const [dupUploadRow] = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, duplicateUpload.id));
    expect(dupUploadRow).toBeDefined();
    expect(await storage.exists(dupUploadRow!.storageKey)).toBe(true);

    const dupResult = await ingestUpload(
      userId,
      duplicateUpload.id,
      {},
      { db, storage },
    );
    expect(dupResult.deduplicated).toBe(true);
    expect(dupResult.restarted).toBe(false);
    expect(dupResult.jobId).toBeNull();
    expect(dupResult.document.id).toBe(firstIngest.document.id);

    // The duplicate upload row and its file are removed, while the original stays intact.
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, duplicateUpload.id)),
    ).toEqual([]);
    expect(await storage.exists(dupUploadRow!.storageKey)).toBe(false);
    expect(await storage.exists(firstUploadRow!.storageKey)).toBe(true);
  });

  it('restarts ingestion when re-adding a failed link or failed upload', async () => {
    const db = await createTestDb();
    const ai = makeScriptedAi(db);
    const userId = await seedUser(db, 'retry@example.com');

    // 1. Failed URL: first attempt returns a broken PDF, second attempt returns a valid PDF.
    let docAttempt = 0;
    const validPdfBytes = buildTextPdf([
      'Recovered Pump Manual\n\nCheck pressure switch setting and bleed air from the line.',
    ]);
    const brokenBytes = buildBrokenPdf();

    const transport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return {
          statusCode: 404,
          headers: {},
          stream: Readable.from([]),
          abort: () => {},
        };
      }
      docAttempt += 1;
      return {
        statusCode: 200,
        headers: { 'content-type': 'application/pdf' },
        stream: Readable.from([docAttempt === 1 ? brokenBytes : validPdfBytes]),
        abort: () => {},
      };
    };

    setDocumentsJobDepsForTests({
      db,
      storage,
      ai,
      fetchOptions: {
        lookup: publicLookup,
        transport,
        sleep: async () => {},
        bypassRobotsCache: true,
      },
    });

    const firstUrlIngest = await ingestFromUrl(
      userId,
      'https://retry.example.com/manual.pdf',
      {},
      { db, storage },
    );
    expect(firstUrlIngest.restarted).toBe(false);

    await runPendingJobsForTests({ db });

    const [failedUrlRow] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, firstUrlIngest.document.id));
    expect(failedUrlRow?.status).toBe('failed');
    expect(failedUrlRow?.errorCode).toBe('pdf_corrupt');

    const retriedUrl = await ingestFromUrl(
      userId,
      'https://retry.example.com/manual.pdf',
      {},
      { db, storage },
    );
    expect(retriedUrl.deduplicated).toBe(true);
    expect(retriedUrl.restarted).toBe(true);
    expect(retriedUrl.document.id).toBe(firstUrlIngest.document.id);
    expect(retriedUrl.document.status).toBe('pending');
    expect(retriedUrl.document.errorCode).toBeNull();
    expect(retriedUrl.jobId).toBeTruthy();
    expect(retriedUrl.jobId).not.toBe(firstUrlIngest.jobId);

    const ranUrlRetry = await runPendingJobsForTests({ db });
    expect(ranUrlRetry).toBe(1);

    const [recoveredUrlRow] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, firstUrlIngest.document.id));
    expect(recoveredUrlRow?.status).toBe('ready');
    expect(recoveredUrlRow?.pages).toBe(1);

    // 2. Failed upload: re-uploading the same PDF deletes the new duplicate upload and restarts reading.
    const uploadPdfBytes = buildTextPdf([
      'Upload Retry Manual\n\nVerify voltage supply before resetting the thermal relay.',
    ]);
    const upload1 = await createUpload(
      { userId, data: uploadPdfBytes, originalName: 'relay.pdf' },
      { db, storage },
    );
    const firstUploadIngest = await ingestUpload(
      userId,
      upload1.id,
      {},
      { db, storage },
    );

    // Simulate the initial job failing.
    await db
      .update(schema.jobs)
      .set({ status: 'failed', errorCode: 'internal', updatedAt: new Date() })
      .where(eq(schema.jobs.id, firstUploadIngest.jobId!));
    await db
      .update(schema.documents)
      .set({ status: 'failed', errorCode: 'internal', updatedAt: new Date() })
      .where(eq(schema.documents.id, firstUploadIngest.document.id));

    const upload2 = await createUpload(
      { userId, data: uploadPdfBytes, originalName: 'relay-again.pdf' },
      { db, storage },
    );
    const [upload2Row] = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, upload2.id));
    expect(upload2Row).toBeDefined();

    const retriedUpload = await ingestUpload(
      userId,
      upload2.id,
      {},
      { db, storage },
    );
    expect(retriedUpload.deduplicated).toBe(true);
    expect(retriedUpload.restarted).toBe(true);
    expect(retriedUpload.document.id).toBe(firstUploadIngest.document.id);
    expect(retriedUpload.document.status).toBe('pending');
    expect(retriedUpload.jobId).toBeTruthy();
    expect(retriedUpload.jobId).not.toBe(firstUploadIngest.jobId);

    // Duplicate upload2 is deleted while upload1 remains for the restarted job.
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, upload2.id)),
    ).toEqual([]);
    expect(await storage.exists(upload2Row!.storageKey)).toBe(false);

    const ranUploadRetry = await runPendingJobsForTests({ db });
    expect(ranUploadRetry).toBe(1);

    const [recoveredUploadRow] = await db
      .select()
      .from(schema.documents)
      .where(eq(schema.documents.id, firstUploadIngest.document.id));
    expect(recoveredUploadRow?.status).toBe('ready');
    expect(recoveredUploadRow?.pages).toBe(1);
  });
});
