# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a17479d`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/community-policy.ar.json              | 102 +++++++
 projects/sanad/product/content/safety/community-policy.en.json              | 102 +++++++
 projects/sanad/product/db/migrations/0026_moderation.sql                    |  99 ++++++
 projects/sanad/product/messages/ar/community.json                           |  15 +-
 projects/sanad/product/messages/ar/moderation.json                          | 156 ++++++++++
 projects/sanad/product/messages/en/community.json                           |  15 +-
 projects/sanad/product/messages/en/moderation.json                          | 156 ++++++++++
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |  18 +-
 projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx       |  41 ++-
 projects/sanad/product/src/app/[locale]/(app)/community/page.tsx            |  43 ++-
 projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx      |  73 +++++
 projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx           |  30 +-
 projects/sanad/product/src/app/[locale]/(app)/moderation/page.tsx           |  46 +++
 .../sanad/product/src/app/api/admin/moderation/cases/[id]/decision/route.ts |   3 +
 projects/sanad/product/src/app/api/admin/moderation/cases/route.ts          |   4 +
 .../sanad/product/src/app/api/admin/moderation/posts/[id]/verify/route.ts   |   7 +
 projects/sanad/product/src/app/api/community/comments/[id]/route.ts         |   6 +-
 projects/sanad/product/src/app/api/community/posts/[id]/route.ts            |   2 +
 projects/sanad/product/src/app/api/community/rules/accept/route.ts          |   3 +
 projects/sanad/product/src/app/api/fixes/[id]/report/route.ts               |   2 +
 projects/sanad/product/src/app/api/lessons/[id]/report/route.ts             |   2 +
 projects/sanad/product/src/app/api/moderation/notices/[id]/seen/route.ts    |   3 +
 projects/sanad/product/src/app/api/moderation/requests/route.ts             |   3 +
 projects/sanad/product/src/app/api/reports/route.ts                         |  44 +--
 projects/sanad/product/src/components/ui/notice.tsx                         |   3 +
 projects/sanad/product/src/db/schema/community.ts                           |  53 ++--
 projects/sanad/product/src/db/schema/index.ts                               |  19 +-
 projects/sanad/product/src/db/schema/moderation.ts                          | 141 +++++++++
 projects/sanad/product/src/modules/academy/service-approval.ts              |   7 +-
 projects/sanad/product/src/modules/assistant/context.ts                     |  69 +++++
 projects/sanad/product/src/modules/community/comments.ts                    |  73 ++++-
 projects/sanad/product/src/modules/community/components/CommentItem.tsx     | 185 ++++++++++++
 projects/sanad/product/src/modules/community/components/CommentSection.tsx  | 213 +++++--------
 projects/sanad/product/src/modules/community/components/PostCard.tsx        |  83 ++++-
 projects/sanad/product/src/modules/community/components/PostContent.tsx     |  34 ++-
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  62 ++--
 projects/sanad/product/src/modules/community/components/share-form-utils.ts |  60 ++++
 projects/sanad/product/src/modules/community/feed.ts                        |  28 +-
 projects/sanad/product/src/modules/community/hooks.ts                       |  36 ++-
 projects/sanad/product/src/modules/community/http-posts.ts                  |  70 ++++-
 projects/sanad/product/src/modules/community/http.ts                        |   2 +
 projects/sanad/product/src/modules/community/jobs.ts                        |   6 +-
 projects/sanad/product/src/modules/community/post-admin.ts                  |  11 +
 projects/sanad/product/src/modules/community/post-create.ts                 |   5 +-
 projects/sanad/product/src/modules/community/post-extra.ts                  |   7 +-
 projects/sanad/product/src/modules/community/post-read.ts                   |  27 +-
 projects/sanad/product/src/modules/community/reports.ts                     |  40 ++-
 projects/sanad/product/src/modules/community/schemas.ts                     |  58 ++++
 projects/sanad/product/src/modules/community/search-provider.ts             |  77 +++--
 projects/sanad/product/src/modules/community/service.ts                     |  20 +-
 projects/sanad/product/src/modules/community/similar-provider.ts            | 315 +++++++++++++++++++
 projects/sanad/product/src/modules/community/types.ts                       |  17 ++
 projects/sanad/product/src/modules/community/upload-access.ts               |   8 +
 projects/sanad/product/src/modules/community/user-data.ts                   |   6 +
 projects/sanad/product/src/modules/community/video.ts                       |   3 +
 projects/sanad/product/src/modules/community/view-helpers.ts                |  77 ++++-
 projects/sanad/product/src/modules/fixes/held.ts                            |  25 ++
 projects/sanad/product/src/modules/fixes/service.ts                         |  19 +-
 projects/sanad/product/src/modules/moderation/author.ts                     | 321 ++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/banned-words.ts               |  46 +++
 projects/sanad/product/src/modules/moderation/case-cleanup.ts               |  35 +++
 .../product/src/modules/moderation/components/AuthorModerationPanel.tsx     | 295 ++++++++++++++++++
 .../product/src/modules/moderation/components/CommentModerationControls.tsx | 309 +++++++++++++++++++
 .../product/src/modules/moderation/components/ModerationQueueClient.tsx     | 396 ++++++++++++++++++++++++
 .../product/src/modules/moderation/components/ModerationQueueParts.tsx      | 227 ++++++++++++++
 projects/sanad/product/src/modules/moderation/components/NoticesBox.tsx     |  98 ++++++
 projects/sanad/product/src/modules/moderation/components/PostEditForm.tsx   | 292 ++++++++++++++++++
 .../sanad/product/src/modules/moderation/components/RulesAcceptButton.tsx   |  59 ++++
 projects/sanad/product/src/modules/moderation/components/RulesPrompt.tsx    |  84 ++++++
 .../sanad/product/src/modules/moderation/components/VerifyPostPanel.tsx     | 177 +++++++++++
 projects/sanad/product/src/modules/moderation/db.ts                         | 187 ++++++++++++
 projects/sanad/product/src/modules/moderation/decision-direct.ts            | 233 ++++++++++++++
 projects/sanad/product/src/modules/moderation/decision-targets.ts           | 320 ++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/decision.ts                   | 375 +++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/edit.ts                       | 356 ++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/format.ts                     |  52 ++++
 projects/sanad/product/src/modules/moderation/http.ts                       | 158 ++++++++++
 projects/sanad/product/src/modules/moderation/job-ai.ts                     | 163 ++++++++++
 projects/sanad/product/src/modules/moderation/job-support.ts                | 276 +++++++++++++++++
 projects/sanad/product/src/modules/moderation/job.ts                        | 273 +++++++++++++++++
 projects/sanad/product/src/modules/moderation/policy-content.ts             |  53 ++++
 projects/sanad/product/src/modules/moderation/policy.ts                     | 397 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/prompts.ts                    |  97 ++++++
 projects/sanad/product/src/modules/moderation/queue-target.ts               | 114 +++++++
 projects/sanad/product/src/modules/moderation/queue-view.ts                 | 380 +++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/queue.ts                      | 158 ++++++++++
 projects/sanad/product/src/modules/moderation/register.ts                   |  39 +++
 projects/sanad/product/src/modules/moderation/reports.ts                    | 337 +++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/service.ts                    |  95 ++++++
 projects/sanad/product/src/modules/moderation/types.ts                      | 317 +++++++++++++++++++
 projects/sanad/product/src/modules/moderation/verify-hash.ts                |  78 +++++
 projects/sanad/product/src/modules/moderation/verify.ts                     | 217 +++++++++++++
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |  13 +
 projects/sanad/product/src/modules/records/prompts.ts                       |  43 +++
 projects/sanad/product/src/modules/records/similar.ts                       |  25 +-
 projects/sanad/product/src/modules/records/types.ts                         |   1 +
 projects/sanad/product/src/modules/safety/rules.ts                          |  11 +-
 projects/sanad/product/src/modules/search/providers/lessons.ts              |  30 +-
 projects/sanad/product/src/modules/search/suggestions.ts                    |  61 +++-
 projects/sanad/product/src/modules/search/word-query.ts                     |   4 +-
 projects/sanad/product/src/server/ai/scripted.ts                            |  33 ++
 projects/sanad/product/tests/e2e/community.spec.ts                          |  16 +-
 projects/sanad/product/tests/e2e/moderation-seed.ts                         | 169 +++++++++++
 projects/sanad/product/tests/e2e/moderation.spec.ts                         | 457 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/skills-helpers.ts                          |  15 +-
 projects/sanad/product/tests/fixtures/ai/moderation.cases.json              |  95 ++++++
 projects/sanad/product/tests/fixtures/ai/moderation.check.json              |  12 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  17 ++
 projects/sanad/product/tests/unit/community/account-delete.test.ts          |   6 +
 projects/sanad/product/tests/unit/community/helpers.ts                      |   2 +
 projects/sanad/product/tests/unit/community/routes-privacy.test.ts          |   2 +
 projects/sanad/product/tests/unit/community/share-privacy.test.ts           |  10 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts        | 163 ++++++++++
 projects/sanad/product/tests/unit/moderation/decision-helpers.ts            | 110 +++++++
 projects/sanad/product/tests/unit/moderation/limited-and-visible.test.ts    | 247 +++++++++++++++
 projects/sanad/product/tests/unit/moderation/policy-content.test.ts         |  46 +++
 projects/sanad/product/tests/unit/moderation/policy.test.ts                 | 481 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/queue-decisions.test.ts        | 292 ++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/quick-rules.test.ts            | 157 ++++++++++
 projects/sanad/product/tests/unit/moderation/reports-and-author.test.ts     | 585 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/reports-privacy.test.ts        | 218 ++++++++++++++
 projects/sanad/product/tests/unit/moderation/routes.test.ts                 | 419 ++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/service.test.ts                | 555 ++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/safety/rules.test.ts                      |  36 +++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                |  33 ++
 .../senior/21-academy-full/approval-practicals-recommendations.edge.test.ts |  19 +-
 .../sanad/product/tests/unit/senior/25-community/profile-social.test.ts     |   5 +-
 projects/sanad/product/tests/unit/senior/25-community/route-access.test.ts  |  12 +-
 projects/sanad/product/tests/unit/senior/25-community/share-privacy.test.ts |   4 +
 .../product/tests/unit/senior/26-moderation/author-controls.edge.test.ts    | 269 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/26-moderation/edits.edge.test.ts   | 334 ++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/26-moderation/fix-1.test.ts        | 302 +++++++++++++++++++
 projects/sanad/product/tests/unit/senior/26-moderation/helpers.ts           |  66 ++++
 .../product/tests/unit/senior/26-moderation/job-and-edits.edge.test.ts      | 230 ++++++++++++++
 .../product/tests/unit/senior/26-moderation/policy-decisions.edge.test.ts   | 314 +++++++++++++++++++
 .../sanad/product/tests/unit/senior/26-moderation/quick-rules.edge.test.ts  | 168 +++++++++++
 .../product/tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts  | 459 ++++++++++++++++++++++++++++
 .../product/tests/unit/senior/26-moderation/reports-route.edge.test.ts      | 169 +++++++++++
 projects/sanad/product/tests/unit/senior/26-moderation/ui.edge.test.ts      | 242 +++++++++++++++
 .../product/tests/unit/senior/26-moderation/verified-community.test.ts      | 506 +++++++++++++++++++++++++++++++
 142 files changed, 16932 insertions(+), 382 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/moderation/decision-targets.ts b/projects/sanad/product/src/modules/moderation/decision-targets.ts
