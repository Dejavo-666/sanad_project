import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  buildContentDisposition,
  canReadUpload,
  createUpload,
  deleteUpload,
  getLocalizedUploadErrorMessage,
  getUpload,
  getUploadRecordForAccess,
  parseByteRange,
  saveGeneratedImage,
  toAiParts,
  uploadAccessRules,
} from '@/modules/uploads/service';
import { LocalStorage } from '@/server/storage';
import {
  createBrokenPdf,
  createHeicFixture,
  createHtmlDisguisedPayload,
  createJpegWithGpsAndOrientation,
  createMinimalPdf,
  createMp4Fixture,
  createOpaquePng,
  createOversizedDimensionPng,
  createOversizedJpegPayload,
  createPasswordProtectedPdf,
  createSmallJpeg,
  createTransparentPng,
  createWavFixture,
} from '../../fixtures/uploads';

function hasExifGpsTags(exif: Buffer | undefined): boolean {
  if (!exif || exif.byteLength < 14) {
    return false;
  }
  const tiffStart =
    exif.subarray(0, 6).toString('ascii') === 'Exif\0\0' ? 6 : 0;
  if (tiffStart + 8 > exif.byteLength) {
    return false;
  }
  const byteOrder = exif.subarray(tiffStart, tiffStart + 2).toString('ascii');
  const le = byteOrder === 'II';
  if (!le && byteOrder !== 'MM') {
    return false;
  }

  const readU16 = (off: number) =>
    le ? exif.readUInt16LE(off) : exif.readUInt16BE(off);
  const readU32 = (off: number) =>
    le ? exif.readUInt32LE(off) : exif.readUInt32BE(off);

  const ifd0Offset = readU32(tiffStart + 4);
  const ifd0Pos = tiffStart + ifd0Offset;
  if (ifd0Pos + 2 > exif.byteLength) {
    return false;
  }

  const entryCount = readU16(ifd0Pos);
  let gpsIfdOffset: number | null = null;
  for (let i = 0; i < entryCount; i += 1) {
    const entryPos = ifd0Pos + 2 + i * 12;
    if (entryPos + 12 > exif.byteLength) {
      break;
    }
    if (readU16(entryPos) === 0x8825) {
      gpsIfdOffset = readU32(entryPos + 8);
      break;
    }
  }

  if (gpsIfdOffset === null) {
    return false;
  }

  const gpsPos = tiffStart + gpsIfdOffset;
  if (gpsPos + 2 > exif.byteLength) {
    return false;
  }

  const gpsCount = readU16(gpsPos);
  const gpsTags = new Set<number>();
  for (let i = 0; i < gpsCount; i += 1) {
    const entryPos = gpsPos + 2 + i * 12;
    if (entryPos + 12 > exif.byteLength) {
      break;
    }
    gpsTags.add(readU16(entryPos));
  }

  return gpsTags.has(1) && gpsTags.has(2) && gpsTags.has(3) && gpsTags.has(4);
}

