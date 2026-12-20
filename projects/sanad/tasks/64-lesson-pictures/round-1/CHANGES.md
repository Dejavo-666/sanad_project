# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `25722e2`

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
 projects/sanad/product/scripts/academy/import-pictures.ts                   | 151 ++++++++++
 projects/sanad/product/scripts/academy/picture-queue.ts                     | 326 +++++++++++++++++++++
 projects/sanad/product/scripts/academy/picture-sheets.ts                    | 371 ++++++++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx     |  28 +-
 projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts    |  22 ++
 projects/sanad/product/src/db/schema/index.ts                               |   1 +
 projects/sanad/product/src/db/schema/learning.ts                            |  16 +-
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     | 174 +++++++----
 projects/sanad/product/src/modules/academy/jobs.ts                          | 203 ++++++++++++-
 projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts         |  21 ++
 projects/sanad/product/src/modules/academy/loader.ts                        |   9 +-
 projects/sanad/product/src/modules/academy/picture-import.ts                | 346 ++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/pictures.ts                      | 362 +++++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesImportPanel.tsx    | 335 +++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |  37 +--
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             | 482 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/lesson-picture-viewer.test.ts     |  63 ++++
 projects/sanad/product/tests/unit/academy/picture-import.test.ts            | 426 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/pictures.test.ts                  | 456 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/senior/64-lesson-pictures/fix-a2.test.ts  | 226 +++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts     | 350 ++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts     | 560 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts    | 136 +++++++++
 .../product/tests/unit/senior/64-lesson-pictures/viewer-and-scripts.test.ts | 325 +++++++++++++++++++++
 34 files changed, 5547 insertions(+), 111 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/.gitignore b/projects/sanad/product/.gitignore
index 2198895..55be5c9 100644
--- a/projects/sanad/product/.gitignore
+++ b/projects/sanad/product/.gitignore
@@ -2,6 +2,7 @@ node_modules
 .next
 .data
 .data-e2e
+.e2e-pictures
 test-results
 playwright-report
 next-env.d.ts
diff --git a/projects/sanad/product/content/academy/pictures/README.md b/projects/sanad/product/content/academy/pictures/README.md
new file mode 100644
index 0000000..614b632
--- /dev/null
+++ b/projects/sanad/product/content/academy/pictures/README.md
@@ -0,0 +1,43 @@
+# Lesson pictures
+
+Each lesson with pictures has one folder under its field folder, for example:
+
+```
+content/academy/pictures/automotive/auto-main-car-parts/
+  pictures.json
+  steps-2-1.webp
+```
+
+`pictures.json` names the lesson and lists its pictures:
+
+```json
+{
+  "lesson": "auto-main-car-parts",
+  "pictures": [
+    {
+      "slot": "steps:2:1",
+      "file": "steps-2-1.webp",
+      "brief": "3f9a0c1d2e4b5a67",
+      "credit": "ai_illustration",
+      "made": "2026-12-21",
+      "maker": "gemini-antigravity"
+    }
+  ]
+}
+```
+
+- `slot` is the picture slot id from the lesson (`image:<blockIndex>` or `steps:<blockIndex>:<step>`).
+- `file` is the slot id with `:` replaced by `-`, plus `.webp`.
+- `brief` is the first 16 hex characters of the SHA-256 of the slot's English brief after trimming and collapsing runs of whitespace to one space.
+- `credit` is always `ai_illustration` here. `maker` is free text up to 40 characters. `made` is a date in `YYYY-MM-DD` form.
+- `REDO.json` in this folder lists pictures the reviewer rejected. Its entries have `lesson`, `slot`, `brief`, `reason`, `rejected` and `tries` (1 or 2).
+
+## File rules
+
+- WebP format.
+- Exactly 1024 x 768 pixels (4:3). Aim at about 120 KB with WebP quality about 75.
+- At most 220 KB.
+- No EXIF, XMP or ICC metadata, and no alpha channel.
+- Only `pictures.json`, `README.md`, `REDO.json` and the `.webp` files listed in `pictures.json` may sit in a lesson folder.
+
+For how the pictures are made, see `.agents/REMOTE-AGENT.md`.
diff --git a/projects/sanad/product/content/academy/pictures/REDO.json b/projects/sanad/product/content/academy/pictures/REDO.json
new file mode 100644
index 0000000..fe51488
--- /dev/null
+++ b/projects/sanad/product/content/academy/pictures/REDO.json
@@ -0,0 +1 @@
+[]
diff --git a/projects/sanad/product/db/migrations/0065_lesson_pictures.sql b/projects/sanad/product/db/migrations/0065_lesson_pictures.sql
new file mode 100644
index 0000000..88cdec8
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0065_lesson_pictures.sql
@@ -0,0 +1,14 @@
+-- Task 64: Pictures imported from the committed lesson picture files.
+
+CREATE TABLE lesson_picture_files (
+  file_sha256 text PRIMARY KEY,
+  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
+  lesson_slug text NOT NULL,
+  slot text NOT NULL,
+  brief_hash text NOT NULL,
+  imported_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX lesson_picture_files_lesson_brief_idx
+  ON lesson_picture_files (lesson_slug, brief_hash);
diff --git a/projects/sanad/product/messages/ar/lessonEditor.json b/projects/sanad/product/messages/ar/lessonEditor.json
index e700a5c..6dff79d 100644
--- a/projects/sanad/product/messages/ar/lessonEditor.json
+++ b/projects/sanad/product/messages/ar/lessonEditor.json
@@ -242,6 +242,34 @@
     "loadError": "تعذّر تحميل الصور. يرجى المحاولة مرة أخرى.",
     "noPermission": "ليس لديك إذن لعرض هذه الصفحة."
   },
+  "picturesImport": {
+    "ready": "{count, plural, =0 {لا توجد صور بالذكاء الاصطناعي جاهزة للإضافة من ملفات الدروس.} =1 {صورة واحدة بالذكاء الاصطناعي جاهزة للإضافة من ملفات الدروس.} =2 {صورتان بالذكاء الاصطناعي جاهزتان للإضافة من ملفات الدروس.} few {# صور بالذكاء الاصطناعي جاهزة للإضافة من ملفات الدروس.} many {# صورة بالذكاء الاصطناعي جاهزة للإضافة من ملفات الدروس.} other {# صورة بالذكاء الاصطناعي جاهزة للإضافة من ملفات الدروس.}}",
+    "addButton": "أضفها إلى الدروس",
+    "adding": "جارٍ إضافة الصور...",
+    "progressLabel": "إضافة الصور إلى الدروس",
+    "progress": "أُضيف {done} من أصل {total}",
+    "summaryAdded": "أُضيفت {count}.",
+    "summaryKept": "{count, plural, =1 {احتفظنا بصورك في درس واحد.} =2 {احتفظنا بصورك في درسين.} few {احتفظنا بصورك في # دروس.} many {احتفظنا بصورك في # درسًا.} other {احتفظنا بصورك في # درس.}}",
+    "summaryStale": "{count, plural, =1 {صورة واحدة لم تعد تطابق خانتها فتُركت خارجًا.} =2 {صورتان لم تعودا تطابقان خانتيهما فتُركتا خارجًا.} few {# صور لم تعد تطابق خاناتها فتُركت خارجًا.} many {# صورة لم تعد تطابق خانتها فتُركت خارجًا.} other {# صورة لم تعد تطابق خانتها فتُركت خارجًا.}}",
+    "errorsTitle": "تعذّرت إضافة بعض الصور",
+    "fileFailed": "تعذّرت إضافة {file}.",
+    "startFailed": "تعذّر بدء إضافة الصور. يرجى المحاولة مرة أخرى.",
+    "jobFailed": "تعذّرت إضافة الصور. يرجى المحاولة مرة أخرى.",
+    "loadFailed": "تعذّرت قراءة حالة الإضافة. يرجى المحاولة مرة أخرى.",
+    "reasonSeparator": "؛ ",
+    "reasons": {
+      "tooLarge": "حجم الملف أكبر من 220 كيلوبايت (حجمه {size} كيلوبايت).",
+      "wrongSize": "يجب أن يكون عرض الصورة 1024 بكسل وارتفاعها 768 بكسل (العرض الحالي {width} بكسل والارتفاع الحالي {height} بكسل).",
+      "alpha": "يجب ألا تكون للصورة خلفية شفافة.",
+      "metadata": "يجب ألا يحتوي ملف الصورة على معلومات EXIF أو XMP أو ICC.",
+      "notWebp": "يجب أن تكون الصورة ملف WebP.",
+      "notWebpFound": "يجب أن تكون الصورة ملف WebP (نوعها الحالي {format}).",
+      "unreadable": "تعذّرت قراءة ملف الصورة كصورة.",
+      "missing": "ملف الصورة مفقود.",
+      "readFailed": "تعذّرت قراءة ملف الصورة.",
+      "generic": "تعذّرت إضافة الصورة لأن الملف أو مدخله غير صالح."
+    }
+  },
   "issueCodes": {
     "required": "{field} مطلوب.",
     "objectives_required": "{field} يجب أن يحتوي على هدف واحد على الأقل.",
diff --git a/projects/sanad/product/messages/en/lessonEditor.json b/projects/sanad/product/messages/en/lessonEditor.json
index cb991a9..7136767 100644
--- a/projects/sanad/product/messages/en/lessonEditor.json
+++ b/projects/sanad/product/messages/en/lessonEditor.json
@@ -242,6 +242,34 @@
     "loadError": "Pictures could not be loaded. Please try again.",
     "noPermission": "You do not have permission to view this page."
   },
