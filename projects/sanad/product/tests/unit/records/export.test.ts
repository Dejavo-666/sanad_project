import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { crc32 } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import arRecords from '../../../messages/ar/records.json';
import { resetEnvForTests } from '@/lib/env';
import { completeProject } from '@/modules/records/service';
import { buildProjectZip, exportProjectData } from '@/modules/records/export';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { LocalStorage } from '@/server/storage';
import {
  addGuide,
  seedConfirmedProduct,
  seedProject,
  seedUser,
} from './helpers';

const TEST_SECRET = 'sanad-records-export-test-secret-0123456789abcdef';

type ParsedZipEntry = {
  name: string;
  flags: number;
  crc: number;
  data: Buffer;
};

function parseLocalZipEntries(buffer: Buffer): ParsedZipEntry[] {
  const entries: ParsedZipEntry[] = [];
  let offset = 0;
  while (offset + 30 <= buffer.byteLength) {
    const signature = buffer.readUInt32LE(offset);
    if (signature !== 0x04034b50) {
      break;
    }
    const flags = buffer.readUInt16LE(offset + 6);
    const method = buffer.readUInt16LE(offset + 8);
    expect(method).toBe(0);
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
      crc,
      data: Buffer.from(data),
    });
    offset = dataStart + compressedSize;
  }
  return entries;
}

function findPython(): string | null {
  for (const candidate of ['python3', 'python']) {
    const result = spawnSync(candidate, ['--version'], { encoding: 'utf8' });
    if (!result.error && result.status === 0) {
      return candidate;
    }
  }
  return null;
}

describe('project record export ZIP', () => {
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
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-record-zip-'));
    storage = new LocalStorage(tempDir);
  });

  afterEach(async () => {
    clearJobsRegistryForTests();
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
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('writes a valid stored ZIP with project.json, right-to-left HTML, sources, listed documents and Arabic photo names', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: '\u0627\u0644\u063a\u0633\u0627\u0644\u0629 \u0644\u0627 \u062a\u0635\u0631\u0641 \u0627\u0644\u0645\u0627\u0621 \u0648\u064a\u062a\u062c\u0645\u0639 \u0627\u0644\u0645\u0627\u0621 \u062f\u0627\u062e\u0644 \u0627\u0644\u062d\u0644\u0629.',
      title: '\u0625\u0635\u0644\u0627\u062d \u062a\u0635\u0631\u064a\u0641 \u0627\u0644\u063a\u0633\u0627\u0644\u0629',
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
        notes: '\u0646\u0638\u0641\u062a \u0627\u0644\u0641\u0644\u062a\u0631 \u0648\u062a\u062f\u0641\u0642 \u0627\u0644\u0645\u0627\u0621.',
      },
      { db },
    );

    const uploadId = crypto.randomUUID();
    const storageKey = `${userId}/${uploadId}/file.jpg`;
    const photoData = Buffer.from('fake-jpeg-bytes-for-zip-test', 'utf8');
    await storage.put(storageKey, photoData, 'image/jpeg');
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/jpeg',
      size: photoData.byteLength,
      storageKey,
      thumbKey: null,
      originalName: '\u0635\u0648\u0631\u0629 \u0642\u0628\u0644 \u0627\u0644\u0625\u0635\u0644\u0627\u062d.jpg',
      width: 320,
      height: 240,
      sha256: 'deadbeef',
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
      role: 'before',
    });

    const result = await exportProjectData(userId, projectId, {
      db,
      storage,
      now: new Date('2026-12-17T10:00:00.000Z'),
    });
    expect(result.data.direction).toBe('rtl');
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
    expect(names).toContain(
      'photos/\u0635\u0648\u0631\u0629 \u0642\u0628\u0644 \u0627\u0644\u0625\u0635\u0644\u0627\u062d.jpg',
    );
    expect(names.some((name) => name.includes('Washer'))).toBe(false);
    for (const entry of entries) {
      expect(entry.flags & 0x0800).toBe(0x0800);
    }
    const jsonEntry = entries.find((entry) => entry.name === 'project.json');
    const projectJson = JSON.parse(jsonEntry!.data.toString('utf8')) as {
      record: { outcome: string };
      photos: Array<{ originalName: string; role: string }>;
    };
    expect(projectJson.record.outcome).toBe('solved');
    expect(projectJson.photos[0]?.originalName).toBe(
      '\u0635\u0648\u0631\u0629 \u0642\u0628\u0644 \u0627\u0644\u0625\u0635\u0644\u0627\u062d.jpg',
    );
    expect(projectJson.photos[0]?.role).toBe('before');

    const htmlEntry = entries.find((entry) => entry.name === 'project.html');
    expect(htmlEntry!.data.toString('utf8')).toContain('dir="rtl"');
    const photoEntry = entries.find((entry) =>
      entry.name.startsWith('photos/'),
    );
    expect(photoEntry?.data.equals(photoData)).toBe(true);

    const python = findPython();
    if (python) {
      const zipPath = path.join(tempDir, 'project.zip');
      await fs.writeFile(zipPath, zip);
      const check = spawnSync(python, ['-m', 'zipfile', '-t', zipPath], {
        encoding: 'utf8',
      });
      expect(check.status, check.stderr || check.stdout).toBe(0);
    }
  });
});
