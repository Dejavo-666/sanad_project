import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { crc32 } from 'node:zlib';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import arRecords from '../../../../messages/ar/records.json';
import { resetEnvForTests } from '@/lib/env';
import {
  completeProject,
  completionListeners,
  deleteRecord,
  registerRecordJobs,
  setRecordsJobDepsForTests,
  similarProviders,
} from '@/modules/records/service';
import {
  buildProjectZip,
  exportProjectData,
} from '@/modules/records/export';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { LocalStorage } from '@/server/storage';
import {
  addGuide,
  seedConfirmedProduct,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-export-secret-0123456789abcdef';

type ParsedZipEntry = {
  name: string;
  flags: number;
  method: number;
  crc: number;
  data: Buffer;
};

function parseLocalZipEntries(buffer: Buffer): ParsedZipEntry[] {
  const entries: ParsedZipEntry[] = [];
  let offset = 0;
  while (offset + 30 <= buffer.byteLength) {
    if (buffer.readUInt32LE(offset) !== 0x04034b50) break;
    const flags = buffer.readUInt16LE(offset + 6);
    const method = buffer.readUInt16LE(offset + 8);
    const crc = buffer.readUInt32LE(offset + 14);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const uncompressedSize = buffer.readUInt32LE(offset + 22);
    expect(compressedSize).toBe(uncompressedSize);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;
    const data = buffer.subarray(dataStart, dataStart + compressedSize);
    expect(crc32(data) >>> 0).toBe(crc);
    entries.push({
      name: buffer.subarray(nameStart, nameStart + nameLength).toString('utf8'),
      flags,
      method,
      crc,
      data: Buffer.from(data),
    });
    offset = dataStart + compressedSize;
  }
  return entries;
}

describe('senior project record export edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let tempDir: string;
  let storage: LocalStorage;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-senior-record-export-'));
    storage = new LocalStorage(tempDir);
  });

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
    setRecordsJobDepsForTests(null);
    completionListeners.length = 0;
    similarProviders.length = 0;
    registerRecordJobs();
    await db.delete(schema.jobs);
  });

  afterEach(() => {
    completionListeners.length = 0;
    similarProviders.length = 0;
    setRecordsJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
  });

  afterAll(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  async function addPhoto(
    userId: string,
    projectId: string,
    input: { name: string; role?: string | null; data?: Buffer; store?: boolean },
  ): Promise<{ uploadId: string; data: Buffer }> {
    const uploadId = crypto.randomUUID();
    const data = input.data ?? Buffer.from(`photo-bytes-${uploadId}`, 'utf8');
    const storageKey = `${userId}/${uploadId}/file.jpg`;
    if (input.store !== false) {
      await storage.put(storageKey, data, 'image/jpeg');
    }
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/jpeg',
      size: data.byteLength,
      storageKey,
      thumbKey: null,
      originalName: input.name,
      width: 320,
      height: 240,
      sha256: crypto.createHash('sha256').update(data).digest('hex'),
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
      role: input.role ?? null,
    });
    return { uploadId, data };
  }

  it('exports an Arabic project as a right-to-left self-contained ZIP with Arabic photo names and listed documents', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'الغسالة لا تصرف الماء ويتجمع الماء داخل الحلة.',
      title: 'إصلاح تصريف الغسالة',
      categorySlug: 'appliances',
    });
    const { databaseId } = await seedConfirmedProduct(db, userId, projectId, {
      manufacturer: 'Bosch',
      model: 'WAU28',
    });
    await addGuide(db, projectId, {
      fixture: 'appliances.en.json',
      locale: 'ar',
      riskLevel: 'low',
    });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: 'نظفت الفلتر وتدفق الماء.',
      },
      { db },
    );
    const photo = await addPhoto(userId, projectId, {
      name: 'صورة قبل الإصلاح.jpg',
      role: 'before',
    });

    const result = await exportProjectData(userId, projectId, {
      db,
      storage,
      now: new Date('2026-12-17T10:00:00.000Z'),
    });

    expect(result.data.locale).toBe('ar');
    expect(result.data.direction).toBe('rtl');
    expect(result.html).toContain('lang="ar"');
    expect(result.html).toContain('dir="rtl"');
    expect(result.html).toContain('<meta charset="utf-8"');
    expect(result.html).not.toContain('<script');
    expect(result.html).not.toContain('<link');
    expect(result.html).toContain(arRecords.sources.yourRecords);
    expect(result.html).toContain(arRecords.sources.verifiedCommunity);
    expect(result.html).toContain(arRecords.sources.generalKnowledge);
    expect(result.html).toContain(arRecords.sources.manufacturerDocuments);
    expect(result.html).toContain('Washer service manual');
    expect(result.html).toContain('data:image/jpeg;base64,');
    expect(result.data.documents.map((doc) => doc.id)).toContain(databaseId);
    expect(result.data.documents[0]?.note).toBe('listed_not_included');

    const zip = await buildProjectZip(userId, projectId, {
      db,
      storage,
      now: new Date('2026-12-17T10:00:00.000Z'),
    });
    const entries = parseLocalZipEntries(zip);
    const names = entries.map((entry) => entry.name);
    expect(names).toContain('project.json');
    expect(names).toContain('project.html');
    expect(names).toContain('photos/صورة قبل الإصلاح.jpg');
    expect(names.some((name) => name.endsWith('.pdf'))).toBe(false);
    for (const entry of entries) {
      expect(entry.flags & 0x0800).toBe(0x0800);
      expect(entry.method).toBe(0);
    }
    const photoEntry = entries.find(
      (entry) => entry.name === 'photos/صورة قبل الإصلاح.jpg',
    );
    expect(photoEntry?.data.equals(photo.data)).toBe(true);
    const jsonEntry = entries.find((entry) => entry.name === 'project.json');
    const projectJson = JSON.parse(jsonEntry!.data.toString('utf8')) as {
      record: { outcome: string };
      photos: Array<{ uploadId: string; originalName: string; role: string }>;
    };
    expect(projectJson.record.outcome).toBe('solved');
    expect(projectJson.photos[0]).toMatchObject({
      uploadId: photo.uploadId,
      originalName: 'صورة قبل الإصلاح.jpg',
      role: 'before',
    });
  });

  it('escapes HTML and script tags from project and record text in project.html', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: '<img src=x onerror=alert(1)>',
      title: '<script>alert("x")</script> & "quotes"',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: '</p><script>evil()</script>',
        problems: ['<b>bold problem</b>'],
        partsUsed: ['<i>part</i>'],
      },
      { db },
    );
    await addPhoto(userId, projectId, { name: '<b>pic</b>.jpg' });

    const result = await exportProjectData(userId, projectId, { db, storage });

    expect(result.html).not.toContain('<script');
    expect(result.html).not.toContain('<img src=x onerror');
    expect(result.html).not.toContain('<b>bold problem</b>');
    expect(result.html).not.toContain('<i>part</i>');
    expect(result.html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(result.html).toContain('&lt;b&gt;bold problem&lt;/b&gt;');
    expect(result.html).toContain('&lt;b&gt;pic&lt;/b&gt;.jpg');
  });

  it('makes duplicate photo names unique and removes path separators from photo names', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    const first = await addPhoto(userId, projectId, { name: 'same.jpg' });
    const second = await addPhoto(userId, projectId, { name: 'same.jpg' });
    const traversal = await addPhoto(userId, projectId, {
      name: '../../evil\\name.jpg',
    });

    const zip = await buildProjectZip(userId, projectId, { db, storage });
    const entries = parseLocalZipEntries(zip);
    const photoNames = entries
      .map((entry) => entry.name)
      .filter((name) => name.startsWith('photos/'));
    expect(photoNames).toHaveLength(3);
    expect(photoNames).toContain('photos/same.jpg');
    expect(photoNames).toContain('photos/same-2.jpg');
    for (const name of photoNames) {
      const fileName = name.slice('photos/'.length);
      expect(fileName).not.toContain('/');
      expect(fileName).not.toContain('\\');
      expect(fileName).not.toBe('..');
      expect(fileName).not.toMatch(/^\./);
    }
    const byName = new Map(entries.map((entry) => [entry.name, entry.data]));
    const firstTwo = [byName.get('photos/same.jpg'), byName.get('photos/same-2.jpg')];
    expect(firstTwo.some((data) => data?.equals(first.data))).toBe(true);
    expect(firstTwo.some((data) => data?.equals(second.data))).toBe(true);
    const traversalData = [...byName.entries()].find(
      ([name, data]) =>
        name !== 'photos/same.jpg' &&
        name !== 'photos/same-2.jpg' &&
        name.startsWith('photos/') &&
        data.equals(traversal.data),
    );
    expect(traversalData).toBeTruthy();
  });

  it('skips a photo whose stored file is missing without failing the export', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    await addPhoto(userId, projectId, {
      name: 'missing.jpg',
      store: false,
    });

    const result = await exportProjectData(userId, projectId, { db, storage });
    expect(result.photos).toEqual([]);
    expect(result.data.photos).toEqual([]);
    const entries = parseLocalZipEntries(result.zip);
    expect(entries.map((entry) => entry.name).sort()).toEqual([
      'project.html',
      'project.json',
    ]);
  });

  it('refuses to export another user project', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectId = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userA, projectId, { outcome: 'solved' }, { db });

    await expect(
      exportProjectData(userB, projectId, { db, storage }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('still exports the project with a null record after the record was deleted', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    await deleteRecord(userId, projectId, { db });

    const result = await exportProjectData(userId, projectId, { db, storage });
    expect(result.data.record).toBeNull();
    expect(result.data.project.status).toBe('completed');
    const entries = parseLocalZipEntries(result.zip);
    const jsonEntry = entries.find((entry) => entry.name === 'project.json');
    const parsed = JSON.parse(jsonEntry!.data.toString('utf8')) as {
      record: unknown;
    };
    expect(parsed.record).toBeNull();
  });
});