async function seedUser(db: Db, suffix: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `User ${suffix}`,
    email: `uploads-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  return userId;
}

describe('uploads service', () => {
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    db = await createTestDb();
    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-uploads-svc-'));
    storage = new LocalStorage(storageDir);
    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');
  });

  afterEach(async () => {
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  it('strips GPS EXIF metadata, applies EXIF rotation, and generates a 400px WebP thumbnail', async () => {
    const sourceJpeg = await createJpegWithGpsAndOrientation();
    const inputMeta = await sharp(sourceJpeg).metadata();
    expect(inputMeta.orientation).toBe(6);
    expect(inputMeta.width).toBe(80);
    expect(inputMeta.height).toBe(40);
    expect(inputMeta.exif).toBeDefined();
    expect(hasExifGpsTags(inputMeta.exif)).toBe(true);

    const upload = await createUpload(
      {
        userId: userA,
        data: sourceJpeg,
        originalName: 'gps-rotated.jpg',
      },
      { db, storage },
    );

    expect(upload.kind).toBe('image');
    expect(upload.mime).toBe('image/jpeg');
    expect(upload.width).toBe(40);
    expect(upload.height).toBe(80);
    expect(upload.hasThumb).toBe(true);

    const record = await getUploadRecordForAccess(
      { id: userA, role: 'user' },
      upload.id,
      { db, storage },
    );
    const cleaned = await storage.get(record.storageKey);
    const outputMeta = await sharp(cleaned).metadata();

    expect(outputMeta.width).toBe(40);
    expect(outputMeta.height).toBe(80);
    expect(outputMeta.exif).toBeUndefined();
    expect(hasExifGpsTags(outputMeta.exif)).toBe(false);
    expect(outputMeta.orientation).toBeUndefined();
    expect(cleaned.includes(Buffer.from('SanadTestCam'))).toBe(false);
    expect(cleaned.includes(Buffer.from('Workshop-GPS-1'))).toBe(false);

    expect(record.thumbKey).toBeTruthy();
    const thumbBytes = await storage.get(record.thumbKey!);
    const thumbMeta = await sharp(thumbBytes).metadata();
    expect(thumbMeta.format).toBe('webp');
    expect(thumbMeta.width).toBeLessThanOrEqual(400);
    expect(thumbMeta.height).toBeLessThanOrEqual(400);

    // Only cleaned file + thumbnail exist on disk, never the original
    const uploadDir = path.dirname(storage.resolvePath(record.storageKey));
    const filesInDir = (await fs.readdir(uploadDir)).sort();
    expect(filesInDir).toEqual(['file.jpg', 'thumb.webp']);
  });

  it('keeps transparent PNG as PNG and converts opaque PNG to JPEG', async () => {
    const transparent = await createUpload(
      {
        userId: userA,
        data: await createTransparentPng(),
        originalName: 'diagram.png',
      },
      { db, storage },
    );
    expect(transparent.mime).toBe('image/png');

    const opaque = await createUpload(
      {
        userId: userA,
        data: await createOpaquePng(),
        originalName: 'solid.png',
      },
      { db, storage },
    );
    expect(opaque.mime).toBe('image/jpeg');
  });

  it('refuses HTML disguised as photo.jpg, 21 MB images, enormous dimensions, and HEIC', async () => {
    await expect(
      createUpload(
        {
          userId: userA,
          data: createHtmlDisguisedPayload(),
          originalName: 'photo.jpg',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'unsupported_type', status: 415 });

    await expect(
      createUpload(
        {
          userId: userA,
          data: createOversizedJpegPayload(21 * 1024 * 1024),
          originalName: 'huge.jpg',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'too_large', status: 413 });

    await expect(
      createUpload(
        {
          userId: userA,
          data: createOversizedDimensionPng(10_000, 10_000),
          originalName: 'bomb.png',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({
      code: 'too_large',
      status: 413,
      details: expect.objectContaining({ detail: 'image_dimensions_too_large' }),
    });

    await expect(
      createUpload(
        {
          userId: userA,
          data: createHeicFixture(),
          originalName: 'IMG_001.HEIC',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({
      code: 'unsupported_type',
      status: 415,
      details: expect.objectContaining({ detail: 'heic' }),
    });

    const enHeic = getLocalizedUploadErrorMessage('en', 'unsupported_type', {
      detail: 'heic',
    });
    const arHeic = getLocalizedUploadErrorMessage('ar', 'unsupported_type', {
      detail: 'heic',
    });
    expect(enHeic).toContain('Most Compatible');
    expect(enHeic).toContain('JPEG');
    expect(arHeic).toContain('JPEG');
  });

  it('validates PDFs with unpdf, records page count, and distinguishes password-protected vs broken PDFs', async () => {
    const valid = await createUpload(
      {
        userId: userA,
        data: createMinimalPdf(3),
        originalName: 'manual.pdf',
      },
      { db, storage },
    );
    expect(valid.kind).toBe('document');
    expect(valid.mime).toBe('application/pdf');
    expect(valid.pages).toBe(3);

    await expect(
      createUpload(
        {
          userId: userA,
          data: createPasswordProtectedPdf(),
          originalName: 'locked.pdf',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: expect.objectContaining({ detail: 'pdf_password_protected' }),
    });

    await expect(
      createUpload(
        {
          userId: userA,
          data: createBrokenPdf(),
          originalName: 'broken.pdf',
        },
        { db, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: expect.objectContaining({ detail: 'pdf_corrupt' }),
    });
  });

  it('stores video unchanged with cleaned poster thumbnail and saves generated images', async () => {
    const mp4 = createMp4Fixture();
    const poster = await createSmallJpeg(160, 120);

    const video = await createUpload(
      {
        userId: userA,
        data: mp4,
        originalName: 'clip.mp4',
        poster,
        durationS: 12.4,
      },
      { db, storage },
    );
    expect(video.kind).toBe('video');
    expect(video.mime).toBe('video/mp4');
    expect(video.hasThumb).toBe(true);
    expect(video.durationS).toBe(12);

    const generated = await saveGeneratedImage(
      userA,
      await createSmallJpeg(200, 150),
      'image/jpeg',
      'illustration.jpg',
      { db, storage },
    );
    expect(generated.kind).toBe('image');
    expect(generated.hasThumb).toBe(true);
  });

  it('enforces toAiParts order, ownership, file count cap, and 80 MB total cap', async () => {
    const first = await createUpload(
      { userId: userA, data: await createSmallJpeg(60, 60), originalName: '1.jpg' },
      { db, storage },
    );
    const second = await createUpload(
      { userId: userA, data: createMinimalPdf(1), originalName: '2.pdf' },
      { db, storage },
    );
    const otherUserFile = await createUpload(
      { userId: userB, data: createWavFixture(64), originalName: 'b.wav' },
      { db, storage },
    );

    // Preserves requested order [second, first]
    const parts = await toAiParts(userA, [second.id, first.id], { db, storage });
    expect(parts.map((p) => p.kind)).toEqual(['document', 'image']);
    expect(parts.map((p) => ('mime' in p ? p.mime : null))).toEqual([
      'application/pdf',
      'image/jpeg',
    ]);

    // Other user's file throws 404
    await expect(
      toAiParts(userA, [first.id, otherUserFile.id], { db, storage }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    // More than 10 files throws 413
    const elevenIds = Array.from({ length: 11 }, () => first.id);
    await expect(
      toAiParts(userA, elevenIds, { db, storage }),
    ).rejects.toMatchObject({ code: 'too_large', status: 413 });

    // Combined size > 80 MB throws 413
    const bigRowId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: bigRowId,
      userId: userA,
      kind: 'document',
      mime: 'application/pdf',
      size: 45 * 1024 * 1024,
      storageKey: `${userA}/${bigRowId}/file.pdf`,
      originalName: 'big.pdf',
      sha256: 'deadbeef',
    });
    await expect(
      toAiParts(userA, [bigRowId, bigRowId], { db, storage }),
    ).rejects.toMatchObject({ code: 'too_large', status: 413 });
  });

  it('returns 409 conflict when deleting an upload used by a project, message, guide, or document', async () => {
    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId: userA,
      categorySlug: 'plumbing',
      title: 'Sink repair',
    });

    const convId = crypto.randomUUID();
    await db.insert(schema.conversations).values({
      id: convId,
      userId: userA,
      projectId,
      title: 'Repair chat',
    });

    const guideId = crypto.randomUUID();
    await db.insert(schema.guides).values({
      id: guideId,
      projectId,
      content: {},
    });

    // 1. Project reference
    const uProj = await createUpload(
      { userId: userA, data: await createSmallJpeg(), originalName: 'proj.jpg' },
      { db, storage },
    );
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId: uProj.id,
    });
    await expect(
      deleteUpload(userA, uProj.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // 2. Message reference
    const uMsg = await createUpload(
      { userId: userA, data: await createSmallJpeg(), originalName: 'msg.jpg' },
      { db, storage },
    );
    await db.insert(schema.messages).values({
      id: crypto.randomUUID(),
      conversationId: convId,
      role: 'user',
      content: { text: 'Photo attached' },
      uploadIds: [uMsg.id],
    });
    await expect(
      deleteUpload(userA, uMsg.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // 3. Guide visual reference
    const uGuide = await createUpload(
      { userId: userA, data: await createSmallJpeg(), originalName: 'guide.jpg' },
      { db, storage },
    );
    await db.insert(schema.visuals).values({
      id: crypto.randomUUID(),
      projectId,
      guideId,
      kind: 'annotated_photo',
      uploadId: uGuide.id,
    });
    await expect(
      deleteUpload(userA, uGuide.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // 4. Document reference
    const uDoc = await createUpload(
      { userId: userA, data: createMinimalPdf(1), originalName: 'doc.pdf' },
      { db, storage },
    );
    await db.insert(schema.documents).values({
      id: crypto.randomUUID(),
      ownerId: userA,
      title: 'Pump manual',
      uploadId: uDoc.id,
    });
    await expect(
      deleteUpload(userA, uDoc.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // Unused upload deletes cleanly and removes disk files
    const uFree = await createUpload(
      { userId: userA, data: await createSmallJpeg(), originalName: 'free.jpg' },
      { db, storage },
    );
    const freeRecord = await getUploadRecordForAccess(
      { id: userA, role: 'user' },
      uFree.id,
      { db, storage },
    );
    await expect(
      deleteUpload(userA, uFree.id, { db, storage }),
    ).resolves.toEqual({ deleted: true, id: uFree.id });
    expect(await storage.exists(freeRecord.storageKey)).toBe(false);
    expect(await storage.exists(freeRecord.thumbKey!)).toBe(false);
    await expect(getUpload(userA, uFree.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
  });

  it('supports extensible uploadAccessRules and helpers for byte ranges and content-disposition', async () => {
    const u = await createUpload(
      { userId: userA, data: await createSmallJpeg(), originalName: 'img.jpg' },
      { db, storage },
    );
    expect(await canReadUpload({ id: userA, role: 'user' }, u)).toBe(true);
    expect(await canReadUpload({ id: userB, role: 'user' }, u)).toBe(false);

    const customRule = (user: { id: string }, upload: { id: string }) =>
      user.id === userB && upload.id === u.id;
    uploadAccessRules.push(customRule);
    try {
      expect(await canReadUpload({ id: userB, role: 'user' }, u)).toBe(true);
    } finally {
      uploadAccessRules.pop();
    }
    expect(await canReadUpload({ id: userB, role: 'user' }, u)).toBe(false);

    expect(parseByteRange('bytes=0-9', 100)).toEqual({ ok: true, start: 0, end: 9 });
    expect(parseByteRange('bytes=50-', 100)).toEqual({ ok: true, start: 50, end: 99 });
    expect(parseByteRange('bytes=-10', 100)).toEqual({ ok: true, start: 90, end: 99 });
    expect(parseByteRange('bytes=100-120', 100)).toEqual({ ok: false });
    expect(parseByteRange('bytes=0-1,2-3', 100)).toEqual({ ok: false });
    expect(parseByteRange('items=0-5', 100)).toEqual({ ok: false });

    const disp = buildContentDisposition('inline', 'دليل "المضخة".pdf');
    expect(disp).toContain('inline;');
    expect(disp).toContain("filename*=UTF-8''");
    expect(disp).not.toContain('\n');
  });
});
