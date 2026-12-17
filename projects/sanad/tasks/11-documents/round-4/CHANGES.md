# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `800ae1b`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0011_documents.sql                     |   11 +
 projects/sanad/product/messages/ar/documents.json                           |  132 +++
 projects/sanad/product/messages/en/documents.json                           |  132 +++
 projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx                |   30 +
 projects/sanad/product/src/app/api/documents/[id]/file/route.ts             |    3 +
 projects/sanad/product/src/app/api/documents/[id]/route.ts                  |    9 +
 projects/sanad/product/src/app/api/documents/route.ts                       |    7 +
 projects/sanad/product/src/app/api/documents/search/route.ts                |    7 +
 projects/sanad/product/src/app/api/projects/[id]/documents/route.ts         |    9 +
 projects/sanad/product/src/config/nav.ts                                    |    2 +-
 projects/sanad/product/src/db/schema/documents.ts                           |   17 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/modules/documents/chunk.ts                       |  438 ++++++++++
 projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx |  472 +++++++++++
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |  260 ++++++
 projects/sanad/product/src/modules/documents/components/DocumentLink.tsx    |   84 ++
 .../sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx  |  173 ++++
 .../sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx |  357 ++++++++
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  232 ++++++
 .../sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx |  205 +++++
 projects/sanad/product/src/modules/documents/extract.ts                     |  423 ++++++++++
 projects/sanad/product/src/modules/documents/fetcher.ts                     | 1089 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/http.ts                        |  345 ++++++++
 projects/sanad/product/src/modules/documents/jobs.ts                        |    5 +-
 projects/sanad/product/src/modules/documents/prompts.ts                     |   47 ++
 projects/sanad/product/src/modules/documents/robots.ts                      |  246 ++++++
 projects/sanad/product/src/modules/documents/search.ts                      |  718 ++++++++++++++++
 projects/sanad/product/src/modules/documents/service.ts                     | 1544 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/types.ts                       |  333 ++++++++
 projects/sanad/product/src/modules/documents/user-data.ts                   |    9 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   41 +-
 projects/sanad/product/tests/e2e/documents.spec.ts                          |  199 +++++
 projects/sanad/product/tests/fixtures/ai/documents.describe.json            |    6 +
 projects/sanad/product/tests/fixtures/pdf.ts                                |  314 +++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   29 +-
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/documents/extract-chunk.test.ts           |  251 ++++++
 projects/sanad/product/tests/unit/documents/fetcher.test.ts                 |  546 +++++++++++++
 projects/sanad/product/tests/unit/documents/service-search.test.ts          |  910 +++++++++++++++++++++
 39 files changed, 9625 insertions(+), 12 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
index f57e63f..68d5864 100644
--- a/projects/sanad/product/messages/ar/documents.json
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -81,6 +81,7 @@
     "submitUpload": "بدء قراءة ملف PDF",
     "uploadedReady": "تم الرفع: {name}",
     "duplicateNotice": "هذا الدليل موجود بالفعل في مكتبتك وقد تم ربطه.",
+    "restartedNotice": "تُعاد قراءة هذا الدليل من جديد بعد فشل المحاولة السابقة.",
     "doneNotice": "تمت إضافة الدليل وفهرسته للبحث.",
     "viewManual": "فتح الدليل",
     "close": "تم"
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
index bfe1f2e..03c8271 100644
--- a/projects/sanad/product/messages/en/documents.json
+++ b/projects/sanad/product/messages/en/documents.json
@@ -81,6 +81,7 @@
     "submitUpload": "Start reading PDF",
     "uploadedReady": "Uploaded: {name}",
     "duplicateNotice": "This manual is already in your library and has been linked.",
+    "restartedNotice": "Reading this manual again after an earlier failure.",
     "doneNotice": "Manual added and indexed for search.",
     "viewManual": "Open manual",
     "close": "Done"
