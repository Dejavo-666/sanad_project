import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createAiStatusGetRoute,
  createJobByIdGetRoute,
  createUploadByIdDeleteRoute,
  createUploadByIdGetRoute,
  createUploadsPostRoute,
  createUploadThumbGetRoute,
  readBoundedMultipartFormData,
} from '@/modules/uploads/http';
import { createUpload } from '@/modules/uploads/service';
import type { Upload } from '@/modules/uploads/types';
import type { SessionUser } from '@/server/auth';
import {
  clearJobsRegistryForTests,
  enqueueJob,
  registerJob,
} from '@/server/jobs';
import { LocalStorage } from '@/server/storage';
import {
  createHeicFixture,
  createHtmlDisguisedPayload,
  createMinimalPdf,
  createOversizedJpegPayload,
  createSmallJpeg,
  createWavFixture,
  createWebmFixture,
} from '../../fixtures/uploads';

const ORIGIN = 'http://localhost:3000';

function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: `User ${id}`,
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

function buildMultipartRequest(
  fileBytes: Buffer,
  fileName: string,
  mimeType: string,
  extraFields: Record<string, string> = {},
): Request {
  const form = new FormData();
  const copy = new Uint8Array(fileBytes.byteLength);
  copy.set(fileBytes);
  form.append('file', new File([copy], fileName, { type: mimeType }));
  for (const [key, value] of Object.entries(extraFields)) {
    form.append(key, value);
  }
  return new Request(`${ORIGIN}/api/uploads`, {
    method: 'POST',
    headers: { Origin: ORIGIN },
    body: form,
  });
}

