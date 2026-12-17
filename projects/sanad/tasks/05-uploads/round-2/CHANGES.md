# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `21ff96c`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0005_uploads.sql                       |   4 +
 projects/sanad/product/messages/ar/uploads.json                             |  60 +++
 projects/sanad/product/messages/en/uploads.json                             |  60 +++
 projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx       |  37 ++
 .../product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx      | 128 +++++
 projects/sanad/product/src/app/api/ai/status/route.ts                       |   3 +
 projects/sanad/product/src/app/api/jobs/[id]/route.ts                       |   3 +
 projects/sanad/product/src/app/api/uploads/[id]/route.ts                    |   7 +
 projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts              |   3 +
 projects/sanad/product/src/app/api/uploads/route.ts                         |   3 +
 projects/sanad/product/src/db/schema/shared.ts                              |   1 +
 projects/sanad/product/src/modules/accounts/export-registry.ts              |  15 +-
 projects/sanad/product/src/modules/accounts/service.ts                      |   2 +-
 projects/sanad/product/src/modules/accounts/user-data.ts                    |   2 +-
 projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx       | 534 ++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadButton.tsx      | 740 ++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx        | 150 ++++++
 projects/sanad/product/src/modules/uploads/http.ts                          | 583 ++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/service.ts                       | 937 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/sniff.ts                         | 409 ++++++++++++++++
 projects/sanad/product/src/modules/uploads/types.ts                         | 115 +++++
 projects/sanad/product/src/modules/uploads/user-data.ts                     |   9 +-
 projects/sanad/product/src/server/storage.ts                                | 255 ++++++++++
 projects/sanad/product/tests/e2e/uploads.spec.ts                            | 181 +++++++
 projects/sanad/product/tests/fixtures/uploads.ts                            | 361 ++++++++++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        | 356 ++++++++------
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/uploads/routes.test.ts                    | 541 +++++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/service.test.ts                   | 528 ++++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/sniff.test.ts                     | 131 +++++
 projects/sanad/product/tests/unit/uploads/storage.test.ts                   |  95 ++++
 31 files changed, 6090 insertions(+), 164 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx b/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx
index c1a674a..97bbc06 100644
--- a/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx
+++ b/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx
@@ -14,7 +14,6 @@ import {
   type MouseEvent,
   type PointerEvent,
   type ReactNode,
-  type WheelEvent,
 } from 'react';
 import {
   ChevronLeft,
@@ -268,16 +267,50 @@ export function PhotoViewer({
     }
   };
 
-  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
-    event.preventDefault();
-    const delta = event.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP;
-    const nextZoom = clampZoom(zoom + delta);
-    applyTransform(
-      nextZoom,
-      nextZoom === 1 ? 0 : offsetX,
-      nextZoom === 1 ? 0 : offsetY,
-    );
-  };
+  const wheelStateRef = useRef({
+    zoom,
+    offsetX,
+    offsetY,
+    applyTransform,
+  });
+
+  useEffect(() => {
+    wheelStateRef.current = {
+      zoom,
+      offsetX,
+      offsetY,
+      applyTransform,
+    };
+  }, [zoom, offsetX, offsetY, applyTransform]);
+
+  useEffect(() => {
+    const stage = stageRef.current;
+    if (!stage) {
+      return;
+    }
+
+    const onWheel = (event: globalThis.WheelEvent) => {
+      event.preventDefault();
+      const {
+        zoom: currentZoom,
+        offsetX: currentX,
+        offsetY: currentY,
+        applyTransform: apply,
+      } = wheelStateRef.current;
+      const delta = event.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP;
+      const nextZoom = clampZoom(currentZoom + delta);
+      apply(
+        nextZoom,
+        nextZoom === 1 ? 0 : currentX,
+        nextZoom === 1 ? 0 : currentY,
+      );
+    };
+
+    stage.addEventListener('wheel', onWheel, { passive: false });
+    return () => {
+      stage.removeEventListener('wheel', onWheel);
+    };
+  }, []);
 
   const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
     event.currentTarget.setPointerCapture(event.pointerId);
