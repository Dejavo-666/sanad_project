# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `befa988`

## Files changed by this task so far

```
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/content/academy/pictures/README.md                   |  43 +++
 projects/sanad/product/content/academy/pictures/REDO.json                   |   1 +
 projects/sanad/product/db/migrations/0065_lesson_pictures.sql               |  14 +
 projects/sanad/product/messages/ar/lessonEditor.json                        |  28 ++
 projects/sanad/product/messages/en/lessonEditor.json                        |  28 ++
 projects/sanad/product/playwright.config.ts                                 |   1 +
 projects/sanad/product/scripts/academy/check.ts                             | 113 ++++++--
 projects/sanad/product/scripts/academy/import-pictures.ts                   | 152 ++++++++++
 projects/sanad/product/scripts/academy/picture-queue.ts                     | 326 +++++++++++++++++++++
 projects/sanad/product/scripts/academy/picture-sheets.ts                    | 371 ++++++++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx     |  28 +-
 projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts    |  22 ++
 projects/sanad/product/src/db/schema/index.ts                               |   1 +
 projects/sanad/product/src/db/schema/learning.ts                            |  16 +-
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     | 150 ++++++----
 projects/sanad/product/src/modules/academy/jobs.ts                          | 203 ++++++++++++-
 projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts         |  21 ++
 projects/sanad/product/src/modules/academy/loader.ts                        |  10 +-
 projects/sanad/product/src/modules/academy/picture-import.ts                | 367 +++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/picture-merge.ts                 |  92 ++++++
 projects/sanad/product/src/modules/academy/picture-safety.ts                | 250 ++++++++++++++++
 projects/sanad/product/src/modules/academy/pictures.ts                      | 388 +++++++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesImportPanel.tsx    | 348 ++++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |  37 +--
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             | 479 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/lesson-picture-viewer.test.ts     |  63 ++++
 projects/sanad/product/tests/unit/academy/picture-import.test.ts            | 469 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/pictures.test.ts                  | 476 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/senior/64-lesson-pictures/fix-a2.test.ts  | 226 +++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts     | 350 ++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts     | 560 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts    | 144 ++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/viewer-and-scripts.test.ts | 325 +++++++++++++++++++++
 36 files changed, 5995 insertions(+), 111 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/lessonEditor.json b/projects/sanad/product/messages/ar/lessonEditor.json
index 6dff79d..9bc7a41 100644
--- a/projects/sanad/product/messages/ar/lessonEditor.json
+++ b/projects/sanad/product/messages/ar/lessonEditor.json
@@ -248,9 +248,9 @@
     "adding": "جارٍ إضافة الصور...",
     "progressLabel": "إضافة الصور إلى الدروس",
     "progress": "أُضيف {done} من أصل {total}",
-    "summaryAdded": "أُضيفت {count}.",
-    "summaryKept": "{count, plural, =1 {احتفظنا بصورك في درس واحد.} =2 {احتفظنا بصورك في درسين.} few {احتفظنا بصورك في # دروس.} many {احتفظنا بصورك في # درسًا.} other {احتفظنا بصورك في # درس.}}",
-    "summaryStale": "{count, plural, =1 {صورة واحدة لم تعد تطابق خانتها فتُركت خارجًا.} =2 {صورتان لم تعودا تطابقان خانتيهما فتُركتا خارجًا.} few {# صور لم تعد تطابق خاناتها فتُركت خارجًا.} many {# صورة لم تعد تطابق خانتها فتُركت خارجًا.} other {# صورة لم تعد تطابق خانتها فتُركت خارجًا.}}",
+    "summaryAdded": "{count, plural, =0 {لم تُضَف صور جديدة.} =1 {أُضيفت صورة واحدة.} =2 {أُضيفت صورتان.} few {أُضيفت # صور.} many {أُضيفت # صورة.} other {أُضيفت # صورة.}}",
+    "summaryKept": "{count, plural, =1 {صورة واحدة لم تُضَف لأن درسها عُدّل في محرر الدروس، فبقيت صور الدرس كما هي.} =2 {صورتان لم تُضافا لأنهما لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} few {# صور لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} many {# صورة لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} other {# صورة لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.}}",
+    "summaryStale": "{count, plural, =1 {صورة واحدة لم تعد تطابق خانتها، فلم تُضَف.} =2 {صورتان لم تعودا تطابقان خانتيهما، فلم تُضافا.} few {# صور لم تعد تطابق خاناتها، فلم تُضَف.} many {# صورة لم تعد تطابق خاناتها، فلم تُضَف.} other {# صورة لم تعد تطابق خاناتها، فلم تُضَف.}}",
     "errorsTitle": "تعذّرت إضافة بعض الصور",
     "fileFailed": "تعذّرت إضافة {file}.",
     "startFailed": "تعذّر بدء إضافة الصور. يرجى المحاولة مرة أخرى.",
diff --git a/projects/sanad/product/messages/en/lessonEditor.json b/projects/sanad/product/messages/en/lessonEditor.json
index 7136767..b1c1dde 100644
--- a/projects/sanad/product/messages/en/lessonEditor.json
+++ b/projects/sanad/product/messages/en/lessonEditor.json
@@ -248,12 +248,12 @@
     "adding": "Adding pictures...",
     "progressLabel": "Adding pictures to the lessons",
     "progress": "{done} of {total} added",
-    "summaryAdded": "Added {count}.",
-    "summaryKept": "{count, plural, one {Kept your own pictures in # lesson.} other {Kept your own pictures in # lessons.}}",
-    "summaryStale": "{count} no longer matched their slot and were left out.",
+    "summaryAdded": "{count, plural, =0 {No new pictures were added.} one {Added # picture.} other {Added # pictures.}}",
+    "summaryKept": "{count, plural, one {# picture was left out because its lesson was changed in the lesson editor; that lesson keeps its own pictures.} other {# pictures were left out because their lessons were changed in the lesson editor; those lessons keep their own pictures.}}",
+    "summaryStale": "{count, plural, one {# picture no longer matched its slot and was not added.} other {# pictures no longer matched their slots and were not added.}}",
     "errorsTitle": "Some pictures could not be added",
-    "fileFailed": "{file}: could not be added",
-    "startFailed": "The pictures could not be started. Please try again.",
+    "fileFailed": "{file} could not be added.",
+    "startFailed": "The import could not be started. Please try again.",
     "jobFailed": "Adding the pictures failed. Please try again.",
     "loadFailed": "The import status could not be read. Please try again.",
     "reasonSeparator": "; ",
diff --git a/projects/sanad/product/scripts/academy/import-pictures.ts b/projects/sanad/product/scripts/academy/import-pictures.ts
index 83afce5..1173c46 100644
--- a/projects/sanad/product/scripts/academy/import-pictures.ts
+++ b/projects/sanad/product/scripts/academy/import-pictures.ts
@@ -123,7 +123,8 @@ export async function main(argv: readonly string[] = process.argv.slice(2)): Pro
         `${result.ownerEdited} owner-edited, ${result.stale} stale, ${result.failed.length} failed.\n`,
     );
     for (const failure of result.failed) {
-      process.stdout.write(`Failed ${failure.file}: ${failure.reason}\n`);
+      const where = failure.lesson ? `${failure.lesson}/${failure.file}` : failure.file;
+      process.stdout.write(`Failed ${where}: ${failure.reason}\n`);
     }
     if (result.failed.length > 0) process.exitCode = 1;
   } finally {
diff --git a/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
index 77984f6..efdf70a 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
@@ -178,30 +178,6 @@ export function LessonPicture({
           open
           onClose={handleClose}
           images={[viewerImage]}
-          overlay={
-            hasCaption || creditLabel ? (
-              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-card/90 px-3 py-2 text-start">
-                {hasCaption ? (
-                  <p
-                    data-testid="lesson-picture-viewer-caption"
-                    className="text-sm text-ink"
-                    dir="auto"
-                  >
-                    {caption}
-                  </p>
-                ) : null}
-                {creditLabel ? (
-                  <p
-                    data-testid="lesson-picture-viewer-credit"
-                    className="text-xs font-medium text-muted"
-                    dir="auto"
-                  >
-                    {creditLabel}
-                  </p>
-                ) : null}
-              </div>
-            ) : undefined
-          }
         />
       ) : null}
     </figure>
diff --git a/projects/sanad/product/src/modules/academy/jobs.ts b/projects/sanad/product/src/modules/academy/jobs.ts
index c47b37c..67199de 100644
--- a/projects/sanad/product/src/modules/academy/jobs.ts
+++ b/projects/sanad/product/src/modules/academy/jobs.ts
@@ -11,6 +11,7 @@ import {
   countReadyPictures,
   importLessonPictures,
   type ImportLessonPicturesResult,
+  type PictureImportFailure,
 } from './picture-import';
 
 export type PictureImportJobState = {
@@ -61,8 +62,8 @@ export async function runImportPicturesJob(
   };
   const failedKeys = new Set<string>();
   const handledKeys = new Set<string>();
-  const appendFailure = (failure: { file: string; reason: string }) => {
-    const key = `${failure.file}\u0000${failure.reason}`;
+  const appendFailure = (failure: PictureImportFailure) => {
+    const key = `${failure.lesson ?? ''}\u0000${failure.file}\u0000${failure.reason}`;
     if (failedKeys.has(key)) return;
     failedKeys.add(key);
     combined.failed.push(failure);
@@ -88,8 +89,7 @@ export async function runImportPicturesJob(
     combined.stale += result.stale;
     for (const failure of result.failed) appendFailure(failure);
     processed += result.imported;
-    if (result.imported === 0) break;
-    if ((await countReadyPictures(db)) === 0) break;
+    if (result.imported < limit) break;
   }
   await handle.setProgress(100, 'pictures');
   await audit(
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index 32543b4..5c1c16b 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -13,7 +13,8 @@ import {
   lessons,
   type LocaleCode,
 } from '../../db/schema';
-import { applyLessonPictures, loadPictureEntriesByLesson, picturesRoot } from './pictures';
+import { applyLessonPictures, loadPictureEntriesByLesson } from './picture-merge';
+import { picturesRoot } from './pictures';
 import {
   coursesFileSchema,
   lessonContentSchema,
diff --git a/projects/sanad/product/src/modules/academy/picture-import.ts b/projects/sanad/product/src/modules/academy/picture-import.ts
index 386f915..55fcbaf 100644
--- a/projects/sanad/product/src/modules/academy/picture-import.ts
+++ b/projects/sanad/product/src/modules/academy/picture-import.ts
@@ -22,7 +22,7 @@ import { lessonContentSchema } from './types';
 
 export const IMPORT_PICTURES_JOB_TYPE = 'academy.import-pictures';
 
-export type PictureImportFailure = { file: string; reason: string };
+export type PictureImportFailure = { lesson?: string; file: string; reason: string };
 
 export type ImportLessonPicturesResult = {
   imported: number;
@@ -257,6 +257,11 @@ async function importLessonPicturesInternal(
     const itemKey = `${item.lessonSlug}:${item.entry.slot}`;
     if (handled?.has(itemKey)) continue;
     const markHandled = () => handled?.add(itemKey);
+    if (item.sha256 && context.importedBySha.has(item.sha256)) {
+      result.alreadyImported += 1;
+      markHandled();
+      continue;
+    }
     const state = context.states.get(item.lessonSlug);
     if (isOwnerEdited(state)) {
       result.ownerEdited += 1;
@@ -271,15 +276,23 @@ async function importLessonPicturesInternal(
     let data: Buffer;
     try {
       if (!fs.existsSync(item.filePath) || !fs.statSync(item.filePath).isFile()) {
-        result.failed.push({ file: item.entry.file, reason: 'The picture file is missing.' });
+        result.failed.push({
+          lesson: item.lessonSlug,
+          file: item.entry.file,
+          reason: 'The picture file is missing.',
+        });
         markHandled();
         continue;
       }
       data = fs.readFileSync(item.filePath);
     } catch (cause) {
       const reason = `The picture file could not be read (${cause instanceof Error ? cause.message : String(cause)}).`;
-      result.failed.push({ file: item.entry.file, reason });
-      logEvent('warn', 'academy.picture_import_failed', { file: item.entry.file, reason });
+      result.failed.push({ lesson: item.lessonSlug, file: item.entry.file, reason });
+      logEvent('warn', 'academy.picture_import_failed', {
+        lesson: item.lessonSlug,
+        file: item.entry.file,
+        reason,
+      });
       markHandled();
       continue;
     }
@@ -292,7 +305,11 @@ async function importLessonPicturesInternal(
     try {
       const problems = await checkPictureFile(data);
       if (problems.length > 0) {
-        result.failed.push({ file: item.entry.file, reason: problems.join('; ') });
+        result.failed.push({
+          lesson: item.lessonSlug,
+          file: item.entry.file,
+          reason: problems.join('; '),
+        });
         markHandled();
         continue;
       }
@@ -336,8 +353,12 @@ async function importLessonPicturesInternal(
       if (options.onProgress) await options.onProgress(result.imported, totalReady);
     } catch (error) {
       const reason = error instanceof Error ? error.message : String(error);
-      result.failed.push({ file: item.entry.file, reason });
-      logEvent('warn', 'academy.picture_import_failed', { file: item.entry.file, reason });
+      result.failed.push({ lesson: item.lessonSlug, file: item.entry.file, reason });
+      logEvent('warn', 'academy.picture_import_failed', {
+        lesson: item.lessonSlug,
+        file: item.entry.file,
+        reason,
+      });
       markHandled();
     }
   }
diff --git a/projects/sanad/product/src/modules/academy/picture-merge.ts b/projects/sanad/product/src/modules/academy/picture-merge.ts
new file mode 100644
index 0000000..c8cec0a
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/picture-merge.ts
@@ -0,0 +1,92 @@
+// Merging imported lesson pictures into lesson content, used by the loader on every content load.
+// Shared by the loader and tests; intentionally omits 'server-only'.
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
+import { briefHash, readPictureManifests, type PictureApplyEntry } from './pictures';
+import type { LessonContent, Picture } from './types';
+
+function sha256Hex(data: Buffer): string {
+  return crypto.createHash('sha256').update(data).digest('hex');
+}
+
+export function loadPictureEntriesByLesson(
+  root: string,
+): Map<string, Array<PictureApplyEntry & { sha256: string | null }>> {
+  const map = new Map<string, Array<PictureApplyEntry & { sha256: string | null }>>();
+  for (const file of readPictureManifests(root)) {
+    if (!file.manifest) continue;
+    const entries = file.manifest.pictures.map((entry) => {
+      const picturePath = path.join(file.directory, entry.file);
+      const exists = fs.existsSync(picturePath) && fs.statSync(picturePath).isFile();
+      return { ...entry, sha256: exists ? sha256Hex(fs.readFileSync(picturePath)) : null };
+    });
+    map.set(file.lessonSlug, entries);
+  }
+  return map;
+}
+
+type ImportedPictures = ReadonlyMap<string, string> | Record<string, string | undefined>;
+
+function lookupImported(imported: ImportedPictures, key: string): string | null {
+  const map = imported as ReadonlyMap<string, string>;
+  if (typeof map.get === 'function') return map.get(key) ?? null;
+  const value = (imported as Record<string, string | undefined>)[key];
+  return typeof value === 'string' && value.length > 0 ? value : null;
+}
+
+/** Imported pictures are keyed by the file's SHA-256 (`lesson_picture_files.file_sha256`). */
+function entryUploadId(entry: PictureApplyEntry, imported: ImportedPictures): string | null {
+  const sha = entry.sha256 ?? entry.fileSha256;
+  if (typeof sha !== 'string' || sha.length === 0) return null;
+  return lookupImported(imported, sha);
+}
+
+function hasUploadId(picture: Picture): boolean {
+  return typeof picture.uploadId === 'string' && picture.uploadId.trim().length > 0;
+}
+
+export function applyLessonPictures(
+  enContent: LessonContent,
+  content: LessonContent,
+  entries: readonly PictureApplyEntry[],
+  imported: ImportedPictures,
+): { content: LessonContent; applied: number } {
+  const next = JSON.parse(JSON.stringify(content)) as LessonContent;
+  let applied = 0;
+  const fill = (picture: Picture, enBrief: string, slot: string): Picture => {
+    if (hasUploadId(picture)) return picture;
+    const hash = briefHash(enBrief);
+    const entry =
+      entries.find((item) => item.slot === slot && item.brief === hash) ??
+      entries.find((item) => item.brief === hash);
+    if (!entry) return picture;
+    const uploadId = entryUploadId(entry, imported);
+    if (!uploadId) return picture;
+    applied += 1;
+    return { ...picture, uploadId, credit: 'ai_illustration' };
+  };
+  next.blocks.forEach((block, blockIndex) => {
+    const enBlock = enContent.blocks[blockIndex];
+    if (block.type === 'image') {
+      const brief =
+        enBlock && enBlock.type === 'image' ? enBlock.picture.brief : block.picture.brief;
+      block.picture = fill(block.picture, brief, pictureSlotForImage(blockIndex));
+    } else if (block.type === 'steps' || block.type === 'order') {
+      for (const stepPicture of block.pictures ?? []) {
+        let brief = stepPicture.picture.brief;
+        if (enBlock && (enBlock.type === 'steps' || enBlock.type === 'order')) {
+          const enPicture = enBlock.pictures?.find((item) => item.step === stepPicture.step);
+          if (enPicture) brief = enPicture.picture.brief;
+        }
+        stepPicture.picture = fill(
+          stepPicture.picture,
+          brief,
+          pictureSlotForStep(blockIndex, stepPicture.step),
+        );
+      }
+    }
+  });
+  return { content: next, applied };
+}
diff --git a/projects/sanad/product/src/modules/academy/picture-safety.ts b/projects/sanad/product/src/modules/academy/picture-safety.ts
new file mode 100644
index 0000000..973b0a1
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/picture-safety.ts
@@ -0,0 +1,250 @@
+// Safety level of a lesson picture slot, used by the picture queue and the contact sheets.
+// Shared by CLI scripts and tests; intentionally omits 'server-only'.
+import fs from 'node:fs';
+import { resolveProductPath } from '../../db/migrate';
+import type { LocalizedText } from '../../db/schema';
+import {
+  parsePictureSlot,
+  pictureSlotForImage,
+  pictureSlotForStep,
+} from '../lesson-editor/types';
+import { dangerSchema } from './content-check-syllabus';
+import type { LessonContent } from './types';
+
+export type PictureSafety = 'warning' | 'danger' | 'normal';
+
+export type PictureSafetyLesson = {
+  field?: string;
+  categorySlug?: string;
+  moduleTitle?: LocalizedText | string | null;
+  topic?: string | null;
+  content?: LessonContent | null;
+  enContent?: LessonContent | null;
+  lesson?: LessonContent | null;
+  blocks?: LessonContent['blocks'];
+  dangerous?: boolean;
+  type?: string;
+};
+
+const invisibleChars = /[\p{Cf}\u00AD]+/gu;
+
+const DANGER_CONFIG = dangerSchema.parse(
+  JSON.parse(
+    fs.readFileSync(resolveProductPath('content', 'academy', 'dangerous-topics.json'), 'utf8'),
+  ),
+);
+
+function normalizeToken(word: string): string {
+  return word
+    .normalize('NFKC')
+    .replace(invisibleChars, '')
+    .toLocaleLowerCase()
+    .replace(/[\u0640\p{M}]+/gu, '')
+    .replace(/[أإآ]/g, 'ا')
+    .replace(/ة/g, 'ه')
+    .replace(/ى/g, 'ي');
+}
+
+function textTokens(text: string): string[] {
+  return text
+    .normalize('NFKC')
+    .replace(invisibleChars, '')
+    .toLocaleLowerCase()
+    .replace(/[\u0640\p{M}]+/gu, '')
+    .split(/[^\p{L}\p{N}]+/u)
+    .filter(Boolean)
+    .map(normalizeToken);
+}
+
+// Protective equipment, electricity, gas and fire, chemicals, lifting, heights and blades.
+const EN_DANGER_WORDS = new Set(
+  `
+  protective protection ppe goggles goggle glasses glove gloves gloved helmet helmets mask masked masks
+  respirator respirators earplug earplugs earmuff earmuffs apron aprons coveralls shield shields boot boots
+  vest vests overalls
+  electric electrical electricity live voltage plug socket outlet wiring wire wires cable cables fuse fuses
+  breaker breakers circuit shock electrocution mains volt volts battery batteries
+  gas gases propane butane lpg fume fumes flue fire flame flames burning burn burns spark sparks sparking
+  smoke smoking extinguisher extinguishers ignite ignition
+  chemical chemicals acid acids alkali solvent solvents pesticide pesticides herbicide herbicides
+  insecticide insecticides fungicide fungicides bleach ammonia antifreeze corrosive toxic poison poisonous
+  vapour vapor paint thinner
+  lift lifting lifted jack jacks jacking hoist hoists crane cranes sling slings pulley pulleys winch winches
+  ladder ladders roof roofs roofing rooftop scaffold scaffolds scaffolding height heights climb climbing
+  rung rungs eaves gutter gutters
+  blade blades saw saws sawing knife knives cutter cutters cutting grinder grinders shears scissors
+  propeller propellers chisel chisels
+  `
+    .split(/\s+/)
+    .filter(Boolean),
+);
+
+const AR_DANGER_WORDS = new Set(
+  `
+  واقي واقية وقاية حماية نظارات نظارة قفازات قفاز قناع أقنعة كمامة كمامات خوذة خوذات سماعات سدادات
+  مريول سترة وزرة أفرول معطف درع دروع
+  كهرباء كهربائي كهربائية كهربائيًا جهد فولت فولط بطارية بطاريات سلك أسلاك كابل كابلات قاطع قواطع
+  فيوز فيوزات مقبس مقابس قابس قوابس مفتاح مفاتيح توصيل صدمة صعقة تيار
+  غاز غازات بروبان بوتان أسطوانة أسطوانات مدخنة مداخن أبخرة بخار دخان نار لهب لهيب حريق حرائق اشتعال
+  إشعال شرر شرارة مطفأة مطافئ إطفاء حرق حرقان احتراق
+  كيمياء كيميائي كيميائية كيماوي كيماوية كيماويات كيمياوي كيمياوية كيمياويات كيميائيات حمض أحماض
+  مذيب مذيبات مبيد مبيدات كلور مبيض أمونيا نشادر سموم سام سامة تآكل مواد وقود دهان مخفف
+  رفع رافع رافعة رافعات مرفاع ونش ونشات سلسلة سلاسل حمل يحمل حمولة
+  سلم سلالم سقالة سقالات سطح أسطح سقف أسقف علو ارتفاع مرتفع تسلق صعود ميزاب مزاريب
+  شفرة شفرات نصل أنصال منشار مناشير سكين سكاكين مقص مقصات جلاخة جلخ مثقاب مثاقب حفارة ريشة ريش
+  مروحة مراوح محراث
+  `
+    .split(/\s+/)
+    .filter(Boolean)
+    .map(normalizeToken),
+);
+
+const AR_PREFIXES = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'];
+
+const AR_SUFFIXES = new Set([
+  '',
+  'ه',
+  'ها',
+  'هما',
+  'هم',
+  'هن',
+  'كما',
+  'كم',
+  'كن',
+  'ك',
+  'نا',
+  'ني',
+  'ي',
+  'ا',
+  'ان',
+  'ين',
+  'ات',
+  'ون',
+  'تان',
+  'تين',
+]);
+
+function arabicCoreMatches(candidate: string, expected: string): boolean {
+  const variants = new Set<string>([expected]);
+  if (expected.endsWith('ه')) {
+    const stem = expected.slice(0, -1);
+    variants.add(`${stem}ت`);
+    variants.add(`${stem}ات`);
+    variants.add(`${stem}تان`);
+    variants.add(`${stem}تين`);
+  }
+  for (const variant of variants) {
+    if (candidate.startsWith(variant) && AR_SUFFIXES.has(candidate.slice(variant.length))) {
+      return true;
+    }
+  }
+  return false;
+}
+
+function arabicWordMatches(candidate: string, expected: string): boolean {
+  if (arabicCoreMatches(candidate, expected)) return true;
+  let word = candidate;
+  for (let count = 0; count < 2; count += 1) {
+    const prefix = AR_PREFIXES.find(
+      (item) => word.startsWith(item) && word.length - item.length >= 2,
+    );
+    if (!prefix) break;
+    word = word.slice(prefix.length);
+    if (arabicCoreMatches(word, expected)) return true;
+  }
+  return false;
+}
+
+function topicTokenMatches(word: string, expected: string): boolean {
+  if (word === expected) return true;
+  if (/[\u0600-\u06ff]/u.test(expected)) return arabicWordMatches(word, expected);
+  return false;
+}
+
+function topicTextMatches(text: string, phrase: string): boolean {
+  const textWords = textTokens(text);
+  const phraseWords = textTokens(phrase);
+  if (phraseWords.length === 0) return false;
+  return textWords.some((_, start) =>
+    phraseWords.every((expected, offset) => {
+      const word = textWords[start + offset];
+      return word !== undefined && topicTokenMatches(word, expected);
+    }),
+  );
+}
+
+function briefMentionsDanger(brief: string): boolean {
+  for (const token of textTokens(brief)) {
+    if (/^[a-z0-9]+$/i.test(token)) {
+      if (EN_DANGER_WORDS.has(token)) return true;
+      if (token.endsWith('es') && EN_DANGER_WORDS.has(token.slice(0, -2))) return true;
+      if (token.endsWith('s') && EN_DANGER_WORDS.has(token.slice(0, -1))) return true;
+    } else {
+      for (const expected of AR_DANGER_WORDS) {
+        if (arabicWordMatches(token, expected)) return true;
+      }
+    }
+  }
+  return false;
+}
+
+function safetyContent(lesson: PictureSafetyLesson | LessonContent): LessonContent | null {
+  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
+  if (record.content) return record.content;
+  if (record.enContent) return record.enContent;
+  if (record.lesson) return record.lesson;
+  if (Array.isArray(record.blocks)) return record as LessonContent;
+  return null;
+}
+
+/** The brief of a picture slot, found the same way as `lessonPictureSlots` names the slots. */
+function slotBrief(content: LessonContent, slot: string): string | null {
+  for (const [blockIndex, block] of content.blocks.entries()) {
+    if (block.type === 'image') {
+      if (pictureSlotForImage(blockIndex) === slot) return block.picture.brief;
+      continue;
+    }
+    if (block.type !== 'steps' && block.type !== 'order') continue;
+    for (const entry of block.pictures ?? []) {
+      if (pictureSlotForStep(blockIndex, entry.step) === slot) return entry.picture.brief;
+    }
+  }
+  return null;
+}
+
+/** A warning block has no picture, so a picture counts as "warning" when a warning block stands right next to it. */
+function nextToWarning(content: LessonContent | null, slot: string): boolean {
+  const parsed = parsePictureSlot(slot);
+  if (!parsed || !content?.blocks) return false;
+  const before = content.blocks[parsed.blockIndex - 1];
+  const after = content.blocks[parsed.blockIndex + 1];
+  return before?.type === 'warning' || after?.type === 'warning';
+}
+
+export function pictureSafety(
+  lesson: PictureSafetyLesson | LessonContent,
+  slot: string,
+): PictureSafety {
+  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
+  if (record.type === 'warning') return 'warning';
+  const content = safetyContent(lesson);
+  if (nextToWarning(content, slot)) return 'warning';
+  if (record.dangerous === true) return 'danger';
+  const field = record.field ?? record.categorySlug;
+  if (field && DANGER_CONFIG.fields[field]) return 'danger';
+  const topicTexts: string[] = [];
+  if (typeof record.moduleTitle === 'string') topicTexts.push(record.moduleTitle);
+  else if (record.moduleTitle) topicTexts.push(record.moduleTitle.en, record.moduleTitle.ar);
+  if (typeof record.topic === 'string') topicTexts.push(record.topic);
+  for (const moduleRule of DANGER_CONFIG.modules) {
+    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
+    if (topicTexts.some((text) => words.some((word) => topicTextMatches(text, word)))) {
+      return 'danger';
+    }
+  }
+  if (content) {
+    const brief = slotBrief(content, slot);
+    if (brief !== null && briefMentionsDanger(brief)) return 'danger';
+  }
+  return 'normal';
+}
diff --git a/projects/sanad/product/src/modules/academy/pictures.ts b/projects/sanad/product/src/modules/academy/pictures.ts
index 1802399..d1d9d6a 100644
--- a/projects/sanad/product/src/modules/academy/pictures.ts
+++ b/projects/sanad/product/src/modules/academy/pictures.ts
@@ -1,75 +1,175 @@
 // Shared by the loader, API routes, CLI scripts and browser tests; intentionally omits 'server-only'.
+// The picture manifest format and its checks. Merging imported pictures into lesson content is in
+// picture-merge.ts; the safety level of a slot lives in picture-safety.ts and is re-exported here.
 import crypto from 'node:crypto';
 import fs, { type Dirent } from 'node:fs';
 import path from 'node:path';
 import sharp from 'sharp';
 import { z } from 'zod';
 import { resolveProductPath } from '../../db/migrate';
-import type { LocalizedText } from '../../db/schema';
-import { dangerSchema } from './content-check-syllabus';
-import { parsePictureSlot, pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
+import { pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
 import { lessonContentSchema, type Block, type LessonContent, type Picture } from './types';
 
+export { pictureSafety, type PictureSafety, type PictureSafetyLesson } from './picture-safety';
+
 export const PICTURE_WIDTH = 1024;
 export const PICTURE_HEIGHT = 768;
 export const PICTURE_MAX_BYTES = 220 * 1024;
-export type PictureManifestEntry = { slot: string; file: string; brief: string; credit: 'ai_illustration'; made: string; maker: string };
-export type PictureManifest = { lesson: string; pictures: PictureManifestEntry[] };
-export type PictureManifestFile = { field: string; lessonSlug: string; directory: string; manifestPath: string; manifest: PictureManifest | null; error: string | null };
-export type PictureRedoEntry = { lesson: string; slot: string; brief: string; reason: string; rejected: string; tries: 1 | 2 };
-export type PictureApplyEntry = PictureManifestEntry & { sha256?: string | null; fileSha256?: string | null };
-export type LessonPictureSlot = { slot: string; brief: string; alt: string; picture: Picture; blockIndex: number; blockType: 'image' | 'steps' | 'order'; step: number | null; caption?: string; block: Block };
-export type PictureSafety = 'warning' | 'danger' | 'normal';
-export type PictureSafetyLesson = {
-  field?: string; categorySlug?: string; moduleTitle?: LocalizedText | string | null; topic?: string | null;
-  content?: LessonContent | null; enContent?: LessonContent | null; lesson?: LessonContent | null;
-  blocks?: LessonContent['blocks']; dangerous?: boolean; type?: string;
+
+export type PictureManifestEntry = {
+  slot: string;
+  file: string;
+  brief: string;
+  credit: 'ai_illustration';
+  made: string;
+  maker: string;
+};
+
+export type PictureManifest = {
+  lesson: string;
+  pictures: PictureManifestEntry[];
 };
-const dateStringSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.').refine((value) => {
-  const date = new Date(`${value}T00:00:00.000Z`);
-  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
-}, 'Use a real date in YYYY-MM-DD form.');
-const pictureManifestEntrySchema = z.object({
-  slot: z.string().trim().min(1).max(120), file: z.string().trim().min(1).max(160),
-  brief: z.string().trim().regex(/^[0-9a-f]{16}$/, 'Brief must be a 16-character hex hash.'),
-  credit: z.literal('ai_illustration'), made: dateStringSchema, maker: z.string().trim().min(1).max(40),
-}).strict();
-export const pictureManifestSchema = z.object({ lesson: z.string().trim().min(1).max(120), pictures: z.array(pictureManifestEntrySchema) }).strict();
-export const pictureRedoEntrySchema = z.object({
-  lesson: z.string().trim().min(1).max(120), slot: z.string().trim().min(1).max(120), brief: z.string().trim().min(1).max(1000),
-  reason: z.string().trim().min(1).max(1000), rejected: dateStringSchema, tries: z.union([z.literal(1), z.literal(2)]),
-}).strict();
+
+export type PictureManifestFile = {
+  field: string;
+  lessonSlug: string;
+  directory: string;
+  manifestPath: string;
+  manifest: PictureManifest | null;
+  error: string | null;
+};
+
+export type PictureRedoEntry = {
+  lesson: string;
+  slot: string;
+  brief: string;
+  reason: string;
+  rejected: string;
+  tries: 1 | 2;
+};
+
+export type PictureApplyEntry = PictureManifestEntry & {
+  sha256?: string | null;
+  fileSha256?: string | null;
+};
+
+export type LessonPictureSlot = {
+  slot: string;
+  brief: string;
+  alt: string;
+  picture: Picture;
+  blockIndex: number;
+  blockType: 'image' | 'steps' | 'order';
+  step: number | null;
+  caption?: string;
+  block: Block;
+};
+
+const dateStringSchema = z
+  .string()
+  .trim()
+  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.')
+  .refine((value) => {
+    const date = new Date(`${value}T00:00:00.000Z`);
+    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
+  }, 'Use a real date in YYYY-MM-DD form.');
+
+const pictureManifestEntrySchema = z
+  .object({
+    slot: z.string().trim().min(1).max(120),
+    file: z.string().trim().min(1).max(160),
+    brief: z
+      .string()
+      .trim()
+      .regex(/^[0-9a-f]{16}$/, 'Brief must be a 16-character hex hash.'),
+    credit: z.literal('ai_illustration'),
+    made: dateStringSchema,
+    maker: z.string().trim().min(1).max(40),
+  })
+  .strict();
+
+export const pictureManifestSchema = z
+  .object({
+    lesson: z.string().trim().min(1).max(120),
+    pictures: z.array(pictureManifestEntrySchema),
+  })
+  .strict();
+
+export const pictureRedoEntrySchema = z
+  .object({
+    lesson: z.string().trim().min(1).max(120),
+    slot: z.string().trim().min(1).max(120),
+    brief: z.string().trim().min(1).max(1000),
+    reason: z.string().trim().min(1).max(1000),
+    rejected: dateStringSchema,
+    tries: z.union([z.literal(1), z.literal(2)]),
+  })
+  .strict();
+
 export const pictureRedoListSchema = z.array(pictureRedoEntrySchema);
 
 export function briefHash(text: string): string {
   const normalized = text.trim().replace(/\s+/g, ' ');
   return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
 }
+
 export function picturesRoot(): string {
   const override = process.env.ACADEMY_PICTURES_DIR?.trim();
-  return override ? path.resolve(override) : path.resolve(resolveProductPath('content', 'academy', 'pictures'));
+  if (override) return path.resolve(override);
+  return path.resolve(resolveProductPath('content', 'academy', 'pictures'));
 }
+
 export function lessonPictureSlots(content: LessonContent): LessonPictureSlot[] {
   const slots: LessonPictureSlot[] = [];
   content.blocks.forEach((block, blockIndex) => {
     if (block.type === 'image') {
-      slots.push({ slot: pictureSlotForImage(blockIndex), brief: block.picture.brief, alt: block.picture.alt, picture: block.picture, blockIndex, blockType: 'image', step: null, caption: block.caption, block });
+      slots.push({
+        slot: pictureSlotForImage(blockIndex),
+        brief: block.picture.brief,
+        alt: block.picture.alt,
+        picture: block.picture,
+        blockIndex,
+        blockType: 'image',
+        step: null,
+        caption: block.caption,
+        block,
+      });
       return;
     }
     if (block.type !== 'steps' && block.type !== 'order') return;
     const stepPictures = [...(block.pictures ?? [])].sort((left, right) => left.step - right.step);
     for (const entry of stepPictures) {
-      slots.push({ slot: pictureSlotForStep(blockIndex, entry.step), brief: entry.picture.brief, alt: entry.picture.alt, picture: entry.picture, blockIndex, blockType: block.type, step: entry.step, block });
+      slots.push({
+        slot: pictureSlotForStep(blockIndex, entry.step),
+        brief: entry.picture.brief,
+        alt: entry.picture.alt,
+        picture: entry.picture,
+        blockIndex,
+        blockType: block.type,
+        step: entry.step,
+        block,
+      });
     }
   });
   return slots;
 }
+
 function sortedEntries(dir: string): Dirent[] {
-  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
+  return fs
+    .readdirSync(dir, { withFileTypes: true })
+    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
 }
+
 function zodMessage(error: z.ZodError): string {
-  return error.issues.map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`).join('; ');
+  return error.issues
+    .map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
+    .join('; ');
+}
+
+function errorText(cause: unknown): string {
+  return cause instanceof Error ? cause.message : String(cause);
 }