index 2291880..d956288 100644
--- a/projects/sanad/product/src/modules/moderation/decision-targets.ts
+++ b/projects/sanad/product/src/modules/moderation/decision-targets.ts
@@ -109,6 +109,18 @@ export function targetAwaitsDecision(target: DecisionTargetInfo): boolean {
   );
 }
 
+/**
+ * True for a post or comment that waits or was turned down: only "publish" can
+ * show it, never "show again". Reports also hide comments; those can come back.
+ */
+export function isUnpublished(status: string | undefined, trigger: string): boolean {
+  return (
+    status === 'pending' ||
+    status === 'rejected' ||
+    (status === 'hidden' && trigger !== 'reports')
+  );
+}
+
 export function postOutcomeForStatus(status: PostStatus): ModerationOutcome {
   if (status === 'published') return 'published';
   if (status === 'limited') return 'limited';
diff --git a/projects/sanad/product/src/modules/moderation/decision.ts b/projects/sanad/product/src/modules/moderation/decision.ts
index 1f46048..1c75fdd 100644
--- a/projects/sanad/product/src/modules/moderation/decision.ts
+++ b/projects/sanad/product/src/modules/moderation/decision.ts
@@ -23,6 +23,7 @@ import {
 } from './db';
 import {
   applyDecisionToTarget,
+  isUnpublished,
   loadDecisionTarget,
   postOutcomeForStatus,
   targetAwaitsDecision,
@@ -205,7 +206,10 @@ export async function decideModerationCase(
     !humanActionsFor({
       targetType: caseRow.targetType,
       safetyLevel: safetyLevel ?? null,
-      pending: awaitsDecision,
+      unpublished: isUnpublished(
+        target.postRow?.status ?? target.commentRow?.status,
+        caseRow.trigger,
+      ),
     }).includes(input.action)
   ) {
     throw new AppError('bad_request', 400, { detail: 'action_not_allowed' });
diff --git a/projects/sanad/product/src/modules/moderation/policy.ts b/projects/sanad/product/src/modules/moderation/policy.ts
index 448c66b..e4f6dd2 100644
--- a/projects/sanad/product/src/modules/moderation/policy.ts
+++ b/projects/sanad/product/src/modules/moderation/policy.ts
@@ -246,14 +246,14 @@ const LESSON_ACTIONS: AllowedHumanAction[] = ['dismiss', 'release'];
 export function humanActionsFor(input: {
   targetType: 'post' | 'comment' | 'lesson' | 'fix';
   safetyLevel: RiskLevel | null;
-  /** The content waits for its first decision, so there is nothing to restore. */
-  pending: boolean;
+  /** See isUnpublished in decision-targets: there is nothing to restore. */
+  unpublished: boolean;
 }): AllowedHumanAction[] {
   if (input.targetType === 'lesson') return [...LESSON_ACTIONS];
   if (input.safetyLevel === 'professional_only') {
     return [...PROFESSIONAL_ONLY_ACTIONS];
   }
-  if (input.pending && input.targetType !== 'fix') {
+  if (input.unpublished && input.targetType !== 'fix') {
     return ALLOWED_HUMAN_ACTIONS.filter(
       (action) => action !== 'dismiss' && action !== 'release',
     );
diff --git a/projects/sanad/product/src/modules/moderation/queue-view.ts b/projects/sanad/product/src/modules/moderation/queue-view.ts
index 6c60110..ea4c997 100644
--- a/projects/sanad/product/src/modules/moderation/queue-view.ts
+++ b/projects/sanad/product/src/modules/moderation/queue-view.ts
@@ -17,6 +17,7 @@ import type { CommunityMediaView } from '@/modules/community/types';
 import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
 import { buildTargetView } from './queue-target';
 import { getProjectRiskLevel, postTextForModeration } from './db';
+import { isUnpublished } from './decision-targets';
 import { humanActionsFor, runQuickRules } from './policy';
 import type {
   ModerationAiResult,
@@ -338,9 +339,10 @@ export async function buildQueueItems(
       Boolean(postForRequest?.reviewRequestedAt) ||
       Boolean(commentForRequest?.reviewRequestedAt);
     const isOwn = authorId !== null && authorId === viewer.id;
-    const pending =
-      postForRequest?.status === 'pending' ||
-      commentForRequest?.status === 'pending';
+    const unpublished = isUnpublished(
+      postForRequest?.status ?? commentForRequest?.status,
+      row.trigger,
+    );
     return {
       id: row.id,
       targetType: row.targetType,
@@ -366,7 +368,7 @@ export async function buildQueueItems(
         : humanActionsFor({
             targetType: row.targetType,
             safetyLevel: quick?.safetyLevel ?? null,
-            pending,
+            unpublished,
           }),
       reports: {
         count: reportItems.length,
diff --git a/projects/sanad/product/tests/unit/moderation/queue-decisions.test.ts b/projects/sanad/product/tests/unit/moderation/queue-decisions.test.ts
index b1e4596..2a7aa49 100644
--- a/projects/sanad/product/tests/unit/moderation/queue-decisions.test.ts
+++ b/projects/sanad/product/tests/unit/moderation/queue-decisions.test.ts
@@ -15,6 +15,7 @@ import {
   listModerationCases,
   listUserNotices,
   moderatePostDirect,
+  requestReview,
 } from '@/modules/moderation/service';
 import {
   cleanUp,
@@ -144,13 +145,11 @@ describe('a waiting item is never left without a decision', () => {
     const warn = () =>
       decideModerationCase(huda.id, caseId, { action: 'warn', reason: REASON }, { db });
     const taps = await Promise.allSettled([warn(), warn()]);
-    expect(taps.some((tap) => tap.status === 'fulfilled')).toBe(true);
+    expect(taps.filter((tap) => tap.status === 'fulfilled')).toHaveLength(1);
     const warnings = (await listUserNotices(rana.id, { db })).filter(
       (notice) => notice.kind === 'warning',
     );
-    expect(warnings).toHaveLength(
-      taps.filter((tap) => tap.status === 'fulfilled').length,
-    );
+    expect(warnings).toHaveLength(1);
     expect((await caseRow(db, caseId)).status).toBe('waiting');
     expect((await postRow(db, postId)).status).toBe('pending');
 
@@ -195,6 +194,32 @@ describe('a waiting item is never left without a decision', () => {
     },
   );
 
+  it('offers no "dismiss" or "release" when a turned-down post or comment is asked about', async () => {
+    const { db, rana, huda } = await setup();
+    const moderationReason = { code: 'dangerous_advice' };
+    const postId = await insertPost(db, rana.id, { status: 'rejected', moderationReason });
+    const parentId = await insertPost(db, huda.id);
+    const { id } = await createComment(rana.id, parentId, { body: 'Hold it by hand.' }, { db });
+    await db
+      .update(schema.comments)
+      .set({ status: 'hidden', moderationReason })
+      .where(eq(schema.comments.id, id));
+    await requestReview(rana.id, 'post', postId, { db });
+    await requestReview(rana.id, 'comment', id, { db });
+    const { items } = await listModerationCases({ id: huda.id, role: 'reviewer' }, {}, { db });
+    expect(items).toHaveLength(2);
+    for (const item of items) {
+      expect(item.allowedHumanActions).toContain('publish');
+      for (const action of ['dismiss', 'release'] as const) {
+        expect(item.allowedHumanActions).not.toContain(action);
+        await expect(
+          decideModerationCase(huda.id, item.id, { action, reason: REASON }, { db }),
+        ).rejects.toMatchObject({ details: { detail: 'action_not_allowed' } });
+      }
+    }
+    expect(await postRow(db, postId)).toMatchObject({ status: 'rejected', moderationReason });
+  });
+
   it('keeps a held lesson hidden: only showing it again closes its case', async () => {
     const { db, huda } = await setup();
     const courseId = crypto.randomUUID();
````