+  "picturesImport": {
+    "ready": "{count, plural, =0 {No AI pictures are ready to add from the lesson files.} one {# AI picture is ready to add from the lesson files.} other {# AI pictures are ready to add from the lesson files.}}",
+    "addButton": "Add them to the lessons",
+    "adding": "Adding pictures...",
+    "progressLabel": "Adding pictures to the lessons",
+    "progress": "{done} of {total} added",
+    "summaryAdded": "Added {count}.",
+    "summaryKept": "{count, plural, one {Kept your own pictures in # lesson.} other {Kept your own pictures in # lessons.}}",
+    "summaryStale": "{count} no longer matched their slot and were left out.",
+    "errorsTitle": "Some pictures could not be added",
+    "fileFailed": "{file}: could not be added",
+    "startFailed": "The pictures could not be started. Please try again.",
+    "jobFailed": "Adding the pictures failed. Please try again.",
+    "loadFailed": "The import status could not be read. Please try again.",
+    "reasonSeparator": "; ",
+    "reasons": {
+      "tooLarge": "The file is larger than 220 KB (it is {size} KB).",
+      "wrongSize": "The picture must be exactly 1024 x 768 pixels (it is {width} x {height}).",
+      "alpha": "The picture must not have a transparent background.",
+      "metadata": "The picture must not contain EXIF, XMP or ICC information.",
+      "notWebp": "The picture must be a WebP file.",
+      "notWebpFound": "The picture must be a WebP file (it is {format}).",
+      "unreadable": "The picture file could not be read as an image.",
+      "missing": "The picture file is missing.",
+      "readFailed": "The picture file could not be read.",
+      "generic": "The picture could not be added because the file or its entry is not valid."
+    }
+  },
   "issueCodes": {
     "required": "{field} is required.",
     "objectives_required": "{field} must have at least one objective.",
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index 914c436..46fd664 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -43,6 +43,7 @@ export default defineConfig({
       ALLOW_TEST_AI: '1',
       RELAX_AUTH_LIMITS: '1',
       DATA_DIR: '.data-e2e',
+      ACADEMY_PICTURES_DIR: '.e2e-pictures/',
       APP_URL: 'http://localhost:3100',
       BETTER_AUTH_SECRET: 'sanad-e2e-test-only-placeholder-00000000',
     },
diff --git a/projects/sanad/product/scripts/academy/check.ts b/projects/sanad/product/scripts/academy/check.ts
index 5834b3e..1670021 100644
--- a/projects/sanad/product/scripts/academy/check.ts
+++ b/projects/sanad/product/scripts/academy/check.ts
@@ -1,6 +1,17 @@
 import path from 'node:path';
 import { checkAcademyContent } from '../../src/modules/academy/content-checks';
+import {
+  briefHash,
+  checkPictureManifests,
+  lessonPictureSlots,
+  picturesRoot,
+  readPictureManifests,
+} from '../../src/modules/academy/pictures';
 import { reviewSample } from '../../src/modules/academy/sample';
+import {
+  readAcademyLessonLocations,
+  readEnglishLessonContent,
+} from './picture-queue';
 
 function parseLevels(raw: string | undefined): number[] | undefined {
   if (!raw) return undefined;
@@ -12,29 +23,83 @@ function parseLevels(raw: string | undefined): number[] | undefined {
   return Array.from({ length: end - start + 1 }, (_, index) => start + index);
 }
 
-const positional: string[] = [];
-let levels: number[] | undefined;
-for (let index = 2; index < process.argv.length; index += 1) {
-  const argument = process.argv[index]!;
-  if (argument === '--levels') levels = parseLevels(process.argv[++index]);
-  else if (argument.startsWith('--levels=')) levels = parseLevels(argument.slice('--levels='.length));
-  else if (argument.startsWith('--')) throw new Error(`Unknown option "${argument}".`);
-  else positional.push(argument);
-}
-if (positional.length > 1) throw new Error('Usage: npx tsx scripts/academy/check.ts [field] [--levels 1-2]');
-const field = positional[0];
-const dir = path.resolve(process.cwd(), 'content', 'academy');
-const result = checkAcademyContent(dir, { field, levels });
+async function main(): Promise<void> {
+  const positional: string[] = [];
+  let levels: number[] | undefined;
+  for (let index = 2; index < process.argv.length; index += 1) {
+    const argument = process.argv[index]!;
+    if (argument === '--levels') levels = parseLevels(process.argv[++index]);
+    else if (argument.startsWith('--levels=')) levels = parseLevels(argument.slice('--levels='.length));
+    else if (argument.startsWith('--')) throw new Error(`Unknown option "${argument}".`);
+    else positional.push(argument);
+  }
+  if (positional.length > 1) throw new Error('Usage: npx tsx scripts/academy/check.ts [field] [--levels 1-2]');
+  const field = positional[0];
+  const dir = path.resolve(process.cwd(), 'content', 'academy');
+  const result = checkAcademyContent(dir, { field, levels });
+  const root = picturesRoot();
+  const lessonsRoot = path.join(dir, 'lessons');
+  const pictureErrors = await checkPictureManifests(root, lessonsRoot);
+  const manifestFiles = readPictureManifests(root);
 
-console.log(`Academy content check${field ? `: ${field}` : ': all fields'}${levels ? `, levels ${levels.join(', ')}` : ''}`);
-for (const issue of result.issues) {
-  console.log(`${issue.severity === 'error' ? 'FAIL' : 'WARN'} ${issue.file}: ${issue.reason}`);
-}
-console.log(`${result.ok ? 'PASS' : 'FAIL'}: ${result.issues.filter((issue) => issue.severity === 'error').length} error(s), ${result.issues.filter((issue) => issue.severity === 'warning').length} warning(s).`);
-console.log(`Not written yet: ${result.notWrittenYet.count} lesson(s).`);
-const sample = reviewSample(result);
-console.log(`Review sample: ${sample.length} lesson(s).`);
-for (const item of sample) {
-  console.log(`- ${item.field}/${item.slug} (${item.locale}, level ${item.level}, ${item.reason})`);
+  console.log(`Academy content check${field ? `: ${field}` : ': all fields'}${levels ? `, levels ${levels.join(', ')}` : ''}`);
+  for (const issue of result.issues) {
+    console.log(`${issue.severity === 'error' ? 'FAIL' : 'WARN'} ${issue.file}: ${issue.reason}`);
+  }
+  for (const error of pictureErrors) {
+    console.log(`FAIL pictures/${error}`);
+  }
+  const located = readAcademyLessonLocations(dir).filter(
+    (location) =>
+      (!field || location.field === field) && (!levels || levels.includes(location.level)),
+  );
+  const fieldSlugs = [...new Set(located.map((location) => location.field))];
+  if (field && fieldSlugs.length === 0) fieldSlugs.push(field);
+  for (const fieldSlug of fieldSlugs) {
+    const lessonBriefs = new Map<string, Map<string, string>>();
+    let slots = 0;
+    for (const location of located.filter((item) => item.field === fieldSlug)) {
+      const content = readEnglishLessonContent(lessonsRoot, location.field, location.outline.slug);
+      if (!content) continue;
+      const slotList = lessonPictureSlots(content);
+      slots += slotList.length;
+      lessonBriefs.set(
+        location.outline.slug,
+        new Map(slotList.map((slot) => [slot.slot, slot.brief])),
+      );
+    }
+    let made = 0;
+    let stale = 0;
+    for (const manifestFile of manifestFiles) {
+      if (manifestFile.field !== fieldSlug || !manifestFile.manifest) continue;
+      const briefs = lessonBriefs.get(manifestFile.lessonSlug);
+      if (!briefs) continue;
+      for (const entry of manifestFile.manifest.pictures) {
+        const brief = briefs.get(entry.slot);
+        if (brief === undefined) continue;
+        if (briefHash(brief) === entry.brief) made += 1;
+        else stale += 1;
+      }
+    }
+    console.log(`pictures: ${made} of ${slots} slots, ${stale} stale`);
+  }
+  const errorCount =
+    result.issues.filter((issue) => issue.severity === 'error').length +
+    pictureErrors.length;
+  const warningCount = result.issues.filter((issue) => issue.severity === 'warning').length;
+  console.log(`${result.ok && pictureErrors.length === 0 ? 'PASS' : 'FAIL'}: ${errorCount} error(s), ${warningCount} warning(s).`);
+  console.log(`Not written yet: ${result.notWrittenYet.count} lesson(s).`);
+  const sample = reviewSample(result);
+  console.log(`Review sample: ${sample.length} lesson(s).`);
+  for (const item of sample) {
+    console.log(`- ${item.field}/${item.slug} (${item.locale}, level ${item.level}, ${item.reason})`);
+  }
+  if (!result.ok || pictureErrors.length > 0) process.exitCode = 1;
 }
-if (!result.ok) process.exitCode = 1;
+
+main().catch((error: unknown) => {
+  process.stderr.write(
+    `Academy content check failed: ${error instanceof Error ? error.message : String(error)}\n`,
+  );
+  process.exitCode = 1;
+});
diff --git a/projects/sanad/product/scripts/academy/import-pictures.ts b/projects/sanad/product/scripts/academy/import-pictures.ts
new file mode 100644
index 0000000..83afce5
--- /dev/null
+++ b/projects/sanad/product/scripts/academy/import-pictures.ts
@@ -0,0 +1,151 @@
+import fs from 'node:fs';
+import * as nodeModule from 'node:module';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import { eq, sql } from 'drizzle-orm';
+
+export type ImportPicturesArgs = { adminEmail: string; limit: number | null };
+
+const USAGE =
+  'Usage: npx tsx scripts/academy/import-pictures.ts --admin <email> [--limit <n>]';
+
+export function parseImportPicturesArgs(argv: readonly string[]): ImportPicturesArgs {
+  let adminEmail: string | null = null;
+  let limit: number | null = null;
+  for (let index = 0; index < argv.length; index += 1) {
+    const argument = argv[index] ?? '';
+    if (!argument.startsWith('--')) {
+      throw new Error(`Unexpected argument "${argument}". ${USAGE}`);
+    }
+    const equal = argument.indexOf('=');
+    const name = equal >= 0 ? argument.slice(0, equal) : argument;
+    const inline = equal >= 0 ? argument.slice(equal + 1) : null;
+    const takeValue = (): string => {
+      if (inline !== null) return inline;
+      const next = argv[index + 1];
+      if (next === undefined) {
+        throw new Error(`Option ${name} needs a value. ${USAGE}`);
+      }
+      index += 1;
+      return next;
+    };
+    if (name === '--admin') {
+      const value = takeValue().trim();
+      if (!value) throw new Error(`--admin needs an email address. ${USAGE}`);
+      adminEmail = value;
+    } else if (name === '--limit') {
+      const raw = takeValue().trim();
+      const value = Number(raw);
+      if (!Number.isInteger(value) || value < 1) {
+        throw new Error(`Invalid --limit value "${raw}". Use a positive whole number.`);
+      }
+      limit = value;
+    } else if (name === '--help' || name === '-h') {
+      throw new Error(USAGE);
+    } else {
+      throw new Error(`Unknown option "${name}". ${USAGE}`);
+    }
+  }
+  if (!adminEmail) throw new Error(`--admin is required. ${USAGE}`);
+  return { adminEmail, limit };
+}
+
+function installServerOnlyHook(): void {
+  const registrar = nodeModule as unknown as {
+    registerHooks?: (hooks: {
+      resolve: (
+        specifier: string,
+        context: unknown,
+        nextResolve: (specifier: string, context: unknown) => unknown,
+      ) => unknown;
+    }) => void;
+  };
+  if (typeof registrar.registerHooks !== 'function') return;
+  registrar.registerHooks({
+    resolve(specifier, context, nextResolve) {
+      if (specifier === 'server-only') {
+        return { url: 'data:text/javascript,export%20{};', shortCircuit: true };
+      }
+      return nextResolve(specifier, context);
+    },
+  });
+}
+
+function loadLocalEnv(): void {
+  const envPath = path.join(process.cwd(), '.env');
+  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
+}
+
+export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
+  const args = parseImportPicturesArgs(argv);
+  loadLocalEnv();
+  installServerOnlyHook();
+  const [envModule, dbClient, schema, importModule] = await Promise.all([
+    import('../../src/lib/env'),
+    import('../../src/db/client'),
+    import('../../src/db/schema'),
+    import('../../src/modules/academy/picture-import'),
+  ]);
+  envModule.resetEnvForTests();
+  const db = await dbClient.getDb();
+  try {
+    const [found] = await db
+      .select({
+        id: schema.user.id,
+        email: schema.user.email,
+        role: schema.userProfiles.role,
+      })
+      .from(schema.user)
+      .leftJoin(
+        schema.userProfiles,
+        eq(schema.userProfiles.userId, schema.user.id),
+      )
+      .where(sql`lower(${schema.user.email}) = ${args.adminEmail.toLowerCase()}`)
+      .limit(1);
+    if (!found) {
+      process.stderr.write(`No user found with email "${args.adminEmail}".\n`);
+      process.exitCode = 1;
+      return;
+    }
+    if (found.role !== 'admin') {
+      process.stderr.write(
+        `User "${found.email}" is not an administrator, so pictures were not imported.\n`,
+      );
+      process.exitCode = 1;
+      return;
+    }
+    const result = await importModule.importLessonPictures(db, {
+      actorUserId: found.id,
+      ...(args.limit === null ? {} : { limit: args.limit }),
+    });
+    process.stdout.write(
+      `Imported ${result.imported} picture(s); ${result.alreadyImported} already imported, ` +
+        `${result.ownerEdited} owner-edited, ${result.stale} stale, ${result.failed.length} failed.\n`,
+    );
+    for (const failure of result.failed) {
+      process.stdout.write(`Failed ${failure.file}: ${failure.reason}\n`);
+    }
+    if (result.failed.length > 0) process.exitCode = 1;
+  } finally {
+    await dbClient.closeDb();
+  }
+}
+
+function isDirectExecution(): boolean {
+  const entry = process.argv[1];
+  if (!entry) return false;
+  const entryPath = path.resolve(entry);
+  const selfPath = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entryPath.toLowerCase() === selfPath.toLowerCase()
+    : entryPath === selfPath;
+}
+
+if (isDirectExecution()) {
+  main().catch((error: unknown) => {
+    process.stderr.write(
+      `Import pictures failed: ${error instanceof Error ? error.message : String(error)}\n`,
+    );
+    process.exitCode = 1;
+  });
+}
diff --git a/projects/sanad/product/scripts/academy/picture-queue.ts b/projects/sanad/product/scripts/academy/picture-queue.ts
new file mode 100644
index 0000000..2c84e74
--- /dev/null
+++ b/projects/sanad/product/scripts/academy/picture-queue.ts
@@ -0,0 +1,326 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import {
+  categoryLessons,
+} from '../../src/modules/academy/content-check-utils';
+import type { LessonLocation } from '../../src/modules/academy/content-check-types';
+import {
+  briefHash,
+  lessonPictureSlots,
+  pictureSafety,
+  picturesRoot,
+  readPictureManifests,
+  readPictureRedos,
+  type LessonPictureSlot,
+  type PictureSafety,
+} from '../../src/modules/academy/pictures';
+import {
+  coursesFileSchema,
+  lessonContentSchema,
+  type CoursesFile,
+  type LessonContent,
+} from '../../src/modules/academy/types';
+import { PRACTICAL_FIELDS } from '../../src/modules/academy/types-practicals';
+
+export type PictureQueueEntry = {
+  field: string;
+  lesson: string;
+  level: number;
+  slot: string;
+  file: string;
+  brief: string;
+  briefHash: string;
+  alt: string;
+  safety: PictureSafety;
+  context: string;
+  redo?: { reason: string; tries: 1 | 2 };
+};
+
+export type PictureQueueOutput = {
+  made: number;
+  slots: number;
+  queue: PictureQueueEntry[];
+};
+
+export type PictureQueueOptions = {
+  academyRoot: string;
+  picturesRoot: string;
+  limit: number;
+};
+
+export function readEffectiveCourses(academyRoot: string): CoursesFile {
+  const base = coursesFileSchema.parse(
+    JSON.parse(fs.readFileSync(path.join(academyRoot, 'courses.json'), 'utf8')),
+  );
+  const categories = new Map(base.categories.map((category) => [category.slug, category]));
+  const syllabusDir = path.join(academyRoot, 'syllabus');
+  if (fs.existsSync(syllabusDir)) {
+    const files = fs
+      .readdirSync(syllabusDir)
+      .filter((name) => name.endsWith('.json'))
+      .sort();
+    for (const name of files) {
+      const parsed = coursesFileSchema.parse(
+        JSON.parse(fs.readFileSync(path.join(syllabusDir, name), 'utf8')),
+      );
+      for (const category of parsed.categories) categories.set(category.slug, category);
+    }
+  }
+  return { version: base.version, categories: [...categories.values()] };
+}
+
+export function readAcademyLessonLocations(academyRoot: string): LessonLocation[] {
+  return readEffectiveCourses(academyRoot).categories.flatMap((category) =>
+    categoryLessons(category),
+  );
+}
+
+export function readEnglishLessonContent(
+  lessonsRoot: string,
+  field: string,
+  slug: string,
+): LessonContent | null {
+  const filePath = path.join(lessonsRoot, field, `${slug}.en.json`);
+  if (!fs.existsSync(filePath)) return null;
+  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(filePath, 'utf8')));
+}
+
+function fieldRank(field: string): number {
+  const index = (PRACTICAL_FIELDS as readonly string[]).indexOf(field);
+  return index === -1 ? PRACTICAL_FIELDS.length : index;
+}
+
+function compareFields(left: string, right: string): number {
+  const diff = fieldRank(left) - fieldRank(right);
+  return diff !== 0 ? diff : left.localeCompare(right);
+}
+
+function slotContext(slot: LessonPictureSlot): string {
+  const block = slot.block;
+  let text = '';
+  if (block.type === 'image') {
+    const heading = block.heading.trim();
+    const caption = block.caption.trim();
+    text = caption ? `${heading} — ${caption}` : heading;
+  } else if ((block.type === 'steps' || block.type === 'order') && slot.step !== null) {
+    text = (block.items[slot.step] ?? block.heading).trim();
+  }
+  return Array.from(text).slice(0, 300).join('').trimEnd();
+}
+
+type QueueLesson = {
+  location: LessonLocation;
+  content: LessonContent;
+  order: number;
+};
+
+function makeEntry(
+  lesson: QueueLesson,
+  slot: LessonPictureSlot,
+  redo?: { reason: string; tries: 1 | 2 },
+): PictureQueueEntry {
+  const brief = slot.brief.trim();
+  const entry: PictureQueueEntry = {
+    field: lesson.location.field,
+    lesson: lesson.location.outline.slug,
+    level: lesson.location.level,
+    slot: slot.slot,
+    file: `${slot.slot.replace(/:/g, '-')}.webp`,
+    brief,
+    briefHash: briefHash(slot.brief),
+    alt: slot.alt.trim(),
+    safety: pictureSafety(
+      {
+        field: lesson.location.field,
+        moduleTitle: lesson.location.moduleTitle,
+        content: lesson.content,
+      },
+      slot.slot,
+    ),
+    context: slotContext(slot),
+  };
+  if (redo) entry.redo = redo;
+  return entry;
+}
+
+export function buildPictureQueue(options: PictureQueueOptions): PictureQueueOutput {
+  const { academyRoot, picturesRoot: root, limit } = options;
+  if (!Number.isInteger(limit) || limit < 1) {
+    throw new Error('--limit must be a positive whole number.');
+  }
+  const academyRootDir = path.resolve(academyRoot);
+  const picturesDir = path.resolve(root);
+  const lessonsRoot = path.join(academyRootDir, 'lessons');
+  const locations = readAcademyLessonLocations(academyRootDir);
+  const lessonBySlug = new Map<string, QueueLesson>();
+  for (let index = 0; index < locations.length; index += 1) {
+    const location = locations[index]!;
+    const content = readEnglishLessonContent(lessonsRoot, location.field, location.outline.slug);
+    if (!content) continue;
+    lessonBySlug.set(location.outline.slug, { location, content, order: index });
+  }
+  const slotByLesson = new Map<string, Map<string, LessonPictureSlot>>();
+  let slotCount = 0;
+  for (const [slug, lesson] of lessonBySlug) {
+    const slots = lessonPictureSlots(lesson.content);
+    slotCount += slots.length;
+    slotByLesson.set(slug, new Map(slots.map((slot) => [slot.slot, slot])));
+  }
+  const manifests = readPictureManifests(picturesDir);
+  const manifestSlotsByLesson = new Map<string, Set<string>>();
+  let made = 0;
+  for (const manifest of manifests) {
+    if (!manifest.manifest) continue;
+    made += manifest.manifest.pictures.length;
+    const slots = manifestSlotsByLesson.get(manifest.lessonSlug) ?? new Set<string>();
+    for (const entry of manifest.manifest.pictures) slots.add(entry.slot);
+    manifestSlotsByLesson.set(manifest.lessonSlug, slots);
+  }
+  const redoRead = readPictureRedos(picturesDir);
+  if (redoRead.error) throw new Error(redoRead.error);
+  const queue: PictureQueueEntry[] = [];
+  const queuedKeys = new Set<string>();
+  const suppressedKeys = new Set<string>();
+  for (const redo of redoRead.entries) {
+    const key = `${redo.lesson}:${redo.slot}`;
+    if (redo.tries === 2) {
+      suppressedKeys.add(key);
+      continue;
+    }
+    const lesson = lessonBySlug.get(redo.lesson);
+    const slot = slotByLesson.get(redo.lesson)?.get(redo.slot);
+    if (!lesson || !slot) continue;
+    const currentHash = briefHash(slot.brief);
+    const matches =
+      redo.brief.trim() === currentHash || briefHash(redo.brief) === currentHash;
+    if (!matches) continue;
+    if (queuedKeys.has(key)) continue;
+    if (queue.length >= limit) continue;
+    queuedKeys.add(key);
+    queue.push(makeEntry(lesson, slot, { reason: redo.reason, tries: 1 }));
+  }
+  const fieldGroups = new Map<string, QueueLesson[]>();
+  for (const lesson of lessonBySlug.values()) {
+    const list = fieldGroups.get(lesson.location.field) ?? [];
+    list.push(lesson);
+    fieldGroups.set(lesson.location.field, list);
+  }
+  const orderedFields = [...fieldGroups.keys()].sort(compareFields);
+  let stopped = false;
+  for (const field of orderedFields) {
+    const fieldLessons = [...(fieldGroups.get(field) ?? [])].sort(
+      (left, right) => left.location.level - right.location.level || left.order - right.order,
+    );
+    for (const lesson of fieldLessons) {
+      const slug = lesson.location.outline.slug;
+      const manifestSlots = manifestSlotsByLesson.get(slug) ?? new Set<string>();
+      const batch: PictureQueueEntry[] = [];
+      for (const slot of lessonPictureSlots(lesson.content)) {
+        const key = `${slug}:${slot.slot}`;
+        if (suppressedKeys.has(key) || queuedKeys.has(key) || manifestSlots.has(slot.slot)) {
+          continue;
+        }
+        batch.push(makeEntry(lesson, slot));
+      }
+      if (batch.length === 0) continue;
+      if (queue.length === 0) {
+        queue.push(...batch);
+        if (batch.length >= limit) {
+          stopped = true;
+          break;
+        }
+      } else if (queue.length + batch.length > limit) {
+        stopped = true;
+        break;
+      } else {
+        queue.push(...batch);
+        if (queue.length >= limit) {
+          stopped = true;
+          break;
+        }
+      }
+    }
+    if (stopped) break;
+  }
+  return { made, slots: slotCount, queue };
+}
+
+export type QueueArgs = { limit: number; out: string | null };
+
+export function parseQueueArgs(argv: readonly string[]): QueueArgs {
+  let limit: number | null = null;
+  let out: string | null = null;
+  const usage = 'Usage: npx tsx scripts/academy/picture-queue.ts --limit <n> [--out <file>]';
+  for (let index = 0; index < argv.length; index += 1) {
+    const argument = argv[index] ?? '';
+    if (!argument.startsWith('--')) throw new Error(`Unexpected argument "${argument}". ${usage}`);
+    const equal = argument.indexOf('=');
+    const name = equal >= 0 ? argument.slice(0, equal) : argument;
+    const inline = equal >= 0 ? argument.slice(equal + 1) : null;
+    const takeValue = (): string => {
+      if (inline !== null) return inline;
+      const next = argv[index + 1];
+      if (next === undefined) throw new Error(`Option ${name} needs a value. ${usage}`);
+      index += 1;
+      return next;
+    };
+    if (name === '--limit') {
+      const raw = takeValue().trim();
+      const value = Number(raw);
+      if (!Number.isInteger(value) || value < 1) {
+        throw new Error(`Invalid --limit value "${raw}". Use a positive whole number.`);
+      }
+      limit = value;
+    } else if (name === '--out') {
+      const value = takeValue().trim();
+      if (!value) throw new Error('Option --out needs a file path.');
+      out = value;
+    } else if (name === '--help' || name === '-h') {
+      throw new Error(usage);
+    } else {
+      throw new Error(`Unknown option "${name}". ${usage}`);
+    }
+  }
+  if (limit === null) throw new Error(`--limit is required. ${usage}`);
+  return { limit, out };
+}
+
+function isDirectExecution(): boolean {
+  const entry = process.argv[1];
+  if (!entry) return false;
+  const entryPath = path.resolve(entry);
+  const selfPath = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entryPath.toLowerCase() === selfPath.toLowerCase()
+    : entryPath === selfPath;
+}
+
+export function main(argv: readonly string[] = process.argv.slice(2)): PictureQueueOutput {
+  const args = parseQueueArgs(argv);
+  const output = buildPictureQueue({
+    academyRoot: path.join(process.cwd(), 'content', 'academy'),
+    picturesRoot: picturesRoot(),
+    limit: args.limit,
+  });
+  const text = `${JSON.stringify(output, null, 2)}\n`;
+  if (args.out) {
+    const outPath = path.resolve(args.out);
+    fs.mkdirSync(path.dirname(outPath), { recursive: true });
+    fs.writeFileSync(outPath, text, 'utf8');
+  } else {
+    process.stdout.write(text);
+  }
+  return output;
+}
+
+if (isDirectExecution()) {
+  try {
+    main();
+  } catch (error) {
+    process.stderr.write(
+      `Picture queue failed: ${error instanceof Error ? error.message : String(error)}\n`,
+    );
+    process.exitCode = 1;
+  }
+}
diff --git a/projects/sanad/product/scripts/academy/picture-sheets.ts b/projects/sanad/product/scripts/academy/picture-sheets.ts
new file mode 100644
index 0000000..952d181
--- /dev/null
+++ b/projects/sanad/product/scripts/academy/picture-sheets.ts
@@ -0,0 +1,371 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import sharp, { type OverlayOptions } from 'sharp';
+import type { LessonLocation } from '../../src/modules/academy/content-check-types';
+import {
+  lessonPictureSlots,
+  pictureManifestSchema,
+  pictureSafety,
+  picturesRoot,
+  readPictureManifests,
+  type PictureManifest,
+  type PictureSafety,
+} from '../../src/modules/academy/pictures';
+import {
+  readAcademyLessonLocations,
+  readEnglishLessonContent,
+} from './picture-queue';
+
+const SHEET_WIDTH = 1568;
+const MARGIN = 16;
+const TILE_WIDTH = 384;
+const TILE_HEIGHT = 288;
+const CAPTION_HEIGHT = 104;
+const ROW_HEIGHT = TILE_HEIGHT + CAPTION_HEIGHT;
+const ROWS = 3;
+const PER_SHEET = 12;
+const SHEET_HEIGHT = MARGIN * 2 + ROWS * ROW_HEIGHT;
+
+type ManifestSource = {
+  field: string;
+  lessonSlug: string;
+  directory: string;
+  manifest: PictureManifest;
+};
+
+type SheetPicture = {
+  field: string;
+  lesson: string;
+  slot: string;
+  file: string;
+  filePath: string;
+  brief: string;
+  safety: PictureSafety;
+};
+
+function escapeXml(value: string): string {
+  return value
+    .replace(/&/g, '&amp;')
+    .replace(/</g, '&lt;')
+    .replace(/>/g, '&gt;')
+    .replace(/"/g, '&quot;')
+    .replace(/'/g, '&apos;');
+}
+
+function wrapText(text: string, maxChars: number, maxLines: number): string[] {
+  const normalized = text.trim().replace(/\s+/g, ' ');
+  const words = normalized.split(' ').filter(Boolean);
+  const lines: string[] = [];
+  let current = '';
+  let consumed = 0;
+  for (let index = 0; index < words.length; index += 1) {
+    const word = words[index]!;
+    const candidate = current ? `${current} ${word}` : word;
+    if (candidate.length <= maxChars) {
+      current = candidate;
+      consumed += 1;
+      continue;
+    }
+    if (current) {
+      lines.push(current);
+      current = '';
+      if (lines.length >= maxLines) break;
+    }
+    if (word.length > maxChars) {
+      let rest = word;
+      while (rest.length > maxChars && lines.length < maxLines) {
+        lines.push(rest.slice(0, maxChars));
+        rest = rest.slice(maxChars);
+      }
+      current = rest;
+      if (lines.length >= maxLines) break;
+    } else {
+      current = word;
+    }
+    consumed += 1;
+  }
+  if (current && lines.length < maxLines) lines.push(current);
+  if (lines.length > maxLines) lines.length = maxLines;
+  const truncated = consumed < words.length || lines.join(' ').length < normalized.length;
+  if (truncated && lines.length > 0) {
+    const lastIndex = lines.length - 1;
+    const last = lines[lastIndex] ?? '';
+    lines[lastIndex] = `${last.slice(0, Math.max(0, maxChars - 1))}…`;
+  }
+  return lines;
+}
+
+function captionSvg(pictures: SheetPicture[]): string {
+  const parts: string[] = [
+    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_WIDTH}" height="${SHEET_HEIGHT}" viewBox="0 0 ${SHEET_WIDTH} ${SHEET_HEIGHT}">`,
+  ];
+  pictures.forEach((picture, index) => {
+    const col = index % 4;
+    const row = Math.floor(index / 4);
+    const x = MARGIN + col * TILE_WIDTH;
+    const imageY = MARGIN + row * ROW_HEIGHT;
+    const captionY = imageY + TILE_HEIGHT;
+    parts.push(
+      `<rect x="${x}" y="${captionY}" width="${TILE_WIDTH}" height="${CAPTION_HEIGHT}" fill="#FFFFFF" stroke="#D5DEE2" stroke-width="1"/>`,
+    );
+    const lines = wrapText(picture.brief, 52, 3);
+    parts.push(
+      `<text x="${x + 12}" y="${captionY + 18}" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="600" fill="#0B5563">${escapeXml(picture.lesson)}</text>`,
+      `<text x="${x + 12}" y="${captionY + 34}" font-family="IBM Plex Mono, monospace" font-size="10" fill="#52616B">${escapeXml(picture.slot)} · ${escapeXml(picture.file)}</text>`,
+    );
+    lines.forEach((line, lineIndex) => {
+      parts.push(
+        `<text x="${x + 12}" y="${captionY + 53 + lineIndex * 15}" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#14212B">${escapeXml(line)}</text>`,
+      );
+    });
+  });
+  parts.push('</svg>');
+  return parts.join('');
+}
+
+function loadManifestSources(
+  files: string[] | null,
+  all: boolean,
+): ManifestSource[] {
+  if (all) {
+    const sources: ManifestSource[] = [];
+    for (const file of readPictureManifests(picturesRoot())) {
+      if (!file.manifest) {
+        throw new Error(
+          `Could not read ${file.manifestPath}: ${file.error ?? 'Invalid manifest.'}`,
+        );
+      }
+      sources.push({
+        field: file.field,
+        lessonSlug: file.lessonSlug,
+        directory: file.directory,
+        manifest: file.manifest,
+      });
+    }
+    return sources;
+  }
+  const sources: ManifestSource[] = [];
+  for (const rawPath of files ?? []) {
+    const filePath = path.resolve(rawPath);
+    const parsed = pictureManifestSchema.parse(
+      JSON.parse(fs.readFileSync(filePath, 'utf8')),
+    );
+    const directory = path.dirname(filePath);
+    const folderLesson = path.basename(directory);
+    const field = path.basename(path.dirname(directory));
+    sources.push({
+      field,
+      lessonSlug: parsed.lesson || folderLesson,
+      directory,
+      manifest: parsed,
+    });
+  }
+  return sources;
+}
+
+function buildSheetPictures(
+  sources: ManifestSource[],
+  locations: Map<string, LessonLocation>,
+  lessonsRoot: string,
+): SheetPicture[] {
+  const pictures: SheetPicture[] = [];
+  for (const source of sources) {
+    const location = locations.get(source.lessonSlug);
+    const field = location?.field ?? source.field;
+    let content = null;
+    try {
+      content = readEnglishLessonContent(lessonsRoot, field, source.lessonSlug);
+    } catch (error) {
+      process.stderr.write(
+        `Could not read lesson ${source.lessonSlug}: ${error instanceof Error ? error.message : String(error)}\n`,
+      );
+    }
+    const slotInfo = new Map(
+      (content ? lessonPictureSlots(content) : []).map((slot) => [slot.slot, slot]),
+    );
+    for (const entry of source.manifest.pictures) {
+      const info = slotInfo.get(entry.slot);
+      pictures.push({
+        field,
+        lesson: source.lessonSlug,
+        slot: entry.slot,
+        file: entry.file,
+        filePath: path.join(source.directory, entry.file),
+        brief: info?.brief.trim() ?? '(English brief not found)',
+        safety: pictureSafety(
+          {
+            field,
+            moduleTitle: location?.moduleTitle ?? null,
+            content,
+          },
+          entry.slot,
+        ),
+      });
+    }
+  }
+  return pictures;
+}
+
+async function writeSheets(
+  outDir: string,
+  pictures: SheetPicture[],
+): Promise<{ indexLines: string[]; safetyLines: string[]; sheetCount: number }> {
+  fs.mkdirSync(outDir, { recursive: true });
+  const indexLines = ['# Lesson picture contact sheets', ''];
+  const safetyLines = ['# Pictures to review at full size', ''];
+  const chunks: SheetPicture[][] = [];
+  for (let start = 0; start < pictures.length; start += PER_SHEET) {
+    chunks.push(pictures.slice(start, start + PER_SHEET));
+  }
+  for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex += 1) {
+    const chunk = chunks[chunkIndex]!;
+    const sheetName = `sheet-${String(chunkIndex + 1).padStart(2, '0')}.webp`;
+    const composites: OverlayOptions[] = [];
+    for (let tile = 0; tile < chunk.length; tile += 1) {
+      const picture = chunk[tile]!;
+      const col = tile % 4;
+      const row = Math.floor(tile / 4);
+      const resized = await sharp(picture.filePath)
+        .resize(TILE_WIDTH, TILE_HEIGHT, { fit: 'cover' })
+        .png()
+        .toBuffer();
+      composites.push({
+        input: resized,
+        left: MARGIN + col * TILE_WIDTH,
+        top: MARGIN + row * ROW_HEIGHT,
+      });
+    }
+    composites.push({
+      input: Buffer.from(captionSvg(chunk), 'utf8'),
+      left: 0,
+      top: 0,
+    });
+    await sharp({
+      create: {
+        width: SHEET_WIDTH,
+        height: SHEET_HEIGHT,
+        channels: 3,
+        background: { r: 244, g: 247, b: 248 },
+      },
+    })
+      .composite(composites)
+      .webp({ quality: 82 })
+      .toFile(path.join(outDir, sheetName));
+    indexLines.push(`## ${sheetName}`, '');
+    for (const picture of chunk) {
+      indexLines.push(
+        `- ${picture.field} / ${picture.lesson} — ${picture.slot} (${picture.file})`,
+        `  Brief: ${picture.brief}`,
+      );
+      if (picture.safety !== 'normal') {
+        safetyLines.push(
+          `- [${picture.safety}] ${picture.field} / ${picture.lesson} — ${picture.slot} (${picture.file}, in ${sheetName})`,
+          `  Brief: ${picture.brief}`,
+        );
+      }
+    }
+    indexLines.push('');
+  }
+  if (chunks.length === 0) indexLines.push('No pictures were found.', '');
+  if (safetyLines.length === 2) safetyLines.push('No pictures need a full-size safety review.', '');
+  fs.writeFileSync(path.join(outDir, 'index.md'), `${indexLines.join('\n')}\n`, 'utf8');
+  fs.writeFileSync(path.join(outDir, 'safety.md'), `${safetyLines.join('\n')}\n`, 'utf8');
+  return { indexLines, safetyLines, sheetCount: chunks.length };
+}
+
+export type SheetArgs = { out: string; files: string[] | null; all: boolean };
+
+export function parseSheetArgs(argv: readonly string[]): SheetArgs {
+  const usage =
+    'Usage: npx tsx scripts/academy/picture-sheets.ts --out <folder> [--files <pictures.json ...> | --all]';
+  let out: string | null = null;
+  let all = false;
+  const files: string[] = [];
+  let sawFiles = false;
+  for (let index = 0; index < argv.length; index += 1) {
+    const argument = argv[index] ?? '';
+    if (!argument.startsWith('--')) throw new Error(`Unexpected argument "${argument}". ${usage}`);
+    const equal = argument.indexOf('=');
+    const name = equal >= 0 ? argument.slice(0, equal) : argument;
+    const inline = equal >= 0 ? argument.slice(equal + 1) : null;
+    const takeValue = (): string => {
+      if (inline !== null) return inline;
+      const next = argv[index + 1];
+      if (next === undefined) throw new Error(`Option ${name} needs a value. ${usage}`);
+      index += 1;
+      return next;
+    };
+    if (name === '--out') {
+      out = takeValue().trim();
+    } else if (name === '--all') {
+      all = true;
+    } else if (name === '--files') {
+      sawFiles = true;
+      if (inline !== null) {
+        for (const part of inline.split(',')) if (part.trim()) files.push(part.trim());
+        continue;
+      }
+      let found = 0;
+      while (index + 1 < argv.length && !(argv[index + 1] ?? '').startsWith('--')) {
+        const value = (argv[index + 1] ?? '').trim();
+        index += 1;
+        if (!value) continue;
+        found += 1;
+        for (const part of value.split(',')) if (part.trim()) files.push(part.trim());
+      }
+      if (found === 0) throw new Error(`Option --files needs at least one path. ${usage}`);
+    } else if (name === '--help' || name === '-h') {
+      throw new Error(usage);
+    } else {
+      throw new Error(`Unknown option "${name}". ${usage}`);
+    }
+  }
+  if (!out) throw new Error(`--out is required. ${usage}`);
+  if (all && sawFiles) throw new Error(`Use either --files or --all, not both. ${usage}`);
+  if (!all && files.length === 0) throw new Error(`Use --files or --all. ${usage}`);
+  return { out, files: sawFiles ? files : null, all };
+}
+
+export async function runPictureSheets(options: {
+  out: string;
+  files: string[] | null;
+  all: boolean;
+  academyRoot?: string;
+}): Promise<{ sheetCount: number }> {
+  const academyRoot = options.academyRoot ?? path.join(process.cwd(), 'content', 'academy');
+  const lessonsRoot = path.join(academyRoot, 'lessons');
+  const locations = new Map(
+    readAcademyLessonLocations(academyRoot).map((location) => [
+      location.outline.slug,
+      location,
+    ]),
+  );
+  const sources = loadManifestSources(options.files, options.all);
+  const pictures = buildSheetPictures(sources, locations, lessonsRoot);
+  const written = await writeSheets(path.resolve(options.out), pictures);
+  return { sheetCount: written.sheetCount };
+}
+
+function isDirectExecution(): boolean {
+  const entry = process.argv[1];
+  if (!entry) return false;
+  const entryPath = path.resolve(entry);
+  const selfPath = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entryPath.toLowerCase() === selfPath.toLowerCase()
+    : entryPath === selfPath;
+}
+
+if (isDirectExecution()) {
+  runPictureSheets(parseSheetArgs(process.argv.slice(2)))
+    .then((result) => {
+      process.stdout.write(`Wrote ${result.sheetCount} picture sheet(s).\n`);
+    })
+    .catch((error: unknown) => {
+      process.stderr.write(
+        `Picture sheets failed: ${error instanceof Error ? error.message : String(error)}\n`,
+      );
+      process.exitCode = 1;
+    });
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
index 89e2b01..5fc0419 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
@@ -3,7 +3,10 @@ import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import { ImagePlus } from 'lucide-react';
 import { Button, PageHeader, Select } from '@/components/ui';
+import { getDb } from '@/db/client';
 import { routing } from '@/i18n/routing';
+import { getLatestPictureImportJob } from '@/modules/academy/jobs';
+import { countReadyPictures } from '@/modules/academy/picture-import';
 import {
   PicturesWantedClient,
   type PicturesWantedData,
@@ -52,11 +55,20 @@ export default async function LessonPicturesPage({
   const field = firstParam(query.field)?.trim() || undefined;
   const page = parsePage(firstParam(query.page));
   const t = await getTranslations('lessonEditor');
-  const result = await listMissingPictures({
-    locale: pageLocale,
-    field: field ?? null,
-    page,
-  });
+  const db = await getDb();
+  const [result, readyCount, latestJob] = await Promise.all([
+    listMissingPictures({
+      locale: pageLocale,
+      field: field ?? null,
+      page,
+    }),
+    countReadyPictures(db),
+    getLatestPictureImportJob(db),
+  ]);
+  const activeJob =
+    latestJob && (latestJob.status === 'queued' || latestJob.status === 'running')
+      ? latestJob
+      : null;
   const initial: PicturesWantedData = {
     items: result.items,
     totalPictures: result.totalPictures,
@@ -102,7 +114,11 @@ export default async function LessonPicturesPage({
           <span>{t('picturesWanted.applyFilter')}</span>
         </Button>
       </form>
-      <PicturesWantedClient initial={initial} locale={pageLocale} />
+      <PicturesWantedClient
+        initial={initial}
+        importState={{ ready: readyCount, job: activeJob }}
+        locale={pageLocale}
+      />
     </div>
   );
 }
diff --git a/projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts b/projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts
new file mode 100644
index 0000000..55394d8
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts
@@ -0,0 +1,22 @@
+import { getDb } from '@/db/client';
+import {
+  enqueuePictureImportJob,
+  getLatestPictureImportJob,
+} from '@/modules/academy/jobs';
+import { countReadyPictures } from '@/modules/academy/picture-import';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute({ auth: 'admin' }, async () => {
+  const db = await getDb();
+  const [ready, job] = await Promise.all([
+    countReadyPictures(db),
+    getLatestPictureImportJob(db),
+  ]);
+  return { ready, job };
+});
+
+export const POST = apiRoute({ auth: 'admin' }, async ({ user }) => {
+  const db = await getDb();
+  const jobId = await enqueuePictureImportJob(db, user.id);
+  return { jobId };
+});
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 8242427..80f56e7 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -68,6 +68,7 @@ export {
   courseTests,
   courses,
   lessonContents,
+  lessonPictureFiles,
   lessonProgress,
   lessons,
   practicalSubmissions,
diff --git a/projects/sanad/product/src/db/schema/learning.ts b/projects/sanad/product/src/db/schema/learning.ts
index 9764397..3165a4d 100644
--- a/projects/sanad/product/src/db/schema/learning.ts
+++ b/projects/sanad/product/src/db/schema/learning.ts
@@ -10,7 +10,7 @@ import {
   uniqueIndex,
 } from 'drizzle-orm/pg-core';
 import { user } from './accounts';
-import { categories } from './shared';
+import { categories, uploads } from './shared';
 import type { LocaleCode, LocalizedText, TrustLevel } from './types';
 
 export const courses = pgTable(
@@ -103,6 +103,20 @@ export const lessonContents = pgTable(
   ],
 );
 
+export const lessonPictureFiles = pgTable(
+  'lesson_picture_files',
+  {
+    fileSha256: text('file_sha256').primaryKey(),
+    uploadId: text('upload_id').notNull().references(() => uploads.id, { onDelete: 'cascade' }),
+    lessonSlug: text('lesson_slug').notNull(),
+    slot: text('slot').notNull(),
+    briefHash: text('brief_hash').notNull(),
+    importedBy: text('imported_by').references(() => user.id, { onDelete: 'set null' }),
+    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
+  },
+  (t) => [index('lesson_picture_files_lesson_brief_idx').on(t.lessonSlug, t.briefHash)],
+);
+
 export type CourseTestRow = typeof courseTests.$inferSelect;
 
 export const courseTests = pgTable(
diff --git a/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
index 2f12f40..77984f6 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
@@ -3,12 +3,13 @@
 /* eslint-disable @next/next/no-img-element */
 // Lesson pictures are served from the authenticated /api/uploads routes.
 
-import { useEffect, useId, useState } from 'react';
-import { X } from 'lucide-react';
+import { useCallback, useEffect, useRef, useState } from 'react';
+import { ZoomIn } from 'lucide-react';
 import { useTranslations } from 'next-intl';
-import { IconButton } from '@/components/ui';
 import { cn } from '@/lib/cn';
-import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
+import { PhotoViewer } from '@/modules/uploads/components/PhotoViewer';
+import { getUploadThumbUrl } from '@/modules/uploads/types';
+import { lessonPictureViewerImage } from '../lesson-picture-viewer';
 import type { Picture, PictureCredit } from '../types';
 
 export type LessonPictureProps = {
@@ -27,6 +28,15 @@ const CREDIT_KEYS: Record<
   drawing: 'pictureCreditDrawing',
 };
 
+const HISTORY_MARKER_KEY = '__sanadLessonPictureViewer';
+
+function nextMarker(): string {
+  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
+    return crypto.randomUUID();
+  }
+  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
+}
+
 export function LessonPicture({
   picture,
   caption,
@@ -35,25 +45,74 @@ export function LessonPicture({
 }: LessonPictureProps) {
   const t = useTranslations('academy.lesson');
   const [open, setOpen] = useState(false);
-  const titleId = useId();
+  const buttonRef = useRef<HTMLButtonElement | null>(null);
+  const markerRef = useRef<string | null>(null);
+  const wasOpenRef = useRef(false);
 
-  useEffect(() => {
-    if (!open) {
-      return;
+  const uploadId = typeof picture.uploadId === 'string' ? picture.uploadId.trim() : '';
+  const creditLabel = picture.credit ? t(CREDIT_KEYS[picture.credit]) : null;
+  const viewerImage = lessonPictureViewerImage(picture, caption, creditLabel);
+
+  const handleOpen = useCallback(() => {
+    if (!uploadId) return;
+    const marker = nextMarker();
+    markerRef.current = marker;
+    if (typeof window !== 'undefined') {
+      const current = window.history.state;
+      const base =
+        current && typeof current === 'object'
+          ? (current as Record<string, unknown>)
+          : {};
+      window.history.pushState({ ...base, [HISTORY_MARKER_KEY]: marker }, '');
+    }
+    setOpen(true);
+  }, [uploadId]);
+
+  const handleClose = useCallback(() => {
+    const marker = markerRef.current;
+    markerRef.current = null;
+    setOpen(false);
+    if (marker && typeof window !== 'undefined') {
+      const state = window.history.state as Record<string, unknown> | null;
+      if (state && state[HISTORY_MARKER_KEY] === marker) {
+        window.history.back();
+      }
     }
-    const handleKeyDown = (event: KeyboardEvent) => {
-      if (event.key === 'Escape') {
-        event.preventDefault();
+  }, []);
+
+  useEffect(() => {
+    if (!open) return;
+    const handlePopState = (event: PopStateEvent) => {
+      const marker = markerRef.current;
+      if (!marker) return;
+      const state =
+        event.state && typeof event.state === 'object'
+          ? (event.state as Record<string, unknown>)
+          : null;
+      if (!state || state[HISTORY_MARKER_KEY] !== marker) {
+        markerRef.current = null;
         setOpen(false);
       }
     };
-    window.addEventListener('keydown', handleKeyDown);
-    return () => {
-      window.removeEventListener('keydown', handleKeyDown);
-    };
+    window.addEventListener('popstate', handlePopState);
+    return () => window.removeEventListener('popstate', handlePopState);
+  }, [open]);
+
+  useEffect(() => {
+    if (open) {
+      wasOpenRef.current = true;
+      return;
+    }
+    if (!wasOpenRef.current) return;
+    wasOpenRef.current = false;
+    const focusButton = () => buttonRef.current?.focus();
+    focusButton();
+    if (typeof window === 'undefined') return;
+    const frame = window.requestAnimationFrame(focusButton);
+    return () => window.cancelAnimationFrame(frame);
   }, [open]);
 
-  if (!picture.uploadId) {
+  if (!uploadId) {
     if (!isAdmin) {
       return null;
     }
@@ -71,10 +130,7 @@ export function LessonPicture({
     );
   }
 
-  const uploadId = picture.uploadId;
   const thumbUrl = getUploadThumbUrl(uploadId);
-  const fullUrl = getUploadUrl(uploadId);
-  const creditLabel = picture.credit ? t(CREDIT_KEYS[picture.credit]) : null;
   const hasCaption = Boolean(caption && caption.trim().length > 0);
 
   return (
@@ -83,10 +139,11 @@ export function LessonPicture({
       className={cn('flex flex-col gap-2', className)}
     >
       <button
+        ref={buttonRef}
         type="button"
         aria-label={t('pictureOpen')}
-        onClick={() => setOpen(true)}
-        className="group block w-full overflow-hidden rounded-card border border-line bg-page text-start focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
+        onClick={handleOpen}
+        className="group relative block w-full overflow-hidden rounded-card border border-line bg-page text-start focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
       >
         <span className="block aspect-[4/3] w-full overflow-hidden">
           <img
@@ -96,6 +153,12 @@ export function LessonPicture({
             className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.01]"
           />
         </span>
+        <span
+          aria-hidden="true"
+          className="pointer-events-none absolute end-2 bottom-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/95 text-ink shadow-[var(--shadow-float)]"
+        >
+          <ZoomIn aria-hidden="true" className="h-4 w-4" />
+        </span>
       </button>
 
       {hasCaption ? (
@@ -110,45 +173,36 @@ export function LessonPicture({
         </span>
       ) : null}
 
-      {open ? (
-        <div
-          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
-          onClick={(event) => {
-            if (event.target === event.currentTarget) {
-              setOpen(false);
-            }
-          }}
-        >
-          <div
-            role="dialog"
-            aria-modal="true"
-            aria-labelledby={titleId}
-            className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]"
-          >
-            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
-              <h2
-                id={titleId}
-                className="min-w-0 flex-1 truncate text-base font-semibold text-ink"
-              >
-                {hasCaption ? caption : t('pictureDialogLabel')}
-              </h2>
-              <IconButton
-                label={t('pictureClose')}
-                variant="quiet"
-                onClick={() => setOpen(false)}
-              >
-                <X className="h-5 w-5" />
-              </IconButton>
-            </div>
-            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-page p-3">
-              <img
-                src={fullUrl}
-                alt={picture.alt}
-                className="block max-h-[75dvh] max-w-full object-contain"
-              />
-            </div>
-          </div>
-        </div>
+      {open && viewerImage ? (
+        <PhotoViewer
+          open
+          onClose={handleClose}
+          images={[viewerImage]}
+          overlay={
+            hasCaption || creditLabel ? (
+              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-card/90 px-3 py-2 text-start">
+                {hasCaption ? (
+                  <p
+                    data-testid="lesson-picture-viewer-caption"
+                    className="text-sm text-ink"
+                    dir="auto"
+                  >
+                    {caption}
+                  </p>
+                ) : null}
+                {creditLabel ? (
+                  <p
+                    data-testid="lesson-picture-viewer-credit"
+                    className="text-xs font-medium text-muted"
+                    dir="auto"
+                  >
+                    {creditLabel}
+                  </p>
+                ) : null}
+              </div>
+            ) : undefined
+          }
+        />
       ) : null}
     </figure>
   );
diff --git a/projects/sanad/product/src/modules/academy/jobs.ts b/projects/sanad/product/src/modules/academy/jobs.ts
index cb0ff5c..c47b37c 100644
--- a/projects/sanad/product/src/modules/academy/jobs.ts
+++ b/projects/sanad/product/src/modules/academy/jobs.ts
@@ -1 +1,202 @@
-export {};
+import 'server-only';
+import { and, desc, eq, inArray } from 'drizzle-orm';
+import { z } from 'zod';
+import { getDb, type Db } from '@/db/client';
+import { jobs, type JobStatus } from '@/db/schema';
+import { isAppError } from '@/lib/errors';
+import { audit } from '@/server/audit';
+import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
+import {
+  IMPORT_PICTURES_JOB_TYPE,
+  countReadyPictures,
+  importLessonPictures,
+  type ImportLessonPicturesResult,
+} from './picture-import';
+
+export type PictureImportJobState = {
+  id: string;
+  type: string;
+  status: JobStatus;
+  progress: number;
+  stageKey: string | null;
+  result: ImportLessonPicturesResult | null;
+  errorCode: string | null;
+  done: number;
+  total: number | null;
+};
+
+const importPicturesJobPayloadSchema = z
+  .object({
+    limit: z.number().int().min(1).max(1000).optional(),
+    total: z.number().int().min(0).optional(),
+  })
+  .strict();
+
+export type ImportPicturesJobPayload = z.infer<typeof importPicturesJobPayloadSchema>;
+
+export function registerAcademyJobs(): void {
+  registerJob(
+    IMPORT_PICTURES_JOB_TYPE,
+    importPicturesJobPayloadSchema,
+    (payload, handle) => runImportPicturesJob(payload, handle),
+  );
+}
+
+registerAcademyJobs();
+
+export async function runImportPicturesJob(
+  payload: ImportPicturesJobPayload,
+  handle: JobHandle,
+  dbOverride?: Db,
+): Promise<ImportLessonPicturesResult> {
+  const db = dbOverride ?? (await getDb());
+  const totalReady = await countReadyPictures(db);
+  const limit = payload.limit ?? 200;
+  const combined: ImportLessonPicturesResult = {
+    imported: 0,
+    alreadyImported: 0,
+    ownerEdited: 0,
+    stale: 0,
+    failed: [],
+  };
+  const failedKeys = new Set<string>();
+  const handledKeys = new Set<string>();
+  const appendFailure = (failure: { file: string; reason: string }) => {
+    const key = `${failure.file}\u0000${failure.reason}`;
+    if (failedKeys.has(key)) return;
+    failedKeys.add(key);
+    combined.failed.push(failure);
+  };
+  let processed = 0;
+  for (let round = 0; round < 1000; round += 1) {
+    const result = await importLessonPictures(db, {
+      actorUserId: handle.userId,
+      limit,
+      handledKeys,
+      onProgress: async (importedSoFar) => {
+        const done = processed + importedSoFar;
+        const percent =
+          totalReady > 0
+            ? Math.min(99, Math.round((done / totalReady) * 100))
+            : 0;
+        await handle.setProgress(percent, 'pictures');
+      },
+    });
+    combined.imported += result.imported;
+    combined.alreadyImported += result.alreadyImported;
+    combined.ownerEdited += result.ownerEdited;
+    combined.stale += result.stale;
+    for (const failure of result.failed) appendFailure(failure);
+    processed += result.imported;
+    if (result.imported === 0) break;
+    if ((await countReadyPictures(db)) === 0) break;
+  }
+  await handle.setProgress(100, 'pictures');
+  await audit(
+    {
+      actorId: handle.userId,
+      action: 'lesson.pictures_import',
+      target: 'lesson-pictures',
+      data: {
+        imported: combined.imported,
+        alreadyImported: combined.alreadyImported,
+        ownerEdited: combined.ownerEdited,
+        stale: combined.stale,
+        failed: combined.failed.length,
+      },
+    },
+    db,
+  );
+  return combined;
+}
+
+async function findActivePictureImportJob(db: Db): Promise<string | null> {
+  const [active] = await db
+    .select({ id: jobs.id })
+    .from(jobs)
+    .where(
+      and(
+        eq(jobs.type, IMPORT_PICTURES_JOB_TYPE),
+        eq(jobs.dedupeKey, IMPORT_PICTURES_JOB_TYPE),
+        inArray(jobs.status, ['queued', 'running']),
+      ),
+    )
+    .orderBy(desc(jobs.createdAt))
+    .limit(1);
+  return active?.id ?? null;
+}
+
+export async function enqueuePictureImportJob(
+  db: Db,
+  userId: string,
+): Promise<string> {
+  registerAcademyJobs();
+  const active = await findActivePictureImportJob(db);
+  if (active) return active;
+  const total = await countReadyPictures(db);
+  try {
+    return await enqueueJob(
+      IMPORT_PICTURES_JOB_TYPE,
+      userId,
+      { total },
+      { dedupeKey: IMPORT_PICTURES_JOB_TYPE, db },
+    );
+  } catch (error) {
+    if (!isAppError(error) || error.code !== 'conflict') throw error;
+    const winner = await findActivePictureImportJob(db);
+    if (winner) return winner;
+    return enqueueJob(
+      IMPORT_PICTURES_JOB_TYPE,
+      userId,
+      { total },
+      { dedupeKey: IMPORT_PICTURES_JOB_TYPE, db },
+    );
+  }
+}
+
+export async function getLatestPictureImportJob(
+  db: Db,
+): Promise<PictureImportJobState | null> {
+  const [row] = await db
+    .select({
+      id: jobs.id,
+      type: jobs.type,
+      status: jobs.status,
+      progress: jobs.progress,
+      stageKey: jobs.stageKey,
+      result: jobs.result,
+      errorCode: jobs.errorCode,
+      payload: jobs.payload,
+    })
+    .from(jobs)
+    .where(eq(jobs.type, IMPORT_PICTURES_JOB_TYPE))
+    .orderBy(desc(jobs.createdAt), desc(jobs.id))
+    .limit(1);
+  if (!row) return null;
+  const result =
+    row.result && typeof row.result === 'object'
+      ? (row.result as ImportLessonPicturesResult)
+      : null;
+  const payload = row.payload as { total?: unknown } | null;
+  const total =
+    typeof payload?.total === 'number' && Number.isFinite(payload.total)
+      ? payload.total
+      : null;
+  let done = 0;
+  if (row.status === 'done' && result) {
+    done = result.imported;
+  } else if (typeof total === 'number') {
+    done = Math.min(total, Math.round((row.progress / 100) * total));
+  }
+  return {
+    id: row.id,
+    type: row.type,
+    status: row.status,
+    progress: row.progress,
+    stageKey: row.stageKey,
+    result,
+    errorCode: row.errorCode,
+    done,
+    total,
+  };
+}
diff --git a/projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts b/projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts
new file mode 100644
index 0000000..ea088d7
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts
@@ -0,0 +1,21 @@
+import type { PhotoViewerImage } from '@/modules/uploads/components/PhotoViewer';
+import { getUploadUrl } from '@/modules/uploads/types';
+import type { Picture } from './types';
+
+export function lessonPictureViewerImage(
+  picture: Picture,
+  caption?: string | null,
+  creditLabel?: string | null,
+): PhotoViewerImage | null {
+  const uploadId = typeof picture.uploadId === 'string' ? picture.uploadId.trim() : '';
+  if (!uploadId) return null;
+  const parts = [caption?.trim(), creditLabel?.trim()].filter(
+    (part): part is string => typeof part === 'string' && part.length > 0,
+  );
+  return {
+    id: uploadId,
+    src: getUploadUrl(uploadId),
+    alt: picture.alt,
+    ...(parts.length > 0 ? { caption: parts.join('\n') } : {}),
+  };
+}
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index f579f78..32543b4 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -9,9 +9,11 @@ import { resolveProductPath } from '../../db/migrate';
 import {
   courses,
   lessonContents,
+  lessonPictureFiles,
   lessons,
   type LocaleCode,
 } from '../../db/schema';
+import { applyLessonPictures, loadPictureEntriesByLesson, picturesRoot } from './pictures';
 import {
   coursesFileSchema,
   lessonContentSchema,
@@ -413,6 +415,10 @@ export async function loadAcademyContent(
     });
   }
 
+  const enContentBySlug = new Map(parsedLessonFiles.filter((entry) => entry.locale === 'en').map((entry) => [entry.slug, entry.content]));
+  const pictureEntriesByLesson = loadPictureEntriesByLesson(picturesRoot());
+  const importedPictures = new Map((await db.select({ fileSha256: lessonPictureFiles.fileSha256, uploadId: lessonPictureFiles.uploadId }).from(lessonPictureFiles)).map((row) => [row.fileSha256, row.uploadId]));
+
   const now = new Date();
   let coursesLoaded = 0;
   let lessonsLoaded = 0;
@@ -585,7 +591,8 @@ export async function loadAcademyContent(
         continue;
       }
 
-      const contentRecord: Record<string, unknown> = { ...fileEntry.content };
+      const merged = applyLessonPictures(enContentBySlug.get(fileEntry.slug) ?? fileEntry.content, fileEntry.content, pictureEntriesByLesson.get(fileEntry.slug) ?? [], importedPictures);
+      const contentRecord: Record<string, unknown> = { ...merged.content };
       const [existingRow] = await tx
         .select({
           content: lessonContents.content,
diff --git a/projects/sanad/product/src/modules/academy/picture-import.ts b/projects/sanad/product/src/modules/academy/picture-import.ts
new file mode 100644
index 0000000..386f915
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/picture-import.ts
@@ -0,0 +1,346 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { desc, eq } from 'drizzle-orm';
+import { type Db } from '@/db/client';
+import { courses, lessonContents, lessonPictureFiles, lessons, userProfiles } from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import { deleteUpload, saveGeneratedImage } from '@/modules/uploads/service';
+import { logEvent } from '@/server/log';
+import { parsePictureSlot } from '../lesson-editor/types';
+import { loadAcademyContent } from './loader';
+import {
+  briefHash,
+  checkPictureFile,
+  lessonPictureSlots,
+  picturesRoot,
+  readPictureManifests,
+  type PictureManifestEntry,
+} from './pictures';
+import { lessonContentSchema } from './types';
+
+export const IMPORT_PICTURES_JOB_TYPE = 'academy.import-pictures';
+
+export type PictureImportFailure = { file: string; reason: string };
+
+export type ImportLessonPicturesResult = {
+  imported: number;
+  alreadyImported: number;
+  ownerEdited: number;
+  stale: number;
+  failed: PictureImportFailure[];
+};
+
+export type ImportLessonPicturesOptions = {
+  actorUserId: string;
+  limit?: number;
+  onProgress?: (importedSoFar: number, totalReady: number) => void | Promise<void>;
+  /** Internal batching support: entries already handled earlier in the same job are skipped. */
+  handledKeys?: Set<string>;
+};
+
+const FIELD_ORDER = ['automotive', 'plumbing', 'appliances', 'electrical', 'agriculture'];
+
+function fieldRank(field: string): number {
+  const index = FIELD_ORDER.indexOf(field);
+  return index === -1 ? FIELD_ORDER.length : index;
+}
+
+function compareFields(left: string, right: string): number {
+  const diff = fieldRank(left) - fieldRank(right);
+  return diff !== 0 ? diff : left.localeCompare(right);
+}
+
+function compareSlots(left: string, right: string): number {
+  const a = parsePictureSlot(left);
+  const b = parsePictureSlot(right);
+  if (!a || !b) return left.localeCompare(right);
+  if (a.blockIndex !== b.blockIndex) return a.blockIndex - b.blockIndex;
+  const stepA = a.kind === 'image' ? -1 : (a.step ?? 0);
+  const stepB = b.kind === 'image' ? -1 : (b.step ?? 0);
+  return stepA - stepB;
+}
+
+type ManifestItem = {
+  field: string;
+  lessonSlug: string;
+  filePath: string;
+  entry: PictureManifestEntry;
+  sha256: string | null;
+  shaError: string | null;
+};
+
+type LessonDbState = {
+  sourceByLocale: Partial<Record<'en' | 'ar', string>>;
+  enBriefs: Map<string, string> | null;
+};
+
+type ImportContext = {
+  items: ManifestItem[];
+  manifestFailures: PictureImportFailure[];
+  states: Map<string, LessonDbState>;
+  importedBySha: Map<string, string>;
+};
+
+async function loadLessonOrder(db: Db): Promise<Map<string, number>> {
+  const rows = await db
+    .select({ slug: lessons.slug })
+    .from(lessons)
+    .innerJoin(courses, eq(lessons.courseId, courses.id))
+    .orderBy(courses.level, courses.sort, courses.slug, lessons.sort, lessons.slug);
+  return new Map(rows.map((row, index) => [row.slug, index]));
+}
+
+async function loadLessonStates(db: Db): Promise<Map<string, LessonDbState>> {
+  const states = new Map<string, LessonDbState>();
+  const rows = await db
+    .select({
+      slug: lessons.slug,
+      locale: lessonContents.locale,
+      version: lessonContents.version,
+      source: lessonContents.source,
+      content: lessonContents.content,
+    })
+    .from(lessons)
+    .innerJoin(lessonContents, eq(lessonContents.lessonId, lessons.id))
+    .where(eq(lessonContents.status, 'published'))
+    .orderBy(desc(lessonContents.version));
+  for (const row of rows) {
+    const state = states.get(row.slug) ?? { sourceByLocale: {}, enBriefs: null };
+    if (!(row.locale in state.sourceByLocale)) {
+      state.sourceByLocale[row.locale] = row.source;
+      if (row.locale === 'en') {
+        const parsed = lessonContentSchema.safeParse(row.content);
+        state.enBriefs = parsed.success
+          ? new Map(lessonPictureSlots(parsed.data).map((slot) => [slot.slot, slot.brief]))
+          : null;
+      }
+    }
+    states.set(row.slug, state);
+  }
+  return states;
+}
+
+async function loadImportContext(db: Db): Promise<ImportContext> {
+  const [lessonOrder, states, importedRows] = await Promise.all([
+    loadLessonOrder(db),
+    loadLessonStates(db),
+    db
+      .select({ fileSha256: lessonPictureFiles.fileSha256, uploadId: lessonPictureFiles.uploadId })
+      .from(lessonPictureFiles),
+  ]);
+  const importedBySha = new Map(importedRows.map((row) => [row.fileSha256, row.uploadId]));
+  const manifestFiles = readPictureManifests(picturesRoot());
+  manifestFiles.sort((left, right) => {
+    const fieldDiff = compareFields(left.field, right.field);
+    if (fieldDiff !== 0) return fieldDiff;
+    const leftOrder = lessonOrder.get(left.lessonSlug) ?? Number.MAX_SAFE_INTEGER;
+    const rightOrder = lessonOrder.get(right.lessonSlug) ?? Number.MAX_SAFE_INTEGER;
+    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
+    return left.lessonSlug.localeCompare(right.lessonSlug);
+  });
+  const items: ManifestItem[] = [];
+  const manifestFailures: PictureImportFailure[] = [];
+  for (const manifestFile of manifestFiles) {
+    if (!manifestFile.manifest) {
+      manifestFailures.push({
+        file: `${manifestFile.field}/${manifestFile.lessonSlug}/pictures.json`,
+        reason: manifestFile.error ?? 'The manifest could not be read.',
+      });
+      continue;
+    }
+    const entries = [...manifestFile.manifest.pictures].sort((left, right) =>
+      compareSlots(left.slot, right.slot),
+    );
+    for (const entry of entries) {
+      const filePath = path.join(manifestFile.directory, entry.file);
+      let sha256: string | null = null;
+      let shaError: string | null = null;
+      try {
+        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
+          shaError = 'The picture file is missing.';
+        } else {
+          sha256 = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
+        }
+      } catch (cause) {
+        shaError = `The picture file could not be read (${cause instanceof Error ? cause.message : String(cause)}).`;
+      }
+      items.push({
+        field: manifestFile.field,
+        lessonSlug: manifestFile.lessonSlug,
+        filePath,
+        entry,
+        sha256,
+        shaError,
+      });
+    }
+  }
+  return { items, manifestFailures, states, importedBySha };
+}
+
+function isOwnerEdited(state: LessonDbState | undefined): boolean {
+  if (!state) return false;
+  return (['en', 'ar'] as const).some((locale) => {
+    const source = state.sourceByLocale[locale];
+    return source !== undefined && source !== 'file';
+  });
+}
+
+function briefMatches(state: LessonDbState | undefined, slot: string, hash: string): boolean {
+  const brief = state?.enBriefs?.get(slot);
+  return brief !== undefined && briefHash(brief) === hash;
+}
+
+function isReady(item: ManifestItem, context: ImportContext): boolean {
+  if (!item.sha256) return false;
+  if (context.importedBySha.has(item.sha256)) return false;
+  const state = context.states.get(item.lessonSlug);
+  if (isOwnerEdited(state)) return false;
+  return briefMatches(state, item.entry.slot, item.entry.brief);
+}
+
+export async function countReadyPictures(db: Db): Promise<number> {
+  const context = await loadImportContext(db);
+  return context.items.filter((item) => isReady(item, context)).length;
+}
+
+let importLock: Promise<void> = Promise.resolve();
+
+async function runSerialized<T>(task: () => Promise<T>): Promise<T> {
+  const previous = importLock;
+  let release!: () => void;
+  importLock = new Promise<void>((resolve) => {
+    release = resolve;
+  });
+  await previous;
+  try {
+    return await task();
+  } finally {
+    release();
+  }
+}
+
+export function importLessonPictures(
+  db: Db,
+  options: ImportLessonPicturesOptions,
+): Promise<ImportLessonPicturesResult> {
+  return runSerialized(() => importLessonPicturesInternal(db, options));
+}
+
+async function importLessonPicturesInternal(
+  db: Db,
+  options: ImportLessonPicturesOptions,
+): Promise<ImportLessonPicturesResult> {
+  const [profile] = await db
+    .select({ role: userProfiles.role })
+    .from(userProfiles)
+    .where(eq(userProfiles.userId, options.actorUserId))
+    .limit(1);
+  if (profile?.role !== 'admin') throw new AppError('forbidden', 403);
+  const context = await loadImportContext(db);
+  const limit =
+    typeof options.limit === 'number' && Number.isFinite(options.limit)
+      ? Math.max(0, Math.trunc(options.limit))
+      : Number.POSITIVE_INFINITY;
+  const result: ImportLessonPicturesResult = {
+    imported: 0,
+    alreadyImported: 0,
+    ownerEdited: 0,
+    stale: 0,
+    failed: [...context.manifestFailures],
+  };
+  const totalReady = context.items.filter((item) => isReady(item, context)).length;
+  const handled = options.handledKeys;
+  for (const item of context.items) {
+    if (result.imported >= limit) break;
+    const itemKey = `${item.lessonSlug}:${item.entry.slot}`;
+    if (handled?.has(itemKey)) continue;
+    const markHandled = () => handled?.add(itemKey);
+    const state = context.states.get(item.lessonSlug);
+    if (isOwnerEdited(state)) {
+      result.ownerEdited += 1;
+      markHandled();
+      continue;
+    }
+    if (!briefMatches(state, item.entry.slot, item.entry.brief)) {
+      result.stale += 1;
+      markHandled();
+      continue;
+    }
+    let data: Buffer;
+    try {
+      if (!fs.existsSync(item.filePath) || !fs.statSync(item.filePath).isFile()) {
+        result.failed.push({ file: item.entry.file, reason: 'The picture file is missing.' });
+        markHandled();
+        continue;
+      }
+      data = fs.readFileSync(item.filePath);
+    } catch (cause) {
+      const reason = `The picture file could not be read (${cause instanceof Error ? cause.message : String(cause)}).`;
+      result.failed.push({ file: item.entry.file, reason });
+      logEvent('warn', 'academy.picture_import_failed', { file: item.entry.file, reason });
+      markHandled();
+      continue;
+    }
+    const actualSha256 = crypto.createHash('sha256').update(data).digest('hex');
+    if (context.importedBySha.has(actualSha256)) {
+      result.alreadyImported += 1;
+      markHandled();
+      continue;
+    }
+    try {
+      const problems = await checkPictureFile(data);
+      if (problems.length > 0) {
+        result.failed.push({ file: item.entry.file, reason: problems.join('; ') });
+        markHandled();
+        continue;
+      }
+      const saved = await saveGeneratedImage(
+        options.actorUserId,
+        data,
+        'image/webp',
+        `${item.lessonSlug}-${item.entry.file}`,
+        { db },
+      );
+      const inserted = await db
+        .insert(lessonPictureFiles)
+        .values({
+          fileSha256: actualSha256,
+          uploadId: saved.id,
+          lessonSlug: item.lessonSlug,
+          slot: item.entry.slot,
+          briefHash: item.entry.brief,
+          importedBy: options.actorUserId,
+        })
+        .onConflictDoNothing({ target: lessonPictureFiles.fileSha256 })
+        .returning({ fileSha256: lessonPictureFiles.fileSha256 });
+      if (inserted.length === 0) {
+        result.alreadyImported += 1;
+        context.importedBySha.set(actualSha256, saved.id);
+        markHandled();
+        try {
+          await deleteUpload(options.actorUserId, saved.id, { db });
+        } catch (error) {
+          logEvent('warn', 'academy.picture_import_cleanup_failed', {
+            file: item.entry.file,
+            uploadId: saved.id,
+            reason: error instanceof Error ? error.message : String(error),
+          });
+        }
+        continue;
+      }
+      context.importedBySha.set(actualSha256, saved.id);
+      result.imported += 1;
+      markHandled();
+      if (options.onProgress) await options.onProgress(result.imported, totalReady);
+    } catch (error) {
+      const reason = error instanceof Error ? error.message : String(error);
+      result.failed.push({ file: item.entry.file, reason });
+      logEvent('warn', 'academy.picture_import_failed', { file: item.entry.file, reason });
+      markHandled();
+    }
+  }
+  await loadAcademyContent(db);
+  return result;
+}
diff --git a/projects/sanad/product/src/modules/academy/pictures.ts b/projects/sanad/product/src/modules/academy/pictures.ts
new file mode 100644
index 0000000..1802399
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/pictures.ts
@@ -0,0 +1,362 @@
+// Shared by the loader, API routes, CLI scripts and browser tests; intentionally omits 'server-only'.
+import crypto from 'node:crypto';
+import fs, { type Dirent } from 'node:fs';
+import path from 'node:path';
+import sharp from 'sharp';
+import { z } from 'zod';
+import { resolveProductPath } from '../../db/migrate';
+import type { LocalizedText } from '../../db/schema';
+import { dangerSchema } from './content-check-syllabus';
+import { parsePictureSlot, pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
+import { lessonContentSchema, type Block, type LessonContent, type Picture } from './types';
+
+export const PICTURE_WIDTH = 1024;
+export const PICTURE_HEIGHT = 768;
+export const PICTURE_MAX_BYTES = 220 * 1024;
+export type PictureManifestEntry = { slot: string; file: string; brief: string; credit: 'ai_illustration'; made: string; maker: string };
+export type PictureManifest = { lesson: string; pictures: PictureManifestEntry[] };
+export type PictureManifestFile = { field: string; lessonSlug: string; directory: string; manifestPath: string; manifest: PictureManifest | null; error: string | null };
+export type PictureRedoEntry = { lesson: string; slot: string; brief: string; reason: string; rejected: string; tries: 1 | 2 };
+export type PictureApplyEntry = PictureManifestEntry & { sha256?: string | null; fileSha256?: string | null };
+export type LessonPictureSlot = { slot: string; brief: string; alt: string; picture: Picture; blockIndex: number; blockType: 'image' | 'steps' | 'order'; step: number | null; caption?: string; block: Block };
+export type PictureSafety = 'warning' | 'danger' | 'normal';
+export type PictureSafetyLesson = {
+  field?: string; categorySlug?: string; moduleTitle?: LocalizedText | string | null; topic?: string | null;
+  content?: LessonContent | null; enContent?: LessonContent | null; lesson?: LessonContent | null;
+  blocks?: LessonContent['blocks']; dangerous?: boolean; type?: string;
+};
+const dateStringSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.').refine((value) => {
+  const date = new Date(`${value}T00:00:00.000Z`);
+  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
+}, 'Use a real date in YYYY-MM-DD form.');
+const pictureManifestEntrySchema = z.object({
+  slot: z.string().trim().min(1).max(120), file: z.string().trim().min(1).max(160),
+  brief: z.string().trim().regex(/^[0-9a-f]{16}$/, 'Brief must be a 16-character hex hash.'),
+  credit: z.literal('ai_illustration'), made: dateStringSchema, maker: z.string().trim().min(1).max(40),
+}).strict();
+export const pictureManifestSchema = z.object({ lesson: z.string().trim().min(1).max(120), pictures: z.array(pictureManifestEntrySchema) }).strict();
+export const pictureRedoEntrySchema = z.object({
+  lesson: z.string().trim().min(1).max(120), slot: z.string().trim().min(1).max(120), brief: z.string().trim().min(1).max(1000),
+  reason: z.string().trim().min(1).max(1000), rejected: dateStringSchema, tries: z.union([z.literal(1), z.literal(2)]),
+}).strict();
+export const pictureRedoListSchema = z.array(pictureRedoEntrySchema);
+
+export function briefHash(text: string): string {
+  const normalized = text.trim().replace(/\s+/g, ' ');
+  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
+}
+export function picturesRoot(): string {
+  const override = process.env.ACADEMY_PICTURES_DIR?.trim();
+  return override ? path.resolve(override) : path.resolve(resolveProductPath('content', 'academy', 'pictures'));
+}
+export function lessonPictureSlots(content: LessonContent): LessonPictureSlot[] {
+  const slots: LessonPictureSlot[] = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      slots.push({ slot: pictureSlotForImage(blockIndex), brief: block.picture.brief, alt: block.picture.alt, picture: block.picture, blockIndex, blockType: 'image', step: null, caption: block.caption, block });
+      return;
+    }
+    if (block.type !== 'steps' && block.type !== 'order') return;
+    const stepPictures = [...(block.pictures ?? [])].sort((left, right) => left.step - right.step);
+    for (const entry of stepPictures) {
+      slots.push({ slot: pictureSlotForStep(blockIndex, entry.step), brief: entry.picture.brief, alt: entry.picture.alt, picture: entry.picture, blockIndex, blockType: block.type, step: entry.step, block });
+    }
+  });
+  return slots;
+}
+function sortedEntries(dir: string): Dirent[] {
+  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
+}
+function zodMessage(error: z.ZodError): string {
+  return error.issues.map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`).join('; ');
+}
+export function readPictureManifests(root: string): PictureManifestFile[] {
+  const results: PictureManifestFile[] = [];
+  if (!fs.existsSync(root)) return results;
+  for (const fieldEntry of sortedEntries(root)) {
+    if (!fieldEntry.isDirectory()) continue;
+    const fieldDir = path.join(root, fieldEntry.name);
+    for (const lessonEntry of sortedEntries(fieldDir)) {
+      if (!lessonEntry.isDirectory()) continue;
+      const directory = path.join(fieldDir, lessonEntry.name);
+      const manifestPath = path.join(directory, 'pictures.json');
+      if (!fs.existsSync(manifestPath)) continue;
+      let manifest: PictureManifest | null = null;
+      let error: string | null = null;
+      try {
+        const raw: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
+        const parsed = pictureManifestSchema.safeParse(raw);
+        if (parsed.success) manifest = parsed.data;
+        else error = zodMessage(parsed.error);
+      } catch (cause) {
+        error = cause instanceof Error ? cause.message : String(cause);
+      }
+      results.push({ field: fieldEntry.name, lessonSlug: lessonEntry.name, directory, manifestPath, manifest, error });
+    }
+  }
+  return results;
+}
+export function readPictureRedos(root: string): { entries: PictureRedoEntry[]; error: string | null } {
+  const filePath = path.join(root, 'REDO.json');
+  if (!fs.existsSync(filePath)) return { entries: [], error: null };
+  try {
+    const raw: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
+    const parsed = pictureRedoListSchema.safeParse(raw);
+    if (!parsed.success) return { entries: [], error: `REDO.json: ${zodMessage(parsed.error)}` };
+    return { entries: parsed.data, error: null };
+  } catch (cause) {
+    return { entries: [], error: `REDO.json: invalid JSON (${cause instanceof Error ? cause.message : String(cause)})` };
+  }
+}
+function sha256Hex(data: Buffer): string {
+  return crypto.createHash('sha256').update(data).digest('hex');
+}
+export function loadPictureEntriesByLesson(root: string): Map<string, Array<PictureApplyEntry & { sha256: string | null }>> {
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
+export async function checkPictureFile(data: Buffer): Promise<string[]> {
+  const problems: string[] = [];
+  if (data.byteLength > PICTURE_MAX_BYTES) problems.push(`must be at most 220 KB (found ${Math.ceil(data.byteLength / 1024)} KB)`);
+  const hasWebpHeader = data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
+  if (!hasWebpHeader) problems.push('must be a WebP file');
+  try {
+    const meta = await sharp(data, { failOn: 'error' }).metadata();
+    if (meta.format !== 'webp' && hasWebpHeader) problems.push(`must be a WebP file (found ${meta.format ?? 'unknown'})`);
+    if (meta.width !== PICTURE_WIDTH || meta.height !== PICTURE_HEIGHT) problems.push(`must be exactly ${PICTURE_WIDTH} x ${PICTURE_HEIGHT} pixels (found ${meta.width ?? 0} x ${meta.height ?? 0})`);
+    if (meta.hasAlpha === true) problems.push('must not have an alpha channel');
+    if (meta.exif || meta.xmp || meta.icc) problems.push('must not contain EXIF, XMP or ICC metadata');
+  } catch (cause) {
+    if (hasWebpHeader) problems.push(`could not be read as an image (${cause instanceof Error ? cause.message : String(cause)})`);
+  }
+  return problems;
+}
+function isDirectory(dirPath: string): boolean {
+  return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
+}
+export async function checkPictureManifests(root: string, lessonsRoot?: string): Promise<string[]> {
+  const errors: string[] = [];
+  const lessonsDir = lessonsRoot ?? path.join(path.dirname(root), 'lessons');
+  const { error: redoError } = readPictureRedos(root);
+  if (redoError) errors.push(redoError);
+  if (fs.existsSync(root)) {
+    for (const entry of sortedEntries(root)) {
+      if (!entry.isDirectory() && entry.name !== 'README.md' && entry.name !== 'REDO.json') errors.push(`${path.join(root, entry.name)} is not allowed in the pictures folder.`);
+    }
+  }
+  const checkedDirs = new Set<string>();
+  for (const file of readPictureManifests(root)) {
+    checkedDirs.add(file.directory);
+    const label = `${file.field}/${file.lessonSlug}/pictures.json`;
+    if (!file.manifest) { errors.push(`${label}: ${file.error ?? 'Invalid manifest.'}`); continue; }
+    const manifest = file.manifest;
+    const fieldDir = path.join(lessonsDir, file.field);
+    const fieldExists = isDirectory(fieldDir);
+    const lessonPath = path.join(fieldDir, `${file.lessonSlug}.en.json`);
+    const lessonExists = fieldExists && fs.existsSync(lessonPath);
+    if (!fieldExists) errors.push(`${label}: field "${file.field}" does not exist in the lessons folder.`);
+    else if (!lessonExists) errors.push(`${label}: lesson "${file.lessonSlug}" does not exist in field "${file.field}".`);
+    if (manifest.lesson !== file.lessonSlug) errors.push(`${label}: lesson "${manifest.lesson}" does not match its folder "${file.lessonSlug}".`);
+    let slotBriefs: Map<string, string> | null = null;
+    if (lessonExists) {
+      try {
+        const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonPath, 'utf8')));
+        slotBriefs = new Map(lessonPictureSlots(content).map((slot) => [slot.slot, slot.brief]));
+      } catch (cause) {
+        errors.push(`${label}: could not read the English lesson file (${cause instanceof Error ? cause.message : String(cause)}).`);
+      }
+    }
+    const seenSlots = new Set<string>();
+    const listedFiles = new Set<string>();
+    for (const entry of manifest.pictures) {
+      listedFiles.add(entry.file);
+      if (seenSlots.has(entry.slot)) errors.push(`${label}: duplicate slot "${entry.slot}".`);
+      seenSlots.add(entry.slot);
+      const expectedFile = `${entry.slot.replace(/:/g, '-')}.webp`;
+      if (entry.file !== expectedFile) errors.push(`${label}: picture file "${entry.file}" must be named "${expectedFile}" for slot "${entry.slot}".`);
+      if (slotBriefs) {
+        const brief = slotBriefs.get(entry.slot);
+        if (brief === undefined) errors.push(`${label}: slot "${entry.slot}" does not exist in the lesson's English file.`);
+        else if (briefHash(brief) !== entry.brief) errors.push(`Picture ${entry.file} no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.`);
+      }
+      const picturePath = path.join(file.directory, entry.file);
+      if (!fs.existsSync(picturePath) || !fs.statSync(picturePath).isFile()) errors.push(`Picture ${entry.file} listed in ${label} is missing.`);
+      else {
+        const problems = await checkPictureFile(fs.readFileSync(picturePath));
+        for (const problem of problems) errors.push(`Picture ${file.field}/${file.lessonSlug}/${entry.file} ${problem}.`);
+      }
+    }
+    for (const child of sortedEntries(file.directory)) {
+      const allowed = child.name === 'pictures.json' || child.name === 'README.md' || child.name === 'REDO.json' || (child.isFile() && listedFiles.has(child.name));
+      if (!allowed) errors.push(`${file.field}/${file.lessonSlug}/${child.name} is not listed in pictures.json.`);
+    }
+  }
+  if (fs.existsSync(root)) {
+    for (const fieldEntry of sortedEntries(root)) {
+      if (!fieldEntry.isDirectory()) continue;
+      const fieldPath = path.join(root, fieldEntry.name);
+      for (const child of sortedEntries(fieldPath)) {
+        if (!child.isDirectory()) { errors.push(`${fieldEntry.name}/${child.name} is not allowed in the pictures folder.`); continue; }
+        const lessonDir = path.join(fieldPath, child.name);
+        if (checkedDirs.has(lessonDir)) continue;
+        for (const extra of sortedEntries(lessonDir)) {
+          if (extra.name !== 'README.md' && extra.name !== 'REDO.json') errors.push(`${fieldEntry.name}/${child.name}/${extra.name} is not listed in pictures.json.`);
+        }
+      }
+    }
+  }
+  return errors;
+}
+type ImportedPictures = ReadonlyMap<string, string> | Record<string, string | undefined>;
+function lookupImported(imported: ImportedPictures, key: string): string | null {
+  const map = imported as ReadonlyMap<string, string>;
+  if (typeof map.get === 'function') return map.get(key) ?? null;
+  const value = (imported as Record<string, string | undefined>)[key];
+  return typeof value === 'string' && value.length > 0 ? value : null;
+}
+function entryUploadId(entry: PictureApplyEntry, imported: ImportedPictures): string | null {
+  const raw = entry as unknown as Record<string, unknown>;
+  const sha = entry.sha256 ?? entry.fileSha256 ?? raw.file_sha256 ?? raw.sha ?? raw.hash ?? raw.fileHash;
+  if (typeof sha === 'string' && sha.length > 0) { const found = lookupImported(imported, sha); if (found) return found; }
+  return lookupImported(imported, entry.file);
+}
+function hasUploadId(picture: Picture): boolean {
+  return typeof picture.uploadId === 'string' && picture.uploadId.trim().length > 0;
+}
+export function applyLessonPictures(enContent: LessonContent, content: LessonContent, entries: readonly PictureApplyEntry[], imported: ImportedPictures): { content: LessonContent; applied: number } {
+  const next = JSON.parse(JSON.stringify(content)) as LessonContent;
+  let applied = 0;
+  const fill = (picture: Picture, enBrief: string, slot: string): Picture => {
+    if (hasUploadId(picture)) return picture;
+    const hash = briefHash(enBrief);
+    const entry = entries.find((item) => item.slot === slot && item.brief === hash) ?? entries.find((item) => item.brief === hash);
+    if (!entry) return picture;
+    const uploadId = entryUploadId(entry, imported);
+    if (!uploadId) return picture;
+    applied += 1;
+    return { ...picture, uploadId, credit: 'ai_illustration' };
+  };
+  next.blocks.forEach((block, blockIndex) => {
+    const enBlock = enContent.blocks[blockIndex];
+    if (block.type === 'image') {
+      const brief = enBlock && enBlock.type === 'image' ? enBlock.picture.brief : block.picture.brief;
+      block.picture = fill(block.picture, brief, pictureSlotForImage(blockIndex));
+    } else if (block.type === 'steps' || block.type === 'order') {
+      for (const stepPicture of block.pictures ?? []) {
+        let brief = stepPicture.picture.brief;
+        if (enBlock && (enBlock.type === 'steps' || enBlock.type === 'order')) {
+          const enPicture = enBlock.pictures?.find((item) => item.step === stepPicture.step);
+          if (enPicture) brief = enPicture.picture.brief;
+        }
+        stepPicture.picture = fill(stepPicture.picture, brief, pictureSlotForStep(blockIndex, stepPicture.step));
+      }
+    }
+  });
+  return { content: next, applied };
+}
+const invisibleChars = /[\p{Cf}\u00AD]+/gu;
+const DANGER_CONFIG = dangerSchema.parse(
+  JSON.parse(
+    fs.readFileSync(resolveProductPath('content', 'academy', 'dangerous-topics.json'), 'utf8'),
+  ),
+);
+function normalizeToken(word: string): string {
+  return word.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
+}
+function textTokens(text: string): string[] {
+  return text.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(normalizeToken);
+}
+const EN_DANGER_WORDS = new Set(`protective protection ppe goggles goggle glasses glove gloves gloved helmet helmets mask masked masks respirator respirators earplug earplugs earmuff earmuffs apron aprons coveralls shield shields boot boots vest vests overalls electric electrical electricity live voltage plug socket outlet wiring wire wires cable cables fuse fuses breaker breakers circuit shock electrocution mains volt volts battery batteries gas gases propane butane lpg fume fumes flue fire flame flames burning burn burns spark sparks sparking smoke smoking extinguisher extinguishers ignite ignition chemical chemicals acid acids alkali solvent solvents pesticide pesticides herbicide herbicides insecticide insecticides fungicide fungicides bleach ammonia antifreeze corrosive toxic poison poisonous vapour vapor paint thinner lift lifting lifted jack jacks jacking hoist hoists crane cranes sling slings pulley pulleys winch winches ladder ladders roof roofs roofing rooftop scaffold scaffolds scaffolding height heights climb climbing rung rungs eaves gutter gutters blade blades saw saws sawing knife knives cutter cutters cutting grinder grinders shears scissors propeller propellers chisel chisels`.split(/\s+/));
+const AR_DANGER_WORDS = new Set(`واقي واقية وقاية حماية نظارات نظارة قفازات قفاز قناع أقنعة كمامة كمامات خوذة خوذات سماعات سدادات مريول سترة وزرة أفرول معطف درع دروع كهرباء كهربائي كهربائية كهربائيًا جهد فولت فولط بطارية بطاريات سلك أسلاك كابل كابلات قاطع قواطع فيوز فيوزات مقبس مقابس قابس قوابس مفتاح مفاتيح توصيل صدمة صعقة تيار غاز غازات بروبان بوتان أسطوانة أسطوانات مدخنة مداخن أبخرة بخار دخان نار لهب لهيب حريق حرائق اشتعال إشعال شرر شرارة مطفأة مطافئ إطفاء حرق حرقان احتراق كيمياء كيميائي كيميائية كيماوي كيماوية كيماويات كيمياوي كيمياوية كيمياويات كيميائيات حمض أحماض مذيب مذيبات مبيد مبيدات كلور مبيض أمونيا نشادر سموم سام سامة تآكل مواد وقود دهان مخفف رفع رافع رافعة رافعات مرفاع ونش ونشات سلسلة سلاسل حمل يحمل حمولة سلم سلالم سقالة سقالات سطح أسطح سقف أسقف علو ارتفاع مرتفع تسلق صعود ميزاب مزاريب شفرة شفرات نصل أنصال منشار مناشير سكين سكاكين مقص مقصات جلاخة جلخ مثقاب مثاقب حفارة ريشة ريش مروحة مراوح محراث`.split(/\s+/).filter(Boolean).map(normalizeToken));
+const AR_PREFIXES = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'];
+const AR_SUFFIXES = new Set(['', 'ه', 'ها', 'هما', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين', 'ات', 'ون', 'تان', 'تين']);
+function arabicCoreMatches(candidate: string, expected: string): boolean {
+  const variants = new Set<string>([expected]);
+  if (expected.endsWith('ه')) {
+    const stem = expected.slice(0, -1);
+    variants.add(`${stem}ت`); variants.add(`${stem}ات`); variants.add(`${stem}تان`); variants.add(`${stem}تين`);
+  }
+  for (const variant of variants) {
+    if (candidate.startsWith(variant) && AR_SUFFIXES.has(candidate.slice(variant.length))) return true;
+  }
+  return false;
+}
+function arabicWordMatches(candidate: string, expected: string): boolean {
+  if (arabicCoreMatches(candidate, expected)) return true;
+  let word = candidate;
+  for (let count = 0; count < 2; count += 1) {
+    const prefix = AR_PREFIXES.find((item) => word.startsWith(item) && word.length - item.length >= 2);
+    if (!prefix) break;
+    word = word.slice(prefix.length);
+    if (arabicCoreMatches(word, expected)) return true;
+  }
+  return false;
+}
+function topicTokenMatches(word: string, expected: string): boolean {
+  if (word === expected) return true;
+  if (/[\u0600-\u06ff]/u.test(expected)) return arabicWordMatches(word, expected);
+  return false;
+}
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
+function briefMentionsDanger(brief: string): boolean {
+  for (const token of textTokens(brief)) {
+    if (/^[a-z0-9]+$/i.test(token)) {
+      if (EN_DANGER_WORDS.has(token)) return true;
+      if (token.endsWith('es') && EN_DANGER_WORDS.has(token.slice(0, -2))) return true;
+      if (token.endsWith('s') && EN_DANGER_WORDS.has(token.slice(0, -1))) return true;
+    } else {
+      for (const expected of AR_DANGER_WORDS) { if (arabicWordMatches(token, expected)) return true; }
+    }
+  }
+  return false;
+}
+function safetyContent(lesson: PictureSafetyLesson | LessonContent): LessonContent | null {
+  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
+  if (record.content) return record.content;
+  if (record.enContent) return record.enContent;
+  if (record.lesson) return record.lesson;
+  if (Array.isArray(record.blocks)) return record as LessonContent;
+  return null;
+}
+export function pictureSafety(lesson: PictureSafetyLesson | LessonContent, slot: string): PictureSafety {
+  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
+  if (record.type === 'warning') return 'warning';
+  const content = safetyContent(lesson);
+  const parsed = parsePictureSlot(slot);
+  if (parsed && content?.blocks?.[parsed.blockIndex]?.type === 'warning') return 'warning';
+  if (record.dangerous === true) return 'danger';
+  const field = record.field ?? record.categorySlug;
+  if (field && DANGER_CONFIG.fields[field]) return 'danger';
+  const topicTexts: string[] = [];
+  if (typeof record.moduleTitle === 'string') topicTexts.push(record.moduleTitle);
+  else if (record.moduleTitle) topicTexts.push(record.moduleTitle.en, record.moduleTitle.ar);
+  if (typeof record.topic === 'string') topicTexts.push(record.topic);
+  for (const moduleRule of DANGER_CONFIG.modules) {
+    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
+    if (topicTexts.some((text) => words.some((word) => topicTextMatches(text, word)))) return 'danger';
+  }
+  if (content) {
+    const info = lessonPictureSlots(content).find((item) => item.slot === slot);
+    if (info && briefMentionsDanger(info.brief)) return 'danger';
+  }
+  return 'normal';
+}
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
new file mode 100644
index 0000000..8227f93
--- /dev/null
+++ b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
@@ -0,0 +1,335 @@
+'use client';
+
+import { useEffect, useState } from 'react';
+import { ImagePlus } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Card, Notice, Progress } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+import type { LessonEditorLocale } from '../types';
+
+export type PictureImportResult = {
+  imported: number;
+  alreadyImported: number;
+  ownerEdited: number;
+  stale: number;
+  failed: Array<{ file: string; reason: string }>;
+};
+
+export type PictureImportJobState = {
+  id: string;
+  type?: string;
+  status: 'queued' | 'running' | 'done' | 'failed';
+  progress: number;
+  stageKey?: string | null;
+  result?: PictureImportResult | null;
+  errorCode?: string | null;
+  done?: number;
+  total?: number | null;
+};
+
+export type PicturesImportState = {
+  ready: number;
+  job: PictureImportJobState | null;
+};
+
+function formatCount(value: number, locale: LessonEditorLocale): string {
+  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-US', {
+    maximumFractionDigits: 0,
+  }).format(value);
+}
+
+type ImportReasonTranslator = (
+  key: string,
+  values?: Record<string, string | number>,
+) => string;
+
+function localizedFailureReason(
+  reason: string,
+  locale: LessonEditorLocale,
+  translate: ImportReasonTranslator,
+): string {
+  const formatNumber = (raw: string): string => {
+    const value = Number(raw);
+    return Number.isFinite(value) ? formatCount(value, locale) : raw;
+  };
+  const parts = reason
+    .split(';')
+    .map((part) => part.trim())
+    .filter(Boolean);
+  if (parts.length === 0) return translate('picturesImport.reasons.generic');
+  const translated: string[] = [];
+  for (const part of parts) {
+    let match = /^must be at most 220 KB \(found (\d+) KB\)$/.exec(part);
+    if (match?.[1]) {
+      translated.push(
+        translate('picturesImport.reasons.tooLarge', {
+          size: formatNumber(match[1]),
+        }),
+      );
+      continue;
+    }
+    match = /^must be exactly 1024 x 768 pixels \(found (\d+) x (\d+)\)$/.exec(part);
+    if (match?.[1] && match[2]) {
+      translated.push(
+        translate('picturesImport.reasons.wrongSize', {
+          width: formatNumber(match[1]),
+          height: formatNumber(match[2]),
+        }),
+      );
+      continue;
+    }
+    if (part === 'must not have an alpha channel') {
+      translated.push(translate('picturesImport.reasons.alpha'));
+      continue;
+    }
+    if (part === 'must not contain EXIF, XMP or ICC metadata') {
+      translated.push(translate('picturesImport.reasons.metadata'));
+      continue;
+    }
+    match = /^must be a WebP file(?: \(found (.+)\))?$/.exec(part);
+    if (match) {
+      translated.push(
+        match[1]
+          ? translate('picturesImport.reasons.notWebpFound', { format: match[1] })
+          : translate('picturesImport.reasons.notWebp'),
+      );
+      continue;
+    }
+    match = /^could not be read as an image \(.*\)$/.exec(part);
+    if (match) {
+      translated.push(translate('picturesImport.reasons.unreadable'));
+      continue;
+    }
+    if (part === 'The picture file is missing.') {
+      translated.push(translate('picturesImport.reasons.missing'));
+      continue;
+    }
+    match = /^The picture file could not be read \(.*\)\.$/.exec(part);
+    if (match) {
+      translated.push(translate('picturesImport.reasons.readFailed'));
+      continue;
+    }
+    return translate('picturesImport.reasons.generic');
+  }
+  return translated.join(translate('picturesImport.reasonSeparator'));
+}
+
+export function PicturesImportPanel({
+  ready,
+  initialJob,
+  locale,
+}: {
+  ready: number;
+  initialJob: PictureImportJobState | null;
+  locale: LessonEditorLocale;
+}) {
+  const t = useTranslations('lessonEditor');
+  const translator: ImportReasonTranslator = (key, values) =>
+    values ? t(key as never, values as never) : t(key as never);
+  const router = useRouter();
+  const [job, setJob] = useState<PictureImportJobState | null>(initialJob);
+  const [trackedJobId, setTrackedJobId] = useState<string | null>(
+    initialJob?.id ?? null,
+  );
+  const [totalReady, setTotalReady] = useState<number>(
+    initialJob?.total ?? ready,
+  );
+  const [startingImport, setStartingImport] = useState(false);
+  const [importError, setImportError] = useState<string | null>(null);
+  const [summary, setSummary] = useState<PictureImportResult | null>(null);
+  const isRunning = job !== null && (job.status === 'queued' || job.status === 'running');
+
+  useEffect(() => {
+    if (!trackedJobId) return;
+    let cancelled = false;
+    const poll = async () => {
+      try {
+        const response = await fetch('/api/admin/lesson-pictures/import', {
+          cache: 'no-store',
+          headers: { 'x-locale': locale },
+        });
+        if (!response.ok) {
+          if (!cancelled) {
+            setImportError(t('picturesImport.loadFailed'));
+            setTrackedJobId(null);
+          }
+          return;
+        }
+        const data = (await response.json()) as {
+          ready?: number;
+          job?: PictureImportJobState | null;
+        };
+        if (cancelled) return;
+        const next = data.job ?? null;
+        if (next && next.id === trackedJobId) {
+          setJob(next);
+          if (typeof next.total === 'number') setTotalReady(next.total);
+          if (next.status === 'done') {
+            const result = next.result ?? {
+              imported: 0,
+              alreadyImported: 0,
+              ownerEdited: 0,
+              stale: 0,
+              failed: [],
+            };
+            setSummary(result);
+            setTrackedJobId(null);
+            router.refresh();
+          } else if (next.status === 'failed') {
+            setImportError(t('picturesImport.jobFailed'));
+            setTrackedJobId(null);
+            router.refresh();
+          }
+        } else if (!next) {
+          setTrackedJobId(null);
+        }
+      } catch (error) {
+        console.error('pictures import status failed', error);
+        if (!cancelled) {
+          setImportError(t('picturesImport.loadFailed'));
+          setTrackedJobId(null);
+        }
+      }
+    };
+    void poll();
+    const timer = window.setInterval(() => {
+      void poll();
+    }, 2000);
+    return () => {
+      cancelled = true;
+      window.clearInterval(timer);
+    };
+  }, [trackedJobId, locale, router, t]);
+
+  const startImport = async () => {
+    setStartingImport(true);
+    setImportError(null);
+    setSummary(null);
+    try {
+      const response = await fetch('/api/admin/lesson-pictures/import', {
+        method: 'POST',
+        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
+        body: '{}',
+      });
+      if (!response.ok) {
+        setImportError(t('picturesImport.startFailed'));
+        return;
+      }
+      const data = (await response.json()) as { jobId?: string };
+      if (!data.jobId) {
+        setImportError(t('picturesImport.startFailed'));
+        return;
+      }
+      setTotalReady(ready);
+      setJob({
+        id: data.jobId,
+        status: 'queued',
+        progress: 0,
+        done: 0,
+        total: ready,
+        result: null,
+        errorCode: null,
+      });
+      setTrackedJobId(data.jobId);
+    } catch (error) {
+      console.error('pictures import start failed', error);
+      setImportError(t('picturesImport.startFailed'));
+    } finally {
+      setStartingImport(false);
+    }
+  };
+
+  const doneCount =
+    job?.done ??
+    (job && totalReady > 0
+      ? Math.min(totalReady, Math.round((job.progress / 100) * totalReady))
+      : 0);
+  const totalCount = typeof job?.total === 'number' ? job.total : totalReady;
+  const failedFiles = summary?.failed ?? [];
+  const summaryParts = summary
+    ? [
+        t('picturesImport.summaryAdded', {
+          count: formatCount(summary.imported, locale),
+        }),
+        ...(summary.ownerEdited > 0
+          ? [t('picturesImport.summaryKept', { count: summary.ownerEdited })]
+          : []),
+        ...(summary.stale > 0
+          ? [t('picturesImport.summaryStale', { count: summary.stale })]
+          : []),
+      ]
+    : [];
+  const showPanel = ready > 0 || isRunning || summary !== null || importError !== null;
+
+  if (!showPanel) return null;
+
+  return (
+    <Card padding="md" className="flex flex-col gap-3" data-testid="pictures-import-panel">
+      <div className="flex flex-wrap items-center justify-between gap-3">
+        <div className="flex min-w-0 flex-col gap-1">
+          {ready > 0 ? (
+            <p data-testid="pictures-import-ready" className="text-base font-semibold text-ink">
+              {t('picturesImport.ready', { count: ready })}
+            </p>
+          ) : null}
+          {isRunning ? (
+            <p data-testid="pictures-import-progress-text" className="text-sm text-muted">
+              {t('picturesImport.progress', {
+                done: formatCount(doneCount, locale),
+                total: formatCount(totalCount, locale),
+              })}
+            </p>
+          ) : null}
+        </div>
+        {!isRunning && ready > 0 ? (
+          <Button
+            type="button"
+            variant="action"
+            loading={startingImport}
+            data-testid="pictures-import-button"
+            onClick={() => void startImport()}
+          >
+            <ImagePlus className="h-4 w-4" aria-hidden="true" />
+            <span>
+              {startingImport
+                ? t('picturesImport.adding')
+                : t('picturesImport.addButton')}
+            </span>
+          </Button>
+        ) : null}
+      </div>
+      {isRunning ? (
+        <div data-testid="pictures-import-progress">
+          <Progress
+            value={job?.progress ?? 0}
+            label={t('picturesImport.progressLabel')}
+          />
+        </div>
+      ) : null}
+      {importError ? (
+        <Notice tone="danger" live>
+          {importError}
+        </Notice>
+      ) : null}
+      {summary ? (
+        <Notice tone="success" live>
+          <p data-testid="pictures-import-summary">{summaryParts.join(' ')}</p>
+        </Notice>
+      ) : null}
+      {failedFiles.length > 0 ? (
+        <Notice tone="danger" live title={t('picturesImport.errorsTitle')}>
+          <ul className="flex flex-col gap-1">
+            {failedFiles.map((failure, index) => (
+              <li key={`${failure.file}-${index}`} className="flex flex-col gap-0.5" dir="auto">
+                <span>{t('picturesImport.fileFailed', { file: failure.file })}</span>
+                <span className="text-xs text-muted">
+                  {localizedFailureReason(failure.reason, locale, translator)}
+                </span>
+              </li>
+            ))}
+          </ul>
+        </Notice>
+      ) : null}
+    </Card>
+  );
+}
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx b/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
index b96a8ac..80fdcf2 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
@@ -21,6 +21,10 @@ import type {
   MissingPicturesResult,
 } from '../types';
 import { uploadPictureFile } from './media-upload';
+import {
+  PicturesImportPanel,
+  type PicturesImportState,
+} from './PicturesImportPanel';
 
 export type PicturesWantedData = {
   items: LessonMissingPictureItem[];
@@ -40,10 +44,15 @@ export type PicturesWantedData = {
 
 type PicturesWantedClientProps = {
   initial: PicturesWantedData;
+  importState: PicturesImportState;
   locale: LessonEditorLocale;
 };
 
-export function PicturesWantedClient({ initial, locale }: PicturesWantedClientProps) {
+export function PicturesWantedClient({
+  initial,
+  importState,
+  locale,
+}: PicturesWantedClientProps) {
   const t = useTranslations('lessonEditor');
   const router = useRouter();
   const [attachedNotice, setAttachedNotice] = useState<string | null>(null);
@@ -78,16 +87,8 @@ export function PicturesWantedClient({ initial, locale }: PicturesWantedClientPr
       const uploadId = await uploadPictureFile(file, locale);
       const response = await fetch('/api/admin/lesson-pictures', {
         method: 'POST',
-        headers: {
-          'Content-Type': 'application/json',
-          'x-locale': locale,
-        },
-        body: JSON.stringify({
-          slug: item.lesson.slug,
-          slot: item.slot,
-          uploadId,
-          credit,
-        }),
+        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
+        body: JSON.stringify({ slug: item.lesson.slug, slot: item.slot, uploadId, credit }),
       });
       if (!response.ok) {
         setErrorBySlot((previous) => ({ ...previous, [key]: t('picturesWanted.uploadFailed') }));
@@ -95,7 +96,8 @@ export function PicturesWantedClient({ initial, locale }: PicturesWantedClientPr
       }
       setAttachedNotice(t('picturesWanted.attached'));
       router.refresh();
-    } catch {
+    } catch (error) {
+      console.error('picture upload failed', error);
       setErrorBySlot((previous) => ({ ...previous, [key]: t('picturesWanted.uploadFailed') }));
     } finally {
       setUploadingKey(null);
@@ -110,6 +112,11 @@ export function PicturesWantedClient({ initial, locale }: PicturesWantedClientPr
 
   return (
     <div className="flex flex-col gap-5">
+      <PicturesImportPanel
+        ready={importState.ready}
+        initialJob={importState.job}
+        locale={locale}
+      />
       <Card padding="md" className="flex flex-col gap-2">
         <p className="text-lg font-semibold text-ink" data-testid="pictures-wanted-counts">
           <Tech>
@@ -129,11 +136,7 @@ export function PicturesWantedClient({ initial, locale }: PicturesWantedClientPr
         </p>
       </Card>
 
-      {attachedNotice ? (
-        <Notice tone="success" live>
-          {attachedNotice}
-        </Notice>
-      ) : null}
+      {attachedNotice ? <Notice tone="success" live>{attachedNotice}</Notice> : null}
 
       {initial.items.length === 0 ? (
         <Notice tone="info">
diff --git a/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts b/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
new file mode 100644
index 0000000..c01e37f
--- /dev/null
+++ b/projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
@@ -0,0 +1,482 @@
+import { spawn, type ChildProcess } from 'node:child_process';
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import os from 'node:os';
+import path from 'node:path';
+import {
+  expect,
+  test,
+  type Browser,
+  type BrowserContext,
+  type Page,
+} from '@playwright/test';
+import sharp from 'sharp';
+import { closeDb, getDb } from '../../src/db/client';
+import * as schema from '../../src/db/schema';
+import { resetEnvForTests } from '../../src/lib/env';
+import { briefHash } from '../../src/modules/academy/pictures';
+
+const PORT = 3102;
+const ORIGIN = `http://localhost:${PORT}`;
+const SLUG = 'auto-fluid-level-checks';
+const PICTURES_DIR = path.join(process.cwd(), '.e2e-pictures');
+const SECRET = 'sanad-lesson-pictures-e2e-test-secret-0123456789';
+
+type FixtureSlot = {
+  slot: string;
+  file: string;
+  brief: string;
+  enAlt: string;
+  arAlt: string;
+};
+
+type LessonPictureFile = {
+  blocks: Array<{
````

Cut off after 3000 of 6063 lines. See the rest with: git show 25722e2