describe('uploads, jobs, and ai/status API routes', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;
  const originalAiProvider = process.env.AI_PROVIDER;
  const originalAllowTestAi = process.env.ALLOW_TEST_AI;
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let userAId: string;
  let userBId: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = 'sanad-uploads-route-test-secret-0123456789';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();

    db = await createTestDb();
    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-routes-'));
    storage = new LocalStorage(storageDir);

    userAId = crypto.randomUUID();
    userBId = crypto.randomUUID();
    await db.insert(schema.user).values([
      { id: userAId, name: 'User A', email: 'route-a@example.com' },
      { id: userBId, name: 'User B', email: 'route-b@example.com' },
    ]);
  });

  afterEach(async () => {
    clearJobsRegistryForTests();
    await fs.rm(storageDir, { recursive: true, force: true });

    if (originalAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalAppUrl;
    if (originalSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalSecret;
    if (originalAiProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = originalAiProvider;
    if (originalAllowTestAi === undefined) delete process.env.ALLOW_TEST_AI;
    else process.env.ALLOW_TEST_AI = originalAllowTestAi;
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    resetEnvForTests();
  });

  it('serves owner files with security headers and returns 404 to user B for file and thumbnail', async () => {
    const userA = makeSessionUser(userAId);
    const userB = makeSessionUser(userBId);

    const postRoute = createUploadsPostRoute({
      db,
      storage,
      getSession: async () => userA,
    });

    const uploadRes = await postRoute(
      buildMultipartRequest(await createSmallJpeg(), 'valve.jpg', 'image/jpeg'),
    );
    expect(uploadRes.status).toBe(201);
    const { upload } = (await uploadRes.json()) as { upload: Upload };
    expect(upload.kind).toBe('image');
    expect(upload.hasThumb).toBe(true);

    // Owner gets 200 with security headers
    const getAsA = createUploadByIdGetRoute({
      db,
      storage,
      getSession: async () => userA,
    });
    const fileResA = await getAsA(
      new Request(`${ORIGIN}/api/uploads/${upload.id}`),
      { params: Promise.resolve({ id: upload.id }) },
    );
    expect(fileResA.status).toBe(200);
    expect(fileResA.headers.get('content-type')).toBe('image/jpeg');
    expect(fileResA.headers.get('x-content-type-options')).toBe('nosniff');
    expect(fileResA.headers.get('content-security-policy')).toBe(
      "sandbox; default-src 'none'",
    );
    expect(fileResA.headers.get('cache-control')).toBe(
      'private, max-age=3600',
    );
    expect(fileResA.headers.get('content-disposition')).toContain('valve.jpg');

    // PDF gets frame-ancestors 'self' CSP
    const pdfUpload = await createUpload(
      { userId: userAId, data: createMinimalPdf(1), originalName: 'guide.pdf' },
      { db, storage },
    );
    const pdfRes = await getAsA(
      new Request(`${ORIGIN}/api/uploads/${pdfUpload.id}`),
      { params: Promise.resolve({ id: pdfUpload.id }) },
    );
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers.get('content-type')).toBe('application/pdf');
    expect(pdfRes.headers.get('content-security-policy')).toBe(
      "frame-ancestors 'self'",
    );

    // User B gets 404 for both file and thumbnail
    const getAsB = createUploadByIdGetRoute({
      db,
      storage,
      getSession: async () => userB,
    });
    const fileResB = await getAsB(
      new Request(`${ORIGIN}/api/uploads/${upload.id}`),
      { params: Promise.resolve({ id: upload.id }) },
    );
    expect(fileResB.status).toBe(404);

    const thumbAsB = createUploadThumbGetRoute({
      db,
      storage,
      getSession: async () => userB,
    });
    const thumbResB = await thumbAsB(
      new Request(`${ORIGIN}/api/uploads/${upload.id}/thumb`),
      { params: Promise.resolve({ id: upload.id }) },
    );
    expect(thumbResB.status).toBe(404);

    // Owner gets 200 WebP thumbnail
    const thumbAsA = createUploadThumbGetRoute({
      db,
      storage,
      getSession: async () => userA,
    });
    const thumbResA = await thumbAsA(
      new Request(`${ORIGIN}/api/uploads/${upload.id}/thumb`),
      { params: Promise.resolve({ id: upload.id }) },
    );
    expect(thumbResA.status).toBe(200);
    expect(thumbResA.headers.get('content-type')).toBe('image/webp');
    expect(thumbResA.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('supports Range requests returning 206 with exact bytes and 416 when unsatisfiable', async () => {
    const userA = makeSessionUser(userAId);
    const wav = createWavFixture(512);
    const audioUpload = await createUpload(
      { userId: userAId, data: wav, originalName: 'engine-noise.wav' },
      { db, storage },
    );

    const getRoute = createUploadByIdGetRoute({
      db,
      storage,
      getSession: async () => userA,
    });

    const partialRes = await getRoute(
      new Request(`${ORIGIN}/api/uploads/${audioUpload.id}`, {
        headers: { Range: 'bytes=44-143' },
      }),
      { params: Promise.resolve({ id: audioUpload.id }) },
    );
    expect(partialRes.status).toBe(206);
    expect(partialRes.headers.get('accept-ranges')).toBe('bytes');
    expect(partialRes.headers.get('content-range')).toBe(
      `bytes 44-143/${wav.byteLength}`,
    );
    const body = Buffer.from(await partialRes.arrayBuffer());
    expect(body.byteLength).toBe(100);
    expect(body.equals(wav.subarray(44, 144))).toBe(true);

    // Suffix range
    const suffixRes = await getRoute(
      new Request(`${ORIGIN}/api/uploads/${audioUpload.id}`, {
        headers: { Range: 'bytes=-32' },
      }),
      { params: Promise.resolve({ id: audioUpload.id }) },
    );
    expect(suffixRes.status).toBe(206);
    const suffixBody = Buffer.from(await suffixRes.arrayBuffer());
    expect(suffixBody.equals(wav.subarray(wav.byteLength - 32))).toBe(true);

    // Out-of-bounds range -> 416
    const badRangeRes = await getRoute(
      new Request(`${ORIGIN}/api/uploads/${audioUpload.id}`, {
        headers: { Range: 'bytes=99999-100050' },
      }),
      { params: Promise.resolve({ id: audioUpload.id }) },
    );
    expect(badRangeRes.status).toBe(416);
    expect(badRangeRes.headers.get('content-range')).toBe(
      `bytes */${wav.byteLength}`,
    );
  });

  it('stops oversized content-length early, refuses 21 MB images, HTML, HEIC, and respects intent=audio', async () => {
    const userA = makeSessionUser(userAId, 'en');
    const postRoute = createUploadsPostRoute({
      db,
      storage,
      getSession: async () => userA,
    });

    // Oversized content-length header rejected immediately
    const hugeHeaderReq = new Request(`${ORIGIN}/api/uploads`, {
      method: 'POST',
      headers: {
        Origin: ORIGIN,
        'Content-Type': 'multipart/form-data; boundary=----test',
        'Content-Length': String(60 * 1024 * 1024),
      },
      body: 'small',
    });
    expect((await postRoute(hugeHeaderReq)).status).toBe(413);

    // Oversized streamed body without Content-Length is cancelled early
    let chunksPulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        chunksPulled += 1;
        if (chunksPulled > 50) {
          controller.close();
          return;
        }
        controller.enqueue(new Uint8Array(512));
      },
    });
    const streamingReq = new Request(`${ORIGIN}/api/uploads`, {
      method: 'POST',
      headers: {
        Origin: ORIGIN,
        'Content-Type': 'multipart/form-data; boundary=----stream',
      },
      body: stream,
      ...({ duplex: 'half' } as Record<string, unknown>),
    });
    await expect(
      readBoundedMultipartFormData(streamingReq, 1024),
    ).rejects.toMatchObject({ code: 'too_large', status: 413 });
    expect(chunksPulled).toBeLessThan(10);

    // Streamed JPEG larger than the 20 MB image limit is cancelled early without reading up to 55 MB
    let jpegChunksPulled = 0;
    const boundary = '----sanad-jpeg-stream';
    const partHead = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="huge.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`,
      'latin1',
    );
    const jpegHeader = Buffer.alloc(1024 * 1024);
    jpegHeader[0] = 0xff;
    jpegHeader[1] = 0xd8;
    jpegHeader[2] = 0xff;
    jpegHeader[3] = 0xe0;
    const fillerChunk = new Uint8Array(1024 * 1024);
    const jpegStream = new ReadableStream<Uint8Array>({
      pull(controller) {
        jpegChunksPulled += 1;
        if (jpegChunksPulled === 1) {
          controller.enqueue(Buffer.concat([partHead, jpegHeader]));
          return;
        }
        if (jpegChunksPulled <= 30) {
          controller.enqueue(fillerChunk);
          return;
        }
        controller.enqueue(Buffer.from(`\r\n--${boundary}--\r\n`, 'latin1'));
        controller.close();
      },
    });
    const streamingJpegReq = new Request(`${ORIGIN}/api/uploads`, {
      method: 'POST',
      headers: {
        Origin: ORIGIN,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
      body: jpegStream,
      ...({ duplex: 'half' } as Record<string, unknown>),
    });
    await expect(
      readBoundedMultipartFormData(streamingJpegReq),
    ).rejects.toMatchObject({
      code: 'too_large',
      status: 413,
      details: expect.objectContaining({
        detail: 'file_too_large',
        kind: 'image',
      }),
    });
    expect(jpegChunksPulled).toBeLessThan(25);

    // 21 MB JPEG stopped with 413
    const bigJpegRes = await postRoute(
      buildMultipartRequest(
        createOversizedJpegPayload(21 * 1024 * 1024),
        'big.jpg',
        'image/jpeg',
      ),
    );
    expect(bigJpegRes.status).toBe(413);

    // HTML disguised as photo.jpg refused with 415
    const htmlRes = await postRoute(
      buildMultipartRequest(
        createHtmlDisguisedPayload(),
        'photo.jpg',
        'image/jpeg',
      ),
    );
    expect(htmlRes.status).toBe(415);

    // HEIC gets its own message with detail 'heic'
    const heicRes = await postRoute(
      buildMultipartRequest(createHeicFixture(), 'IMG_1001.HEIC', 'image/heic'),
    );
    expect(heicRes.status).toBe(415);
    const heicJson = (await heicRes.json()) as {
      error: { code: string; message: string; details?: { detail?: string } };
    };
    expect(heicJson.error.code).toBe('unsupported_type');
    expect(heicJson.error.details?.detail).toBe('heic');
    expect(heicJson.error.message).toContain('Most Compatible');

    // WebM with intent=audio stored as audio/webm
    const webmAudioRes = await postRoute(
      buildMultipartRequest(createWebmFixture(), 'voice.webm', 'video/webm', {
        intent: 'audio',
      }),
    );
    expect(webmAudioRes.status).toBe(201);
    const { upload: webmUpload } = (await webmAudioRes.json()) as {
      upload: Upload;
    };
    expect(webmUpload.kind).toBe('audio');
    expect(webmUpload.mime).toBe('audio/webm');
  });

  it('returns 409 on DELETE when an upload is referenced by a document', async () => {
    const userA = makeSessionUser(userAId);
    const pdfUpload = await createUpload(
      { userId: userAId, data: createMinimalPdf(1), originalName: 'used.pdf' },
      { db, storage },
    );
    await db.insert(schema.documents).values({
      id: crypto.randomUUID(),
      ownerId: userAId,
      title: 'Used manual',
      uploadId: pdfUpload.id,
    });

    const delRoute = createUploadByIdDeleteRoute({
      db,
      storage,
      getSession: async () => userA,
    });
    const res = await delRoute(
      new Request(`${ORIGIN}/api/uploads/${pdfUpload.id}`, {
        method: 'DELETE',
        headers: { Origin: ORIGIN },
      }),
      { params: Promise.resolve({ id: pdfUpload.id }) },
    );
    expect(res.status).toBe(409);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('conflict');
    expect(body.error.message).toContain('cannot be deleted');
  });

  it('enforces GET /api/jobs/[id] ownership (404 for another user) and GET /api/ai/status auth', async () => {
    registerJob('test.echo', z.object({ note: z.string() }), async (p) => p);

    const jobId = await enqueueJob(
      'test.echo',
      userAId,
      { note: 'hello' },
      { db },
    );

    const jobRouteA = createJobByIdGetRoute({
      db,
      getSession: async () => makeSessionUser(userAId),
    });
    const jobResA = await jobRouteA(
      new Request(`${ORIGIN}/api/jobs/${jobId}`),
      { params: Promise.resolve({ id: jobId }) },
    );
    expect(jobResA.status).toBe(200);
    const jobJson = (await jobResA.json()) as { id: string; status: string };
    expect(jobJson.id).toBe(jobId);
    expect(jobJson.status).toBe('queued');

    // Another user gets 404
    const jobRouteB = createJobByIdGetRoute({
      db,
      getSession: async () => makeSessionUser(userBId),
    });
    const jobResB = await jobRouteB(
      new Request(`${ORIGIN}/api/jobs/${jobId}`),
      { params: Promise.resolve({ id: jobId }) },
    );
    expect(jobResB.status).toBe(404);

    // Unauthenticated gets 401
    const jobRouteAnon = createJobByIdGetRoute({
      db,
      getSession: async () => null,
    });
    expect(
      (
        await jobRouteAnon(new Request(`${ORIGIN}/api/jobs/${jobId}`), {
          params: Promise.resolve({ id: jobId }),
        })
      ).status,
    ).toBe(401);

    // AI status requires signed-in user
    const aiStatusAnon = createAiStatusGetRoute({
      getSession: async () => null,
    });
    expect(
      (await aiStatusAnon(new Request(`${ORIGIN}/api/ai/status`))).status,
    ).toBe(401);

    const aiStatusUser = createAiStatusGetRoute({
      getSession: async () => makeSessionUser(userAId),
    });
    const aiRes = await aiStatusUser(new Request(`${ORIGIN}/api/ai/status`));
    expect(aiRes.status).toBe(200);
    await expect(aiRes.json()).resolves.toEqual({
      available: true,
      testMode: true,
    });
  });

  it('rate-limits uploads to 60 per hour per user', async () => {
    const userA = makeSessionUser(userAId);
    const postRoute = createUploadsPostRoute({
      db,
      storage,
      getSession: async () => userA,
    });
    const tinyWav = createWavFixture(16);

    for (let i = 0; i < 60; i += 1) {
      const res = await postRoute(
        buildMultipartRequest(tinyWav, `clip-${i}.wav`, 'audio/wav'),
      );
      expect(res.status, `Upload #${i + 1} should succeed`).toBe(201);
    }

    const res61 = await postRoute(
      buildMultipartRequest(tinyWav, 'clip-61.wav', 'audio/wav'),
    );
    expect(res61.status).toBe(429);
  });
});