diff --git a/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx b/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx
index 64a47b2..ff4ce77 100644
--- a/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx
+++ b/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx
@@ -35,6 +35,7 @@ type ActiveIngest = {
   document: DocumentView;
   jobId: string | null;
   deduplicated: boolean;
+  restarted: boolean;
 };
 
 const KNOWN_ERROR_CODES = new Set([
@@ -94,16 +95,17 @@ export function AddManualDialog({
 
   useEffect(() => {
     const docId = activeIngest?.document.id;
-    if (!docId || !activeIngest?.jobId) {
+    const jobId = activeIngest?.jobId;
+    if (!docId || !jobId) {
       return;
     }
     if (jobState.status !== 'done' && jobState.status !== 'failed') {
       return;
     }
-    if (notifiedDocIdRef.current === `${docId}:${jobState.status}`) {
+    if (notifiedDocIdRef.current === `${jobId}:${jobState.status}`) {
       return;
     }
-    notifiedDocIdRef.current = `${docId}:${jobState.status}`;
+    notifiedDocIdRef.current = `${jobId}:${jobState.status}`;
 
     let cancelled = false;
 
@@ -180,6 +182,7 @@ export function AddManualDialog({
     setErrorMessage(null);
     setFailedDocError(null);
     setFinishedDoc(null);
+    notifiedDocIdRef.current = null;
     setSubmitting(true);
 
     try {
@@ -203,8 +206,12 @@ export function AddManualDialog({
       setActiveIngest(result);
 
       if (!result.jobId) {
-        setFinishedDoc(result.document);
-        onCompleted(result.document);
+        if (result.document.status === 'failed') {
+          setFailedDocError(resolveErrorCodeText(result.document.errorCode));
+        } else {
+          setFinishedDoc(result.document);
+          onCompleted(result.document);
+        }
       }
     } catch {
       setErrorMessage(t('errors.internal'));
@@ -312,6 +319,14 @@ export function AddManualDialog({
           </Notice>
         ) : null}
 
+        {isRunningJob && activeIngest?.restarted ? (
+          <div data-testid="document-ingest-restarted">
+            <Notice tone="info" live>
+              {t('add.restartedNotice')}
+            </Notice>
+          </div>
+        ) : null}
+
         {isRunningJob || (finishedDoc !== null && activeIngest?.jobId !== null) ? (
           <div data-testid="document-ingest-progress">
             <StageProgress
@@ -325,7 +340,7 @@ export function AddManualDialog({
         {finishedDoc ? (
           <div className="flex flex-col gap-3" data-testid="document-ingest-done">
             <Notice tone="success" live>
-              {activeIngest?.deduplicated
+              {activeIngest?.deduplicated && !activeIngest?.restarted
                 ? t('add.duplicateNotice')
                 : t('add.doneNotice')}
             </Notice>
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx b/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx
index 0784f4b..d9b373a 100644
--- a/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx
+++ b/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx
@@ -158,7 +158,7 @@ export function DocumentSearchPanel({
                   ) : null}
 
                   <CardContent className="mt-2">
-                    <p className="max-w-[68ch] text-sm text-ink">
+                    <p dir="auto" className="max-w-[68ch] text-sm text-ink">
                       {quote(passage.text)}
                     </p>
                   </CardContent>
diff --git a/projects/sanad/product/src/modules/documents/extract.ts b/projects/sanad/product/src/modules/documents/extract.ts
index 4c4a56d..37a7ef6 100644
--- a/projects/sanad/product/src/modules/documents/extract.ts
+++ b/projects/sanad/product/src/modules/documents/extract.ts
@@ -11,7 +11,7 @@ import {
 import { MAX_DOCUMENT_BYTES, MAX_DOCUMENT_PAGES } from './types';
 
 export const MIN_EXTRACTED_PAGE_CHARS = 40;
-export const OCR_BATCH_SIZE = 10;
+export const OCR_BATCH_SIZE = 5;
 export const MAX_OCR_PAGES = 60;
 const MAX_OCR_INLINE_PDF_BYTES = 20 * 1024 * 1024;
 
diff --git a/projects/sanad/product/src/modules/documents/fetcher.ts b/projects/sanad/product/src/modules/documents/fetcher.ts
index 4231b1e..dee8fb0 100644
--- a/projects/sanad/product/src/modules/documents/fetcher.ts
+++ b/projects/sanad/product/src/modules/documents/fetcher.ts
@@ -398,6 +398,10 @@ function unbracketHostname(hostname: string): string {
   return trimmed;
 }
 
+function isNumericIpv4Label(label: string): boolean {
+  return /^\d+$/.test(label) || /^0x[0-9a-f]*$/i.test(label);
+}
+
 function hasNumericOrAmbiguousHostLiteral(rawUrl: string): boolean {
   const match = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/([^/?#]+)/.exec(rawUrl);
   if (!match?.[1]) {
@@ -414,28 +418,32 @@ function hasNumericOrAmbiguousHostLiteral(rawUrl: string): boolean {
   const colonIndex = authority.indexOf(':');
   const hostOnly = (colonIndex >= 0 ? authority.slice(0, colonIndex) : authority)
     .trim()
-    .toLowerCase();
+    .toLowerCase()
+    .replace(/\.+$/, '');
 
-  // Reject decimal integer IPs (e.g. 2130706433), hex (0x7f000001), or octal dotted forms (0177.0.0.1).
-  if (/^\d+$/.test(hostOnly) || /^0x[0-9a-f]+$/i.test(hostOnly)) {
-    return true;
+  if (hostOnly.length === 0) {
+    return false;
   }
-  if (/^[0-9a-fx.]+$/i.test(hostOnly)) {
-    const parts = hostOnly.split('.');
-    if (parts.length < 4) {
-      return true;
-    }
-    if (
-      parts.some(
-        (part) =>
-          part.startsWith('0x') ||
-          (part.length > 1 && part.startsWith('0')),
-      )
-    ) {
-      return true;
-    }
+
+  const parts = hostOnly.split('.');
+  // Only treat the host as a numeric IP literal when every label is numeric
+  // (decimal/octal digits or 0x-prefixed hex). Ordinary domain names made of
+  // hex letters such as abb.de or cafe.de are allowed.
+  if (!parts.every((part) => isNumericIpv4Label(part))) {
+    return false;
   }
-  return false;
+
+  // Refuse single-integer (2130706433, 0x7f000001), shorthand dotted (127.1),
+  // hex dotted (0x7f.0.0.1), and octal dotted (0177.0.0.1) forms.
+  // Plain 4-octet decimal IPv4 addresses proceed to isBlockedIp().
+  if (parts.length !== 4) {
+    return true;
+  }
+  return parts.some(
+    (part) =>
+      part.startsWith('0x') ||
+      (part.length > 1 && part.startsWith('0')),
+  );
 }
 
 export function validateDocumentUrl(rawUrl: string): URL {
@@ -569,7 +577,7 @@ function createPinnedLookup(address: string, family: 4 | 6) {
   };
 }
 
-function defaultHttpTransport(
+export function defaultHttpTransport(
   request: TransportRequest,
 ): Promise<TransportResponse> {
   return new Promise<TransportResponse>((resolve, reject) => {
@@ -582,6 +590,35 @@ function defaultHttpTransport(
           : 80;
     const pinnedLookup = createPinnedLookup(request.address, request.family);
 
+    let settled = false;
+    let headerTimer: ReturnType<typeof setTimeout> | null = null;
+
+    const clearHeaderTimer = () => {
+      if (headerTimer !== null) {
+        clearTimeout(headerTimer);
+        headerTimer = null;
+      }
+    };
+
+    const settleResolve = (response: TransportResponse) => {
+      if (settled) {
+        response.abort();
+        return;
+      }
+      settled = true;
+      clearHeaderTimer();
+      resolve(response);
+    };
+
+    const settleReject = (error: Error) => {
+      if (settled) {
+        return;
+      }
+      settled = true;
+      clearHeaderTimer();
+      reject(error);
+    };
+
     const commonOptions: http.RequestOptions = {
       protocol: request.url.protocol,
       hostname: unbracketHostname(request.url.hostname),
@@ -596,6 +633,18 @@ function defaultHttpTransport(
       timeout: request.timeoutMs,
     };
 
+    const onResponse = (res: http.IncomingMessage) => {
+      settleResolve({
+        statusCode: res.statusCode ?? 0,
+        headers: res.headers,
+        stream: res,
+        abort: () => {
+          req.destroy();
+          res.destroy();
+        },
+      });
+    };
+
     const req = isHttps
       ? https.request(
           {
@@ -606,29 +655,22 @@ function defaultHttpTransport(
                 : undefined,
             rejectUnauthorized: true,
           },
-          (res) => {
-            resolve({
-              statusCode: res.statusCode ?? 0,
-              headers: res.headers,
-              stream: res,
-              abort: () => {
-                req.destroy();
-                res.destroy();
-              },
-            });
-          },
+          onResponse,
         )
-      : http.request(commonOptions, (res) => {
-          resolve({
-            statusCode: res.statusCode ?? 0,
-            headers: res.headers,
-            stream: res,
-            abort: () => {
-              req.destroy();
-              res.destroy();
-            },
-          });
-        });
+      : http.request(commonOptions, onResponse);
+
+    // Hard wall-clock deadline until response headers arrive. Node's socket
+    // timeout is an idle timer that resets whenever any byte arrives, so a
+    // slow-header server would otherwise hold a job slot past the 60 s limit.
+    const hardTimeoutMs = Math.max(1, Math.ceil(request.timeoutMs));
+    headerTimer = setTimeout(() => {
+      const timeoutError = new AppError('bad_request', 504, {
+        detail: 'fetch_timeout',
+      });
+      req.destroy(timeoutError);
+      settleReject(timeoutError);
+    }, hardTimeoutMs);
+    headerTimer.unref?.();
 
     req.on('timeout', () => {
       req.destroy(
@@ -638,12 +680,18 @@ function defaultHttpTransport(
 
     req.on('error', (error) => {
       if (isAppError(error)) {
-        reject(error);
+        settleReject(error);
       } else {
-        reject(new AppError('bad_request', 400, { detail: 'fetch_failed' }));
+        settleReject(
+          new AppError('bad_request', 400, { detail: 'fetch_failed' }),
+        );
       }
     });
 
+    req.on('close', () => {
+      clearHeaderTimer();
+    });
+
     req.end();
   });
 }
@@ -832,6 +880,46 @@ export function verifyAllowedDocumentContent(
   throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
 }
 
+async function awaitTransportWithinDeadline(
+  transportPromise: Promise<TransportResponse>,
+  remainingMs: number,
+): Promise<TransportResponse> {
+  let timer: ReturnType<typeof setTimeout> | null = null;
+  let timedOut = false;
+
+  const guardedTransport = transportPromise.then(
+    (res) => {
+      if (timedOut) {
+        res.abort();
+      }
+      return res;
+    },
+    (err: unknown) => {
+      if (timedOut) {
+        // Swallow late errors after the deadline already rejected the race.
+        return new Promise<TransportResponse>(() => {});
+      }
+      throw err;
+    },
+  );
+
+  const timeoutPromise = new Promise<never>((_, reject) => {
+    timer = setTimeout(() => {
+      timedOut = true;
+      reject(new AppError('bad_request', 504, { detail: 'fetch_timeout' }));
+    }, Math.max(1, Math.ceil(remainingMs)));
+    timer.unref?.();
+  });
+
+  try {
+    return await Promise.race([guardedTransport, timeoutPromise]);
+  } finally {
+    if (timer !== null) {
+      clearTimeout(timer);
+    }
+  }
+}
+
 async function fetchSingleWithRedirects(
   initialUrl: URL,
   opts: {
@@ -890,18 +978,24 @@ async function fetchSingleWithRedirects(
       opts.deadline,
     );
 
-    const requestTimeout = Math.max(1, opts.deadline - opts.now());
-    const response = await opts.transport({
-      url: currentUrl,
-      address: resolved.address,
-      family: resolved.family,
-      headers: {
-        'User-Agent': SANAD_BOT_USER_AGENT,
-        Accept: opts.acceptHeader,
-        'Accept-Encoding': 'identity',
-      },
-      timeoutMs: requestTimeout,
-    });
+    const requestTimeout = opts.deadline - opts.now();
+    if (requestTimeout <= 0) {
+      throw new AppError('bad_request', 504, { detail: 'fetch_timeout' });
+    }
+    const response = await awaitTransportWithinDeadline(
+      opts.transport({
+        url: currentUrl,
+        address: resolved.address,
+        family: resolved.family,
+        headers: {
+          'User-Agent': SANAD_BOT_USER_AGENT,
+          Accept: opts.acceptHeader,
+          'Accept-Encoding': 'identity',
+        },
+        timeoutMs: requestTimeout,
+      }),
+      requestTimeout,
+    );
 
     if (REDIRECT_STATUSES.has(response.statusCode)) {
       response.abort();
diff --git a/projects/sanad/product/src/modules/documents/service.ts b/projects/sanad/product/src/modules/documents/service.ts
index dc937b9..3771e74 100644
--- a/projects/sanad/product/src/modules/documents/service.ts
+++ b/projects/sanad/product/src/modules/documents/service.ts
@@ -344,6 +344,28 @@ async function enqueueIngestJob(
   );
 }
 
+async function cleanupDuplicateUpload(
+  userId: string,
+  duplicateUploadId: string,
+  keepUploadId: string | null,
+  db: Db,
+  storage: Storage,
+): Promise<void> {
+  if (duplicateUploadId === keepUploadId) {
+    return;
+  }
+  try {
+    await deleteUpload(userId, duplicateUploadId, { db, storage });
+  } catch (error) {
+    if (
+      !isAppError(error) ||
+      (error.code !== 'conflict' && error.code !== 'not_found')
+    ) {
+      throw error;
+    }
+  }
+}
+
 export async function ingestUpload(
   userId: string,
   uploadId: string,
@@ -351,6 +373,7 @@ export async function ingestUpload(
   opts: DocumentsServiceOptions = {},
 ): Promise<IngestDocumentResult> {
   const db = opts.db ?? (await getDb());
+  const storage = opts.storage ?? getStorage();
 
   const [uploadRow] = await db
     .select()
@@ -402,6 +425,57 @@ export async function ingestUpload(
     if (projectId) {
       await linkDocumentRow(db, projectId, existingByHash.id);
     }
+
+    if (existingByHash.status === 'failed') {
+      const attachUpload = existingByHash.uploadId === null;
+      const keepUploadId = attachUpload ? uploadRow.id : existingByHash.uploadId;
+      await cleanupDuplicateUpload(
+        userId,
+        uploadRow.id,
+        keepUploadId,
+        db,
+        storage,
+      );
+
+      const [resetRow] = await db
+        .update(documents)
+        .set({
+          status: 'pending',
+          errorCode: null,
+          ...(attachUpload ? { uploadId: uploadRow.id, storageKey: null } : {}),
+          updatedAt: new Date(),
+        })
+        .where(
+          and(
+            eq(documents.id, existingByHash.id),
+            eq(documents.ownerId, userId),
+          ),
+        )
+        .returning();
+
+      const jobId = await enqueueIngestJob(
+        userId,
+        existingByHash.id,
+        projectId,
+        db,
+      );
+
+      return {
+        document: toDocumentView(resetRow ?? existingByHash),
+        jobId,
+        deduplicated: true,
+        restarted: true,
+      };
+    }
+
+    await cleanupDuplicateUpload(
+      userId,
+      uploadRow.id,
+      existingByHash.uploadId,
+      db,
+      storage,
+    );
+
     const existingJobId =
       existingByHash.status === 'pending' ||
       existingByHash.status === 'processing'
@@ -411,6 +485,7 @@ export async function ingestUpload(
       document: toDocumentView(existingByHash),
       jobId: existingJobId,
       deduplicated: true,
+      restarted: false,
     };
   }
 
@@ -465,6 +540,7 @@ export async function ingestUpload(
     document: toDocumentView(inserted),
     jobId,
     deduplicated: false,
+    restarted: false,
   };
 }
 
@@ -499,6 +575,39 @@ export async function ingestFromUrl(
     if (projectId) {
       await linkDocumentRow(db, projectId, existingByUrl.id);
     }
+
+    if (existingByUrl.status === 'failed') {
+      const [resetRow] = await db
+        .update(documents)
+        .set({
+          status: 'pending',
+          errorCode: null,
+          storageKey: null,
+          updatedAt: new Date(),
+        })
+        .where(
+          and(
+            eq(documents.id, existingByUrl.id),
+            eq(documents.ownerId, userId),
+          ),
+        )
+        .returning();
+
+      const jobId = await enqueueIngestJob(
+        userId,
+        existingByUrl.id,
+        projectId,
+        db,
+      );
+
+      return {
+        document: toDocumentView(resetRow ?? existingByUrl),
+        jobId,
+        deduplicated: true,
+        restarted: true,
+      };
+    }
+
     const existingJobId =
       existingByUrl.status === 'pending' ||
       existingByUrl.status === 'processing'
@@ -508,6 +617,7 @@ export async function ingestFromUrl(
       document: toDocumentView(existingByUrl),
       jobId: existingJobId,
       deduplicated: true,
+      restarted: false,
     };
   }
 
@@ -559,6 +669,7 @@ export async function ingestFromUrl(
     document: toDocumentView(inserted),
     jobId,
     deduplicated: false,
+    restarted: false,
   };
 }
 
@@ -921,6 +1032,7 @@ export async function processDocumentIngest(
       .set({
         status: 'failed',
         errorCode: docErrorCode,
+        ...(writtenStorageKey ? { storageKey: null } : {}),
         updatedAt: new Date(),
       })
       .where(eq(documents.id, doc.id));
@@ -934,6 +1046,11 @@ export async function processDocumentIngest(
   }
 }
 
+/**
+ * Returns the extracted text for a single 1-based page of a document.
+ * When `opts.userId` is omitted, no ownership check is performed; callers
+ * without `userId` must check document ownership themselves.
+ */
 export async function getPageText(
   documentId: string,
   page: number,
diff --git a/projects/sanad/product/src/modules/documents/types.ts b/projects/sanad/product/src/modules/documents/types.ts
index c0c70e1..97754f4 100644
--- a/projects/sanad/product/src/modules/documents/types.ts
+++ b/projects/sanad/product/src/modules/documents/types.ts
@@ -104,6 +104,7 @@ export type IngestDocumentResult = {
   document: DocumentView;
   jobId: string | null;
   deduplicated: boolean;
+  restarted: boolean;
 };
 
 export type Passage = {
diff --git a/projects/sanad/product/tests/e2e/documents.spec.ts b/projects/sanad/product/tests/e2e/documents.spec.ts
index 4497f00..b7bd8f2 100644
--- a/projects/sanad/product/tests/e2e/documents.spec.ts
+++ b/projects/sanad/product/tests/e2e/documents.spec.ts
@@ -19,6 +19,8 @@ type DocumentsE2eTexts = {
   expectedPage: number;
   expectedSnippet: string;
   closeDone: string;
+  stageLabelPattern: RegExp;
+  stageDone: string;
   savedHeading: string;
 };
 
@@ -35,6 +37,9 @@ const EN_FLOW: DocumentsE2eTexts = {
   expectedPage: 7,
   expectedSnippet: 'E18',
   closeDone: 'Done',
+  stageLabelPattern:
+    /Waiting to start…|Reading pages…|Indexing for search…|Ready to search/,
+  stageDone: 'Ready to search',
   savedHeading: 'Saved manuals and guides',
 };
 
@@ -51,6 +56,9 @@ const AR_FLOW: DocumentsE2eTexts = {
   expectedPage: 2,
   expectedSnippet: 'مفتاح الضغط',
   closeDone: 'تم',
+  stageLabelPattern:
+    /في انتظار البدء…|جارٍ قراءة الصفحات…|جارٍ فهرسة الوثيقة للبحث…|جاهز للبحث/,
+  stageDone: 'جاهز للبحث',
   savedHeading: 'الأدلة والوثائق المحفوظة',
 };
 
@@ -113,13 +121,18 @@ async function runDocumentsFlow(page: Page, texts: DocumentsE2eTexts) {
 
   await addDialog.getByTestId('submit-upload-manual').click();
 
-  // See the progress stage indicator and wait for ingestion to complete.
-  await expect(addDialog.getByTestId('document-ingest-progress')).toBeVisible({
+  // See the progress stage indicator with a localized stage label and wait for ingestion to complete.
+  const progressBox = addDialog.getByTestId('document-ingest-progress');
+  await expect(progressBox).toBeVisible({
+    timeout: 15_000,
+  });
+  await expect(progressBox).toContainText(texts.stageLabelPattern, {
     timeout: 15_000,
   });
   await expect(addDialog.getByTestId('document-ingest-done')).toBeVisible({
     timeout: 30_000,
   });
+  await expect(progressBox).toContainText(texts.stageDone);
 
   await addDialog.getByRole('button', { name: texts.closeDone }).click();
 
diff --git a/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts b/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
index 1f69d01..687dee3 100644
--- a/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
+++ b/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
@@ -67,7 +67,7 @@ describe('document extraction, chunking, quoting, and manufacturer domain matchi
     });
   });
 
-  it('sends scanned pages (<40 chars) in batches of 10 up to 60 pages and reports overflow pages', async () => {
+  it('sends scanned pages (<40 chars) in batches of 5 up to 60 pages and reports overflow pages', async () => {
     const db = await createTestDb();
     await db.insert(schema.user).values({
       id: 'u-1',
@@ -112,8 +112,10 @@ describe('document extraction, chunking, quoting, and manufacturer domain matchi
     const scanned65 = buildScannedPdf(65);
     const result = await extractPdfPages(scanned65, { userId: 'u-1', ai });
 
+    expect(OCR_BATCH_SIZE).toBe(5);
     expect(result.totalPages).toBe(65);
-    expect(seenBatches.length).toBe(MAX_OCR_PAGES / OCR_BATCH_SIZE); // 6 batches of 10
+    expect(seenBatches.length).toBe(MAX_OCR_PAGES / OCR_BATCH_SIZE); // 12 batches of 5
+    expect(seenBatches.every((batch) => batch.length === 5)).toBe(true);
     expect(result.pages[0]?.text).toContain('Transcribed OCR text for scanned manual page 1');
     expect(result.pages[59]?.text).toContain('Transcribed OCR text for scanned manual page 60');
     expect(result.unreadablePages).toEqual([61, 62, 63, 64, 65]);
diff --git a/projects/sanad/product/tests/unit/documents/fetcher.test.ts b/projects/sanad/product/tests/unit/documents/fetcher.test.ts
index 51b0ec8..29a8fb6 100644
--- a/projects/sanad/product/tests/unit/documents/fetcher.test.ts
+++ b/projects/sanad/product/tests/unit/documents/fetcher.test.ts
@@ -1,6 +1,8 @@
+import net from 'node:net';
 import { PassThrough, Readable } from 'node:stream';
 import { beforeEach, describe, expect, it } from 'vitest';
 import {
+  defaultHttpTransport,
   isBlockedIp,
   resetSiteRateLimitForTests,
   safeFetchDocument,
@@ -396,4 +398,149 @@ describe('document fetcher SSRF, robots.txt, streaming limits, and rate limits',
     // robots.txt + a.txt hit the same host: second call must wait 1,000 ms.
     expect(sleeps).toContain(1_000);
   });
+
+  it('allows ordinary domain names made of hex letters like abb.de and cafe.de while refusing numeric forms', async () => {
+    for (const allowedUrl of [
+      'https://abb.de/manual.pdf',
+      'https://cafe.de/docs/guide.pdf',
+      'https://bad.be/specs.html',
+    ]) {
+      const parsed = validateDocumentUrl(allowedUrl);
+      expect(parsed.href).toBe(allowedUrl);
+    }
+
+    const pdfBytes = buildTextPdf(['ABB Drive Manual Page 1']);
+    const transport: HttpTransportFn = async (req) => {
+      if (req.url.pathname === '/robots.txt') {
+        return makeStaticResponse(404, {}, '');
+      }
+      return makeStaticResponse(
+        200,
+        { 'content-type': 'application/pdf' },
+        pdfBytes,
+      );
+    };
+
+    const fetched = await safeFetchDocument('https://abb.de/manual.pdf', {
+      lookup: publicLookup,
+      transport,
+      sleep: async () => {},
+      bypassRobotsCache: true,
+    });
+    expect(fetched.finalHost).toBe('abb.de');
+    expect(fetched.mime).toBe('application/pdf');
+
+    for (const numericUrl of [
+      'http://2130706433/manual.pdf',
+      'http://0x7f000001/manual.pdf',
+      'http://0177.0.0.1/manual.pdf',
+      'http://0x7f.0.0.1/manual.pdf',
+      'http://127.1/manual.pdf',
+    ]) {
+      expect(
+        () => validateDocumentUrl(numericUrl),
+        `Expected numeric host ${numericUrl} to be refused`,
+      ).toThrow();
+    }
+  });
+
+  it('enforces the total deadline before response headers finish on a slow-header server', async () => {
+    const sockets = new Set<net.Socket>();
+    const server = net.createServer((socket) => {
+      sockets.add(socket);
+      socket.on('close', () => sockets.delete(socket));
+      socket.write('HTTP/1.1 200 OK\r\n');
+      let lineNum = 0;
+      const drip = setInterval(() => {
+        if (socket.destroyed || !socket.writable) {
+          clearInterval(drip);
+          return;
+        }
+        lineNum += 1;
+        socket.write(`X-Slow-${lineNum}: ${lineNum}\r\n`);
+      }, 20);
+      drip.unref?.();
+      socket.on('close', () => clearInterval(drip));
+      socket.on('error', () => clearInterval(drip));
+    });
+
+    await new Promise<void>((resolve) => {
+      server.listen(0, '127.0.0.1', () => resolve());
+    });
+
+    const addr = server.address();
+    const port = typeof addr === 'object' && addr ? addr.port : 0;
+    expect(port).toBeGreaterThan(0);
+
+    try {
+      const startedAt = Date.now();
+      await expect(
+        defaultHttpTransport({
+          url: new URL(`http://127.0.0.1:${port}/slow-headers.pdf`),
+          address: '127.0.0.1',
+          family: 4,
+          headers: { 'User-Agent': SANAD_BOT_USER_AGENT },
+          timeoutMs: 120,
+        }),
+      ).rejects.toMatchObject({
+        code: 'bad_request',
+        status: 504,
+        details: { detail: 'fetch_timeout' },
+      });
+      const elapsedMs = Date.now() - startedAt;
+      expect(elapsedMs).toBeLessThan(2_000);
+    } finally {
+      for (const socket of sockets) {
+        socket.destroy();
+      }
+      await new Promise<void>((resolve) => {
+        server.close(() => resolve());
+      });
+    }
+  });
+
+  it('rejects with fetch_timeout when a transport never resolves before the deadline', async () => {
+    let documentRequested = false;
+    const hangingDocumentTransport: HttpTransportFn = async (req) => {
+      if (req.url.pathname === '/robots.txt') {
+        return makeStaticResponse(404, {}, '');
+      }
+      documentRequested = true;
+      return new Promise<TransportResponse>(() => {});
+    };
+
+    await expect(
+      safeFetchDocument('https://hang-doc.example.com/manual.pdf', {
+        lookup: publicLookup,
+        transport: hangingDocumentTransport,
+        timeoutMs: 80,
+        siteRateLimitMs: 0,
+        sleep: async () => {},
+        bypassRobotsCache: true,
+      }),
+    ).rejects.toMatchObject({
+      code: 'bad_request',
+      status: 504,
+      details: { detail: 'fetch_timeout' },
+    });
+    expect(documentRequested).toBe(true);
+
+    const hangingRobotsTransport: HttpTransportFn = async () =>
+      new Promise<TransportResponse>(() => {});
+
+    await expect(
+      safeFetchDocument('https://hang-robots.example.com/manual.pdf', {
+        lookup: publicLookup,
+        transport: hangingRobotsTransport,
+        timeoutMs: 80,
+        siteRateLimitMs: 0,
+        sleep: async () => {},
+        bypassRobotsCache: true,
+      }),
+    ).rejects.toMatchObject({
+      code: 'bad_request',
+      status: 504,
+      details: { detail: 'fetch_timeout' },
+    });
+  });
 });
diff --git a/projects/sanad/product/tests/unit/documents/service-search.test.ts b/projects/sanad/product/tests/unit/documents/service-search.test.ts
index efb6cc2..727701a 100644
--- a/projects/sanad/product/tests/unit/documents/service-search.test.ts
+++ b/projects/sanad/product/tests/unit/documents/service-search.test.ts
@@ -180,6 +180,7 @@ describe('documents service, ingestion job, search, isolation, and deletion', ()
     // Deduplicating the same upload returns the existing document row.
     const dup = await ingestUpload(userId, upload.id, {}, { db, storage });
     expect(dup.deduplicated).toBe(true);
+    expect(dup.restarted).toBe(false);
     expect(dup.document.id).toBe(ingested.document.id);
 
     const ran = await runPendingJobsForTests({ db });
@@ -689,4 +690,221 @@ describe('documents service, ingestion job, search, isolation, and deletion', ()
       details: { detail: 'document_limit_reached' },
     });
   });
+
+  it('deletes the new duplicate upload row and stored file when ingesting a duplicate PDF upload', async () => {
+    const db = await createTestDb();
+    const ai = makeScriptedAi(db);
+    const userId = await seedUser(db, 'dup-upload@example.com');
+
+    const pdfBytes = buildTextPdf([
+      'Duplicate Upload Test Manual\n\nInspect the main inlet strainer before restarting the pump.',
+    ]);
+
+    const firstUpload = await createUpload(
+      { userId, data: pdfBytes, originalName: 'first.pdf' },
+      { db, storage },
+    );
+    const [firstUploadRow] = await db
+      .select()
+      .from(schema.uploads)
+      .where(eq(schema.uploads.id, firstUpload.id));
+    expect(firstUploadRow).toBeDefined();
+
+    const firstIngest = await ingestUpload(
+      userId,
+      firstUpload.id,
+      {},
+      { db, storage },
+    );
+    await processDocumentIngest(firstIngest.document.id, userId, undefined, {
+      db,
+      storage,
+      ai,
+    });
+
+    const duplicateUpload = await createUpload(
+      { userId, data: pdfBytes, originalName: 'second-copy.pdf' },
+      { db, storage },
+    );
+    expect(duplicateUpload.id).not.toBe(firstUpload.id);
+
+    const [dupUploadRow] = await db
+      .select()
+      .from(schema.uploads)
+      .where(eq(schema.uploads.id, duplicateUpload.id));
+    expect(dupUploadRow).toBeDefined();
+    expect(await storage.exists(dupUploadRow!.storageKey)).toBe(true);
+
+    const dupResult = await ingestUpload(
+      userId,
+      duplicateUpload.id,
+      {},
+      { db, storage },
+    );
+    expect(dupResult.deduplicated).toBe(true);
+    expect(dupResult.restarted).toBe(false);
+    expect(dupResult.jobId).toBeNull();
+    expect(dupResult.document.id).toBe(firstIngest.document.id);
+
+    // The duplicate upload row and its file are removed, while the original stays intact.
+    expect(
+      await db
+        .select()
+        .from(schema.uploads)
+        .where(eq(schema.uploads.id, duplicateUpload.id)),
+    ).toEqual([]);
+    expect(await storage.exists(dupUploadRow!.storageKey)).toBe(false);
+    expect(await storage.exists(firstUploadRow!.storageKey)).toBe(true);
+  });
+
+  it('restarts ingestion when re-adding a failed link or failed upload', async () => {
+    const db = await createTestDb();
+    const ai = makeScriptedAi(db);
+    const userId = await seedUser(db, 'retry@example.com');
+
+    // 1. Failed URL: first attempt returns a broken PDF, second attempt returns a valid PDF.
+    let docAttempt = 0;
+    const validPdfBytes = buildTextPdf([
+      'Recovered Pump Manual\n\nCheck pressure switch setting and bleed air from the line.',
+    ]);
+    const brokenBytes = buildBrokenPdf();
+
+    const transport: HttpTransportFn = async (req) => {
+      if (req.url.pathname === '/robots.txt') {
+        return {
+          statusCode: 404,
+          headers: {},
+          stream: Readable.from([]),
+          abort: () => {},
+        };
+      }
+      docAttempt += 1;
+      return {
+        statusCode: 200,
+        headers: { 'content-type': 'application/pdf' },
+        stream: Readable.from([docAttempt === 1 ? brokenBytes : validPdfBytes]),
+        abort: () => {},
+      };
+    };
+
+    setDocumentsJobDepsForTests({
+      db,
+      storage,
+      ai,
+      fetchOptions: {
+        lookup: publicLookup,
+        transport,
+        sleep: async () => {},
+        bypassRobotsCache: true,
+      },
+    });
+
+    const firstUrlIngest = await ingestFromUrl(
+      userId,
+      'https://retry.example.com/manual.pdf',
+      {},
+      { db, storage },
+    );
+    expect(firstUrlIngest.restarted).toBe(false);
+
+    await runPendingJobsForTests({ db });
+
+    const [failedUrlRow] = await db
+      .select()
+      .from(schema.documents)
+      .where(eq(schema.documents.id, firstUrlIngest.document.id));
+    expect(failedUrlRow?.status).toBe('failed');
+    expect(failedUrlRow?.errorCode).toBe('pdf_corrupt');
+
+    const retriedUrl = await ingestFromUrl(
+      userId,
+      'https://retry.example.com/manual.pdf',
+      {},
+      { db, storage },
+    );
+    expect(retriedUrl.deduplicated).toBe(true);
+    expect(retriedUrl.restarted).toBe(true);
+    expect(retriedUrl.document.id).toBe(firstUrlIngest.document.id);
+    expect(retriedUrl.document.status).toBe('pending');
+    expect(retriedUrl.document.errorCode).toBeNull();
+    expect(retriedUrl.jobId).toBeTruthy();
+    expect(retriedUrl.jobId).not.toBe(firstUrlIngest.jobId);
+
+    const ranUrlRetry = await runPendingJobsForTests({ db });
+    expect(ranUrlRetry).toBe(1);
+
+    const [recoveredUrlRow] = await db
+      .select()
+      .from(schema.documents)
+      .where(eq(schema.documents.id, firstUrlIngest.document.id));
+    expect(recoveredUrlRow?.status).toBe('ready');
+    expect(recoveredUrlRow?.pages).toBe(1);
+
+    // 2. Failed upload: re-uploading the same PDF deletes the new duplicate upload and restarts reading.
+    const uploadPdfBytes = buildTextPdf([
+      'Upload Retry Manual\n\nVerify voltage supply before resetting the thermal relay.',
+    ]);
+    const upload1 = await createUpload(
+      { userId, data: uploadPdfBytes, originalName: 'relay.pdf' },
+      { db, storage },
+    );
+    const firstUploadIngest = await ingestUpload(
+      userId,
+      upload1.id,
+      {},
+      { db, storage },
+    );
+
+    // Simulate the initial job failing.
+    await db
+      .update(schema.jobs)
+      .set({ status: 'failed', errorCode: 'internal', updatedAt: new Date() })
+      .where(eq(schema.jobs.id, firstUploadIngest.jobId!));
+    await db
+      .update(schema.documents)
+      .set({ status: 'failed', errorCode: 'internal', updatedAt: new Date() })
+      .where(eq(schema.documents.id, firstUploadIngest.document.id));
+
+    const upload2 = await createUpload(
+      { userId, data: uploadPdfBytes, originalName: 'relay-again.pdf' },
+      { db, storage },
+    );
+    const [upload2Row] = await db
+      .select()
+      .from(schema.uploads)
+      .where(eq(schema.uploads.id, upload2.id));
+    expect(upload2Row).toBeDefined();
+
+    const retriedUpload = await ingestUpload(
+      userId,
+      upload2.id,
+      {},
+      { db, storage },
+    );
+    expect(retriedUpload.deduplicated).toBe(true);
+    expect(retriedUpload.restarted).toBe(true);
+    expect(retriedUpload.document.id).toBe(firstUploadIngest.document.id);
+    expect(retriedUpload.document.status).toBe('pending');
+    expect(retriedUpload.jobId).toBeTruthy();
+    expect(retriedUpload.jobId).not.toBe(firstUploadIngest.jobId);
+
+    // Duplicate upload2 is deleted while upload1 remains for the restarted job.
+    expect(
+      await db
+        .select()
+        .from(schema.uploads)
+        .where(eq(schema.uploads.id, upload2.id)),
+    ).toEqual([]);
+    expect(await storage.exists(upload2Row!.storageKey)).toBe(false);
+
+    const ranUploadRetry = await runPendingJobsForTests({ db });
+    expect(ranUploadRetry).toBe(1);
+
+    const [recoveredUploadRow] = await db
+      .select()
+      .from(schema.documents)
+      .where(eq(schema.documents.id, firstUploadIngest.document.id));
+    expect(recoveredUploadRow?.status).toBe('ready');
+    expect(recoveredUploadRow?.pages).toBe(1);
+  });
 });
````
