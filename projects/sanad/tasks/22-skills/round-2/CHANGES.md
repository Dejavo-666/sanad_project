# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `b01b2ae`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0022_skills.sql                        |  45 +++
 projects/sanad/product/messages/ar/skills.json                              | 232 +++++++++++++++
 projects/sanad/product/messages/en/skills.json                              | 232 +++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx     |  17 +-
 projects/sanad/product/src/app/[locale]/(app)/review/page.tsx               | 170 +++++++++++
 .../sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx | 149 ++++++++++
 projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx               |  88 ++++++
 projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx        | 279 ++++++++++++++++++
 .../sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx     |  22 ++
 projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx     | 117 ++++++++
 projects/sanad/product/src/app/api/achievements/route.ts                    |   8 +
 projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts     |   4 +
 projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts              |   9 +
 projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts     |   3 +
 projects/sanad/product/src/app/api/admin/reviews/route.ts                   |   3 +
 .../product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts  |   3 +
 projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts      |   7 +
 projects/sanad/product/src/app/api/skills/route.ts                          |   3 +
 projects/sanad/product/src/app/globals.css                                  |  22 ++
 projects/sanad/product/src/components/shell/AppShell.tsx                    |   4 +-
 projects/sanad/product/src/components/shell/BottomNav.tsx                   |   2 +-
 projects/sanad/product/src/components/shell/SideNav.tsx                     |   2 +-
 projects/sanad/product/src/components/shell/TestModeBanner.tsx              |   2 +-
 projects/sanad/product/src/components/shell/TopBar.tsx                      |   2 +-
 projects/sanad/product/src/config/nav.ts                                    |   2 +-
 projects/sanad/product/src/db/schema/index.ts                               |  11 +-
 projects/sanad/product/src/db/schema/learning.ts                            | 166 ++++-------
 projects/sanad/product/src/db/schema/regions.ts                             | 119 ++++++++
 projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx     |  82 +++++-
 projects/sanad/product/src/modules/skills/achievement-views.ts              | 198 +++++++++++++
 .../product/src/modules/skills/components/CertificateVisibilityToggle.tsx   |  67 +++++
 .../sanad/product/src/modules/skills/components/MissingRequirementsList.tsx |  68 +++++
 .../sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx | 222 ++++++++++++++
 projects/sanad/product/src/modules/skills/components/PrintButton.tsx        |  26 ++
 projects/sanad/product/src/modules/skills/components/RecordDocument.tsx     | 234 +++++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx | 190 ++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewDetail.tsx       | 240 +++++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx     | 111 +++++++
 projects/sanad/product/src/modules/skills/components/SkillCategoryCard.tsx  | 199 +++++++++++++
 projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx       |  94 ++++++
 projects/sanad/product/src/modules/skills/error-messages.ts                 |  75 +++++
 projects/sanad/product/src/modules/skills/format.ts                         |  16 +
 projects/sanad/product/src/modules/skills/http.ts                           | 209 +++++++++++++
 projects/sanad/product/src/modules/skills/jobs.ts                           |  19 ++
 projects/sanad/product/src/modules/skills/level-facts.ts                    |  36 +++
 projects/sanad/product/src/modules/skills/practical-definitions.ts          |  34 +++
 projects/sanad/product/src/modules/skills/profile-builders.ts               | 252 ++++++++++++++++
 projects/sanad/product/src/modules/skills/profile-missing.ts                | 220 ++++++++++++++
 projects/sanad/product/src/modules/skills/rules.ts                          | 238 +++++++++++++++
 projects/sanad/product/src/modules/skills/service-achievements.ts           | 376 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-certificates.ts           | 233 +++++++++++++++
 projects/sanad/product/src/modules/skills/service-export.ts                 |  67 +++++
 projects/sanad/product/src/modules/skills/service-helpers.ts                |  99 +++++++
 projects/sanad/product/src/modules/skills/service-precheck.ts               | 185 ++++++++++++
 projects/sanad/product/src/modules/skills/service-profile.ts                | 309 +++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-review-view.ts            | 265 +++++++++++++++++
 projects/sanad/product/src/modules/skills/service-reviews.ts                | 322 ++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-submissions.ts            | 328 +++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-tasks.ts                  | 192 ++++++++++++
 projects/sanad/product/src/modules/skills/service.ts                        |  67 +++++
 projects/sanad/product/src/modules/skills/skills-copy.ts                    |  26 ++
 projects/sanad/product/src/modules/skills/types.ts                          | 390 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/skills/upload-access.ts                  |  47 +++
 projects/sanad/product/src/modules/skills/user-data.ts                      |  40 ++-
 projects/sanad/product/src/modules/uploads/service.ts                       |   2 +
 projects/sanad/product/src/server/jobs-runner.ts                            |   1 +
 projects/sanad/product/tests/e2e/skills-helpers.ts                          | 282 ++++++++++++++++++
 projects/sanad/product/tests/e2e/skills.spec.ts                             | 417 ++++++++++++++++++++++++++
 projects/sanad/product/tests/fixtures/ai/skills.precheck.json               |  34 +++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  18 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 .../product/tests/unit/senior/22-skills/certificate-review-row.edge.test.ts | 171 +++++++++++
 .../sanad/product/tests/unit/senior/22-skills/certificates.edge.test.ts     | 342 ++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/error-messages.edge.test.ts   | 169 +++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fix-a2.test.ts           | 151 ++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fix-a3.test.ts           | 171 +++++++++++
 .../product/tests/unit/senior/22-skills/fresh-certificate-page.test.ts      | 273 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fresh-home-slot.test.ts  | 229 +++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-level-facts.test.ts     | 213 ++++++++++++++
 .../product/tests/unit/senior/22-skills/fresh-precheck-storage.test.ts      |  96 ++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-record-document.test.ts | 229 +++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-record-page.test.ts     | 327 +++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-review-detail.test.ts   | 338 +++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts     | 401 +++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-verify-page.test.ts     | 276 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/helpers.ts               | 463 +++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/own-submission.edge.test.ts   | 157 ++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts    | 370 +++++++++++++++++++++++
 .../product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts      | 255 ++++++++++++++++
 .../product/tests/unit/senior/22-skills/profile-achievements.edge.test.ts   | 570 ++++++++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/profile-links.edge.test.ts    |  89 ++++++
 .../sanad/product/tests/unit/senior/22-skills/public-skills.edge.test.ts    | 143 +++++++++
 .../product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts    | 185 ++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/review-page-own.edge.test.ts  | 182 ++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/reviews.edge.test.ts     | 564 +++++++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/routes-privacy.edge.test.ts   | 489 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/rules.edge.test.ts       | 430 +++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/schema-indexes.edge.test.ts   |  43 +++
 projects/sanad/product/tests/unit/senior/22-skills/submissions.edge.test.ts | 495 +++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts  | 467 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/access.test.ts                     | 176 +++++++++++
 projects/sanad/product/tests/unit/skills/achievements.test.ts               | 285 ++++++++++++++++++
 projects/sanad/product/tests/unit/skills/helpers.ts                         | 317 ++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/reviews.test.ts                    | 444 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/rules.test.ts                      | 262 +++++++++++++++++
 projects/sanad/product/tests/unit/skills/submissions.test.ts                | 491 +++++++++++++++++++++++++++++++
 107 files changed, 18390 insertions(+), 129 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0022_skills.sql b/projects/sanad/product/db/migrations/0022_skills.sql
index 939cc98..cada774 100644
--- a/projects/sanad/product/db/migrations/0022_skills.sql
+++ b/projects/sanad/product/db/migrations/0022_skills.sql
@@ -17,6 +17,8 @@ ALTER TABLE practical_submissions
 ALTER TABLE practical_submissions
   ADD COLUMN decided_at timestamptz;
 
+CREATE INDEX practical_submissions_project_id_idx ON practical_submissions(project_id);
+
 CREATE UNIQUE INDEX practical_submissions_one_submitted_uidx
   ON practical_submissions(task_id, user_id)
   WHERE status = 'submitted';
diff --git a/projects/sanad/product/messages/ar/skills.json b/projects/sanad/product/messages/ar/skills.json
index 4e56ded..45dfa61 100644
--- a/projects/sanad/product/messages/ar/skills.json
+++ b/projects/sanad/product/messages/ar/skills.json
@@ -15,11 +15,11 @@
     "lesson": "درس مكتمل",
     "certificate": "شهادة"
   },
