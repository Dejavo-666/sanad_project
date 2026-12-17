# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `df44679`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/explore.json                             |  16 +
 projects/sanad/product/messages/ar/home.json                                |  30 ++
 projects/sanad/product/messages/ar/projects.json                            | 161 ++++++++
 projects/sanad/product/messages/en/explore.json                             |  16 +
 projects/sanad/product/messages/en/home.json                                |  30 ++
 projects/sanad/product/messages/en/projects.json                            | 161 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx       | 135 +++++++
 projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx              |  48 +++
 projects/sanad/product/src/app/[locale]/(app)/home/page.tsx                 | 252 +++++++-----
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        | 223 +++++++++++
 projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx         |  68 ++++
 projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx             | 167 ++++++++
 projects/sanad/product/src/app/api/projects/[id]/events/route.ts            |   3 +
 projects/sanad/product/src/app/api/projects/[id]/route.ts                   |   9 +
 projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts           |   3 +
 projects/sanad/product/src/app/api/projects/route.ts                        |   7 +
 projects/sanad/product/src/app/api/projects/suggest-category/route.ts       |   3 +
 projects/sanad/product/src/config/nav.ts                                    |   6 +-
 projects/sanad/product/src/modules/categories/components/CategoryCard.tsx   |  60 +++
 projects/sanad/product/src/modules/categories/service.ts                    |  88 +++++
 projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx        |  73 ++++
 projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx  |  10 +
 projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx    |  89 +++++
 projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx     |  11 +
 projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx   | 514 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/projects/components/ProjectCard.tsx      |  67 ++++
 projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx   | 127 ++++++
 .../sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx  | 352 +++++++++++++++++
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
 projects/sanad/product/src/modules/projects/service.ts                      | 743 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/projects/types.ts                        | 196 ++++++++++
 projects/sanad/product/src/modules/projects/user-data.ts                    |  11 +-
 projects/sanad/product/tests/e2e/projects.spec.ts                           | 269 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/project.classify.json              |   6 +
 projects/sanad/product/tests/unit/projects/routes.test.ts                   | 356 +++++++++++++++++
 projects/sanad/product/tests/unit/projects/service.test.ts                  | 387 +++++++++++++++++++
 projects/sanad/product/tests/unit/projects/suggest.test.ts                  | 196 ++++++++++
 47 files changed, 5185 insertions(+), 110 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/projects/http.ts b/projects/sanad/product/src/modules/projects/http.ts
index 3336519..be6dcee 100644
--- a/projects/sanad/product/src/modules/projects/http.ts
+++ b/projects/sanad/product/src/modules/projects/http.ts
@@ -2,6 +2,7 @@ import 'server-only';
 import { NextResponse } from 'next/server';
 import type { Db } from '@/db/client';
 import { AppError } from '@/lib/errors';
+import { createAi } from '@/server/ai';
 import type { SessionUser } from '@/server/auth';
 import { apiRoute, resolveRequestLocale } from '@/server/http';
 import {
@@ -81,10 +82,15 @@ export function createProjectSuggestPostRoute(deps: ProjectsRouteDeps = {}) {
     { auth: 'user', body: projectSuggestSchema, getSession: deps.getSession },
     async ({ user, body, req }) => {
       const locale = resolveRequestLocale(req, user);
+      // When a caller supplies its own database (unit tests), bind the AI
+      // client to it so AI accounting rows are written there instead of the
+      // shared singleton connection, whose ai_calls.user_id foreign key knows
+      // nothing about the test's users.
+      const ai = deps.db ? createAi({ db: deps.db }) : undefined;
       return suggestProjectCategory(
         user.id,
         { goal: body.goal, uploadIds: body.uploadIds, locale },
-        { db: deps.db },
+        { db: deps.db, ai },
       );
     },
   );
diff --git a/projects/sanad/product/src/modules/projects/service.ts b/projects/sanad/product/src/modules/projects/service.ts
index b5e306c..e813609 100644
--- a/projects/sanad/product/src/modules/projects/service.ts
+++ b/projects/sanad/product/src/modules/projects/service.ts
@@ -11,6 +11,7 @@ import {
   uploads as uploadsTable,
   type LocaleCode,
   type LocalizedText,
+  type ProjectStatus,
 } from '@/db/schema';
 import { normalizeSearch } from '@/db/text';
 import { AppError, isAppError } from '@/lib/errors';
@@ -30,7 +31,6 @@ import {
   type ProjectDetailView,
   type ProjectEventView,
   type ProjectEventType,
-  type ProjectStatus,
   type ProjectView,
   type SuggestCategoryResult,
   type UpdateProjectInput,
@@ -42,7 +42,10 @@ export type ProjectsServiceOptions = {
 
 export type SuggestServiceOptions = {
   db?: Db;
-  /** Test override; when provided the AI availability check is skipped. */
+  /**
+   * Explicit AI client, bound to the same database when the caller supplies
+   * one. When provided the AI availability check is skipped.
+   */
   ai?: Ai;
 };
 
@@ -379,11 +382,11 @@ export async function updateProject(
   const changed: Partial<typeof projects.$inferInsert> = {};
   const changedFields: string[] = [];
 
-  if (input.title !== undefined) {
+  if (input.title !== undefined && input.title !== row.title) {
     changed.title = input.title;
     changedFields.push('title');
   }
-  if (input.goal !== undefined) {
+  if (input.goal !== undefined && input.goal !== row.goal) {
     changed.goal = input.goal;
     changedFields.push('goal');
   }
````
