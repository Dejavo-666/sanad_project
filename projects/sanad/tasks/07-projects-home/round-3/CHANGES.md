# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `dccf7bf`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/explore.json                             |  16 +
 projects/sanad/product/messages/ar/home.json                                |  30 ++
 projects/sanad/product/messages/ar/projects.json                            | 161 ++++++++
 projects/sanad/product/messages/en/explore.json                             |  16 +
 projects/sanad/product/messages/en/home.json                                |  30 ++
 projects/sanad/product/messages/en/projects.json                            | 161 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx       | 131 ++++++
 projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx              |  48 +++
 projects/sanad/product/src/app/[locale]/(app)/home/page.tsx                 | 258 +++++++-----
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        | 225 +++++++++++
 projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx         |  68 ++++
 projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx             | 150 +++++++
 projects/sanad/product/src/app/api/projects/[id]/events/route.ts            |   3 +
 projects/sanad/product/src/app/api/projects/[id]/route.ts                   |   9 +
 projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts           |   3 +
 projects/sanad/product/src/app/api/projects/route.ts                        |   7 +
 projects/sanad/product/src/app/api/projects/suggest-category/route.ts       |   3 +
 projects/sanad/product/src/config/nav.ts                                    |   6 +-
 projects/sanad/product/src/modules/categories/components/CategoryCard.tsx   |  60 +++
 projects/sanad/product/src/modules/categories/service.ts                    |  88 ++++
 projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx        |  73 ++++
 projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx  |  10 +
 projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx    |  89 +++++
 projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx     |  11 +
 projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx   | 514 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/projects/components/ProjectCard.tsx      |  67 ++++
 projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx   | 127 ++++++
 .../sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx  | 352 ++++++++++++++++
 projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx  |  93 +++++
 .../product/src/modules/projects/components/sections/AssistantSection.tsx   |  14 +
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  14 +
 .../sanad/product/src/modules/projects/components/sections/FarmSection.tsx  |  15 +
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |  14 +
 .../src/modules/projects/components/sections/IdentificationSection.tsx      |  14 +
 .../product/src/modules/projects/components/sections/RecordSection.tsx      |  14 +
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |  14 +
 projects/sanad/product/src/modules/projects/components/status-tone.ts       |  12 +
 projects/sanad/product/src/modules/projects/http.ts                         | 166 ++++++++
 projects/sanad/product/src/modules/projects/prompts.ts                      |  32 ++
 projects/sanad/product/src/modules/projects/service.ts                      | 772 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/projects/types.ts                        | 196 +++++++++
 projects/sanad/product/src/modules/projects/user-data.ts                    |  11 +-
 projects/sanad/product/tests/e2e/projects.spec.ts                           | 271 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/project.classify.json              |   6 +
 projects/sanad/product/tests/unit/projects/routes.test.ts                   | 356 +++++++++++++++++
 projects/sanad/product/tests/unit/projects/service.test.ts                  | 414 +++++++++++++++++++
 projects/sanad/product/tests/unit/projects/suggest.test.ts                  | 196 +++++++++
 47 files changed, 5230 insertions(+), 110 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/projects.json b/projects/sanad/product/messages/ar/projects.json
index 30441c2..1ed5a86 100644
--- a/projects/sanad/product/messages/ar/projects.json
+++ b/projects/sanad/product/messages/ar/projects.json
@@ -29,7 +29,7 @@
     "edit": "تعديل التفاصيل",
     "delete": "حذف المشروع",
     "deleteTitle": "هل تريد حذف هذا المشروع؟",