-  "reviewedBy": "{count, plural, zero {لم يراجعه أي مراجع بعد} one {راجعه مراجع واحد} two {راجعه مراجعان} few {راجعه # مراجعين} many {راجعه # مراجعًا} other {راجعه # مراجع}}",
+  "reviewedBy": "{count, plural, =0 {لم يراجعه أي مراجع بعد} one {راجعه مراجع واحد} two {راجعه مراجعان} few {راجعه # مراجعين} many {راجعه # مراجعًا} other {راجعه # مراجع}}",
   "page": {
     "eyebrow": "المهارات",
     "title": "مهاراتك وشهاداتك",
-    "description": "ما تعلمته من الدروس والمشاريع والعمل العملي. لا تُحتسب القدرة العملية إلا بعد أن يراجع إنسان دليلك.",
+    "description": "ما تعلمته من الدروس والمشاريع والعمل العملي. لا تُحتسب القدرة العملية إلا بعد أن يؤكد مراجع دليلك.",
     "recordLink": "افتح سجل التعلّم الكامل",
     "experienceTitle": "خبرتك من سجلاتك",
     "completedProjects": "المشاريع المكتملة: {count}",
@@ -61,7 +61,7 @@
     "solvedProject": "{count, plural, zero {أنهِ مشروعًا محلولًا في {category}} one {أنهِ مشروعًا محلولًا واحدًا آخر في {category}} two {أنهِ مشروعين محلولين آخرين في {category}} few {أنهِ # مشاريع محلولة أخرى في {category}} many {أنهِ # مشروعًا محلولًا آخر في {category}} other {أنهِ # مشروع محلول آخر في {category}}}",
     "approvedPractical": "{count, plural, zero {احصل على مهمة عملية موافق عليها في {category}} one {احصل على مهمة عملية أخرى موافق عليها في {category}} two {احصل على مهمتين عمليتين أخريين موافق عليهما في {category}} few {احصل على # مهام عملية أخرى موافق عليها في {category}} many {احصل على # مهمة عملية أخرى موافق عليها في {category}} other {احصل على # مهمة عملية أخرى موافق عليها في {category}}}",
     "practicalLevel2": "احصل على مهمة عملية واحدة موافق عليها من المستوى 2 أو أعلى في {category}",
-    "reviewers": "{count, plural, zero {راجع عملك المراجعون في {category}} one {راجع عملك مراجع مختلف واحد آخر في {category}} two {راجع عملك مراجعان مختلفان آخران في {category}} few {راجع عملك # مراجعين مختلفين آخرين في {category}} many {راجع عملك # مراجعًا مختلفًا آخر في {category}} other {راجع عملك # مراجع مختلف آخر في {category}}}"
+    "reviewers": "{count, plural, zero {اطلب موافقة مراجعين مختلفين على عملك في {category}} one {اطلب موافقة مراجع آخر مختلف على عملك في {category}} two {اطلب موافقة مراجعَين آخرَين مختلفَين على عملك في {category}} few {اطلب موافقة # مراجعين آخرين مختلفين على عملك في {category}} many {اطلب موافقة # مراجعًا آخر مختلفًا على عملك في {category}} other {اطلب موافقة # مراجع آخر مختلف على عملك في {category}}}"
   },
   "practical": {
     "eyebrow": "مهمة عملية",
@@ -86,7 +86,7 @@
     "submittedText": "سينظر أحد المراجعين إلى دليلك. يمكنك العودة إلى هذه الصفحة لمعرفة النتيجة.",
     "returnedTitle": "أُعيد لتعديله",
     "returnedText": "اقرأ الملاحظات وأصلح ما طُلب ثم أرسل من جديد.",
-    "withdrawnTitle": "سُحب الموافقة على العمل",
+    "withdrawnTitle": "سُحبت الموافقة على العمل",
     "withdrawnText": "سُحبت هذه الموافقة. يمكنك إرسال دليل جديد.",
     "approvedTitle": "موافق عليه",
     "approvedText": "أكّد أحد المراجعين هذه المهمة العملية.",
@@ -122,7 +122,7 @@
     "completedOn": "اكتمل في {date}",
     "testedOutOn": "اجتيز بالاختبار في {date}",
     "levelDoneOn": "اكتمل في {date}",
-    "approvedOn": "وُوفق عليه في {date}",
+    "approvedOn": "تمت الموافقة عليه في {date}",
     "withdrawnOn": "سُحبت الموافقة في {date}",
     "codeLabel": "رمز الشهادة: {code}",
     "viewCertificate": "افتح الشهادة",
@@ -186,14 +186,14 @@
     "notesTitle": "ملاحظات المتعلّم",
     "projectTitle": "المشروع المرتبط: {title}",
     "feedbackTitle": "ملاحظات للمتعلّم",
-    "feedbackHint": "اكتب 10 أحرف على الأقل عند إعادة الإرسال.",
+    "feedbackHint": "اكتب 10 أحرف على الأقل عند إعادة الإرسال إلى المتعلّم لتعديله.",
     "feedbackPlaceholder": "اكتب ملاحظات واضحة ومحددة.",
     "approveButton": "وافق",
     "returnButton": "أعد مع ملاحظات",
     "submitting": "جارٍ الحفظ...",
     "approveError": "تعذّر حفظ القرار. حاول مرة أخرى.",
     "approveRequiresAll": "أجب عن كل نقاط التقييم قبل الموافقة.",
-    "returnRequiresFeedback": "اكتب 10 أحرف على الأقل قبل الإعادة.",
+    "returnRequiresFeedback": "اكتب 10 أحرف على الأقل قبل إعادته إلى المتعلّم.",
     "selfReviewError": "لا يمكنك مراجعة عملك الخاص.",
     "precheckTitle": "فحص أولي بالذكاء الاصطناعي، وليس قرارًا",
     "precheckUnavailable": "لا يوجد فحص أولي متاح",
diff --git a/projects/sanad/product/messages/en/skills.json b/projects/sanad/product/messages/en/skills.json
index 2bbc780..7395209 100644
--- a/projects/sanad/product/messages/en/skills.json
+++ b/projects/sanad/product/messages/en/skills.json
@@ -15,7 +15,7 @@
     "lesson": "Lesson finished",
     "certificate": "Certificate"
   },