@@ -405,7 +438,6 @@ export function PhotoViewer({
 
         <div
           ref={stageRef}
-          onWheel={handleWheel}
           onPointerDown={handlePointerDown}
           onPointerMove={handlePointerMove}
           onPointerUp={handlePointerUpOrCancel}
@@ -477,7 +509,7 @@ export function PhotoViewer({
               data-testid="photo-viewer-zoom"
               variant="secondary"
               onClick={handleResetZoom}
-              aria-label={t('viewer.resetZoom')}
+              aria-label={`${t('viewer.resetZoom')} (${t('viewer.zoomPercent', { percent: String(zoomPercent) })})`}
               className="min-w-[4.5rem]"
             >
               <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
diff --git a/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx b/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx
index ae946e9..e5511b6 100644
--- a/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx
+++ b/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx
@@ -612,8 +612,10 @@ export function UploadButton({
         accept={acceptAttr}
         multiple={multiple}
         disabled={disabled}
+        aria-label={multiple ? t('button.chooseFiles') : t('button.chooseFile')}
+        tabIndex={-1}
         onChange={handleFileInputChange}
-        className="sr-only"
+        className="hidden"
       />
 
       {acceptsImages ? (
@@ -625,8 +627,10 @@ export function UploadButton({
           accept="image/*"
           capture="environment"
           disabled={disabled}
+          aria-label={t('button.takePhoto')}
+          tabIndex={-1}
           onChange={handleFileInputChange}
-          className="sr-only"
+          className="hidden"
         />
       ) : null}
 
diff --git a/projects/sanad/product/src/modules/uploads/http.ts b/projects/sanad/product/src/modules/uploads/http.ts
index 6c50bb6..13aa2c9 100644
--- a/projects/sanad/product/src/modules/uploads/http.ts
+++ b/projects/sanad/product/src/modules/uploads/http.ts
@@ -23,12 +23,15 @@ import {
   parseByteRange,
   type UploadServiceOptions,
 } from './service';
+import { sniffFileType } from './sniff';
 import {
   MAX_MULTIPART_REQUEST_BYTES,
   MAX_POSTER_BYTES,
+  UPLOAD_LIMITS_BYTES,
   UPLOAD_RATE_LIMIT,
   UPLOAD_RATE_WINDOW_SECONDS,
   type UploadIntent,
+  type UploadKind,
 } from './types';
 
 export type RouteTestDeps = {
@@ -43,6 +46,106 @@ export function bufferToBodyInit(buf: Buffer): ArrayBuffer {
   return copy.buffer;
 }
 
+const NON_VIDEO_MULTIPART_OVERHEAD_BYTES = 64 * 1024;
+const MULTIPART_SNIFF_SCAN_LIMIT_BYTES = 64 * 1024;
+
+function extractMultipartBoundary(contentType: string): string | null {
+  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
+  const boundary = match?.[1] ?? match?.[2] ?? null;
+  return boundary && boundary.length > 0 ? boundary : null;
+}
+
+function concatPrefix(chunks: readonly Uint8Array[], limit: number): Uint8Array {
+  let total = 0;
+  for (const chunk of chunks) {
+    total += chunk.byteLength;
+    if (total >= limit) {
+      total = limit;
+      break;
+    }
+  }
+  const out = new Uint8Array(total);
+  let offset = 0;
+  for (const chunk of chunks) {
+    const remaining = total - offset;
+    if (remaining <= 0) {
+      break;
+    }
+    const slice =
+      chunk.byteLength > remaining ? chunk.subarray(0, remaining) : chunk;
+    out.set(slice, offset);
+    offset += slice.byteLength;
+  }
+  return out;
+}
+
+function findSniffedFilePartInPrefix(
+  prefix: Uint8Array,
+  boundary: string,
+): { bodyOffset: number; kind: UploadKind } | null {
+  const marker = `--${boundary}`;
+  const latin1 = Buffer.from(
+    prefix.buffer,
+    prefix.byteOffset,
+    prefix.byteLength,
+  ).toString('latin1');
+
+  let searchFrom = 0;
+  while (searchFrom < latin1.length) {
+    const boundaryIdx = latin1.indexOf(marker, searchFrom);
+    if (boundaryIdx === -1) {
+      return null;
+    }
+
+    let partStart = boundaryIdx + marker.length;
+    if (latin1.startsWith('--', partStart)) {
+      return null;
+    }
+    if (latin1.startsWith('\r\n', partStart)) {
+      partStart += 2;
+    } else if (latin1.startsWith('\n', partStart)) {
+      partStart += 1;
+    } else {
+      return null;
+    }
+
+    let headerEnd = latin1.indexOf('\r\n\r\n', partStart);
+    let sepLen = 4;
+    if (headerEnd === -1) {
+      headerEnd = latin1.indexOf('\n\n', partStart);
+      sepLen = 2;
+    }
+    if (headerEnd === -1) {
+      return null;
+    }
+
+    const headerBlock = latin1.slice(partStart, headerEnd);
+    const bodyStart = headerEnd + sepLen;
+    const isFilePart =
+      /content-disposition:[^\r\n]*;\s*name="file"(?:;|\s|$)/i.test(headerBlock);
+
+    if (isFilePart) {
+      const availableBody = prefix.byteLength - bodyStart;
+      if (availableBody < 64) {
+        return null;
+      }
+      const sample = prefix.subarray(
+        bodyStart,
+        Math.min(prefix.byteLength, bodyStart + 128),
+      );
+      const sniffed = sniffFileType(sample);
+      if (!sniffed) {
+        return null;
+      }
+      return { bodyOffset: bodyStart, kind: sniffed.kind };
+    }
+
+    searchFrom = bodyStart;
+  }
+
+  return null;
+}
+
 export async function readBoundedMultipartFormData(
   req: Request,
   maxBytes: number = MAX_MULTIPART_REQUEST_BYTES,
@@ -52,22 +155,34 @@ export async function readBoundedMultipartFormData(
     throw new AppError('bad_request', 400, { detail: 'missing_file' });
   }
 
+  let parsedContentLength: number | null = null;
   const contentLengthHeader = req.headers.get('content-length');
   if (contentLengthHeader !== null) {
     const parsedLength = Number(contentLengthHeader);
-    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
-      throw new AppError('too_large', 413, {
-        detail: 'file_too_large',
-        maxBytes,
-      });
+    if (Number.isFinite(parsedLength) && parsedLength >= 0) {
+      parsedContentLength = parsedLength;
+      if (parsedLength > maxBytes) {
+        throw new AppError('too_large', 413, {
+          detail: 'file_too_large',
+          maxBytes,
+        });
+      }
     }
   }
 
+  const boundary = extractMultipartBoundary(contentType);
+
   let bodyBytes: Uint8Array<ArrayBuffer>;
   if (req.body) {
     const reader = req.body.getReader();
     const chunks: Uint8Array[] = [];
     let totalBytes = 0;
+    let sniffScanExhausted = false;
+    let perTypeLimit: {
+      kind: UploadKind;
+      maxBytes: number;
+      maxRequestBytes: number;
+    } | null = null;
 
     try {
       while (true) {
@@ -85,6 +200,50 @@ export async function readBoundedMultipartFormData(
             });
           }
           chunks.push(value);
+
+          if (!perTypeLimit && !sniffScanExhausted && boundary !== null) {
+            if (totalBytes >= 64) {
+              const prefix = concatPrefix(
+                chunks,
+                MULTIPART_SNIFF_SCAN_LIMIT_BYTES,
+              );
+              const detected = findSniffedFilePartInPrefix(prefix, boundary);
+              if (detected) {
+                const kindLimit = UPLOAD_LIMITS_BYTES[detected.kind];
+                const overhead =
+                  detected.kind === 'video'
+                    ? MAX_POSTER_BYTES + NON_VIDEO_MULTIPART_OVERHEAD_BYTES
+                    : NON_VIDEO_MULTIPART_OVERHEAD_BYTES;
+                perTypeLimit = {
+                  kind: detected.kind,
+                  maxBytes: kindLimit,
+                  maxRequestBytes: detected.bodyOffset + kindLimit + overhead,
+                };
+                if (
+                  parsedContentLength !== null &&
+                  parsedContentLength > perTypeLimit.maxRequestBytes
+                ) {
+                  await reader.cancel().catch(() => {});
+                  throw new AppError('too_large', 413, {
+                    detail: 'file_too_large',
+                    kind: perTypeLimit.kind,
+                    maxBytes: perTypeLimit.maxBytes,
+                  });
+                }
+              } else if (totalBytes >= MULTIPART_SNIFF_SCAN_LIMIT_BYTES) {
+                sniffScanExhausted = true;
+              }
+            }
+          }
+
+          if (perTypeLimit && totalBytes > perTypeLimit.maxRequestBytes) {
+            await reader.cancel().catch(() => {});
+            throw new AppError('too_large', 413, {
+              detail: 'file_too_large',
+              kind: perTypeLimit.kind,
+              maxBytes: perTypeLimit.maxBytes,
+            });
+          }
         }
       }
     } finally {
diff --git a/projects/sanad/product/src/modules/uploads/service.ts b/projects/sanad/product/src/modules/uploads/service.ts
index 25e3624..044a1c4 100644
--- a/projects/sanad/product/src/modules/uploads/service.ts
+++ b/projects/sanad/product/src/modules/uploads/service.ts
@@ -430,7 +430,7 @@ async function inspectPdfBuffer(buffer: Buffer): Promise<{ pages: number }> {
     throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
   } finally {
     if (proxy) {
-      await proxy.destroy().catch(() => {});
+      await proxy.loadingTask.destroy().catch(() => {});
     }
   }
 }
diff --git a/projects/sanad/product/src/modules/uploads/types.ts b/projects/sanad/product/src/modules/uploads/types.ts
index 138b302..97998be 100644
--- a/projects/sanad/product/src/modules/uploads/types.ts
+++ b/projects/sanad/product/src/modules/uploads/types.ts
@@ -47,7 +47,7 @@ export const UPLOAD_LIMITS_BYTES: Record<UploadKind, number> = {
   video: 50 * 1024 * 1024,
 };
 
-export const MAX_POSTER_BYTES = 10 * 1024 * 1024;
+export const MAX_POSTER_BYTES = 2 * 1024 * 1024;
 export const MAX_MULTIPART_OVERHEAD_BYTES = 5 * 1024 * 1024;
 export const MAX_MULTIPART_REQUEST_BYTES =
   Math.max(...Object.values(UPLOAD_LIMITS_BYTES)) +
diff --git a/projects/sanad/product/tests/e2e/uploads.spec.ts b/projects/sanad/product/tests/e2e/uploads.spec.ts
index 542db66..1c35d91 100644
--- a/projects/sanad/product/tests/e2e/uploads.spec.ts
+++ b/projects/sanad/product/tests/e2e/uploads.spec.ts
@@ -117,6 +117,7 @@ test('Arabic phone flow: add two photos and a PDF, open viewer, zoom, navigate,
 test('API isolation: user B gets 404 for user A upload/thumb, and /api/ai/status & /api/jobs/[id] enforce auth', async ({
   browser,
   request,
+  baseURL,
 }, testInfo) => {
   test.skip(
     testInfo.project.name !== 'desktop',
@@ -127,9 +128,10 @@ test('API isolation: user B gets 404 for user A upload/thumb, and /api/ai/status
   expect((await request.get('/api/ai/status')).status()).toBe(401);
   expect((await request.get('/api/jobs/nonexistent-job')).status()).toBe(401);
 
-  const contextA = await browser.newContext();
+  const contextBaseUrl = baseURL ?? E2E_ORIGIN;
+  const contextA = await browser.newContext({ baseURL: contextBaseUrl });
   const pageA = await contextA.newPage();
-  const contextB = await browser.newContext();
+  const contextB = await browser.newContext({ baseURL: contextBaseUrl });
   const pageB = await contextB.newPage();
 
   try {
diff --git a/projects/sanad/product/tests/fixtures/uploads.ts b/projects/sanad/product/tests/fixtures/uploads.ts
index ccb1056..cd0a51e 100644
--- a/projects/sanad/product/tests/fixtures/uploads.ts
+++ b/projects/sanad/product/tests/fixtures/uploads.ts
@@ -1,3 +1,4 @@
+import zlib from 'node:zlib';
 import sharp from 'sharp';
 
 const CRC32_TABLE = (() => {
@@ -155,8 +156,9 @@ export function createOversizedDimensionPng(
   ihdrData[12] = 0; // interlace
 
   const ihdr = makePngChunk('IHDR', ihdrData);
+  const idat = makePngChunk('IDAT', zlib.deflateSync(Buffer.alloc(30_001)));
   const iend = makePngChunk('IEND', Buffer.alloc(0));
-  return Buffer.concat([signature, ihdr, iend]);
+  return Buffer.concat([signature, ihdr, idat, iend]);
 }
 
 export function createOversizedJpegPayload(
diff --git a/projects/sanad/product/tests/unit/uploads/routes.test.ts b/projects/sanad/product/tests/unit/uploads/routes.test.ts
index ab35b40..1bf195c 100644
--- a/projects/sanad/product/tests/unit/uploads/routes.test.ts
+++ b/projects/sanad/product/tests/unit/uploads/routes.test.ts
@@ -325,6 +325,55 @@ describe('uploads, jobs, and ai/status API routes', () => {
     ).rejects.toMatchObject({ code: 'too_large', status: 413 });
     expect(chunksPulled).toBeLessThan(10);
 
+    // Streamed JPEG larger than the 20 MB image limit is cancelled early without reading up to 55 MB
+    let jpegChunksPulled = 0;
+    const boundary = '----sanad-jpeg-stream';
+    const partHead = Buffer.from(
+      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="huge.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`,
+      'latin1',
+    );
+    const jpegHeader = Buffer.alloc(1024 * 1024);
+    jpegHeader[0] = 0xff;
+    jpegHeader[1] = 0xd8;
+    jpegHeader[2] = 0xff;
+    jpegHeader[3] = 0xe0;
+    const fillerChunk = new Uint8Array(1024 * 1024);
+    const jpegStream = new ReadableStream<Uint8Array>({
+      pull(controller) {
+        jpegChunksPulled += 1;
+        if (jpegChunksPulled === 1) {
+          controller.enqueue(Buffer.concat([partHead, jpegHeader]));
+          return;
+        }
+        if (jpegChunksPulled <= 30) {
+          controller.enqueue(fillerChunk);
+          return;
+        }
+        controller.enqueue(Buffer.from(`\r\n--${boundary}--\r\n`, 'latin1'));
+        controller.close();
+      },
+    });
+    const streamingJpegReq = new Request(`${ORIGIN}/api/uploads`, {
+      method: 'POST',
+      headers: {
+        Origin: ORIGIN,
+        'Content-Type': `multipart/form-data; boundary=${boundary}`,
+      },
+      body: jpegStream,
+      ...({ duplex: 'half' } as Record<string, unknown>),
+    });
+    await expect(
+      readBoundedMultipartFormData(streamingJpegReq),
+    ).rejects.toMatchObject({
+      code: 'too_large',
+      status: 413,
+      details: expect.objectContaining({
+        detail: 'file_too_large',
+        kind: 'image',
+      }),
+    });
+    expect(jpegChunksPulled).toBeLessThan(25);
+
     // 21 MB JPEG stopped with 413
     const bigJpegRes = await postRoute(
       buildMultipartRequest(
diff --git a/projects/sanad/product/tests/unit/uploads/service.test.ts b/projects/sanad/product/tests/unit/uploads/service.test.ts
index 959dfbb..5664918 100644
--- a/projects/sanad/product/tests/unit/uploads/service.test.ts
+++ b/projects/sanad/product/tests/unit/uploads/service.test.ts
@@ -36,6 +36,67 @@ import {
   createWavFixture,
 } from '../../fixtures/uploads';
 
+function hasExifGpsTags(exif: Buffer | undefined): boolean {
+  if (!exif || exif.byteLength < 14) {
+    return false;
+  }
+  const tiffStart =
+    exif.subarray(0, 6).toString('ascii') === 'Exif\0\0' ? 6 : 0;
+  if (tiffStart + 8 > exif.byteLength) {
+    return false;
+  }
+  const byteOrder = exif.subarray(tiffStart, tiffStart + 2).toString('ascii');
+  const le = byteOrder === 'II';
+  if (!le && byteOrder !== 'MM') {
+    return false;
+  }
+
+  const readU16 = (off: number) =>
+    le ? exif.readUInt16LE(off) : exif.readUInt16BE(off);
+  const readU32 = (off: number) =>
+    le ? exif.readUInt32LE(off) : exif.readUInt32BE(off);
+
+  const ifd0Offset = readU32(tiffStart + 4);
+  const ifd0Pos = tiffStart + ifd0Offset;
+  if (ifd0Pos + 2 > exif.byteLength) {
+    return false;
+  }
+
+  const entryCount = readU16(ifd0Pos);
+  let gpsIfdOffset: number | null = null;
+  for (let i = 0; i < entryCount; i += 1) {
+    const entryPos = ifd0Pos + 2 + i * 12;
+    if (entryPos + 12 > exif.byteLength) {
+      break;
+    }
+    if (readU16(entryPos) === 0x8825) {
+      gpsIfdOffset = readU32(entryPos + 8);
+      break;
+    }
+  }
+
+  if (gpsIfdOffset === null) {
+    return false;
+  }
+
+  const gpsPos = tiffStart + gpsIfdOffset;
+  if (gpsPos + 2 > exif.byteLength) {
+    return false;
+  }
+
+  const gpsCount = readU16(gpsPos);
+  const gpsTags = new Set<number>();
+  for (let i = 0; i < gpsCount; i += 1) {
+    const entryPos = gpsPos + 2 + i * 12;
+    if (entryPos + 12 > exif.byteLength) {
+      break;
+    }
+    gpsTags.add(readU16(entryPos));
+  }
+
+  return gpsTags.has(1) && gpsTags.has(2) && gpsTags.has(3) && gpsTags.has(4);
+}
+
 async function seedUser(db: Db, suffix: string): Promise<string> {
   const userId = crypto.randomUUID();
   await db.insert(schema.user).values({
@@ -72,6 +133,7 @@ describe('uploads service', () => {
     expect(inputMeta.width).toBe(80);
     expect(inputMeta.height).toBe(40);
     expect(inputMeta.exif).toBeDefined();
+    expect(hasExifGpsTags(inputMeta.exif)).toBe(true);
 
     const upload = await createUpload(
       {
@@ -99,6 +161,7 @@ describe('uploads service', () => {
     expect(outputMeta.width).toBe(40);
     expect(outputMeta.height).toBe(80);
     expect(outputMeta.exif).toBeUndefined();
+    expect(hasExifGpsTags(outputMeta.exif)).toBe(false);
     expect(outputMeta.orientation).toBeUndefined();
     expect(cleaned.includes(Buffer.from('SanadTestCam'))).toBe(false);
     expect(cleaned.includes(Buffer.from('Workshop-GPS-1'))).toBe(false);
@@ -293,7 +356,10 @@ describe('uploads service', () => {
     // Preserves requested order [second, first]
     const parts = await toAiParts(userA, [second.id, first.id], { db, storage });
     expect(parts.map((p) => p.kind)).toEqual(['document', 'image']);
-    expect(parts.map((p) => p.mime)).toEqual(['application/pdf', 'image/jpeg']);
+    expect(parts.map((p) => ('mime' in p ? p.mime : null))).toEqual([
+      'application/pdf',
+      'image/jpeg',
+    ]);
 
     // Other user's file throws 404
     await expect(
````