-    "deleteDescription": "سيُحذف المشروع مع صوره وسجلّه، ولا يمكن التراجع عن ذلك."
+    "deleteDescription": "سيُحذف المشروع مع سجلّه وصوره ومستنداته، وتبقى الملفات التي يستخدمها جزء آخر من التطبيق. لا يمكن التراجع عن ذلك."
   },
   "list": {
     "eyebrow": "المشاريع",
diff --git a/projects/sanad/product/messages/en/projects.json b/projects/sanad/product/messages/en/projects.json
index 1edf26e..214b3a3 100644
--- a/projects/sanad/product/messages/en/projects.json
+++ b/projects/sanad/product/messages/en/projects.json
@@ -29,7 +29,7 @@
     "edit": "Edit details",
     "delete": "Delete project",
     "deleteTitle": "Delete this project?",
-    "deleteDescription": "The project, its photos and its timeline are removed. This cannot be undone."
+    "deleteDescription": "The project, its timeline and its photos and documents are removed. Files that another part of the app still uses are kept. This cannot be undone."
   },
   "list": {
     "eyebrow": "Projects",
diff --git a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
index 3694df7..fe39d92 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
@@ -9,7 +9,6 @@ import {
   Section,
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
-import { Link } from '@/i18n/navigation';
 import { routing } from '@/i18n/routing';
 import { CourseCard } from '@/modules/academy/components/CourseCard';
 import { listCourses } from '@/modules/academy/service';
@@ -72,12 +71,9 @@ export default async function ExploreCategoryPage({
           <ul className="flex flex-wrap gap-2" data-testid="explore-subcategories">
             {detail.children.map((child) => (
               <li key={child.slug}>
-                <Link
-                  href={`/projects?category=${child.slug}`}
-                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
-                >
+                <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink">
                   <span className="break-words">{child.name[pageLocale]}</span>
-                </Link>
+                </span>
               </li>
             ))}
           </ul>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
index 36ced27..03441f6 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
@@ -46,6 +46,7 @@ export default async function HomePage({ params }: HomePageProps) {
 
   const user = await requirePageUser({ locale: pageLocale });
   const t = await getTranslations('home');
+  const tAccounts = await getTranslations('accounts');
 
   const [topCategories, recent, active, ready, paused] = await Promise.all([
     listTopCategories(),
@@ -75,6 +76,11 @@ export default async function HomePage({ params }: HomePageProps) {
         eyebrow={t('eyebrow')}
         title={t('greeting', { name: user.name })}
         description={t('subtitle')}
+        action={
+          <LinkButton href="/profile" variant="secondary">
+            <span>{tAccounts('home.manageProfile')}</span>
+          </LinkButton>
+        }
       />
 
       <HomeSearchBar />
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
index 5413c3f..ea60d59 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
@@ -167,15 +167,17 @@ export default async function ProjectPage({ params }: ProjectPageProps) {
           <ul className="flex flex-col gap-2">
             {documents.map((document) => (
               <li key={document.id}>
-                <Link
+                <a
                   href={document.url}
+                  target="_blank"
+                  rel="noopener noreferrer"
                   className="flex min-h-11 items-center gap-2 rounded-control border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
                 >
                   <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                   <span className="min-w-0 flex-1 truncate">
                     <Tech>{document.originalName}</Tech>
                   </span>
-                </Link>
+                </a>
               </li>
             ))}
           </ul>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
index 1b61457..6df6158 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
@@ -9,11 +9,7 @@ import {
 } from '@/components/ui';
 import type { LocaleCode, ProjectStatus } from '@/db/schema';
 import { routing } from '@/i18n/routing';
-import {
-  getCategoryDetail,
-  listTopCategories,
-  type CategoryView,
-} from '@/modules/categories/service';
+import { listTopCategories } from '@/modules/categories/service';
 import { ProjectCard } from '@/modules/projects/components/ProjectCard';
 import { ProjectFilters } from '@/modules/projects/components/ProjectFilters';
 import { listProjects } from '@/modules/projects/service';
@@ -65,19 +61,6 @@ export default async function ProjectsPage({
     listProjects(user.id, { status, category, q, cursor }),
   ]);
 
-  // A subcategory can arrive through ?category= from a field page; keep it
-  // visible in the filter select even though it is not a top-level field.
-  let selectCategories: CategoryView[] = categories;
-  if (
-    category &&
-    !categories.some((entry) => entry.slug === category)
-  ) {
-    const detail = await getCategoryDetail(category);
-    if (detail) {
-      selectCategories = [...categories, detail.category];
-    }
-  }
-
   const hasFilters = Boolean(status || category || q);
 
   const nextParams = new URLSearchParams();
@@ -112,7 +95,7 @@ export default async function ProjectsPage({
       />
 
       <ProjectFilters
-        categories={selectCategories}
+        categories={categories}
         locale={pageLocale}
         current={{ q, status, category }}
       />
diff --git a/projects/sanad/product/src/modules/projects/service.ts b/projects/sanad/product/src/modules/projects/service.ts
index e813609..0a3fe12 100644
--- a/projects/sanad/product/src/modules/projects/service.ts
+++ b/projects/sanad/product/src/modules/projects/service.ts
@@ -15,8 +15,13 @@ import {
 } from '@/db/schema';
 import { normalizeSearch } from '@/db/text';
 import { AppError, isAppError } from '@/lib/errors';
-import { toAiParts, toUploadDto } from '@/modules/uploads/service';
+import {
+  deleteUpload,
+  toAiParts,
+  toUploadDto,
+} from '@/modules/uploads/service';
 import { aiStatus, getAi, type Ai, type AiPart } from '@/server/ai';
+import type { Storage } from '@/server/storage';
 import { buildClassifySystemPrompt, buildClassifyUserPrompt } from './prompts';
 import {
   canTransitionStatus,
@@ -38,6 +43,8 @@ import {
 
 export type ProjectsServiceOptions = {
   db?: Db;
+  /** File storage, used when deleting a project removes its own files. */
+  storage?: Storage;
 };
 
 export type SuggestServiceOptions = {
@@ -454,10 +461,32 @@ export async function deleteProject(
 
   await requireOwnedProject(db, userId, projectId);
 
+  const linkedUploads = await db
+    .select({ uploadId: projectUploads.uploadId })
+    .from(projectUploads)
+    .where(eq(projectUploads.projectId, projectId));
+
   await db
     .delete(projects)
     .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
 
+  // The project's own photos and documents go with it. An upload that is
+  // still used elsewhere (another project, a message, a document, a guide)
+  // is kept: deleteUpload refuses it with 409 and the same reference checks.
+  for (const { uploadId } of linkedUploads) {
+    try {
+      await deleteUpload(userId, uploadId, { db, storage: opts.storage });
+    } catch (error) {
+      if (
+        isAppError(error) &&
+        (error.code === 'conflict' || error.code === 'not_found')
+      ) {
+        continue;
+      }
+      throw error;
+    }
+  }
+
   return { deleted: true, id: projectId };
 }
 
diff --git a/projects/sanad/product/tests/e2e/projects.spec.ts b/projects/sanad/product/tests/e2e/projects.spec.ts
index eff3e5a..4eff6f5 100644
--- a/projects/sanad/product/tests/e2e/projects.spec.ts
+++ b/projects/sanad/product/tests/e2e/projects.spec.ts
@@ -141,11 +141,13 @@ async function runProjectsFlow(page: Page, texts: FlowTexts) {
   await expect(page.getByText(texts.photoNotice)).toBeVisible();
 
   // Choose what to do; the two examples follow the choice.
-  await page.getByLabel(texts.kindLabel).click();
+  await page.getByText(texts.kindLabel, { exact: true }).click();
   await expect(page.getByText(new RegExp(texts.kindExamples))).toBeVisible();
 
   // Describe the work and upload a photo.
-  await page.getByLabel(texts.goalLabel).fill(texts.description);
+  await page
+    .getByRole('textbox', { name: texts.goalLabel })
+    .fill(texts.description);
   const photo = await createSmallJpeg(220, 160, { r: 11, g: 85, b: 97 });
   await page.getByTestId('upload-file-input').setInputFiles([
     { name: 'sink.jpg', mimeType: 'image/jpeg', buffer: photo },
diff --git a/projects/sanad/product/tests/unit/projects/service.test.ts b/projects/sanad/product/tests/unit/projects/service.test.ts
index 95c5b25..2569deb 100644
--- a/projects/sanad/product/tests/unit/projects/service.test.ts
+++ b/projects/sanad/product/tests/unit/projects/service.test.ts
@@ -325,16 +325,33 @@ describe('projects service', () => {
     });
   });
 
-  it('deletes a project with its events and upload links', async () => {
+  it('deletes a project with its events, links and its own uploads', async () => {
     const detail = await createProject(
       userA,
       { goal: 'To delete', kind: 'repair' },
       { db },
     );
+    const other = await createProject(
+      userA,
+      { goal: 'Keeps a shared photo', kind: 'repair' },
+      { db },
+    );
     const uploadA = await seedUploadRow(db, userA);
-    await addProjectUploads(userA, detail.id, [uploadA], { db });
+    const shared = await seedUploadRow(db, userA);
+    await addProjectUploads(userA, detail.id, [uploadA, shared], { db });
+    await addProjectUploads(userA, other.id, [shared], { db });
+
+    const deletedKeys: string[] = [];
+    const storage = {
+      put: async () => {},
+      get: async () => Buffer.alloc(0),
+      exists: async () => true,
+      delete: async (key: string) => {
+        deletedKeys.push(key);
+      },
+    };
 
-    await deleteProject(userA, detail.id, { db });
+    await deleteProject(userA, detail.id, { db, storage });
 
     await expect(getProject(userA, detail.id, { db })).rejects.toMatchObject({
       code: 'not_found',
@@ -347,18 +364,28 @@ describe('projects service', () => {
       .where(eq(schema.projectEvents.projectId, detail.id));
     expect(eventRows).toHaveLength(0);
 
-    // The upload file itself survives, only the link is gone.
     const linkRows = await db
       .select({ id: schema.projectUploads.id })
       .from(schema.projectUploads)
       .where(eq(schema.projectUploads.projectId, detail.id));
     expect(linkRows).toHaveLength(0);
 
-    const uploadRows = await db
+    // The project's own photo is deleted: row and file.
+    const ownRows = await db
       .select({ id: schema.uploads.id })
       .from(schema.uploads)
       .where(eq(schema.uploads.id, uploadA));
-    expect(uploadRows).toHaveLength(1);
+    expect(ownRows).toHaveLength(0);
+    expect(deletedKeys).toEqual([`${userA}/${uploadA}/file.jpg`]);
+
+    // A photo another project still uses is kept.
+    const sharedRows = await db
+      .select({ id: schema.uploads.id })
+      .from(schema.uploads)
+      .where(eq(schema.uploads.id, shared));
+    expect(sharedRows).toHaveLength(1);
+    const otherDetail = await getProject(userA, other.id, { db });
+    expect(otherDetail.uploads.map((upload) => upload.id)).toEqual([shared]);
   });
 
   it('listEvents refuses another user and logEvent stores custom events', async () => {
````