-  "reviewedBy": "{count, plural, zero {Not reviewed by a person yet} one {Reviewed by # reviewer} other {Reviewed by # reviewers}}",
+  "reviewedBy": "{count, plural, =0 {Not reviewed by a person yet} one {Reviewed by # reviewer} other {Reviewed by # reviewers}}",
   "page": {
     "eyebrow": "Skills",
     "title": "Your skills and certificates",
@@ -55,7 +55,7 @@
     "level": "Finish level {level} in {category}",
     "module": "Finish the module: {module}",
     "moduleNotWritten": "Lessons not written yet: {module}",
-    "finishLesson": "{count, plural, zero {Finish lessons in {category}} one {Finish # more lesson in {category}} other {Finish # more lessons in {category}}}",
+    "finishLesson": "{count, plural, =0 {Finish lessons in {category}} one {Finish # more lesson in {category}} other {Finish # more lessons in {category}}}",
     "startProject": "{count, plural, one {Start # project in {category}} other {Start # projects in {category}}}",
     "completeProject": "{count, plural, one {Complete # project in {category}} other {Complete # projects in {category}}}",
     "solvedProject": "{count, plural, one {Finish # more solved project in {category}} other {Finish # more solved projects in {category}}}",
diff --git a/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
index cb5277b..3552b9c 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
@@ -14,7 +14,7 @@ import { isAppError } from '@/lib/errors';
 import { formatSkillDate } from '@/modules/skills/format';
 import { ReviewDetail } from '@/modules/skills/components/ReviewDetail';
 import {
-  getReviewSubmission,
+  getReviewSubmissionForReviewer,
   listReviewHistory,
   listReviewQueue,
 } from '@/modules/skills/service';
@@ -51,15 +51,15 @@ export default async function ReviewPage({
   const requestedId = firstParam(query.submission)?.trim();
   const [t, queue, history] = await Promise.all([
     getTranslations('skills.review'),
-    listReviewQueue(),
-    listReviewHistory(),
+    listReviewQueue(user.id),
+    listReviewHistory(user.id),
   ]);
   const selectedId = requestedId ?? queue[0]?.id ?? null;
 
   let selected: ReviewSubmissionView | null = null;
   if (selectedId) {
     try {
-      selected = await getReviewSubmission(selectedId);
+      selected = await getReviewSubmissionForReviewer(user.id, selectedId);
     } catch (error) {
       if (isAppError(error) && error.code === 'not_found') {
         notFound();
diff --git a/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
index 861c11b..2937846 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
@@ -110,14 +110,16 @@ export default async function CertificatePage({
               <Tech mono>{certificate.codeFormatted}</Tech>
             </dd>
           </div>
-          <div className="min-w-0">
-            <dt className="text-sm font-medium text-muted">
-              {t('certificate.reviewLabel')}
-            </dt>
-            <dd className="text-base font-medium text-ink">
-              {t('reviewedBy', { count: certificate.reviewerCount })}
-            </dd>
-          </div>
+          {certificate.kindKey === 'practical' ? (
+            <div className="min-w-0" data-testid="certificate-review-row">
+              <dt className="text-sm font-medium text-muted">
+                {t('certificate.reviewLabel')}
+              </dt>
+              <dd className="text-base font-medium text-ink">
+                {t('reviewedBy', { count: certificate.reviewerCount })}
+              </dd>
+            </div>
+          ) : null}
         </dl>
 
         <div className="border-t border-line pt-4">
diff --git a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
index c5e3323..d73ec97 100644
--- a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
@@ -93,14 +93,16 @@ export default async function VerifyCertificatePage({
             {formatSkillDate(certificate.date, pageLocale)}
           </dd>
         </div>
-        <div>
-          <dt className="text-sm font-medium text-muted">
-            {t('certificate.reviewLabel')}
-          </dt>
-          <dd className="font-medium text-ink">
-            {t('reviewedBy', { count: certificate.reviewerCount })}
-          </dd>
-        </div>
+        {certificate.kindKey === 'practical' ? (
+          <div data-testid="verify-review-row">
+            <dt className="text-sm font-medium text-muted">
+              {t('certificate.reviewLabel')}
+            </dt>
+            <dd className="font-medium text-ink">
+              {t('reviewedBy', { count: certificate.reviewerCount })}
+            </dd>
+          </div>
+        ) : null}
       </dl>
 
       <p
diff --git a/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx b/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
index 707355e..770a30a 100644
--- a/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
+++ b/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
@@ -16,6 +16,7 @@ import { useRouter } from '@/i18n/navigation';
 import { UploadButton } from '@/modules/uploads/components/UploadButton';
 import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
 import type { Upload } from '@/modules/uploads/types';
+import { readSkillsApiError } from '../error-messages';
 import type {
   PracticalSubmissionStatus,
   SkillProjectChoice,
@@ -35,6 +36,7 @@ export function PracticalSubmissionForm({
   lockedStatus,
 }: PracticalSubmissionFormProps) {
   const t = useTranslations('skills.practical');
+  const tErrors = useTranslations('skills.errors');
   const router = useRouter();
   const [uploads, setUploads] = useState<Upload[]>([]);
   const [notes, setNotes] = useState('');
@@ -95,16 +97,12 @@ export function PracticalSubmissionForm({
         },
       );
       if (!response.ok) {
-        let message = t('errorGeneric');
-        try {
-          const payload = (await response.json()) as {
-            error?: { message?: string };
-          };
-          if (payload.error?.message) message = payload.error.message;
-        } catch {
-          // wf-ok: keep the localized fallback when the error body is not JSON.
-        }
-        setError(message);
+        const apiError = await readSkillsApiError(response);
+        setError(
+          apiError.key
+            ? tErrors(apiError.key)
+            : (apiError.message ?? t('errorGeneric')),
+        );
         setSubmitting(false);
         return;
       }
diff --git a/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx b/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
index ae4ab30..06bfdb0 100644
--- a/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
+++ b/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
@@ -6,6 +6,7 @@ import { useTranslations } from 'next-intl';
 import { Button, Field, Textarea } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { useRouter } from '@/i18n/navigation';
+import { readSkillsApiError } from '../error-messages';
 import type {
   LocalizedList,
   MarkingResult,
@@ -23,6 +24,7 @@ export function ReviewDecisionForm({
   locale,
 }: ReviewDecisionFormProps) {
   const t = useTranslations('skills.review');
+  const tErrors = useTranslations('skills.errors');
   const router = useRouter();
   const [results, setResults] = useState<Record<number, MarkingResult>>({});
   const [feedback, setFeedback] = useState('');
@@ -64,21 +66,12 @@ export function ReviewDecisionForm({
         },
       );
       if (!response.ok) {
-        let message = t('approveError');
-        try {
-          const payload = (await response.json()) as {
-            error?: {
-              message?: string;
-              details?: { reason?: string };
-            };
-          };
-          if (payload.error?.details?.reason === 'self_review') {
-            message = t('selfReviewError');
-          } else if (payload.error?.message) {
-            message = payload.error.message;
-          }
-        } catch {
-          // wf-ok: keep the localized fallback when the error body is not JSON.
+        const apiError = await readSkillsApiError(response);
+        let message = apiError.message ?? t('approveError');
+        if (apiError.reason === 'self_review') {
+          message = t('selfReviewError');
+        } else if (apiError.key) {
+          message = tErrors(apiError.key);
         }
         setError(message);
         setSaving(false);
diff --git a/projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx b/projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx
index 219a501..07ef5fa 100644
--- a/projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx
+++ b/projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx
@@ -5,6 +5,7 @@ import { useTranslations } from 'next-intl';
 import { Button, Field, Textarea } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { useRouter } from '@/i18n/navigation';
+import { readSkillsApiError } from '../error-messages';
 
 export type WithdrawFormProps = {
   submissionId: string;
@@ -13,6 +14,7 @@ export type WithdrawFormProps = {
 
 export function WithdrawForm({ submissionId, locale }: WithdrawFormProps) {
   const t = useTranslations('skills.review');
+  const tErrors = useTranslations('skills.errors');
   const router = useRouter();
   const [reason, setReason] = useState('');
   const [saving, setSaving] = useState(false);
@@ -38,16 +40,12 @@ export function WithdrawForm({ submissionId, locale }: WithdrawFormProps) {
         },
       );
       if (!response.ok) {
-        let message = t('withdrawError');
-        try {
-          const payload = (await response.json()) as {
-            error?: { message?: string };
-          };
-          if (payload.error?.message) message = payload.error.message;
-        } catch {
-          // wf-ok: keep the localized fallback when the error body is not JSON.
-        }
-        setError(message);
+        const apiError = await readSkillsApiError(response);
+        setError(
+          apiError.key
+            ? tErrors(apiError.key)
+            : (apiError.message ?? t('withdrawError')),
+        );
         setSaving(false);
         return;
       }
diff --git a/projects/sanad/product/src/modules/skills/error-messages.ts b/projects/sanad/product/src/modules/skills/error-messages.ts
new file mode 100644
index 0000000..af8ac75
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/error-messages.ts
@@ -0,0 +1,75 @@
+/**
+ * Maps a skills API error to a specific message key in `skills.errors`, so a
+ * learner or reviewer sees "This submission has already been decided" rather
+ * than the generic conflict text. Shared by the practical submission form,
+ * the review decision form and the withdraw form (client-safe, no server code).
+ */
+
+export type SkillsErrorKey =
+  | 'alreadySubmitted'
+  | 'alreadyApproved'
+  | 'alreadyDecided'
+  | 'invalidUploads';
+
+const REASON_KEYS: Readonly<Record<string, SkillsErrorKey>> = {
+  already_submitted: 'alreadySubmitted',
+  already_approved: 'alreadyApproved',
+  already_decided: 'alreadyDecided',
+};
+
+const DETAIL_KEYS: Readonly<Record<string, SkillsErrorKey>> = {
+  invalid_evidence_count: 'invalidUploads',
+  invalid_evidence_type: 'invalidUploads',
+  duplicate_upload: 'invalidUploads',
+};
+
+function stringField(value: unknown, name: string): string | null {
+  if (typeof value !== 'object' || value === null) return null;
+  const field = (value as Record<string, unknown>)[name];
+  return typeof field === 'string' ? field : null;
+}
+
+/** The `skills.errors` key for an error's `details`, or null when none fits. */
+export function skillsErrorKey(details: unknown): SkillsErrorKey | null {
+  const reason = stringField(details, 'reason');
+  if (reason && Object.hasOwn(REASON_KEYS, reason)) return REASON_KEYS[reason]!;
+  const detail = stringField(details, 'detail');
+  if (detail && Object.hasOwn(DETAIL_KEYS, detail)) return DETAIL_KEYS[detail]!;
+  return null;
+}
+
+export type SkillsApiError = {
+  /** `details.reason` as sent by the server, e.g. `self_review`. */
+  reason: string | null;
+  /** The specific `skills.errors` key, when one fits. */
+  key: SkillsErrorKey | null;
+  /** The server's localized generic message, used as the fallback. */
+  message: string | null;
+};
+
+/** Reads a failed skills API response; a body that is not JSON gives nulls. */
+export async function readSkillsApiError(
+  response: Response,
+): Promise<SkillsApiError> {
+  let payload: unknown;
+  try {
+    payload = await response.json();
+  } catch {
+    // wf-ok: a body that is not JSON has no error details; the caller then
+    // shows its own localized fallback text.
+    return { reason: null, key: null, message: null };
+  }
+  const errorBody =
+    typeof payload === 'object' && payload !== null
+      ? (payload as { error?: unknown }).error
+      : undefined;
+  const details =
+    typeof errorBody === 'object' && errorBody !== null
+      ? (errorBody as { details?: unknown }).details
+      : undefined;
+  return {
+    reason: stringField(details, 'reason'),
+    key: skillsErrorKey(details),
+    message: stringField(errorBody, 'message'),
+  };
+}
diff --git a/projects/sanad/product/src/modules/skills/http.ts b/projects/sanad/product/src/modules/skills/http.ts
index 559376c..ceb3ddb 100644
--- a/projects/sanad/product/src/modules/skills/http.ts
+++ b/projects/sanad/product/src/modules/skills/http.ts
@@ -17,7 +17,7 @@ import { getAchievementsForUser } from './achievement-views';
 import { setAchievementVisibility } from './service-certificates';
 import { getSkillProfile } from './service-profile';
 import {
-  getReviewSubmission,
+  getReviewSubmissionForReviewer,
   listReviewQueue,
 } from './service-review-view';
 import {
@@ -153,8 +153,8 @@ export function createPracticalSubmissionGetRoute(
 export function createReviewQueueGetRoute(deps: SkillsRouteDeps = {}) {
   return apiRoute(
     { auth: 'reviewer', getSession: deps.getSession },
-    async () => ({
-      items: await listReviewQueue({ db: deps.db }),
+    async ({ user }) => ({
+      items: await listReviewQueue(user.id, { db: deps.db }),
     }),
   );
 }
@@ -162,10 +162,12 @@ export function createReviewQueueGetRoute(deps: SkillsRouteDeps = {}) {
 export function createReviewDetailGetRoute(deps: SkillsRouteDeps = {}) {
   return apiRoute(
     { auth: 'reviewer', getSession: deps.getSession },
-    async ({ params }) => ({
-      submission: await getReviewSubmission(requireParam(params, 'id'), {
-        db: deps.db,
-      }),
+    async ({ user, params }) => ({
+      submission: await getReviewSubmissionForReviewer(
+        user.id,
+        requireParam(params, 'id'),
+        { db: deps.db },
+      ),
     }),
   );
 }
diff --git a/projects/sanad/product/src/modules/skills/profile-builders.ts b/projects/sanad/product/src/modules/skills/profile-builders.ts
index 948e0d0..b0b7b27 100644
--- a/projects/sanad/product/src/modules/skills/profile-builders.ts
+++ b/projects/sanad/product/src/modules/skills/profile-builders.ts
@@ -14,11 +14,14 @@ import {
   buildMissingForNextLevel,
   type MissingContext,
 } from './profile-missing';
-import { nextLevelFor } from './rules';
+import { nextLevelFor, REQUIRED_COMPETENCY_LEVEL } from './rules';
 import { parseLocalizedText } from './service-helpers';
 import type {
+  AchievementView,
   ApprovedTaskSummary,
   ModuleSummary,
+  PublicApprovedTask,
+  PublicSkillCategory,
   SkillCategoryProfile,
   SkillNextStep,
 } from './types';
@@ -179,3 +182,71 @@ export function buildNextStep(
     href: missing[0]?.href ?? ctx.fieldHref,
   };
 }
+
+/**
+ * The public shape of one category (task 25's public profile): only approved
+ * tasks whose practical certificate is public and not revoked, a reviewer
+ * count instead of reviewer user ids, competency counted on those tasks, and
+ * no owner guidance (next step, missing list).
+ */
+export function toPublicCategory(
+  category: SkillCategoryProfile,
+  achievements: readonly AchievementView[],
+): PublicSkillCategory {
+  const shownById = new Map(
+    achievements
+      .filter(
+        (entry) =>
+          entry.kind === 'practical' && entry.public && entry.revokedAt === null,
+      )
+      .map((entry) => [entry.id, entry]),
+  );
+  const shownTasks = category.approvedTasks.filter(
+    (task) => task.achievementId !== null && shownById.has(task.achievementId),
+  );
+  const toPublicTask = (task: ApprovedTaskSummary): PublicApprovedTask => ({
+    submissionId: task.submissionId,
+    taskId: task.taskId,
+    title: task.title,
+    level: task.level,
+    field: task.field,
+    approvedAt: task.approvedAt,
+    reviewerCount: task.reviewerIds.length,
+    publicCode: shownById.get(task.achievementId ?? '')?.publicCode ?? null,
+    achievementId: task.achievementId,
+  });
+  const distinctReviewers = new Set(
+    shownTasks.flatMap((task) => task.reviewerIds),
+  ).size;
+  const hasLevel2OrAbove = shownTasks.some(
+    (task) => task.level >= REQUIRED_COMPETENCY_LEVEL,
+  );
+  const owner = category.competency;
+  return {
+    slug: category.slug,
+    icon: category.icon,
+    name: category.name,
+    description: category.description,
+    level: category.level,
+    levelsDone: category.levelsDone,
+    modules: category.modules,
+    finishedModules: category.finishedModules,
+    testedOutModules: category.testedOutModules,
+    projects: category.projects,
+    isPublic: category.isPublic,
+    approvedTasks: shownTasks.map(toPublicTask),
+    competency: {
+      demonstrated:
+        owner.demonstrated &&
+        shownTasks.length >= owner.requiredApprovedTasks &&
+        hasLevel2OrAbove &&
+        distinctReviewers >= owner.requiredReviewers,
+      tasks: shownTasks.map(toPublicTask),
+      requiredApprovedTasks: owner.requiredApprovedTasks,
+      requiredLevel2Task: owner.requiredLevel2Task,
+      requiredReviewers: owner.requiredReviewers,
+      distinctReviewers,
+      hasLevel2OrAbove,
+    },
+  };
+}
diff --git a/projects/sanad/product/src/modules/skills/service-profile.ts b/projects/sanad/product/src/modules/skills/service-profile.ts
index 68767c3..d71fc6d 100644
--- a/projects/sanad/product/src/modules/skills/service-profile.ts
+++ b/projects/sanad/product/src/modules/skills/service-profile.ts
@@ -14,6 +14,7 @@ import {
   loadApprovedTasks,
   makeRootResolver,
   moduleSummary,
+  toPublicCategory,
 } from './profile-builders';
 import { buildCompetencyMissing, type MissingContext } from './profile-missing';
 import {
@@ -300,7 +301,9 @@ export async function getPublicSkills(
 ): Promise<PublicSkillsResult> {
   const profile = await getSkillProfile(userId, dbOrOptions);
   return {
-    categories: profile.categories.filter((category) => category.isPublic),
+    categories: profile.categories
+      .filter((category) => category.isPublic)
+      .map((category) => toPublicCategory(category, profile.achievements)),
     experience: profile.experience,
   };
 }
diff --git a/projects/sanad/product/src/modules/skills/service-review-view.ts b/projects/sanad/product/src/modules/skills/service-review-view.ts
index ec786a1..322fbb7 100644
--- a/projects/sanad/product/src/modules/skills/service-review-view.ts
+++ b/projects/sanad/product/src/modules/skills/service-review-view.ts
@@ -1,5 +1,5 @@
 import 'server-only';
-import { asc, desc, eq, inArray } from 'drizzle-orm';
+import { and, asc, desc, eq, inArray, ne } from 'drizzle-orm';
 import type { Db } from '@/db/client';
 import {
   practicalReviews,
@@ -163,17 +163,43 @@ export async function getReviewSubmission(
   return buildReviewView(db, row);
 }
 
+/**
+ * Reviewer-facing detail. A reviewer or admin never sees their own submission
+ * here (brief section 7: the learner never sees the AI pre-check), so it reads
+ * as not found.
+ */
+export async function getReviewSubmissionForReviewer(
+  viewerId: string,
+  submissionId: string,
+  dbOrOptions?: DbOrSkillsOptions,
+): Promise<ReviewSubmissionView> {
+  const db = await resolveSkillsDb(dbOrOptions);
+  const [row] = await db
+    .select()
+    .from(practicalSubmissions)
+    .where(eq(practicalSubmissions.id, submissionId))
+    .limit(1);
+  if (!row || row.userId === viewerId) throw new AppError('not_found', 404);
+  return buildReviewView(db, row);
+}
+
 async function listByStatuses(
   db: Db,
   statuses: readonly PracticalSubmissionStatus[],
   order: 'oldest' | 'newest',
+  viewerId: string | null,
   limit?: number,
 ): Promise<ReviewSubmissionView[]> {
   await ensurePracticalTasks({ db });
+  const statusFilter = inArray(practicalSubmissions.status, [...statuses]);
   const base = db
     .select()
     .from(practicalSubmissions)
-    .where(inArray(practicalSubmissions.status, [...statuses]));
+    .where(
+      viewerId
+        ? and(statusFilter, ne(practicalSubmissions.userId, viewerId))
+        : statusFilter,
+    );
   const rows =
     order === 'oldest'
       ? await base.orderBy(
@@ -194,16 +220,46 @@ async function listByStatuses(
   return views;
 }
 
+/**
+ * Splits the optional viewer id from the db options, so both
+ * `listReviewQueue({ db })` and `listReviewQueue(viewerId, { db })` work.
+ */
+function splitViewerArgs(
+  viewerOrOptions?: string | null | DbOrSkillsOptions,
+  dbOrOptions?: DbOrSkillsOptions,
+): { viewerId: string | null; options: DbOrSkillsOptions | undefined } {
+  if (typeof viewerOrOptions === 'string') {
+    return { viewerId: viewerOrOptions, options: dbOrOptions };
+  }
+  if (viewerOrOptions === null) {
+    return { viewerId: null, options: dbOrOptions };
+  }
+  return { viewerId: null, options: viewerOrOptions ?? dbOrOptions };
+}
+
+/**
+ * Submissions waiting for a decision, oldest first. Pass the viewer's id so a
+ * reviewer who is also a learner never sees their own submission.
+ */
 export async function listReviewQueue(
+  viewerOrOptions?: string | null | DbOrSkillsOptions,
   dbOrOptions?: DbOrSkillsOptions,
 ): Promise<ReviewSubmissionView[]> {
-  const db = await resolveSkillsDb(dbOrOptions);
-  return listByStatuses(db, ['submitted'], 'oldest');
+  const { viewerId, options } = splitViewerArgs(viewerOrOptions, dbOrOptions);
+  const db = await resolveSkillsDb(options);
+  return listByStatuses(db, ['submitted'], 'oldest', viewerId);
 }
 
 export async function listReviewHistory(
+  viewerOrOptions?: string | null | DbOrSkillsOptions,
   dbOrOptions?: DbOrSkillsOptions,
 ): Promise<ReviewSubmissionView[]> {
-  const db = await resolveSkillsDb(dbOrOptions);
-  return listByStatuses(db, ['approved', 'returned', 'withdrawn'], 'newest');
+  const { viewerId, options } = splitViewerArgs(viewerOrOptions, dbOrOptions);
+  const db = await resolveSkillsDb(options);
+  return listByStatuses(
+    db,
+    ['approved', 'returned', 'withdrawn'],
+    'newest',
+    viewerId,
+  );
 }
diff --git a/projects/sanad/product/src/modules/skills/service.ts b/projects/sanad/product/src/modules/skills/service.ts
index 3dd4dfa..8d21c09 100644
--- a/projects/sanad/product/src/modules/skills/service.ts
+++ b/projects/sanad/product/src/modules/skills/service.ts
@@ -58,6 +58,7 @@ export {
 } from './service-reviews';
 export {
   getReviewSubmission,
+  getReviewSubmissionForReviewer,
   listReviewQueue,
   listReviewHistory,
 } from './service-review-view';
diff --git a/projects/sanad/product/src/modules/skills/types.ts b/projects/sanad/product/src/modules/skills/types.ts
index e201e18..2f84437 100644
--- a/projects/sanad/product/src/modules/skills/types.ts
+++ b/projects/sanad/product/src/modules/skills/types.ts
@@ -246,8 +246,26 @@ export type SkillProfile = {
   achievements: AchievementView[];
 };
 
+/** A task on a public profile: reviewer count only, never reviewer ids. */
+export type PublicApprovedTask = Omit<ApprovedTaskSummary, 'reviewerIds'> & {
+  reviewerCount: number;
+};
+
+/** Competency counted on public, unrevoked tasks only; no owner guidance. */
+export type PublicSkillCompetency = Omit<SkillCompetency, 'tasks' | 'missing'> & {
+  tasks: PublicApprovedTask[];
+};
+
+export type PublicSkillCategory = Omit<
+  SkillCategoryProfile,
+  'approvedTasks' | 'competency' | 'nextStep'
+> & {
+  approvedTasks: PublicApprovedTask[];
+  competency: PublicSkillCompetency;
+};
+
 export type PublicSkillsResult = {
-  categories: SkillCategoryProfile[];
+  categories: PublicSkillCategory[];
   experience: SkillProfile['experience'];
 };
 
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/certificate-review-row.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/certificate-review-row.edge.test.ts
new file mode 100644
index 0000000..6c42540
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/certificate-review-row.edge.test.ts
@@ -0,0 +1,171 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import type { ReactElement } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { describe, expect, it, vi } from 'vitest';
+import type { PublicCertificateView } from '@/modules/skills/types';
+
+// Review item 3: only a practical certificate has a "Review" row; a module or
+// level certificate never says "0 reviewers" (or, in Arabic, "not reviewed").
+const state = vi.hoisted(() => ({
+  locale: 'en' as 'en' | 'ar',
+  certificate: null as unknown,
+}));
+
+vi.mock('next-intl', () => ({
+  hasLocale: (locales: readonly string[], locale: string) =>
+    locales.includes(locale),
+}));
+
+vi.mock('next-intl/server', async () => {
+  const { IntlMessageFormat } = await import('intl-messageformat');
+  const fsModule = await import('node:fs');
+  const pathModule = await import('node:path');
+  return {
+    setRequestLocale: () => undefined,
+    getTranslations: async (namespace: string) => {
+      const data = JSON.parse(
+        fsModule.readFileSync(
+          pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
+          'utf8',
+        ),
+      ) as Record<string, unknown>;
+      expect(namespace).toBe('skills');
+      return (key: string, values?: Record<string, string | number>) => {
+        let current: unknown = data;
+        for (const part of key.split('.')) {
+          current = (current as Record<string, unknown> | undefined)?.[part];
+        }
+        if (typeof current !== 'string') return key;
+        return String(new IntlMessageFormat(current, state.locale).format(values));
+      };
+    },
+  };
+});
+
+vi.mock('next/navigation', () => ({
+  notFound: () => {
+    throw new Error('NEXT_NOT_FOUND');
+  },
+}));
+
+vi.mock('@/i18n/routing', () => ({
+  routing: { locales: ['en', 'ar'], defaultLocale: 'en' },
+}));
+
+vi.mock('@/i18n/navigation', () => ({
+  Link: () => null,
+  useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
+}));
+
+vi.mock('@/modules/skills/components/CertificateVisibilityToggle', () => ({
+  CertificateVisibilityToggle: () => null,
+}));
+
+vi.mock('@/modules/skills/components/PrintButton', () => ({
+  SkillsPrintButton: () => null,
+}));
+
+vi.mock('@/server/auth', () => ({
+  requirePageUser: async () => ({ id: 'holder-1' }),
+}));
+
+vi.mock('@/server/rate-limit', () => ({
+  getClientAddressKey: () => 'test-address',
+  rateLimit: async () => ({ allowed: true }),
+}));
+
+vi.mock('@/modules/skills/service', () => ({
+  lookupPublicCertificate: async () => state.certificate,
+  getOwnedCertificateByCode: async () => state.certificate,
+}));
+
+import CertificatePage from '@/app/[locale]/(app)/skills/certificate/[code]/page';
+import VerifyCertificatePage from '@/app/[locale]/(public)/verify/[code]/page';
+
+function certificate(
+  kindKey: PublicCertificateView['kindKey'],
+  reviewerCount: number,
+): PublicCertificateView {
+  return {
+    id: 'achievement-1',
+    code: 'K7M2PQ9X4RTZ',
+    codeFormatted: 'K7M2-PQ9X-4RTZ',
+    kind: kindKey === 'practical' ? 'practical' : 'course',
+    kindKey,
+    title: 'Car basics: tyres and warning lights',
+    titleLocalized: {
+      en: 'Car basics: tyres and warning lights',
+      ar: 'أساسيات السيارة: الإطارات وأضواء التحذير',
+    },
+    holderName: 'Huda Nasser',
+    date: '2026-12-01T10:00:00.000Z',
+    reviewerCount,
+    statement: 'Issued by Sanad.',
+    public: true,
+    revokedAt: null,
+  };
+}
+
+function reviewLabel(locale: 'en' | 'ar'): string {
+  const data = JSON.parse(
+    fs.readFileSync(
+      path.join(process.cwd(), 'messages', locale, 'skills.json'),
+      'utf8',
+    ),
+  ) as { certificate: { reviewLabel: string } };
+  return data.certificate.reviewLabel;
+}
+
+async function renderBoth(locale: 'en' | 'ar'): Promise<string[]> {
+  const params = Promise.resolve({ locale, code: 'K7M2PQ9X4RTZ' });
+  const owned = (await CertificatePage({ params })) as ReactElement;
+  const verify = (await VerifyCertificatePage({
+    params: Promise.resolve({ locale, code: 'K7M2PQ9X4RTZ' }),
+  })) as ReactElement;
+  return [renderToStaticMarkup(owned), renderToStaticMarkup(verify)];
+}
+
+describe('certificate review row', () => {
+  for (const locale of ['en', 'ar'] as const) {
+    it(`has no review row on a finished-module certificate in ${locale}`, async () => {
+      state.locale = locale;
+      state.certificate = certificate('course_finished', 0);
+      for (const html of await renderBoth(locale)) {
+        expect(html).not.toContain('review-row');
+        expect(html).not.toContain(`>${reviewLabel(locale)}<`);
+        expect(html).not.toContain('0 reviewers');
+        expect(html).not.toContain('Not reviewed');
+        expect(html).not.toContain('لم يراجعه');
+        expect(html).not.toContain('راجعه');
+      }
+    });
+  }
+
+  it('shows "Reviewed by 1 reviewer" / "راجعه مراجع واحد" on a practical certificate', async () => {
+    state.certificate = certificate('practical', 1);
+    state.locale = 'en';
+    for (const html of await renderBoth('en')) {
+      expect(html).toContain('review-row');
+      expect(html).toContain('Reviewed by 1 reviewer');
+    }
+    state.locale = 'ar';
+    for (const html of await renderBoth('ar')) {
+      expect(html).toContain('review-row');
+      expect(html).toContain('راجعه مراجع واحد');
+    }
+  });
+
+  it('never prints "0 reviewers" for a count of zero in either language', async () => {
+    state.certificate = certificate('practical', 0);
+    state.locale = 'en';
+    for (const html of await renderBoth('en')) {
+      expect(html).not.toContain('0 reviewers');
+      expect(html).toContain('Not reviewed by a person yet');
+    }
+    state.locale = 'ar';
+    for (const html of await renderBoth('ar')) {
+      expect(html).toContain('لم يراجعه أي مراجع بعد');
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/error-messages.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/error-messages.edge.test.ts
new file mode 100644
index 0000000..c0d0bae
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/error-messages.edge.test.ts
@@ -0,0 +1,169 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { afterAll, beforeAll, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import {
+  readSkillsApiError,
+  skillsErrorKey,
+  type SkillsErrorKey,
+} from '@/modules/skills/error-messages';
+import {
+  createPracticalSubmitPostRoute,
+  createReviewDecisionPostRoute,
+} from '@/modules/skills/http';
+import { submitPractical } from '@/modules/skills/service';
+import {
+  TEST_ORIGIN,
+  makeSession,
+  markingFor,
+  restoreEnv,
+  seedSkillsUser,
+  seedUploadRows,
+  setupScriptedEnv,
+  tasksForField,
+  type SavedEnv,
+} from './helpers';
+
+// Review item 7: specific conflict and evidence messages are shown instead of
+// the generic conflict text, in both languages.
+function errorsFor(locale: 'en' | 'ar'): Record<SkillsErrorKey, string> {
+  const data = JSON.parse(
+    fs.readFileSync(
+      path.join(process.cwd(), 'messages', locale, 'skills.json'),
+      'utf8',
+    ),
+  ) as { errors: Record<SkillsErrorKey, string> };
+  return data.errors;
+}
+
+describe('skills error message mapping', () => {
+  it('maps every server reason and evidence detail to a skills.errors key', () => {
+    expect(skillsErrorKey({ reason: 'already_decided' })).toBe('alreadyDecided');
+    expect(skillsErrorKey({ reason: 'already_submitted' })).toBe('alreadySubmitted');
+    expect(skillsErrorKey({ reason: 'already_approved' })).toBe('alreadyApproved');
+    expect(skillsErrorKey({ detail: 'invalid_evidence_count' })).toBe('invalidUploads');
+    expect(skillsErrorKey({ detail: 'invalid_evidence_type' })).toBe('invalidUploads');
+    expect(skillsErrorKey({ detail: 'duplicate_upload' })).toBe('invalidUploads');
+  });
+
+  it('falls back (null) for other reasons and for bodies without details', () => {
+    expect(skillsErrorKey({ reason: 'self_review' })).toBeNull();
+    expect(skillsErrorKey({ reason: 'not_approved' })).toBeNull();
+    expect(skillsErrorKey({ reason: 'toString' })).toBeNull();
+    expect(skillsErrorKey({ detail: 'constructor' })).toBeNull();
+    expect(skillsErrorKey(undefined)).toBeNull();
+    expect(skillsErrorKey('already_decided')).toBeNull();
+    expect(skillsErrorKey({ reason: 42 })).toBeNull();
+  });
+
+  it('has every mapped message, different from the generic text, in English and Arabic', () => {
+    const en = errorsFor('en');
+    const ar = errorsFor('ar');
+    const keys: SkillsErrorKey[] = [
+      'alreadySubmitted',
+      'alreadyApproved',
+      'alreadyDecided',
+      'invalidUploads',
+    ];
+    for (const key of keys) {
+      expect(en[key], key).toBeTruthy();
+      expect(ar[key], key).toMatch(/[\u0600-\u06ff]/);
+    }
+    expect(en.alreadyDecided).toBe('This submission has already been decided.');
+  });
+
+  it('gives null fields for a body that is not JSON', async () => {
+    const result = await readSkillsApiError(
+      new Response('<html>gateway error</html>', { status: 502 }),
+    );
+    expect(result).toEqual({ reason: null, key: null, message: null });
+  });
+});
+
+describe('skills error mapping on real route responses', () => {
+  let db: Db;
+  let saved: SavedEnv;
+  const taskId = tasksForField('automotive')[0]!.id;
+  const notes =
+    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';
+  const headers = { Origin: TEST_ORIGIN, 'Content-Type': 'application/json' };
+
+  beforeAll(async () => {
+    saved = setupScriptedEnv();
+    db = await createTestDb();
+  });
+
+  afterAll(() => {
+    restoreEnv(saved);
+  });
+
+  it('reads "already decided" when a second reviewer approves after the first', async () => {
+    const learner = await seedSkillsUser(db);
+    const first = await seedSkillsUser(db, { role: 'reviewer' });
+    const second = await seedSkillsUser(db, { role: 'reviewer' });
+    const submission = await submitPractical(
+      learner.id,
+      taskId,
+      {
+        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
+        notes,
+        ownWorkConfirmed: true,
+      },
+      { db },
+    );
+    const body = JSON.stringify({
+      decision: 'approved',
+      marking: markingFor(taskId, 'met'),
+    });
+    const post = (reviewer: typeof first) =>
+      createReviewDecisionPostRoute({
+        db,
+        getSession: async () => makeSession(reviewer),
+      })(
+        new Request(
+          `${TEST_ORIGIN}/api/admin/reviews/${submission.id}/decision`,
+          { method: 'POST', headers, body },
+        ),
+        { params: Promise.resolve({ id: submission.id }) },
+      );
+    expect((await post(first)).status).toBe(200);
+    const late = await post(second);
+    expect(late.status).toBe(409);
+    const result = await readSkillsApiError(late);
+    expect(result.reason).toBe('already_decided');
+    expect(result.key).toBe('alreadyDecided');
+    expect(result.message).toBeTruthy();
+  });
+
+  it('reads the evidence and already-submitted errors of the submit route', async () => {
+    const learner = await seedSkillsUser(db);
+    const submit = createPracticalSubmitPostRoute({
+      db,
+      getSession: async () => makeSession(learner),
+    });
+    const send = (uploadIds: string[]) =>
+      submit(
+        new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`, {
+          method: 'POST',
+          headers,
+          body: JSON.stringify({ uploadIds, notes, ownWorkConfirmed: true }),
+        }),
+        { params: Promise.resolve({ id: taskId }) },
+      );
+    const one = await seedUploadRows(db, learner.id, 'image', 1);
+    const tooFew = await send(one);
+    expect(tooFew.status).toBe(400);
+    expect((await readSkillsApiError(tooFew)).key).toBe('invalidUploads');
+
+    const [photo] = await seedUploadRows(db, learner.id, 'image', 1);
+    const duplicate = await send([photo!, photo!]);
+    expect(duplicate.status).toBe(400);
+    expect((await readSkillsApiError(duplicate)).key).toBe('invalidUploads');
+
+    const two = await seedUploadRows(db, learner.id, 'image', 2);
+    expect((await send(two)).status).toBe(201);
+    const again = await send(await seedUploadRows(db, learner.id, 'image', 2));
+    expect(again.status).toBe(409);
+    expect((await readSkillsApiError(again)).key).toBe('alreadySubmitted');
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts
index 7c5a157..c9a40e5 100644
--- a/projects/sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts
+++ b/projects/sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts
@@ -134,15 +134,19 @@ vi.mock('@/modules/skills/service', () => ({
     state.historyCalls += 1;
     return state.history;
   },
-  getReviewSubmission: async (id: string) => {
-    state.detailCalls.push(id);
-    if (state.detailError) throw state.detailError;
-    const found = state.submissions.find((entry) => entry.id === id);
-    if (!found) throw new Error(`Missing review fixture for ${id}.`);
-    return found;
-  },
+  getReviewSubmission: async (id: string) => findReviewFixture(id),
+  getReviewSubmissionForReviewer: async (_viewerId: string, id: string) =>
+    findReviewFixture(id),
 }));
 
+function findReviewFixture(id: string) {
+  state.detailCalls.push(id);
+  if (state.detailError) throw state.detailError;
+  const found = state.submissions.find((entry) => entry.id === id);
+  if (!found) throw new Error(`Missing review fixture for ${id}.`);
+  return found;
+}
+
 vi.mock('@/modules/skills/components/ReviewDetail', async () => {
   const ReactModule = await import('react');
   return {
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/own-submission.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/own-submission.edge.test.ts
new file mode 100644
index 0000000..a6c34cd
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/own-submission.edge.test.ts
@@ -0,0 +1,157 @@
+import { afterAll, beforeAll, describe, expect, it } from 'vitest';
+import { eq } from 'drizzle-orm';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import {
+  createReviewDetailGetRoute,
+  createReviewQueueGetRoute,
+} from '@/modules/skills/http';
+import {
+  decideSubmission,
+  getReviewSubmissionForReviewer,
+  listReviewHistory,
+  listReviewQueue,
+  submitPractical,
+} from '@/modules/skills/service';
+import {
+  TEST_ORIGIN,
+  makeSession,
+  markingFor,
+  restoreEnv,
+  seedSkillsUser,
+  seedUploadRows,
+  setupScriptedEnv,
+  tasksForField,
+  type SavedEnv,
+  type SeededUser,
+} from './helpers';
+
+// Review item 1: a reviewer or admin who is also a learner never sees the AI
+// pre-check (or the decision form) for their own submission.
+describe('a reviewer never reviews or sees the pre-check of their own submission', () => {
+  let db: Db;
+  let saved: SavedEnv;
+  const taskId = tasksForField('automotive')[0]!.id;
+  const notes =
+    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';
+  const secret = 'own precheck notes that only other reviewers may read';
+
+  beforeAll(async () => {
+    saved = setupScriptedEnv();
+    db = await createTestDb();
+  });
+
+  afterAll(() => {
+    restoreEnv(saved);
+  });
+
+  async function submitWithPrecheck(learner: SeededUser): Promise<string> {
+    const submission = await submitPractical(
+      learner.id,
+      taskId,
+      {
+        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
+        notes,
+        ownWorkConfirmed: true,
+      },
+      { db },
+    );
+    await db
+      .update(schema.practicalSubmissions)
+      .set({
+        precheck: {
+          summary: secret,
+          visibleEvidence: [],
+          markingPoints: [],
+          doubts: [secret],
+          hazards: [],
+        },
+      })
+      .where(eq(schema.practicalSubmissions.id, submission.id));
+    return submission.id;
+  }
+
+  it('keeps the own submission out of the queue, the history, the detail and both API routes', async () => {
+    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    const otherReviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    const learner = await seedSkillsUser(db, { name: 'Omar Haddad' });
+    const ownId = await submitWithPrecheck(reviewer);
+    const otherId = await submitWithPrecheck(learner);
+
+    const queue = await listReviewQueue(reviewer.id, { db });
+    const queueIds = queue.map((item) => item.id);
+    expect(queueIds).toContain(otherId);
+    expect(queueIds).not.toContain(ownId);
+    // Without a viewer (internal callers) both still appear.
+    const allIds = (await listReviewQueue({ db })).map((item) => item.id);
+    expect(allIds).toEqual(expect.arrayContaining([ownId, otherId]));
+    // Another reviewer still sees the first reviewer's work in the queue.
+    const otherQueue = await listReviewQueue(otherReviewer.id, { db });
+    expect(otherQueue.map((item) => item.id)).toContain(ownId);
+
+    await expect(
+      getReviewSubmissionForReviewer(reviewer.id, ownId, { db }),
+    ).rejects.toMatchObject({ code: 'not_found' });
+    const otherView = await getReviewSubmissionForReviewer(reviewer.id, otherId, {
+      db,
+    });
+    expect(otherView.precheck?.summary).toBe(secret);
+
+    const queueRoute = createReviewQueueGetRoute({
+      db,
+      getSession: async () => makeSession(reviewer),
+    });
+    const queueResponse = await queueRoute(
+      new Request(`${TEST_ORIGIN}/api/admin/reviews`),
+    );
+    expect(queueResponse.status).toBe(200);
+    const queueBody = (await queueResponse.json()) as {
+      items: Array<{ id: string }>;
+    };
+    const routeIds = queueBody.items.map((item) => item.id);
+    expect(routeIds).toContain(otherId);
+    expect(routeIds).not.toContain(ownId);
+
+    const detailRoute = createReviewDetailGetRoute({
+      db,
+      getSession: async () => makeSession(reviewer),
+    });
+    const ownResponse = await detailRoute(
+      new Request(`${TEST_ORIGIN}/api/admin/reviews/${ownId}`),
+      { params: Promise.resolve({ id: ownId }) },
+    );
+    expect(ownResponse.status).toBe(404);
+    const ownText = await ownResponse.text();
+    expect(ownText).not.toContain('precheck');
+    expect(ownText).not.toContain(secret);
+    const ownBody = JSON.parse(ownText) as Record<string, unknown>;
+    expect(ownBody).not.toHaveProperty('precheck');
+    expect(ownBody).not.toHaveProperty('submission');
+
+    const otherResponse = await detailRoute(
+      new Request(`${TEST_ORIGIN}/api/admin/reviews/${otherId}`),
+      { params: Promise.resolve({ id: otherId }) },
+    );
+    expect(otherResponse.status).toBe(200);
+  });
+
+  it('keeps an admin learner’s own decided submission out of their review history', async () => {
+    const admin = await seedSkillsUser(db, { role: 'admin' });
+    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    const ownId = await submitWithPrecheck(admin);
+    await decideSubmission(
+      reviewer.id,
+      ownId,
+      {
+        decision: 'approved',
+        marking: markingFor(taskId, 'met'),
+      },
+      { db },
+    );
+
+    const adminHistory = await listReviewHistory(admin.id, { db });
+    expect(adminHistory.map((item) => item.id)).not.toContain(ownId);
+    const reviewerHistory = await listReviewHistory(reviewer.id, { db });
+    expect(reviewerHistory.map((item) => item.id)).toContain(ownId);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts
index 180f139..b346a98 100644
--- a/projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts
@@ -166,7 +166,7 @@ describe('senior skills pre-check AI edge cases', () => {
   it('stores a schema-valid answer, strips extra fields and keeps the pre-check private to the reviewer', async () => {
     clearScripts();
     const learner = await seedSkillsUser(db);
-    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    await seedSkillsUser(db, { role: 'reviewer' });
     const task = automotive[0]!;
     const submission = await submitWithRealImages(learner.id, task.id);
     registerScript('skills.precheck', () => ({
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts
index c7787ca..60a739a 100644
--- a/projects/sanad/product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts
@@ -23,7 +23,6 @@ import {
   createTestStorage,
   makeSession,
   restoreEnv,
-  saveEnv,
   seedApprovedSubmission,
   seedSkillsUser,
   seedUploadRows,
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/public-skills.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/public-skills.edge.test.ts
new file mode 100644
index 0000000..4d9dc9a
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/public-skills.edge.test.ts
@@ -0,0 +1,143 @@
+import { afterAll, beforeAll, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import {
+  getAchievementsForUser,
+  getPublicSkills,
+  getSkillProfile,
+  setAchievementVisibility,
+} from '@/modules/skills/service';
+import {
+  getPracticalTask,
+  markLevelDone,
+  restoreEnv,
+  seedApprovedSubmission,
+  seedSkillsUser,
+  setupScriptedEnv,
+  tasksForField,
+  type SavedEnv,
+} from './helpers';
+
+// Review item 2: getPublicSkills (task 25's public profile) never carries
+// reviewer user ids or a practical certificate its holder switched off.
+describe('public skills shape', () => {
+  let db: Db;
+  let saved: SavedEnv;
+  const AUTOMOTIVE = 'automotive';
+
+  beforeAll(async () => {
+    saved = setupScriptedEnv();
+    db = await createTestDb();
+  });
+
+  afterAll(() => {
+    restoreEnv(saved);
+  });
+
+  it('keeps a hidden practical and every reviewer id out while the category stays public', async () => {
+    const learner = await seedSkillsUser(db, { name: 'Huda Nasser' });
+    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
+    const reviewerB = await seedSkillsUser(db, { role: 'admin' });
+    const [hiddenTask, shownTask] = tasksForField(AUTOMOTIVE);
+    const marked = await markLevelDone(db, learner.id, AUTOMOTIVE, 1, {
+      mode: 'finished',
+    });
+    expect(marked.length).toBeGreaterThan(0);
+    const hiddenSubmission = await seedApprovedSubmission(
+      db,
+      learner.id,
+      hiddenTask!.id,
+      reviewerA.id,
+    );
+    const shownSubmission = await seedApprovedSubmission(
+      db,
+      learner.id,
+      shownTask!.id,
+      reviewerB.id,
+    );
+    await getSkillProfile(learner.id, { db });
+
+    const achievements = await getAchievementsForUser(learner.id, { db });
+    const course = achievements.find(
+      (entry) => entry.kind === 'course' && entry.courseStatus === 'finished',
+    );
+    expect(course?.public).toBe(true);
+    const hidden = achievements.find(
+      (entry) => entry.kind === 'practical' && entry.refId === hiddenSubmission,
+    )!;
+    const shown = achievements.find(
+      (entry) => entry.kind === 'practical' && entry.refId === shownSubmission,
+    )!;
+    expect(hidden.publicCode).toBeTruthy();
+    expect(shown.publicCode).toBeTruthy();
+    await setAchievementVisibility(
+      learner.id,
+      { id: hidden.id, public: false },
+      { db },
+    );
+
+    const result = await getPublicSkills(learner.id, { db });
+    const automotive = result.categories.find(
+      (entry) => entry.slug === AUTOMOTIVE,
+    );
+    expect(automotive).toBeDefined();
+
+    const text = JSON.stringify(result);
+    const hiddenDefinition = getPracticalTask(hiddenTask!.id);
+    expect(text).not.toContain(hiddenDefinition.title.en);
+    expect(text).not.toContain(hiddenDefinition.title.ar);
+    expect(text).not.toContain(hidden.publicCode!);
+    expect(text).not.toContain(reviewerA.id);
+    expect(text).not.toContain(reviewerB.id);
+    expect(text).not.toContain(learner.id);
+    expect(text).not.toContain('reviewerIds');
+
+    expect(automotive!.approvedTasks.map((task) => task.taskId)).toEqual([
+      shownTask!.id,
+    ]);
+    expect(automotive!.approvedTasks[0]!.reviewerCount).toBe(1);
+    expect(automotive!.approvedTasks[0]!.publicCode).toBe(shown.publicCode);
+    expect(automotive!.competency.tasks.map((task) => task.taskId)).toEqual([
+      shownTask!.id,
+    ]);
+    expect(automotive!.competency.distinctReviewers).toBe(1);
+  });
+
+  it('shows competency as demonstrated only when the public tasks alone still prove it', async () => {
+    const learner = await seedSkillsUser(db);
+    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
+    const reviewerB = await seedSkillsUser(db, { role: 'reviewer' });
+    const tasks = tasksForField(AUTOMOTIVE);
+    const level2 = tasks.find((task) => task.level >= 2)!;
+    const level1 = tasks.filter((task) => task.level === 1).slice(0, 2);
+    const ids = [level2, ...level1].map((task) => task.id);
+    const reviewers = [reviewerA.id, reviewerB.id, reviewerA.id];
+    const submissions: string[] = [];
+    for (const [index, taskId] of ids.entries()) {
+      submissions.push(
+        await seedApprovedSubmission(db, learner.id, taskId, reviewers[index]!),
+      );
+    }
+    const profile = await getSkillProfile(learner.id, { db });
+    const owner = profile.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
+    expect(owner.competency.demonstrated).toBe(true);
+
+    let result = await getPublicSkills(learner.id, { db });
+    let automotive = result.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
+    expect(automotive.competency.demonstrated).toBe(true);
+    expect(automotive.competency.distinctReviewers).toBe(2);
+
+    const level2Achievement = profile.achievements.find(
+      (entry) => entry.kind === 'practical' && entry.refId === submissions[0],
+    )!;
+    await setAchievementVisibility(
+      learner.id,
+      { id: level2Achievement.id, public: false },
+      { db },
+    );
+    result = await getPublicSkills(learner.id, { db });
+    automotive = result.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
+    expect(automotive.competency.tasks).toHaveLength(2);
+    expect(automotive.competency.hasLevel2OrAbove).toBe(false);
+    expect(automotive.competency.demonstrated).toBe(false);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts
index ab37346..2032cf2 100644
--- a/projects/sanad/product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts
@@ -13,7 +13,6 @@ import {
 import {
   markingFor,
   restoreEnv,
-  saveEnv,
   seedSkillsUser,
   seedUploadRows,
   setupScriptedEnv,
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/review-page-own.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/review-page-own.edge.test.ts
new file mode 100644
index 0000000..1546295
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/review-page-own.edge.test.ts
@@ -0,0 +1,182 @@
+import type { ComponentProps, ReactNode } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import {
+  restoreEnv,
+  seedSkillsUser,
+  seedUploadRows,
+  setupScriptedEnv,
+  tasksForField,
+  type SavedEnv,
+  type SeededUser,
+} from './helpers';
+
+// Review item 1 (page): /review?submission=<own id> is not found for the
+// reviewer who submitted it, and their own work is not in their queue.
+const state = vi.hoisted(() => ({
+  db: null as unknown,
+  viewer: null as unknown,
+}));
+
+function fakeTranslator(namespace?: string) {
+  return (key: string, values?: Record<string, string | number>): string => {
+    let text = namespace ? `${namespace}.${key}` : key;
+    if (values) {
+      for (const [name, value] of Object.entries(values)) {
+        text = text.split(`{${name}}`).join(String(value));
+      }
+    }
+    return text;
+  };
+}
+
+vi.mock('next-intl', () => ({
+  hasLocale: (locales: readonly string[], locale: string) =>
+    locales.includes(locale),
+  useLocale: () => 'en',
+  useTranslations: (namespace?: string) => fakeTranslator(namespace),
+}));
+
+vi.mock('next-intl/server', () => ({
+  getTranslations: async (namespace?: string) => fakeTranslator(namespace),
+  setRequestLocale: () => undefined,
+}));
+
+vi.mock('next/navigation', () => ({
+  notFound: () => {
+    throw new Error('NEXT_NOT_FOUND');
+  },
+}));
+
+vi.mock('@/i18n/routing', () => ({
+  routing: { locales: ['en', 'ar'], defaultLocale: 'en' },
+}));
+
+vi.mock('@/i18n/navigation', async () => {
+  const { createElement: mockCreateElement } = await import('react');
+  return {
+    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
+    Link: function MockLink(
+      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
+    ) {
+      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
+      void _prefetch;
+      return mockCreateElement(
+        'a',
+        { href, ...rest } as unknown as ComponentProps<'a'>,
+        children,
+      );
+    },
+  };
+});
+
+// The detail is an async server component; a stub shows which item was opened.
+vi.mock('@/modules/skills/components/ReviewDetail', async () => {
+  const { createElement: mockCreateElement } = await import('react');
+  return {
+    ReviewDetail: (props: { submission: { id: string } }) =>
+      mockCreateElement('section', {
+        'data-testid': 'review-detail',
+        'data-submission': props.submission.id,
+      }),
+  };
+});
+
+vi.mock('@/server/auth', () => ({
+  requirePageUser: async () => state.viewer,
+}));
+
+vi.mock('@/modules/skills/service', async (importOriginal) => {
+  const real = await importOriginal<typeof import('@/modules/skills/service')>();
+  const options = () => ({ db: state.db as Db });
+  return {
+    ...real,
+    listReviewQueue: (viewerId?: string) =>
+      real.listReviewQueue(viewerId ?? null, options()),
+    listReviewHistory: (viewerId?: string) =>
+      real.listReviewHistory(viewerId ?? null, options()),
+    getReviewSubmissionForReviewer: (viewerId: string, id: string) =>
+      real.getReviewSubmissionForReviewer(viewerId, id, options()),
+  };
+});
+
+import ReviewPage from '@/app/[locale]/(app)/review/page';
+import { submitPractical } from '@/modules/skills/service';
+
+describe('review page and the reviewer’s own submission', () => {
+  let db: Db;
+  let saved: SavedEnv;
+  const taskId = tasksForField('automotive')[0]!.id;
+  const notes =
+    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';
+
+  beforeAll(async () => {
+    saved = setupScriptedEnv();
+    db = await createTestDb();
+    state.db = db;
+  });
+
+  afterAll(() => {
+    restoreEnv(saved);
+  });
+
+  async function submitAs(learner: SeededUser): Promise<string> {
+    const submission = await submitPractical(
+      learner.id,
+      taskId,
+      {
+        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
+        notes,
+        ownWorkConfirmed: true,
+      },
+      { db },
+    );
+    return submission.id;
+  }
+
+  function viewerOf(user: SeededUser) {
+    return { id: user.id, role: user.role, locale: user.locale };
+  }
+
+  it('calls notFound() for ?submission=<own id> and leaves own work out of the queue', async () => {
+    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    const ownId = await submitAs(reviewer);
+    state.viewer = viewerOf(reviewer);
+
+    await expect(
+      ReviewPage({
+        params: Promise.resolve({ locale: 'en' }),
+        searchParams: Promise.resolve({ submission: ownId }),
+      }),
+    ).rejects.toThrow('NEXT_NOT_FOUND');
+
+    // With only their own work waiting, the queue is empty for them and no
+    // detail (pre-check, decision form) is shown.
+    const html = renderToStaticMarkup(
+      await ReviewPage({
+        params: Promise.resolve({ locale: 'en' }),
+        searchParams: Promise.resolve({}),
+      }),
+    );
+    expect(html).toContain('skills.review.queueEmpty');
+    expect(html).not.toContain(ownId);
+    expect(html).not.toContain('data-testid="review-detail"');
+  });
+
+  it('still lists and opens another learner’s work', async () => {
+    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
+    const learner = await seedSkillsUser(db, { name: 'Omar Haddad' });
+    const otherId = await submitAs(learner);
+    state.viewer = viewerOf(reviewer);
+
+    const html = renderToStaticMarkup(
+      await ReviewPage({
+        params: Promise.resolve({ locale: 'en' }),
+        searchParams: Promise.resolve({ submission: otherId }),
+      }),
+    );
+    expect(html).toContain(`/review?submission=${encodeURIComponent(otherId)}`);
+    expect(html).toContain(`data-submission="${otherId}"`);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/schema-indexes.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/schema-indexes.edge.test.ts
new file mode 100644
index 0000000..0bfe3e3
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/22-skills/schema-indexes.edge.test.ts
@@ -0,0 +1,43 @@
+import { PGlite } from '@electric-sql/pglite';
+import { vector } from '@electric-sql/pglite-pgvector';
+import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
+import { describe, expect, it } from 'vitest';
+import { runMigrations } from '@/db/migrate';
+import * as schema from '@/db/schema';
+
+// Review item 5: every index the schema declares exists in the migrated
+// database, including the new practical_submissions.project_id index.
+describe('schema indexes match the migrations', () => {
+  it('creates practical_submissions_project_id_idx and every other declared index', async () => {
+    const pglite = new PGlite({ extensions: { vector } });
+    try {
+      await pglite.waitReady;
+      await runMigrations({ kind: 'pglite', client: pglite });
+
+      const projectIndex = await pglite.query<{ indexdef: string }>(
+        "SELECT indexdef FROM pg_indexes WHERE indexname = 'practical_submissions_project_id_idx'",
+      );
+      expect(projectIndex.rows).toHaveLength(1);
+      expect(projectIndex.rows[0]!.indexdef).toContain('(project_id)');
+
+      const existing = new Set(
+        (
+          await pglite.query<{ indexname: string }>(
+            "SELECT indexname FROM pg_indexes WHERE schemaname = 'public'",
+          )
+        ).rows.map((row) => row.indexname),
+      );
+      const declared: string[] = [];
+      for (const value of Object.values(schema)) {
+        if (!(value instanceof PgTable)) continue;
+        for (const index of getTableConfig(value).indexes) {
+          if (index.config.name) declared.push(index.config.name);
+        }
+      }
+      expect(declared).toContain('practical_submissions_project_id_idx');
+      expect(declared.filter((name) => !existing.has(name))).toEqual([]);
+    } finally {
+      await pglite.close();
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts b/projects/sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts
index 12245ee..ab5dff6 100644
--- a/projects/sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts
@@ -1,6 +1,7 @@
 import fs from 'node:fs';
 import path from 'node:path';
 import type { ComponentProps, ReactNode } from 'react';
+import { IntlMessageFormat } from 'intl-messageformat';
 import { renderToStaticMarkup } from 'react-dom/server';
 import { describe, expect, it, vi } from 'vitest';
 import type {
@@ -179,7 +180,11 @@ describe('senior skills messages in both languages', () => {
     );
     expect(arabicPlurals.length).toBeGreaterThanOrEqual(8);
     for (const text of arabicPlurals) {
-      for (const category of ['zero', 'one', 'two', 'few', 'many', 'other']) {
+      // Arabic's CLDR zero category is exactly n = 0, so an exact `=0 {`
+      // branch is the same zero form (review item 3 asks for it on
+      // reviewedBy so English and Arabic agree).
+      expect(text, `zero in ${text}`).toMatch(/(?:\bzero|=0) \{/);
+      for (const category of ['one', 'two', 'few', 'many', 'other']) {
         expect(text, `${category} in ${text}`).toContain(`${category} {`);
       }
     }
@@ -419,3 +424,44 @@ describe('senior skills print documents', () => {
     }
   });
 });
+
+// Review item 4: Arabic text that says what the English says, in good Arabic.
+describe('Arabic skills wording matches the English meaning', () => {
+  const ar = readJson('messages/ar/skills.json') as {
+    missing: { reviewers: string };
+    practical: { withdrawnTitle: string };
+    record: { approvedOn: string };
+    page: { description: string };
+    review: { feedbackHint: string; returnRequiresFeedback: string };
+  };
+
+  function formatAr(message: string, values: Record<string, string | number>) {
+    return String(new IntlMessageFormat(message, 'ar').format(values));
+  }
+
+  it('words missing reviewers as an instruction to get approval, in every plural form', () => {
+    const category = 'السيارات';
+    expect(formatAr(ar.missing.reviewers, { count: 1, category })).toBe(
+      'اطلب موافقة مراجع آخر مختلف على عملك في السيارات',
+    );
+    expect(formatAr(ar.missing.reviewers, { count: 2, category })).toBe(
+      'اطلب موافقة مراجعَين آخرَين مختلفَين على عملك في السيارات',
+    );
+    expect(formatAr(ar.missing.reviewers, { count: 3, category })).toBe(
+      'اطلب موافقة 3 مراجعين آخرين مختلفين على عملك في السيارات',
+    );
+    for (const count of [0, 1, 2, 3, 11, 100]) {
+      const text = formatAr(ar.missing.reviewers, { count, category });
+      expect(text.startsWith('اطلب موافقة'), String(count)).toBe(true);
+      expect(text).not.toContain('راجع عملك');
+    }
+  });
+
+  it('keeps gender agreement and plain wording in the fixed Arabic strings', () => {
+    expect(ar.practical.withdrawnTitle).toBe('سُحبت الموافقة على العمل');
+    expect(ar.record.approvedOn).toBe('تمت الموافقة عليه في {date}');
+    expect(ar.page.description).toContain('بعد أن يؤكد مراجع دليلك');
+    expect(ar.review.feedbackHint).toContain('إلى المتعلّم لتعديله');
+    expect(ar.review.returnRequiresFeedback).toContain('قبل إعادته إلى المتعلّم');
+  });
+});
````