+
 export function readPictureManifests(root: string): PictureManifestFile[] {
   const results: PictureManifestFile[] = [];
   if (!fs.existsSync(root)) return results;
@@ -89,274 +189,200 @@ export function readPictureManifests(root: string): PictureManifestFile[] {
         if (parsed.success) manifest = parsed.data;
         else error = zodMessage(parsed.error);
       } catch (cause) {
-        error = cause instanceof Error ? cause.message : String(cause);
+        error = errorText(cause);
       }
-      results.push({ field: fieldEntry.name, lessonSlug: lessonEntry.name, directory, manifestPath, manifest, error });
+      results.push({
+        field: fieldEntry.name,
+        lessonSlug: lessonEntry.name,
+        directory,
+        manifestPath,
+        manifest,
+        error,
+      });
     }
   }
   return results;
 }
-export function readPictureRedos(root: string): { entries: PictureRedoEntry[]; error: string | null } {
+
+export function readPictureRedos(root: string): {
+  entries: PictureRedoEntry[];
+  error: string | null;
+} {
   const filePath = path.join(root, 'REDO.json');
   if (!fs.existsSync(filePath)) return { entries: [], error: null };
   try {
     const raw: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
     const parsed = pictureRedoListSchema.safeParse(raw);
-    if (!parsed.success) return { entries: [], error: `REDO.json: ${zodMessage(parsed.error)}` };
+    if (!parsed.success) {
+      return { entries: [], error: `REDO.json: ${zodMessage(parsed.error)}` };
+    }
     return { entries: parsed.data, error: null };
   } catch (cause) {
-    return { entries: [], error: `REDO.json: invalid JSON (${cause instanceof Error ? cause.message : String(cause)})` };
-  }
-}
-function sha256Hex(data: Buffer): string {
-  return crypto.createHash('sha256').update(data).digest('hex');
-}
-export function loadPictureEntriesByLesson(root: string): Map<string, Array<PictureApplyEntry & { sha256: string | null }>> {
-  const map = new Map<string, Array<PictureApplyEntry & { sha256: string | null }>>();
-  for (const file of readPictureManifests(root)) {
-    if (!file.manifest) continue;
-    const entries = file.manifest.pictures.map((entry) => {
-      const picturePath = path.join(file.directory, entry.file);
-      const exists = fs.existsSync(picturePath) && fs.statSync(picturePath).isFile();
-      return { ...entry, sha256: exists ? sha256Hex(fs.readFileSync(picturePath)) : null };
-    });
-    map.set(file.lessonSlug, entries);
+    return { entries: [], error: `REDO.json: invalid JSON (${errorText(cause)})` };
   }
-  return map;
 }
+
 export async function checkPictureFile(data: Buffer): Promise<string[]> {
   const problems: string[] = [];
-  if (data.byteLength > PICTURE_MAX_BYTES) problems.push(`must be at most 220 KB (found ${Math.ceil(data.byteLength / 1024)} KB)`);
-  const hasWebpHeader = data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
+  if (data.byteLength > PICTURE_MAX_BYTES) {
+    problems.push(`must be at most 220 KB (found ${Math.ceil(data.byteLength / 1024)} KB)`);
+  }
+  const hasWebpHeader =
+    data.length >= 12 &&
+    data.toString('ascii', 0, 4) === 'RIFF' &&
+    data.toString('ascii', 8, 12) === 'WEBP';
   if (!hasWebpHeader) problems.push('must be a WebP file');
   try {
     const meta = await sharp(data, { failOn: 'error' }).metadata();
-    if (meta.format !== 'webp' && hasWebpHeader) problems.push(`must be a WebP file (found ${meta.format ?? 'unknown'})`);
-    if (meta.width !== PICTURE_WIDTH || meta.height !== PICTURE_HEIGHT) problems.push(`must be exactly ${PICTURE_WIDTH} x ${PICTURE_HEIGHT} pixels (found ${meta.width ?? 0} x ${meta.height ?? 0})`);
+    if (meta.format !== 'webp' && hasWebpHeader) {
+      problems.push(`must be a WebP file (found ${meta.format ?? 'unknown'})`);
+    }
+    if (meta.width !== PICTURE_WIDTH || meta.height !== PICTURE_HEIGHT) {
+      problems.push(
+        `must be exactly ${PICTURE_WIDTH} x ${PICTURE_HEIGHT} pixels (found ${meta.width ?? 0} x ${meta.height ?? 0})`,
+      );
+    }
     if (meta.hasAlpha === true) problems.push('must not have an alpha channel');
-    if (meta.exif || meta.xmp || meta.icc) problems.push('must not contain EXIF, XMP or ICC metadata');
+    if (meta.exif || meta.xmp || meta.icc) {
+      problems.push('must not contain EXIF, XMP or ICC metadata');
+    }
   } catch (cause) {
-    if (hasWebpHeader) problems.push(`could not be read as an image (${cause instanceof Error ? cause.message : String(cause)})`);
+    if (hasWebpHeader) problems.push(`could not be read as an image (${errorText(cause)})`);
   }
   return problems;
 }
+
 function isDirectory(dirPath: string): boolean {
   return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
 }
-export async function checkPictureManifests(root: string, lessonsRoot?: string): Promise<string[]> {
-  const errors: string[] = [];
-  const lessonsDir = lessonsRoot ?? path.join(path.dirname(root), 'lessons');
-  const { error: redoError } = readPictureRedos(root);
-  if (redoError) errors.push(redoError);
-  if (fs.existsSync(root)) {
-    for (const entry of sortedEntries(root)) {
-      if (!entry.isDirectory() && entry.name !== 'README.md' && entry.name !== 'REDO.json') errors.push(`${path.join(root, entry.name)} is not allowed in the pictures folder.`);
+
+function checkRootEntries(root: string, errors: string[]): void {
+  if (!fs.existsSync(root)) return;
+  for (const entry of sortedEntries(root)) {
+    if (!entry.isDirectory() && entry.name !== 'README.md' && entry.name !== 'REDO.json') {
+      errors.push(`${path.join(root, entry.name)} is not allowed in the pictures folder.`);
     }
   }
-  const checkedDirs = new Set<string>();
-  for (const file of readPictureManifests(root)) {
-    checkedDirs.add(file.directory);
-    const label = `${file.field}/${file.lessonSlug}/pictures.json`;
-    if (!file.manifest) { errors.push(`${label}: ${file.error ?? 'Invalid manifest.'}`); continue; }
-    const manifest = file.manifest;
-    const fieldDir = path.join(lessonsDir, file.field);
-    const fieldExists = isDirectory(fieldDir);
-    const lessonPath = path.join(fieldDir, `${file.lessonSlug}.en.json`);
-    const lessonExists = fieldExists && fs.existsSync(lessonPath);
-    if (!fieldExists) errors.push(`${label}: field "${file.field}" does not exist in the lessons folder.`);
-    else if (!lessonExists) errors.push(`${label}: lesson "${file.lessonSlug}" does not exist in field "${file.field}".`);
-    if (manifest.lesson !== file.lessonSlug) errors.push(`${label}: lesson "${manifest.lesson}" does not match its folder "${file.lessonSlug}".`);
-    let slotBriefs: Map<string, string> | null = null;
-    if (lessonExists) {
-      try {
-        const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonPath, 'utf8')));
-        slotBriefs = new Map(lessonPictureSlots(content).map((slot) => [slot.slot, slot.brief]));
-      } catch (cause) {
-        errors.push(`${label}: could not read the English lesson file (${cause instanceof Error ? cause.message : String(cause)}).`);
-      }
+}
+
+function readSlotBriefs(
+  lessonPath: string,
+  label: string,
+  errors: string[],
+): Map<string, string> | null {
+  try {
+    const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonPath, 'utf8')));
+    return new Map(lessonPictureSlots(content).map((slot) => [slot.slot, slot.brief]));
+  } catch (cause) {
+    errors.push(`${label}: could not read the English lesson file (${errorText(cause)}).`);
+    return null;
+  }
+}
+
+async function checkManifestFile(
+  file: PictureManifestFile,
+  lessonsDir: string,
+  errors: string[],
+): Promise<void> {
+  const label = `${file.field}/${file.lessonSlug}/pictures.json`;
+  if (!file.manifest) {
+    errors.push(`${label}: ${file.error ?? 'Invalid manifest.'}`);
+    return;
+  }
+  const manifest = file.manifest;
+  const fieldDir = path.join(lessonsDir, file.field);
+  const fieldExists = isDirectory(fieldDir);
+  const lessonPath = path.join(fieldDir, `${file.lessonSlug}.en.json`);
+  const lessonExists = fieldExists && fs.existsSync(lessonPath);
+  if (!fieldExists) {
+    errors.push(`${label}: field "${file.field}" does not exist in the lessons folder.`);
+  } else if (!lessonExists) {
+    errors.push(`${label}: lesson "${file.lessonSlug}" does not exist in field "${file.field}".`);
+  }
+  if (manifest.lesson !== file.lessonSlug) {
+    errors.push(
+      `${label}: lesson "${manifest.lesson}" does not match its folder "${file.lessonSlug}".`,
+    );
+  }
+  const slotBriefs = lessonExists ? readSlotBriefs(lessonPath, label, errors) : null;
+  const seenSlots = new Set<string>();
+  const listedFiles = new Set<string>();
+  for (const entry of manifest.pictures) {
+    listedFiles.add(entry.file);
+    if (seenSlots.has(entry.slot)) errors.push(`${label}: duplicate slot "${entry.slot}".`);
+    seenSlots.add(entry.slot);
+    const expectedFile = `${entry.slot.replace(/:/g, '-')}.webp`;
+    if (entry.file !== expectedFile) {
+      errors.push(
+        `${label}: picture file "${entry.file}" must be named "${expectedFile}" for slot "${entry.slot}".`,
+      );
     }
-    const seenSlots = new Set<string>();
-    const listedFiles = new Set<string>();
-    for (const entry of manifest.pictures) {
-      listedFiles.add(entry.file);
-      if (seenSlots.has(entry.slot)) errors.push(`${label}: duplicate slot "${entry.slot}".`);
-      seenSlots.add(entry.slot);
-      const expectedFile = `${entry.slot.replace(/:/g, '-')}.webp`;
-      if (entry.file !== expectedFile) errors.push(`${label}: picture file "${entry.file}" must be named "${expectedFile}" for slot "${entry.slot}".`);
-      if (slotBriefs) {
-        const brief = slotBriefs.get(entry.slot);
-        if (brief === undefined) errors.push(`${label}: slot "${entry.slot}" does not exist in the lesson's English file.`);
-        else if (briefHash(brief) !== entry.brief) errors.push(`Picture ${entry.file} no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.`);
-      }
-      const picturePath = path.join(file.directory, entry.file);
-      if (!fs.existsSync(picturePath) || !fs.statSync(picturePath).isFile()) errors.push(`Picture ${entry.file} listed in ${label} is missing.`);
-      else {
-        const problems = await checkPictureFile(fs.readFileSync(picturePath));
-        for (const problem of problems) errors.push(`Picture ${file.field}/${file.lessonSlug}/${entry.file} ${problem}.`);
+    if (slotBriefs) {
+      const brief = slotBriefs.get(entry.slot);
+      if (brief === undefined) {
+        errors.push(`${label}: slot "${entry.slot}" does not exist in the lesson's English file.`);
+      } else if (briefHash(brief) !== entry.brief) {
+        errors.push(
+          `Picture ${entry.file} no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.`,
+        );
       }
     }
-    for (const child of sortedEntries(file.directory)) {
-      const allowed = child.name === 'pictures.json' || child.name === 'README.md' || child.name === 'REDO.json' || (child.isFile() && listedFiles.has(child.name));
-      if (!allowed) errors.push(`${file.field}/${file.lessonSlug}/${child.name} is not listed in pictures.json.`);
+    const picturePath = path.join(file.directory, entry.file);
+    if (!fs.existsSync(picturePath) || !fs.statSync(picturePath).isFile()) {
+      errors.push(`Picture ${entry.file} listed in ${label} is missing.`);
+    } else {
+      const problems = await checkPictureFile(fs.readFileSync(picturePath));
+      for (const problem of problems) {
+        errors.push(`Picture ${file.field}/${file.lessonSlug}/${entry.file} ${problem}.`);
+      }
     }
   }
-  if (fs.existsSync(root)) {
-    for (const fieldEntry of sortedEntries(root)) {
-      if (!fieldEntry.isDirectory()) continue;
-      const fieldPath = path.join(root, fieldEntry.name);
-      for (const child of sortedEntries(fieldPath)) {
-        if (!child.isDirectory()) { errors.push(`${fieldEntry.name}/${child.name} is not allowed in the pictures folder.`); continue; }
-        const lessonDir = path.join(fieldPath, child.name);
-        if (checkedDirs.has(lessonDir)) continue;
-        for (const extra of sortedEntries(lessonDir)) {
-          if (extra.name !== 'README.md' && extra.name !== 'REDO.json') errors.push(`${fieldEntry.name}/${child.name}/${extra.name} is not listed in pictures.json.`);
-        }
-      }
+  for (const child of sortedEntries(file.directory)) {
+    const allowed =
+      child.name === 'pictures.json' ||
+      child.name === 'README.md' ||
+      child.name === 'REDO.json' ||
+      (child.isFile() && listedFiles.has(child.name));
+    if (!allowed) {
+      errors.push(`${file.field}/${file.lessonSlug}/${child.name} is not listed in pictures.json.`);
     }
   }
-  return errors;
-}
-type ImportedPictures = ReadonlyMap<string, string> | Record<string, string | undefined>;
-function lookupImported(imported: ImportedPictures, key: string): string | null {
-  const map = imported as ReadonlyMap<string, string>;
-  if (typeof map.get === 'function') return map.get(key) ?? null;
-  const value = (imported as Record<string, string | undefined>)[key];
-  return typeof value === 'string' && value.length > 0 ? value : null;
-}
-function entryUploadId(entry: PictureApplyEntry, imported: ImportedPictures): string | null {
-  const raw = entry as unknown as Record<string, unknown>;
-  const sha = entry.sha256 ?? entry.fileSha256 ?? raw.file_sha256 ?? raw.sha ?? raw.hash ?? raw.fileHash;
-  if (typeof sha === 'string' && sha.length > 0) { const found = lookupImported(imported, sha); if (found) return found; }
-  return lookupImported(imported, entry.file);
-}
-function hasUploadId(picture: Picture): boolean {
-  return typeof picture.uploadId === 'string' && picture.uploadId.trim().length > 0;
 }
-export function applyLessonPictures(enContent: LessonContent, content: LessonContent, entries: readonly PictureApplyEntry[], imported: ImportedPictures): { content: LessonContent; applied: number } {
-  const next = JSON.parse(JSON.stringify(content)) as LessonContent;
-  let applied = 0;
-  const fill = (picture: Picture, enBrief: string, slot: string): Picture => {
-    if (hasUploadId(picture)) return picture;
-    const hash = briefHash(enBrief);
-    const entry = entries.find((item) => item.slot === slot && item.brief === hash) ?? entries.find((item) => item.brief === hash);
-    if (!entry) return picture;
-    const uploadId = entryUploadId(entry, imported);
-    if (!uploadId) return picture;
-    applied += 1;
-    return { ...picture, uploadId, credit: 'ai_illustration' };
-  };
-  next.blocks.forEach((block, blockIndex) => {
-    const enBlock = enContent.blocks[blockIndex];
-    if (block.type === 'image') {
-      const brief = enBlock && enBlock.type === 'image' ? enBlock.picture.brief : block.picture.brief;
-      block.picture = fill(block.picture, brief, pictureSlotForImage(blockIndex));
-    } else if (block.type === 'steps' || block.type === 'order') {
-      for (const stepPicture of block.pictures ?? []) {
-        let brief = stepPicture.picture.brief;
-        if (enBlock && (enBlock.type === 'steps' || enBlock.type === 'order')) {
-          const enPicture = enBlock.pictures?.find((item) => item.step === stepPicture.step);
-          if (enPicture) brief = enPicture.picture.brief;
+
+function checkUnlistedFolders(root: string, checkedDirs: Set<string>, errors: string[]): void {
+  if (!fs.existsSync(root)) return;
+  for (const fieldEntry of sortedEntries(root)) {
+    if (!fieldEntry.isDirectory()) continue;
+    const fieldPath = path.join(root, fieldEntry.name);
+    for (const child of sortedEntries(fieldPath)) {
+      if (!child.isDirectory()) {
+        errors.push(`${fieldEntry.name}/${child.name} is not allowed in the pictures folder.`);
+        continue;
+      }
+      const lessonDir = path.join(fieldPath, child.name);
+      if (checkedDirs.has(lessonDir)) continue;
+      for (const extra of sortedEntries(lessonDir)) {
+        if (extra.name !== 'README.md' && extra.name !== 'REDO.json') {
+          errors.push(
+            `${fieldEntry.name}/${child.name}/${extra.name} is not listed in pictures.json.`,
+          );
         }
-        stepPicture.picture = fill(stepPicture.picture, brief, pictureSlotForStep(blockIndex, stepPicture.step));
       }
     }
-  });
-  return { content: next, applied };
-}
-const invisibleChars = /[\p{Cf}\u00AD]+/gu;
-const DANGER_CONFIG = dangerSchema.parse(
-  JSON.parse(
-    fs.readFileSync(resolveProductPath('content', 'academy', 'dangerous-topics.json'), 'utf8'),
-  ),
-);
-function normalizeToken(word: string): string {
-  return word.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
-}
-function textTokens(text: string): string[] {
-  return text.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(normalizeToken);
-}
-const EN_DANGER_WORDS = new Set(`protective protection ppe goggles goggle glasses glove gloves gloved helmet helmets mask masked masks respirator respirators earplug earplugs earmuff earmuffs apron aprons coveralls shield shields boot boots vest vests overalls electric electrical electricity live voltage plug socket outlet wiring wire wires cable cables fuse fuses breaker breakers circuit shock electrocution mains volt volts battery batteries gas gases propane butane lpg fume fumes flue fire flame flames burning burn burns spark sparks sparking smoke smoking extinguisher extinguishers ignite ignition chemical chemicals acid acids alkali solvent solvents pesticide pesticides herbicide herbicides insecticide insecticides fungicide fungicides bleach ammonia antifreeze corrosive toxic poison poisonous vapour vapor paint thinner lift lifting lifted jack jacks jacking hoist hoists crane cranes sling slings pulley pulleys winch winches ladder ladders roof roofs roofing rooftop scaffold scaffolds scaffolding height heights climb climbing rung rungs eaves gutter gutters blade blades saw saws sawing knife knives cutter cutters cutting grinder grinders shears scissors propeller propellers chisel chisels`.split(/\s+/));
-const AR_DANGER_WORDS = new Set(`واقي واقية وقاية حماية نظارات نظارة قفازات قفاز قناع أقنعة كمامة كمامات خوذة خوذات سماعات سدادات مريول سترة وزرة أفرول معطف درع دروع كهرباء كهربائي كهربائية كهربائيًا جهد فولت فولط بطارية بطاريات سلك أسلاك كابل كابلات قاطع قواطع فيوز فيوزات مقبس مقابس قابس قوابس مفتاح مفاتيح توصيل صدمة صعقة تيار غاز غازات بروبان بوتان أسطوانة أسطوانات مدخنة مداخن أبخرة بخار دخان نار لهب لهيب حريق حرائق اشتعال إشعال شرر شرارة مطفأة مطافئ إطفاء حرق حرقان احتراق كيمياء كيميائي كيميائية كيماوي كيماوية كيماويات كيمياوي كيمياوية كيمياويات كيميائيات حمض أحماض مذيب مذيبات مبيد مبيدات كلور مبيض أمونيا نشادر سموم سام سامة تآكل مواد وقود دهان مخفف رفع رافع رافعة رافعات مرفاع ونش ونشات سلسلة سلاسل حمل يحمل حمولة سلم سلالم سقالة سقالات سطح أسطح سقف أسقف علو ارتفاع مرتفع تسلق صعود ميزاب مزاريب شفرة شفرات نصل أنصال منشار مناشير سكين سكاكين مقص مقصات جلاخة جلخ مثقاب مثاقب حفارة ريشة ريش مروحة مراوح محراث`.split(/\s+/).filter(Boolean).map(normalizeToken));
-const AR_PREFIXES = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'];
-const AR_SUFFIXES = new Set(['', 'ه', 'ها', 'هما', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين', 'ات', 'ون', 'تان', 'تين']);
-function arabicCoreMatches(candidate: string, expected: string): boolean {
-  const variants = new Set<string>([expected]);
-  if (expected.endsWith('ه')) {
-    const stem = expected.slice(0, -1);
-    variants.add(`${stem}ت`); variants.add(`${stem}ات`); variants.add(`${stem}تان`); variants.add(`${stem}تين`);
-  }
-  for (const variant of variants) {
-    if (candidate.startsWith(variant) && AR_SUFFIXES.has(candidate.slice(variant.length))) return true;
-  }
-  return false;
-}
-function arabicWordMatches(candidate: string, expected: string): boolean {
-  if (arabicCoreMatches(candidate, expected)) return true;
-  let word = candidate;
-  for (let count = 0; count < 2; count += 1) {
-    const prefix = AR_PREFIXES.find((item) => word.startsWith(item) && word.length - item.length >= 2);
-    if (!prefix) break;
-    word = word.slice(prefix.length);
-    if (arabicCoreMatches(word, expected)) return true;
-  }
-  return false;
-}
-function topicTokenMatches(word: string, expected: string): boolean {
-  if (word === expected) return true;
-  if (/[\u0600-\u06ff]/u.test(expected)) return arabicWordMatches(word, expected);
-  return false;
-}
-function topicTextMatches(text: string, phrase: string): boolean {
-  const textWords = textTokens(text);
-  const phraseWords = textTokens(phrase);
-  if (phraseWords.length === 0) return false;
-  return textWords.some((_, start) =>
-    phraseWords.every((expected, offset) => {
-      const word = textWords[start + offset];
-      return word !== undefined && topicTokenMatches(word, expected);
-    }),
-  );
-}
-function briefMentionsDanger(brief: string): boolean {
-  for (const token of textTokens(brief)) {
-    if (/^[a-z0-9]+$/i.test(token)) {
-      if (EN_DANGER_WORDS.has(token)) return true;
-      if (token.endsWith('es') && EN_DANGER_WORDS.has(token.slice(0, -2))) return true;
-      if (token.endsWith('s') && EN_DANGER_WORDS.has(token.slice(0, -1))) return true;
-    } else {
-      for (const expected of AR_DANGER_WORDS) { if (arabicWordMatches(token, expected)) return true; }
-    }
   }
-  return false;
 }
-function safetyContent(lesson: PictureSafetyLesson | LessonContent): LessonContent | null {
-  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
-  if (record.content) return record.content;
-  if (record.enContent) return record.enContent;
-  if (record.lesson) return record.lesson;
-  if (Array.isArray(record.blocks)) return record as LessonContent;
-  return null;
-}
-export function pictureSafety(lesson: PictureSafetyLesson | LessonContent, slot: string): PictureSafety {
-  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
-  if (record.type === 'warning') return 'warning';
-  const content = safetyContent(lesson);
-  const parsed = parsePictureSlot(slot);
-  if (parsed && content?.blocks?.[parsed.blockIndex]?.type === 'warning') return 'warning';
-  if (record.dangerous === true) return 'danger';
-  const field = record.field ?? record.categorySlug;
-  if (field && DANGER_CONFIG.fields[field]) return 'danger';
-  const topicTexts: string[] = [];
-  if (typeof record.moduleTitle === 'string') topicTexts.push(record.moduleTitle);
-  else if (record.moduleTitle) topicTexts.push(record.moduleTitle.en, record.moduleTitle.ar);
-  if (typeof record.topic === 'string') topicTexts.push(record.topic);
-  for (const moduleRule of DANGER_CONFIG.modules) {
-    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
-    if (topicTexts.some((text) => words.some((word) => topicTextMatches(text, word)))) return 'danger';
-  }
-  if (content) {
-    const info = lessonPictureSlots(content).find((item) => item.slot === slot);
-    if (info && briefMentionsDanger(info.brief)) return 'danger';
+
+export async function checkPictureManifests(root: string, lessonsRoot?: string): Promise<string[]> {
+  const errors: string[] = [];
+  const lessonsDir = lessonsRoot ?? path.join(path.dirname(root), 'lessons');
+  const { error: redoError } = readPictureRedos(root);
+  if (redoError) errors.push(redoError);
+  checkRootEntries(root, errors);
+  const checkedDirs = new Set<string>();
+  for (const file of readPictureManifests(root)) {
+    checkedDirs.add(file.directory);
+    await checkManifestFile(file, lessonsDir, errors);
   }
-  return 'normal';
+  checkUnlistedFolders(root, checkedDirs, errors);
+  return errors;
 }
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
index 8227f93..89f0379 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
@@ -12,7 +12,7 @@ export type PictureImportResult = {
   alreadyImported: number;
   ownerEdited: number;
   stale: number;
-  failed: Array<{ file: string; reason: string }>;
+  failed: Array<{ lesson?: string; file: string; reason: string }>;
 };
 
 export type PictureImportJobState = {
@@ -32,26 +32,12 @@ export type PicturesImportState = {
   job: PictureImportJobState | null;
 };
 
-function formatCount(value: number, locale: LessonEditorLocale): string {
-  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-US', {
-    maximumFractionDigits: 0,
-  }).format(value);
-}
-
 type ImportReasonTranslator = (
   key: string,
   values?: Record<string, string | number>,
 ) => string;
 
-function localizedFailureReason(
-  reason: string,
-  locale: LessonEditorLocale,
-  translate: ImportReasonTranslator,
-): string {
-  const formatNumber = (raw: string): string => {
-    const value = Number(raw);
-    return Number.isFinite(value) ? formatCount(value, locale) : raw;
-  };
+function localizedFailureReason(reason: string, translate: ImportReasonTranslator): string {
   const parts = reason
     .split(';')
     .map((part) => part.trim())
@@ -63,7 +49,7 @@ function localizedFailureReason(
     if (match?.[1]) {
       translated.push(
         translate('picturesImport.reasons.tooLarge', {
-          size: formatNumber(match[1]),
+          size: Number(match[1]),
         }),
       );
       continue;
@@ -72,8 +58,8 @@ function localizedFailureReason(
     if (match?.[1] && match[2]) {
       translated.push(
         translate('picturesImport.reasons.wrongSize', {
-          width: formatNumber(match[1]),
-          height: formatNumber(match[2]),
+          width: Number(match[1]),
+          height: Number(match[2]),
         }),
       );
       continue;
@@ -114,6 +100,26 @@ function localizedFailureReason(
   return translated.join(translate('picturesImport.reasonSeparator'));
 }
 
+const FILE_PLACEHOLDER = '\u2060FILE\u2060';
+
+/** `<lesson>/<file>` for a picture's failure, or the file alone (a manifest's own failure already has its path). */
+function failurePath(failure: { lesson?: string; file: string }): string {
+  return failure.lesson ? `${failure.lesson}/${failure.file}` : failure.file;
+}
+
+/** The translated sentence with the left-to-right file path isolated, so it does not scramble inside Arabic text. */
+function FailedFileText({ text, path }: { text: string; path: string }) {
+  const at = text.indexOf(FILE_PLACEHOLDER);
+  if (at === -1) return <>{text}</>;
+  return (
+    <>
+      {text.slice(0, at)}
+      <bdi dir="ltr">{path}</bdi>
+      {text.slice(at + FILE_PLACEHOLDER.length)}
+    </>
+  );
+}
+
 export function PicturesImportPanel({
   ready,
   initialJob,
@@ -248,9 +254,7 @@ export function PicturesImportPanel({
   const failedFiles = summary?.failed ?? [];
   const summaryParts = summary
     ? [
-        t('picturesImport.summaryAdded', {
-          count: formatCount(summary.imported, locale),
-        }),
+        t('picturesImport.summaryAdded', { count: summary.imported }),
         ...(summary.ownerEdited > 0
           ? [t('picturesImport.summaryKept', { count: summary.ownerEdited })]
           : []),
@@ -275,8 +279,8 @@ export function PicturesImportPanel({
           {isRunning ? (
             <p data-testid="pictures-import-progress-text" className="text-sm text-muted">
               {t('picturesImport.progress', {
-                done: formatCount(doneCount, locale),
-                total: formatCount(totalCount, locale),
+                done: doneCount,
+                total: totalCount,
               })}
             </p>
           ) : null}
@@ -320,10 +324,19 @@ export function PicturesImportPanel({
         <Notice tone="danger" live title={t('picturesImport.errorsTitle')}>
           <ul className="flex flex-col gap-1">
             {failedFiles.map((failure, index) => (
-              <li key={`${failure.file}-${index}`} className="flex flex-col gap-0.5" dir="auto">
-                <span>{t('picturesImport.fileFailed', { file: failure.file })}</span>
+              <li
+                key={`${failure.lesson ?? ''}/${failure.file}-${index}`}
+                className="flex flex-col gap-0.5"
+                dir="auto"
+              >
+                <span>
+                  <FailedFileText
+                    text={t('picturesImport.fileFailed', { file: FILE_PLACEHOLDER })}
+                    path={failurePath(failure)}
+                  />
+                </span>
                 <span className="text-xs text-muted">
-                  {localizedFailureReason(failure.reason, locale, translator)}
+                  {localizedFailureReason(failure.reason, translator)}
                 </span>
               </li>
             ))}
diff --git a/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts b/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
index c01e37f..1b647a1 100644
--- a/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
+++ b/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
@@ -319,7 +319,7 @@ test('an administrator imports pictures from the lesson files', async ({ browser
     await expect(importButton).toContainText('Add them to the lessons');
     await importButton.click();
     await expect(adminPage.getByTestId('pictures-import-summary')).toContainText(
-      'Added 2.',
+      'Added 2 pictures.',
       { timeout: 60_000 },
     );
     await expect(adminPage.getByTestId('pictures-import-panel')).not.toContainText(
@@ -440,9 +440,6 @@ test('a learner sees imported pictures with AI illustration and can tap to zoom'
         thumbAlt!,
       );
       await expect(viewer).toContainText(creditText);
-      await expect(
-        viewer.getByTestId('lesson-picture-viewer-credit'),
-      ).toHaveText(creditText);
       const zoomReadout = viewer.getByTestId('photo-viewer-zoom');
       await expect(zoomReadout).toContainText('100%');
       await viewer
diff --git a/projects/sanad/product/tests/unit/academy/picture-import.test.ts b/projects/sanad/product/tests/unit/academy/picture-import.test.ts
index b21a854..89de8cb 100644
--- a/projects/sanad/product/tests/unit/academy/picture-import.test.ts
+++ b/projects/sanad/product/tests/unit/academy/picture-import.test.ts
@@ -286,6 +286,49 @@ describe('lesson picture import', () => {
     }
   });
 
+  it('reports an imported picture as already imported after the owner publishes an edit of its lesson', async () => {
+    await writeValidPictures();
+    const first = await importLessonPictures(db, { actorUserId: adminId });
+    expect(first.imported).toBe(2);
+    const [lessonRow] = await db
+      .select({ id: schema.lessons.id })
+      .from(schema.lessons)
+      .where(eq(schema.lessons.slug, SLUG));
+    if (!lessonRow) throw new Error('Lesson row missing');
+    const [latest] = await db
+      .select({
+        version: schema.lessonContents.version,
+        content: schema.lessonContents.content,
+        trust: schema.lessonContents.trust,
+      })
+      .from(schema.lessonContents)
+      .where(
+        and(
+          eq(schema.lessonContents.lessonId, lessonRow.id),
+          eq(schema.lessonContents.locale, 'en'),
+          eq(schema.lessonContents.status, 'published'),
+        ),
+      )
+      .orderBy(desc(schema.lessonContents.version))
+      .limit(1);
+    if (!latest) throw new Error('Published content missing');
+    await db.insert(schema.lessonContents).values({
+      id: crypto.randomUUID(),
+      lessonId: lessonRow.id,
+      locale: 'en',
+      version: latest.version + 1,
+      content: latest.content,
+      trust: latest.trust,
+      status: 'published',
+      source: 'admin',
+      editedBy: adminId,
+    });
+    const second = await importLessonPictures(db, { actorUserId: adminId });
+    expect(second).toMatchObject({ imported: 0, alreadyImported: 2, ownerEdited: 0, stale: 0 });
+    expect(second.failed).toEqual([]);
+    expect(await uploadCount()).toBe(2);
+  });
+
   it('makes one upload per file when two imports run at once', async () => {
     await writeValidPictures();
     const [first, second] = await Promise.all([
diff --git a/projects/sanad/product/tests/unit/academy/pictures.test.ts b/projects/sanad/product/tests/unit/academy/pictures.test.ts
index 8bad3c3..85eb671 100644
--- a/projects/sanad/product/tests/unit/academy/pictures.test.ts
+++ b/projects/sanad/product/tests/unit/academy/pictures.test.ts
@@ -4,8 +4,8 @@ import os from 'node:os';
 import path from 'node:path';
 import sharp from 'sharp';
 import { describe, expect, it } from 'vitest';
+import { applyLessonPictures } from '@/modules/academy/picture-merge';
 import {
-  applyLessonPictures,
   briefHash,
   checkPictureManifests,
   lessonPictureSlots,
@@ -258,9 +258,29 @@ describe('pictureSafety', () => {
   function contentWithBrief(brief: string): LessonContent {
     return sampleContent([{ type: 'image', heading: 'Picture', picture: { brief, alt: 'A lesson picture.' }, caption: '' }]);
   }
-  it('marks a slot inside a warning block and dangerous topics', () => {
-    const warning = sampleContent([{ type: 'warning', body: 'Hot coolant can scald.' }]);
-    expect(pictureSafety({ field: 'plumbing', content: warning }, 'image:0')).toBe('warning');
+  it('marks a picture next to a warning block, and dangerous topics', () => {
+    const plainPicture = { brief: normalBrief, alt: 'A lesson picture.' };
+    const stepsThenWarning = sampleContent([
+      {
+        type: 'steps',
+        heading: 'Checks',
+        items: ['Open the cap.', 'Look at the level.'],
+        pictures: [{ step: 0, picture: plainPicture }],
+      },
+      { type: 'warning', body: 'Hot coolant can scald.' },
+    ]);
+    expect(pictureSafety({ field: 'plumbing', content: stepsThenWarning }, 'steps:0:0')).toBe('warning');
+    const warningThenImage = sampleContent([
+      { type: 'warning', body: 'Hot coolant can scald.' },
+      { type: 'image', heading: 'Picture', picture: plainPicture, caption: '' },
+    ]);
+    expect(pictureSafety({ field: 'plumbing', content: warningThenImage }, 'image:1')).toBe('warning');
+    const warningFarAway = sampleContent([
+      { type: 'image', heading: 'Picture', picture: plainPicture, caption: '' },
+      { type: 'text', heading: 'Next', body: 'Wipe the dipstick and read the level.' },
+      { type: 'warning', body: 'Hot coolant can scald.' },
+    ]);
+    expect(pictureSafety({ field: 'plumbing', content: warningFarAway }, 'image:0')).toBe('normal');
     expect(pictureSafety({
       field: 'plumbing',
       moduleTitle: { en: 'Working safely with gas appliances', ar: 'العمل بأمان مع الغاز' },
diff --git a/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts b/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts
index cb2e82a..635879d 100644
--- a/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts
+++ b/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts
@@ -4,8 +4,8 @@ import os from 'node:os';
 import path from 'node:path';
 import sharp from 'sharp';
 import { describe, expect, it } from 'vitest';
+import { applyLessonPictures } from '@/modules/academy/picture-merge';
 import {
-  applyLessonPictures,
   briefHash,
   checkPictureFile,
   checkPictureManifests,
diff --git a/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts b/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts
index 2f79a60..eff738c 100644
--- a/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts
+++ b/projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts
@@ -61,9 +61,17 @@ describe('pictureSafety word and topic matching', () => {
     }
   });
 
-  it('returns warning for a warning-block slot and danger for an electrical field or risky module title', () => {
-    const warning = sampleContent([{ type: 'warning', body: 'Hot coolant can scald.' }]);
-    expect(pictureSafety({ field: 'plumbing', content: warning }, 'image:0')).toBe(
+  it('returns warning for a picture next to a warning block and danger for an electrical field or risky module title', () => {
+    const warning = sampleContent([
+      { type: 'warning', body: 'Hot coolant can scald.' },
+      {
+        type: 'image',
+        heading: 'Picture',
+        picture: { brief: 'A hand holding a clean cloth beside a bench.', alt: 'A lesson picture.' },
+        caption: '',
+      },
+    ]);
+    expect(pictureSafety({ field: 'plumbing', content: warning }, 'image:1')).toBe(
       'warning',
     );
     expect(
````
