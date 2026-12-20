# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `ba0ec28`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0022_skills.sql                        |  43 +++
 projects/sanad/product/messages/ar/skills.json                              | 232 +++++++++++++++
 projects/sanad/product/messages/en/skills.json                              | 232 +++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx     |  17 +-
 projects/sanad/product/src/app/[locale]/(app)/review/page.tsx               | 170 +++++++++++
 .../sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx | 147 ++++++++++
 projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx               |  88 ++++++
 projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx        | 279 ++++++++++++++++++
 .../sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx     |  22 ++
 projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx     | 115 ++++++++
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
 .../sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx | 224 ++++++++++++++
 projects/sanad/product/src/modules/skills/components/PrintButton.tsx        |  26 ++
 projects/sanad/product/src/modules/skills/components/RecordDocument.tsx     | 234 +++++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx | 197 +++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewDetail.tsx       | 240 +++++++++++++++
 projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx     | 111 +++++++
 projects/sanad/product/src/modules/skills/components/SkillCategoryCard.tsx  | 199 +++++++++++++
 projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx       |  96 ++++++
 projects/sanad/product/src/modules/skills/format.ts                         |  16 +
 projects/sanad/product/src/modules/skills/http.ts                           | 207 +++++++++++++
 projects/sanad/product/src/modules/skills/jobs.ts                           |  19 ++
 projects/sanad/product/src/modules/skills/level-facts.ts                    |  36 +++
 projects/sanad/product/src/modules/skills/practical-definitions.ts          |  34 +++
 projects/sanad/product/src/modules/skills/profile-builders.ts               | 181 ++++++++++++
 projects/sanad/product/src/modules/skills/profile-missing.ts                | 220 ++++++++++++++
 projects/sanad/product/src/modules/skills/rules.ts                          | 238 +++++++++++++++
 projects/sanad/product/src/modules/skills/service-achievements.ts           | 376 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-certificates.ts           | 233 +++++++++++++++
 projects/sanad/product/src/modules/skills/service-export.ts                 |  67 +++++
 projects/sanad/product/src/modules/skills/service-helpers.ts                |  99 +++++++
 projects/sanad/product/src/modules/skills/service-precheck.ts               | 185 ++++++++++++
 projects/sanad/product/src/modules/skills/service-profile.ts                | 306 +++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-review-view.ts            | 209 +++++++++++++
 projects/sanad/product/src/modules/skills/service-reviews.ts                | 322 ++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-submissions.ts            | 328 +++++++++++++++++++++
 projects/sanad/product/src/modules/skills/service-tasks.ts                  | 192 ++++++++++++
 projects/sanad/product/src/modules/skills/service.ts                        |  66 +++++
 projects/sanad/product/src/modules/skills/skills-copy.ts                    |  26 ++
 projects/sanad/product/src/modules/skills/types.ts                          | 372 +++++++++++++++++++++++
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
 .../sanad/product/tests/unit/senior/22-skills/certificates.edge.test.ts     | 342 ++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fix-a2.test.ts           | 151 ++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fix-a3.test.ts           | 171 +++++++++++
 .../product/tests/unit/senior/22-skills/fresh-certificate-page.test.ts      | 273 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/fresh-home-slot.test.ts  | 229 +++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-level-facts.test.ts     | 213 ++++++++++++++
 .../product/tests/unit/senior/22-skills/fresh-precheck-storage.test.ts      |  96 ++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-record-document.test.ts | 229 +++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-record-page.test.ts     | 327 +++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-review-detail.test.ts   | 338 +++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-review-page.test.ts     | 397 +++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/fresh-verify-page.test.ts     | 276 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/helpers.ts               | 463 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/precheck.edge.test.ts    | 370 +++++++++++++++++++++++
 .../product/tests/unit/senior/22-skills/privacy-lifecycle.edge.test.ts      | 256 ++++++++++++++++
 .../product/tests/unit/senior/22-skills/profile-achievements.edge.test.ts   | 570 ++++++++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/profile-links.edge.test.ts    |  89 ++++++
 .../product/tests/unit/senior/22-skills/review-access-queue.edge.test.ts    | 186 ++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/reviews.edge.test.ts     | 564 +++++++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/routes-privacy.edge.test.ts   | 489 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/rules.edge.test.ts       | 430 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/22-skills/submissions.edge.test.ts | 495 +++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts  | 421 ++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/access.test.ts                     | 176 +++++++++++
 projects/sanad/product/tests/unit/skills/achievements.test.ts               | 285 ++++++++++++++++++
 projects/sanad/product/tests/unit/skills/helpers.ts                         | 317 ++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/reviews.test.ts                    | 444 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/skills/rules.test.ts                      | 262 +++++++++++++++++
 projects/sanad/product/tests/unit/skills/submissions.test.ts                | 491 +++++++++++++++++++++++++++++++
 100 files changed, 17256 insertions(+), 129 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0022_skills.sql b/projects/sanad/product/db/migrations/0022_skills.sql
new file mode 100644
index 0000000..939cc98
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0022_skills.sql
@@ -0,0 +1,43 @@
+-- Task 22: practical assessment submissions, review decisions and achievements.
+
+ALTER TABLE practical_submissions
+  DROP CONSTRAINT IF EXISTS practical_submissions_status_check;
+ALTER TABLE practical_submissions
+  ADD CONSTRAINT practical_submissions_status_check
+  CHECK (status IN ('submitted', 'approved', 'returned', 'withdrawn'));
+
+ALTER TABLE practical_submissions
+  ADD COLUMN project_id text REFERENCES projects(id) ON DELETE SET NULL;
+ALTER TABLE practical_submissions
+  ADD COLUMN own_work_confirmed_at timestamptz NOT NULL DEFAULT now();
+ALTER TABLE practical_submissions
+  ADD COLUMN precheck jsonb;
+ALTER TABLE practical_submissions
+  ADD COLUMN locale text NOT NULL DEFAULT 'en';
+ALTER TABLE practical_submissions
+  ADD COLUMN decided_at timestamptz;
+
+CREATE UNIQUE INDEX practical_submissions_one_submitted_uidx
+  ON practical_submissions(task_id, user_id)
+  WHERE status = 'submitted';
+
+CREATE TABLE practical_reviews (
+  id text PRIMARY KEY,
+  submission_id text NOT NULL REFERENCES practical_submissions(id) ON DELETE CASCADE,
+  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
+  decision text NOT NULL CHECK (decision IN ('approved', 'returned', 'withdrawn')),
+  marking jsonb NOT NULL DEFAULT '[]'::jsonb,
+  feedback text,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX practical_reviews_submission_id_idx ON practical_reviews(submission_id);
+CREATE INDEX practical_reviews_reviewer_id_idx ON practical_reviews(reviewer_id);
+
+ALTER TABLE achievements
+  ADD COLUMN revoked_at timestamptz;
+ALTER TABLE achievements
+  ADD COLUMN "public" boolean NOT NULL DEFAULT true;
+
+CREATE UNIQUE INDEX achievements_user_kind_ref_uidx
+  ON achievements(user_id, kind, ref_id);
diff --git a/projects/sanad/product/messages/ar/skills.json b/projects/sanad/product/messages/ar/skills.json
new file mode 100644
index 0000000..4e56ded
--- /dev/null
+++ b/projects/sanad/product/messages/ar/skills.json
@@ -0,0 +1,232 @@
+{
+  "statement": "صادرة عن {brand}. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.",
+  "levels": {
+    "not_started": "لم يبدأ بعد",
+    "beginner": "مبتدئ",
+    "developing": "في طور التعلّم",
+    "intermediate": "متوسط",
+    "advanced": "متقدّم"
+  },
+  "kinds": {
+    "course_finished": "وحدة مكتملة",
+    "course_tested_out": "وحدة مجتازة بالاختبار",
+    "skill": "مستوى مكتمل",
+    "practical": "مهمة عملية مؤكدة",
+    "lesson": "درس مكتمل",
+    "certificate": "شهادة"
+  },
+  "reviewedBy": "{count, plural, zero {لم يراجعه أي مراجع بعد} one {راجعه مراجع واحد} two {راجعه مراجعان} few {راجعه # مراجعين} many {راجعه # مراجعًا} other {راجعه # مراجع}}",
+  "page": {
+    "eyebrow": "المهارات",
+    "title": "مهاراتك وشهاداتك",
+    "description": "ما تعلمته من الدروس والمشاريع والعمل العملي. لا تُحتسب القدرة العملية إلا بعد أن يراجع إنسان دليلك.",
+    "recordLink": "افتح سجل التعلّم الكامل",
+    "experienceTitle": "خبرتك من سجلاتك",
+    "completedProjects": "المشاريع المكتملة: {count}",
+    "daysWorked": "أيام العمل على المشاريع: {count}",
+    "solvedProjects": "المشاريع المحلولة: {count}",
+    "categoriesTitle": "مجالاتك",
+    "categoriesDescription": "تُحسب المستويات من الوحدات المكتملة أو المجتازة بالاختبار، والمشاريع المكتملة، والمهام العملية الموافق عليها."
+  },
+  "competency": {
+    "badge": "كفاءة مُثبتة",
+    "withTasks": "كفاءة مُثبتة: {tasks}",
+    "description": "تظهر للمهام العملية الموافق عليها بأسمائها، لا للحرفة كلها."
+  },
+  "category": {
+    "levelLabel": "المستوى الحالي: {level}",
+    "finishedModules": "الوحدات المكتملة",
+    "testedOutModules": "الوحدات المجتازة بالاختبار",
+    "noFinishedModules": "لا توجد وحدات مكتملة بعد.",
+    "noTestedOutModules": "لا توجد وحدات مجتازة بالاختبار بعد.",
+    "projectsLabel": "المشاريع",
+    "projectsSummary": "{started} مبدوءة · {completed} مكتملة · {solved} محلولة",
+    "approvedTasks": "المهام العملية الموافق عليها",
+    "noApprovedTasks": "لا توجد مهام عملية موافق عليها بعد.",
+    "taskLevel": "المستوى {level}",
+    "nextStep": "الخطوة التالية",
+    "nextStepLevel": "ما ينقص للوصول إلى المستوى التالي",
+    "nextStepCompetency": "ما ينقص لإثبات الكفاءة",
+    "allDone": "كل المستويات المتاحة مكتملة.",
+    "nextStepLink": "اذهب إلى الخطوة التالية",
+    "viewCertificate": "افتح الشهادة"
+  },
+  "missing": {
+    "level": "أكمل المستوى {level} في {category}",
+    "module": "أكمل الوحدة: {module}",
+    "moduleNotWritten": "الدروس غير مكتوبة بعد: {module}",
+    "finishLesson": "{count, plural, zero {أكمل الدروس في {category}} one {أكمل درسًا واحدًا آخر في {category}} two {أكمل درسَين آخرين في {category}} few {أكمل # دروس أخرى في {category}} many {أكمل # درسًا آخر في {category}} other {أكمل # درس آخر في {category}}}",
+    "startProject": "{count, plural, zero {ابدأ مشروعًا في {category}} one {ابدأ مشروعًا واحدًا في {category}} two {ابدأ مشروعين في {category}} few {ابدأ # مشاريع في {category}} many {ابدأ # مشروعًا في {category}} other {ابدأ # مشروع في {category}}}",
+    "completeProject": "{count, plural, zero {أكمل مشروعًا في {category}} one {أكمل مشروعًا واحدًا في {category}} two {أكمل مشروعين في {category}} few {أكمل # مشاريع في {category}} many {أكمل # مشروعًا في {category}} other {أكمل # مشروع في {category}}}",
+    "solvedProject": "{count, plural, zero {أنهِ مشروعًا محلولًا في {category}} one {أنهِ مشروعًا محلولًا واحدًا آخر في {category}} two {أنهِ مشروعين محلولين آخرين في {category}} few {أنهِ # مشاريع محلولة أخرى في {category}} many {أنهِ # مشروعًا محلولًا آخر في {category}} other {أنهِ # مشروع محلول آخر في {category}}}",
+    "approvedPractical": "{count, plural, zero {احصل على مهمة عملية موافق عليها في {category}} one {احصل على مهمة عملية أخرى موافق عليها في {category}} two {احصل على مهمتين عمليتين أخريين موافق عليهما في {category}} few {احصل على # مهام عملية أخرى موافق عليها في {category}} many {احصل على # مهمة عملية أخرى موافق عليها في {category}} other {احصل على # مهمة عملية أخرى موافق عليها في {category}}}",
+    "practicalLevel2": "احصل على مهمة عملية واحدة موافق عليها من المستوى 2 أو أعلى في {category}",
+    "reviewers": "{count, plural, zero {راجع عملك المراجعون في {category}} one {راجع عملك مراجع مختلف واحد آخر في {category}} two {راجع عملك مراجعان مختلفان آخران في {category}} few {راجع عملك # مراجعين مختلفين آخرين في {category}} many {راجع عملك # مراجعًا مختلفًا آخر في {category}} other {راجع عملك # مراجع مختلف آخر في {category}}}"
+  },
+  "practical": {
+    "eyebrow": "مهمة عملية",
+    "doTask": "نفّذ هذه المهمة العملية",
+    "descriptionHeading": "عن هذه المهمة",
+    "instructionsHeading": "التعليمات",
+    "photosHeading": "الصور المطلوبة",
+    "markingHeading": "طريقة التقييم",
+    "backToModule": "العودة إلى الوحدة",
+    "formTitle": "أرسل دليلك",
+    "evidenceLabel": "صور أو فيديو",
+    "evidenceHint": "أضف من صورتين إلى 10 صور (قبل وأثناء وبعد) أو فيديو واحدًا.",
+    "notesLabel": "وصف ما فعلته",
+    "notesPlaceholder": "صف ما فعلته وما استخدمته وما رأيته.",
+    "projectLabel": "ربط بمشروع (اختياري)",
+    "projectNone": "بلا مشروع",
+    "ownWorkLabel": "هذا عملي الخاص",
+    "ownWorkDescription": "أؤكد أن الصور والملاحظات من عملي الخاص.",
+    "submitButton": "إرسال للمراجعة",
+    "submitting": "جارٍ الإرسال...",
+    "submittedTitle": "أُرسل، بانتظار المراجعة",
+    "submittedText": "سينظر أحد المراجعين إلى دليلك. يمكنك العودة إلى هذه الصفحة لمعرفة النتيجة.",
+    "returnedTitle": "أُعيد لتعديله",
+    "returnedText": "اقرأ الملاحظات وأصلح ما طُلب ثم أرسل من جديد.",
+    "withdrawnTitle": "سُحب الموافقة على العمل",
+    "withdrawnText": "سُحبت هذه الموافقة. يمكنك إرسال دليل جديد.",
+    "approvedTitle": "موافق عليه",
+    "approvedText": "أكّد أحد المراجعين هذه المهمة العملية.",
+    "feedbackLabel": "ملاحظات المراجع",
+    "previousSubmissions": "إرسالاتك لهذه المهمة",
+    "submittedOn": "أُرسل في {date}",
+    "statusSubmitted": "بانتظار المراجعة",
+    "statusApproved": "موافق عليه",
+    "statusReturned": "مُعاد",
+    "statusWithdrawn": "مسحوب",
+    "errorGeneric": "تعذّر الإرسال الآن. تحقق من دليلك وحاول مرة أخرى.",
+    "errorNoNotes": "صف ما فعلته قبل الإرسال.",
+    "errorOwnWork": "ضع علامة على الإقرار لتأكيد أن هذا عملك الخاص.",
+    "errorUploads": "أضف من صورتين إلى 10 صور أو فيديو واحدًا."
+  },
+  "record": {
+    "eyebrow": "سجل التعلّم",
+    "title": "سجل التعلّم الكامل",
+    "description": "الوحدات المكتملة والمجتازة بالاختبار، والمستويات المكتملة، والمهام العملية الموافق عليها، مع التواريخ ورموز الشهادات.",
+    "printButton": "اطبع أو احفظ PDF",
+    "backToSkills": "العودة إلى المهارات",
+    "holder": "صاحب السجل",
+    "modulesFinishedTitle": "الوحدات المكتملة",
+    "modulesTestedOutTitle": "الوحدات المجتازة بالاختبار",
+    "levelsDoneTitle": "المستويات المكتملة",
+    "practicalsApprovedTitle": "المهام العملية الموافق عليها",
+    "practicalsWithdrawnTitle": "المهام العملية المسحوبة",
+    "noModulesFinished": "لا توجد وحدات مكتملة بعد.",
+    "noModulesTestedOut": "لا توجد وحدات مجتازة بالاختبار بعد.",
+    "noLevelsDone": "لا توجد مستويات مكتملة بعد.",
+    "noPracticalsApproved": "لا توجد مهام عملية موافق عليها بعد.",
+    "noPracticalsWithdrawn": "لا توجد مهام عملية مسحوبة.",
+    "completedOn": "اكتمل في {date}",
+    "testedOutOn": "اجتيز بالاختبار في {date}",
+    "levelDoneOn": "اكتمل في {date}",
+    "approvedOn": "وُوفق عليه في {date}",
+    "withdrawnOn": "سُحبت الموافقة في {date}",
+    "codeLabel": "رمز الشهادة: {code}",
+    "viewCertificate": "افتح الشهادة",
+    "withdrawnBadge": "مسحوب",
+    "hiddenBadge": "التحقق متوقف",
+    "publicBadge": "التحقق العام مفعّل",
+    "tasksTitle": "اختر مهمة عملية لإرسالها",
+    "tasksDescription": "اختر مهمة واجمع دليلك وأرسله للمراجعة.",
+    "taskLink": "افتح المهمة",
+    "statementTitle": "الإفادة"
+  },
+  "certificate": {
+    "eyebrow": "شهادة",
+    "printButton": "اطبع أو احفظ PDF",
+    "backToSkills": "العودة إلى المهارات",
+    "holder": "صاحب الشهادة",
+    "date": "التاريخ",
+    "code": "الرمز",
+    "whatWasDone": "ما تم إنجازه",
+    "reviewLabel": "المراجعة",
+    "publicSwitch": "التحقق العام",
+    "publicSwitchDescription": "اسمح لأي شخص يملك الرمز بالتحقق من هذا السجل.",
+    "saving": "جارٍ الحفظ...",
+    "hiddenNotice": "التحقق من هذه الشهادة متوقف.",
+    "toggleError": "تعذّر تغيير حالة التحقق العام الآن. حاول مرة أخرى."
+  },
+  "verify": {
+    "eyebrow": "تحقق عام",
+    "title": "التحقق من الشهادة",
+    "notFoundTitle": "لا توجد شهادة بهذا الرمز",
+    "notFoundText": "تحقق من الرمز وحاول مرة أخرى. الشهادات المخفية أو المسحوبة لا تتحقق.",
+    "holder": "صاحب الشهادة",
+    "titleLabel": "العنوان",
+    "date": "التاريخ",
+    "kind": "النوع",
+    "code": "الرمز",
+    "validBadge": "تم العثور على الشهادة",
+    "backHome": "العودة إلى سند"
+  },
+  "review": {
+    "eyebrow": "قائمة المراجعة",
+    "title": "المهام العملية للمراجعة",
+    "description": "تظهر الإرسالات الأقدم أولًا. الأدلة خاصة بالمراجعين.",
+    "queueTitle": "بانتظار المراجعة",
+    "queueEmpty": "لا توجد إرسالات بانتظار المراجعة.",
+    "oldestBadge": "الأقدم",
+    "submittedBy": "أرسلها {name}",
+    "submittedAt": "أُرسل في {date}",
+    "openReview": "راجع الإرسال",
+    "selectedTitle": "مراجعة الإرسال",
+    "evidenceTitle": "الأدلة",
+    "evidenceOpenPhoto": "افتح الصورة {index}",
+    "evidenceOpenVideo": "افتح الفيديو",
+    "evidenceEmpty": "لا توجد ملفات دليل مرفقة.",
+    "markingTitle": "قائمة التقييم",
+    "markingHint": "أجب عن كل نقطة قبل الموافقة.",
+    "markingPointLabel": "نقطة التقييم {index}",
+    "markingMet": "متحقق",
+    "markingNotMet": "غير متحقق",
+    "markingCannotSee": "لا يمكن رؤيته",
+    "notesTitle": "ملاحظات المتعلّم",
+    "projectTitle": "المشروع المرتبط: {title}",
+    "feedbackTitle": "ملاحظات للمتعلّم",
+    "feedbackHint": "اكتب 10 أحرف على الأقل عند إعادة الإرسال.",
+    "feedbackPlaceholder": "اكتب ملاحظات واضحة ومحددة.",
+    "approveButton": "وافق",
+    "returnButton": "أعد مع ملاحظات",
+    "submitting": "جارٍ الحفظ...",
+    "approveError": "تعذّر حفظ القرار. حاول مرة أخرى.",
+    "approveRequiresAll": "أجب عن كل نقاط التقييم قبل الموافقة.",
+    "returnRequiresFeedback": "اكتب 10 أحرف على الأقل قبل الإعادة.",
+    "selfReviewError": "لا يمكنك مراجعة عملك الخاص.",
+    "precheckTitle": "فحص أولي بالذكاء الاصطناعي، وليس قرارًا",
+    "precheckUnavailable": "لا يوجد فحص أولي متاح",
+    "precheckSummary": "الخلاصة",
+    "precheckEvidence": "ما ظهر في الدليل",
+    "precheckMarking": "نقاط التقييم",
+    "precheckDoubts": "شكوك تستحق الفحص",
+    "precheckHazards": "مخاطر محتملة",
+    "precheckVisible": "يمكن رؤيته",
+    "precheckNotVisible": "لا يمكن تأكيده",
+    "historyTitle": "أحدث القرارات",
+    "historyEmpty": "لا توجد قرارات بعد.",
+    "decisionsTitle": "سجل القرارات",
+    "decisionApproved": "موافق عليه",
+    "decisionReturned": "مُعاد",
+    "decisionWithdrawn": "مسحوب",
+    "withdrawTitle": "سحب الموافقة",
+    "withdrawHint": "اذكر سبب سحب هذه الموافقة.",
+    "withdrawReasonLabel": "السبب",
+    "withdrawButton": "اسحب الموافقة",
+    "withdrawError": "تعذّر سحب الموافقة. حاول مرة أخرى."
+  },
+  "homeSlot": {
+    "title": "مهاراتك",
+    "description": "أبرز مجالاتك من التعلّم والمهام العملية.",
+    "all": "افتح كل المهارات",
+    "approvedTasksCount": "{count, plural, zero {لا توجد مهام عملية موافق عليها} one {مهمة عملية واحدة موافق عليها} two {مهمتان عمليتان موافق عليهما} few {# مهام عملية موافق عليها} many {# مهمة عملية موافق عليها} other {# مهمة عملية موافق عليها}}",
+    "summary": "المشاريع المكتملة: {completed} · أيام العمل: {days}"
+  },
+  "errors": {
+    "alreadySubmitted": "لديك بالفعل إرسال بانتظار المراجعة لهذه المهمة.",
+    "alreadyApproved": "هذه المهمة العملية موافق عليها بالفعل.",
+    "alreadyDecided": "تم اتخاذ قرار بشأن هذا الإرسال بالفعل.",
+    "invalidUploads": "أضف من صورتين إلى 10 صور أو فيديو واحدًا."
+  }
+}
diff --git a/projects/sanad/product/messages/en/skills.json b/projects/sanad/product/messages/en/skills.json
new file mode 100644
index 0000000..2bbc780
--- /dev/null
+++ b/projects/sanad/product/messages/en/skills.json
@@ -0,0 +1,232 @@
+{
+  "statement": "Issued by {brand}. This is not a government licence or a recognised vocational qualification.",
+  "levels": {
+    "not_started": "Not started",
+    "beginner": "Beginner",
+    "developing": "Developing",
+    "intermediate": "Intermediate",
+    "advanced": "Advanced"
+  },
+  "kinds": {
+    "course_finished": "Module finished",
+    "course_tested_out": "Module tested out",
+    "skill": "Level done",
+    "practical": "Practical task confirmed",
+    "lesson": "Lesson finished",
+    "certificate": "Certificate"
+  },
+  "reviewedBy": "{count, plural, zero {Not reviewed by a person yet} one {Reviewed by # reviewer} other {Reviewed by # reviewers}}",
+  "page": {
+    "eyebrow": "Skills",
+    "title": "Your skills and certificates",
+    "description": "What you have learned from lessons, projects and practical work. Practical ability counts only after a reviewer confirms your evidence.",
+    "recordLink": "Open full learning record",
+    "experienceTitle": "Experience from your records",
+    "completedProjects": "Completed projects: {count}",
+    "daysWorked": "Days worked on projects: {count}",
+    "solvedProjects": "Solved projects: {count}",
+    "categoriesTitle": "Your fields",
+    "categoriesDescription": "Levels come from finished or tested-out modules, completed projects and approved practical tasks."
+  },
+  "competency": {
+    "badge": "Competency demonstrated",
+    "withTasks": "Competency demonstrated: {tasks}",
+    "description": "Shown for the named approved practical tasks, not for the whole trade."
+  },
+  "category": {
+    "levelLabel": "Current level: {level}",
+    "finishedModules": "Finished modules",
+    "testedOutModules": "Modules tested out",
+    "noFinishedModules": "No finished modules yet.",
+    "noTestedOutModules": "No tested-out modules yet.",
+    "projectsLabel": "Projects",
+    "projectsSummary": "{started} started · {completed} completed · {solved} solved",
+    "approvedTasks": "Approved practical tasks",
+    "noApprovedTasks": "No approved practical tasks yet.",
+    "taskLevel": "Level {level}",
+    "nextStep": "Next step",
+    "nextStepLevel": "What is missing for the next level",
+    "nextStepCompetency": "What is missing for competency demonstrated",
+    "allDone": "All available levels are complete.",
+    "nextStepLink": "Go to next step",
+    "viewCertificate": "Open certificate"
+  },
+  "missing": {
+    "level": "Finish level {level} in {category}",
+    "module": "Finish the module: {module}",
+    "moduleNotWritten": "Lessons not written yet: {module}",
+    "finishLesson": "{count, plural, zero {Finish lessons in {category}} one {Finish # more lesson in {category}} other {Finish # more lessons in {category}}}",
+    "startProject": "{count, plural, one {Start # project in {category}} other {Start # projects in {category}}}",
+    "completeProject": "{count, plural, one {Complete # project in {category}} other {Complete # projects in {category}}}",
+    "solvedProject": "{count, plural, one {Finish # more solved project in {category}} other {Finish # more solved projects in {category}}}",
+    "approvedPractical": "{count, plural, one {Get # more approved practical task in {category}} other {Get # more approved practical tasks in {category}}}",
+    "practicalLevel2": "Get one approved practical task from level 2 or above in {category}",
+    "reviewers": "{count, plural, one {Have your work approved by # more different reviewer in {category}} other {Have your work approved by # more different reviewers in {category}}}"
+  },
+  "practical": {
+    "eyebrow": "Practical task",
+    "doTask": "Do this practical task",
+    "descriptionHeading": "About this task",
+    "instructionsHeading": "Instructions",
+    "photosHeading": "Required photos",
+    "markingHeading": "How it will be marked",
+    "backToModule": "Back to module",
+    "formTitle": "Submit your evidence",
+    "evidenceLabel": "Photos or video",
+    "evidenceHint": "Add 2 to 10 photos (before, during, after) or one video.",
+    "notesLabel": "Description of what you did",
+    "notesPlaceholder": "Describe what you did, what you used and what you saw.",
+    "projectLabel": "Link to a project (optional)",
+    "projectNone": "No project",
+    "ownWorkLabel": "This is my own work",
+    "ownWorkDescription": "I confirm the photos and notes are my own work.",
+    "submitButton": "Submit for review",
+    "submitting": "Submitting...",
+    "submittedTitle": "Submitted, waiting for review",
+    "submittedText": "A reviewer will look at your evidence. You can come back to this page to see the result.",
+    "returnedTitle": "Returned for changes",
+    "returnedText": "Read the feedback, fix what was asked and submit again.",
+    "withdrawnTitle": "Approved work withdrawn",
+    "withdrawnText": "This approval was withdrawn. You can submit new evidence.",
+    "approvedTitle": "Approved",
+    "approvedText": "A reviewer confirmed this practical task.",
+    "feedbackLabel": "Reviewer feedback",
+    "previousSubmissions": "Your submissions for this task",
+    "submittedOn": "Submitted {date}",
+    "statusSubmitted": "Waiting for review",
+    "statusApproved": "Approved",
+    "statusReturned": "Returned",
+    "statusWithdrawn": "Withdrawn",
+    "errorGeneric": "Could not submit right now. Check your evidence and try again.",
+    "errorNoNotes": "Describe what you did before submitting.",
+    "errorOwnWork": "Tick the declaration to confirm this is your own work.",
+    "errorUploads": "Add 2 to 10 photos or one video."
+  },
+  "record": {
+    "eyebrow": "Learning record",
+    "title": "Full learning record",
+    "description": "Modules finished and tested out, levels completed and approved practical tasks, with dates and certificate codes.",
+    "printButton": "Print or save as PDF",
+    "backToSkills": "Back to skills",
+    "holder": "Holder",
+    "modulesFinishedTitle": "Modules finished",
+    "modulesTestedOutTitle": "Modules tested out",
+    "levelsDoneTitle": "Levels done",
+    "practicalsApprovedTitle": "Approved practical tasks",
+    "practicalsWithdrawnTitle": "Withdrawn practical tasks",
+    "noModulesFinished": "No modules finished yet.",
+    "noModulesTestedOut": "No modules tested out yet.",
+    "noLevelsDone": "No levels completed yet.",
+    "noPracticalsApproved": "No approved practical tasks yet.",
+    "noPracticalsWithdrawn": "No withdrawn practical tasks.",
+    "completedOn": "Completed on {date}",
+    "testedOutOn": "Tested out on {date}",
+    "levelDoneOn": "Completed on {date}",
+    "approvedOn": "Approved on {date}",
+    "withdrawnOn": "Withdrawn on {date}",
+    "codeLabel": "Certificate code: {code}",
+    "viewCertificate": "Open certificate",
+    "withdrawnBadge": "Withdrawn",
+    "hiddenBadge": "Verification off",
+    "publicBadge": "Public verification on",
+    "tasksTitle": "Choose a practical task to submit",
+    "tasksDescription": "Pick a task, collect your evidence and submit it for review.",
+    "taskLink": "Open task",
+    "statementTitle": "Statement"
+  },
+  "certificate": {
+    "eyebrow": "Certificate",
+    "printButton": "Print or save as PDF",
+    "backToSkills": "Back to skills",
+    "holder": "Holder",
+    "date": "Date",
+    "code": "Code",
+    "whatWasDone": "What was done",
+    "reviewLabel": "Review",
+    "publicSwitch": "Public verification",
+    "publicSwitchDescription": "Allow anyone with the code to check this record.",
+    "saving": "Saving...",
+    "hiddenNotice": "Verification for this certificate is switched off.",
+    "toggleError": "Could not change public verification right now. Please try again."
+  },
+  "verify": {
+    "eyebrow": "Public verification",
+    "title": "Certificate verification",
+    "notFoundTitle": "No certificate with this code",
+    "notFoundText": "Check the code and try again. Hidden or withdrawn certificates do not verify.",
+    "holder": "Holder",
+    "titleLabel": "Title",
+    "date": "Date",
+    "kind": "Kind",
+    "code": "Code",
+    "validBadge": "Certificate found",
+    "backHome": "Back to Sanad"
+  },
+  "review": {
+    "eyebrow": "Review queue",
+    "title": "Practical assessments to review",
+    "description": "Oldest submissions appear first. Evidence is private to reviewers.",
+    "queueTitle": "Waiting for review",
+    "queueEmpty": "No submissions are waiting for review.",
+    "oldestBadge": "Oldest",
+    "submittedBy": "Submitted by {name}",
+    "submittedAt": "Submitted {date}",
+    "openReview": "Review submission",
+    "selectedTitle": "Submission review",
+    "evidenceTitle": "Evidence",
+    "evidenceOpenPhoto": "Open photo {index}",
+    "evidenceOpenVideo": "Open video",
+    "evidenceEmpty": "No evidence files are attached.",
+    "markingTitle": "Marking list",
+    "markingHint": "Answer every point before approving.",
+    "markingPointLabel": "Marking point {index}",
+    "markingMet": "Met",
+    "markingNotMet": "Not met",
+    "markingCannotSee": "Cannot be seen",
+    "notesTitle": "Learner notes",
+    "projectTitle": "Linked project: {title}",
+    "feedbackTitle": "Feedback for the learner",
+    "feedbackHint": "Write at least 10 characters when returning a submission.",
+    "feedbackPlaceholder": "Write clear, specific feedback.",
+    "approveButton": "Approve",
+    "returnButton": "Return with feedback",
+    "submitting": "Saving...",
+    "approveError": "Could not save the decision. Please try again.",
+    "approveRequiresAll": "Answer every marking point before approving.",
+    "returnRequiresFeedback": "Write at least 10 characters before returning.",
+    "selfReviewError": "You cannot review your own work.",
+    "precheckTitle": "AI pre-check, not a decision",
+    "precheckUnavailable": "No pre-check available",
+    "precheckSummary": "Summary",
+    "precheckEvidence": "Seen in the evidence",
+    "precheckMarking": "Marking points",
+    "precheckDoubts": "Doubts to check",
+    "precheckHazards": "Possible hazards",
+    "precheckVisible": "Can be seen",
+    "precheckNotVisible": "Cannot be confirmed",
+    "historyTitle": "Recent decisions",
+    "historyEmpty": "No decisions yet.",
+    "decisionsTitle": "Decision log",
+    "decisionApproved": "Approved",
+    "decisionReturned": "Returned",
+    "decisionWithdrawn": "Withdrawn",
+    "withdrawTitle": "Withdraw approval",
+    "withdrawHint": "Give the reason for withdrawing this approval.",
+    "withdrawReasonLabel": "Reason",
+    "withdrawButton": "Withdraw approval",
+    "withdrawError": "Could not withdraw the approval. Please try again."
+  },
+  "homeSlot": {
+    "title": "Your skills",
+    "description": "Top fields from your learning and practical assessments.",
+    "all": "Open all skills",
+    "approvedTasksCount": "{count, plural, one {# approved practical task} other {# approved practical tasks}}",
+    "summary": "Completed projects: {completed} · Days worked: {days}"
+  },
+  "errors": {
+    "alreadySubmitted": "You already have a submission waiting for review for this task.",
+    "alreadyApproved": "This practical task is already approved.",
+    "alreadyDecided": "This submission has already been decided.",
+    "invalidUploads": "Add 2 to 10 photos or one video."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
index 37edd50..8e27007 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
@@ -43,9 +43,10 @@ export default async function AcademyCoursePage({ params }: CoursePageProps) {
   setRequestLocale(locale);
 
   const user = await requirePageUser({ locale });
-  const [t, tLevels, detail] = await Promise.all([
+  const [t, tLevels, tSkillsPractical, detail] = await Promise.all([
     getTranslations('academy.course'),
     getTranslations('academy.levels'),
+    getTranslations('skills.practical'),
     getCourseBySlug(slug, user.id),
   ]);
 
@@ -327,7 +328,19 @@ export default async function AcademyCoursePage({ params }: CoursePageProps) {
                     </div>
                   </div>
 
-                  <CardFooter className="mt-0">
+                  <CardFooter className="mt-0 flex flex-wrap gap-3">
+                    <LinkButton
+                      href={`/skills/record?task=${encodeURIComponent(practical.id)}`}
+                      variant="primary"
+                      size="md"
+                      data-testid="practical-do-task"
+                    >
+                      <span>{tSkillsPractical('doTask')}</span>
+                      <ArrowRight
+                        aria-hidden="true"
+                        className="h-4 w-4 rtl:-scale-x-100"
+                      />
+                    </LinkButton>
                     <LinkButton
                       href={projectHref}
                       variant="action"
diff --git a/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
new file mode 100644
index 0000000..cb5277b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
@@ -0,0 +1,170 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Badge,
+  Card,
+  LinkButton,
+  PageHeader,
+  Section,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { formatSkillDate } from '@/modules/skills/format';
+import { ReviewDetail } from '@/modules/skills/components/ReviewDetail';
+import {
+  getReviewSubmission,
+  listReviewHistory,
+  listReviewQueue,
+} from '@/modules/skills/service';
+import type { ReviewSubmissionView } from '@/modules/skills/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ReviewPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+export default async function ReviewPage({
+  params,
+  searchParams,
+}: ReviewPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') {
+    notFound();
+  }
+
+  const query = await searchParams;
+  const requestedId = firstParam(query.submission)?.trim();
+  const [t, queue, history] = await Promise.all([
+    getTranslations('skills.review'),
+    listReviewQueue(),
+    listReviewHistory(),
+  ]);
+  const selectedId = requestedId ?? queue[0]?.id ?? null;
+
+  let selected: ReviewSubmissionView | null = null;
+  if (selectedId) {
+    try {
+      selected = await getReviewSubmission(selectedId);
+    } catch (error) {
+      if (isAppError(error) && error.code === 'not_found') {
+        notFound();
+      }
+      throw error;
+    }
+  }
+
+  return (
+    <div className="flex flex-col gap-8" data-testid="review-page">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={t('title')}
+        description={t('description')}
+      />
+
+      <Section id="review-queue" title={t('queueTitle')}>
+        {queue.length === 0 ? (
+          <Card padding="lg">
+            <p className="text-sm text-muted">{t('queueEmpty')}</p>
+          </Card>
+        ) : (
+          <ol className="flex flex-col gap-3" data-testid="review-queue-list">
+            {queue.map((item, index) => (
+              <li key={item.id} className="min-w-0">
+                <Card
+                  padding="md"
+                  className="flex flex-col gap-3"
+                  data-testid={`review-queue-item-${index}`}
+                >
+                  <div className="flex flex-wrap items-start justify-between gap-3">
+                    <div className="min-w-0 flex-1">
+                      <div className="flex flex-wrap items-center gap-2">
+                        {index === 0 ? (
+                          <Badge tone="action">{t('oldestBadge')}</Badge>
+                        ) : null}
+                        <Badge tone="info">{t('queueTitle')}</Badge>
+                      </div>
+                      <h3
+                        dir="auto"
+                        className="mt-1 break-words text-base font-semibold text-ink"
+                      >
+                        {item.taskTitle[pageLocale]}
+                      </h3>
+                      <p dir="auto" className="text-sm text-muted">
+                        {t('submittedBy', { name: item.learnerName })}
+                      </p>
+                      <p className="text-xs text-muted">
+                        {t('submittedAt', {
+                          date: formatSkillDate(item.createdAt, pageLocale),
+                        })}
+                      </p>
+                    </div>
+                    <LinkButton
+                      href={`/review?submission=${encodeURIComponent(item.id)}`}
+                      variant={
+                        item.id === selectedId ? 'primary' : 'secondary'
+                      }
+                      size="md"
+                    >
+                      <span>{t('openReview')}</span>
+                    </LinkButton>
+                  </div>
+                </Card>
+              </li>
+            ))}
+          </ol>
+        )}
+      </Section>
+
+      {selected ? (
+        <ReviewDetail submission={selected} locale={pageLocale} />
+      ) : null}
+
+      <Section id="review-history" title={t('historyTitle')}>
+        {history.length === 0 ? (
+          <Card padding="md">
+            <p className="text-sm text-muted">{t('historyEmpty')}</p>
+          </Card>
+        ) : (
+          <ul className="flex flex-col gap-2">
+            {history.map((item) => (
+              <li key={item.id} className="min-w-0">
+                <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
+                  <div className="min-w-0 flex-1">
+                    <p dir="auto" className="break-words text-sm font-medium text-ink">
+                      {item.taskTitle[pageLocale]}
+                    </p>
+                    <p dir="auto" className="text-xs text-muted">
+                      {t('submittedBy', { name: item.learnerName })}
+                    </p>
+                  </div>
+                  <LinkButton
+                    href={`/review?submission=${encodeURIComponent(item.id)}`}
+                    variant="secondary"
+                    size="md"
+                  >
+                    <span>{t('openReview')}</span>
+                  </LinkButton>
+                </Card>
+              </li>
+            ))}
+          </ul>
+        )}
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
new file mode 100644
index 0000000..861c11b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
@@ -0,0 +1,147 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Badge,
+  Card,
+  LinkButton,
+  PageHeader,
+  Tech,
+} from '@/components/ui';
+import { getBrandName } from '@/config/brand';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { CertificateVisibilityToggle } from '@/modules/skills/components/CertificateVisibilityToggle';
+import { SkillsPrintButton } from '@/modules/skills/components/PrintButton';
+import { formatSkillDate } from '@/modules/skills/format';
+import { getOwnedCertificateByCode } from '@/modules/skills/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type CertificatePageProps = {
+  params: Promise<{ locale: string; code: string }>;
+};
+
+export default async function CertificatePage({
+  params,
+}: CertificatePageProps) {
+  const { locale, code } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const [t, certificate] = await Promise.all([
+    getTranslations('skills'),
+    getOwnedCertificateByCode(user.id, code, pageLocale),
+  ]);
+  if (!certificate || certificate.revokedAt !== null) {
+    notFound();
+  }
+  const brand = getBrandName(pageLocale);
+
+  return (
+    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
+      <div className="print:hidden">
+        <PageHeader
+          eyebrow={t('certificate.eyebrow')}
+          title={certificate.title}
+          backHref="/skills"
+          backLabel={t('certificate.backToSkills')}
+          action={
+            <SkillsPrintButton
+              label={t('certificate.printButton')}
+              testId="certificate-print-button"
+            />
+          }
+        />
+      </div>
+
+      <Card
+        padding="lg"
+        data-testid="certificate"
+        data-print-document="true"
+        className="flex flex-col gap-6 border-2 border-primary/30 bg-card print:border-0 print:p-0 print:text-[12pt]"
+      >
+        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
+          <div>
+            <p className="text-lg font-semibold text-primary">{brand}</p>
+            <p className="text-sm text-muted">{t('certificate.eyebrow')}</p>
+          </div>
+          <Badge tone="success">{t(`kinds.${certificate.kindKey}`)}</Badge>
+        </div>
+
+        <div className="flex flex-col gap-2">
+          <p className="text-sm font-medium text-muted">
+            {t('certificate.whatWasDone')}
+          </p>
+          <h2
+            dir="auto"
+            className="text-2xl font-semibold leading-snug text-ink print:text-[20pt]"
+          >
+            {certificate.title}
+          </h2>
+        </div>
+
+        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+          <div className="min-w-0">
+            <dt className="text-sm font-medium text-muted">
+              {t('certificate.holder')}
+            </dt>
+            <dd dir="auto" className="break-words text-base font-medium text-ink">
+              {certificate.holderName}
+            </dd>
+          </div>
+          <div className="min-w-0">
+            <dt className="text-sm font-medium text-muted">
+              {t('certificate.date')}
+            </dt>
+            <dd className="text-base font-medium text-ink">
+              {formatSkillDate(certificate.date, pageLocale)}
+            </dd>
+          </div>
+          <div className="min-w-0">
+            <dt className="text-sm font-medium text-muted">
+              {t('certificate.code')}
+            </dt>
+            <dd className="text-base font-medium text-ink">
+              <Tech mono>{certificate.codeFormatted}</Tech>
+            </dd>
+          </div>
+          <div className="min-w-0">
+            <dt className="text-sm font-medium text-muted">
+              {t('certificate.reviewLabel')}
+            </dt>
+            <dd className="text-base font-medium text-ink">
+              {t('reviewedBy', { count: certificate.reviewerCount })}
+            </dd>
+          </div>
+        </dl>
+
+        <div className="border-t border-line pt-4">
+          <p
+            dir="auto"
+            data-testid="certificate-statement"
+            className="text-sm font-semibold leading-relaxed text-ink print:text-[11pt]"
+          >
+            {certificate.statement}
+          </p>
+        </div>
+      </Card>
+
+      <div className="flex flex-col gap-3 print:hidden">
+        <CertificateVisibilityToggle
+          achievementId={certificate.id}
+          initialPublic={certificate.public}
+        />
+        <div>
+          <LinkButton href="/skills" variant="secondary" size="md">
+            <span>{t('certificate.backToSkills')}</span>
+          </LinkButton>
+        </div>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx
new file mode 100644
index 0000000..2fe521b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx
@@ -0,0 +1,88 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Card,
+  LinkButton,
+  PageHeader,
+  Section,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { SkillCategoryCard } from '@/modules/skills/components/SkillCategoryCard';
+import { getSkillProfile } from '@/modules/skills/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type SkillsPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function SkillsPage({ params }: SkillsPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const [t, profile] = await Promise.all([
+    getTranslations('skills'),
+    getSkillProfile(user.id),
+  ]);
+
+  return (
+    <div className="flex flex-col gap-8" data-testid="skills-page">
+      <PageHeader
+        eyebrow={t('page.eyebrow')}
+        title={t('page.title')}
+        description={t('page.description')}
+        action={
+          <LinkButton href="/skills/record" variant="secondary" size="md">
+            <span>{t('page.recordLink')}</span>
+          </LinkButton>
+        }
+      />
+
+      <Card padding="lg" data-testid="skills-experience">
+        <h2 className="text-lg font-semibold text-ink">
+          {t('page.experienceTitle')}
+        </h2>
+        <div className="mt-3 flex flex-col gap-1 text-sm text-ink">
+          <p dir="auto">
+            {t('page.completedProjects', {
+              count: profile.experience.completedProjects,
+            })}
+          </p>
+          <p dir="auto">
+            {t('page.solvedProjects', {
+              count: profile.experience.solvedProjects,
+            })}
+          </p>
+          <p dir="auto">
+            {t('page.daysWorked', {
+              count: profile.experience.daysWorked,
+            })}
+          </p>
+        </div>
+      </Card>
+
+      <Section
+        id="skills-categories"
+        title={t('page.categoriesTitle')}
+        description={t('page.categoriesDescription')}
+      >
+        <div className="flex flex-col gap-4">
+          {profile.categories.map((category) => (
+            <SkillCategoryCard
+              key={category.slug}
+              category={category}
+              locale={pageLocale}
+            />
+          ))}
+        </div>
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx
new file mode 100644
index 0000000..cbe9257
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx
@@ -0,0 +1,279 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Badge,
+  Card,
+  LinkButton,
+  Notice,
+  PageHeader,
+  Section,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { formatSkillDate } from '@/modules/skills/format';
+import { PracticalSubmissionForm } from '@/modules/skills/components/PracticalSubmissionForm';
+import { RecordDocument } from '@/modules/skills/components/RecordDocument';
+import { SkillsPrintButton } from '@/modules/skills/components/PrintButton';
+import {
+  getLearningRecord,
+  getPracticalTaskView,
+  listLearnerSubmissions,
+  listPracticalTasksForSkills,
+  listProjectChoices,
+  syncAchievements,
+} from '@/modules/skills/service';
+import type { PracticalSubmissionStatus } from '@/modules/skills/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type RecordPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+function statusLabelKey(status: PracticalSubmissionStatus): string {
+  switch (status) {
+    case 'submitted':
+      return 'statusSubmitted';
+    case 'approved':
+      return 'statusApproved';
+    case 'returned':
+      return 'statusReturned';
+    case 'withdrawn':
+      return 'statusWithdrawn';
+  }
+}
+
+export default async function SkillsRecordPage({
+  params,
+  searchParams,
+}: RecordPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const taskId = firstParam(query.task)?.trim();
+
+  if (taskId) {
+    const task = await getPracticalTaskView(taskId);
+    if (!task) notFound();
+    const [t, submissions, projectChoices] = await Promise.all([
+      getTranslations('skills.practical'),
+      listLearnerSubmissions(user.id, task.id),
+      listProjectChoices(user.id),
+    ]);
+    const latest = submissions[0] ?? null;
+    const instructions = task.instructions[pageLocale];
+    const requiredPhotos = task.requiredPhotos?.[pageLocale] ?? [];
+    const markingList = task.markingList[pageLocale];
+
+    return (
+      <div
+        className="mx-auto flex w-full max-w-4xl flex-col gap-6"
+        data-testid="practical-page"
+      >
+        <PageHeader
+          eyebrow={t('eyebrow')}
+          title={task.title[pageLocale]}
+          description={task.description?.[pageLocale] ?? undefined}
+          backHref={`/academy/course/${task.courseSlug}`}
+          backLabel={t('backToModule')}
+        />
+
+        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
+          <Card padding="lg">
+            <h2 className="text-lg font-semibold text-ink">
+              {t('instructionsHeading')}
+            </h2>
+            <ol className="mt-3 flex list-decimal flex-col gap-2 ps-5 text-sm text-ink">
+              {instructions.map((item, index) => (
+                <li key={`instruction-${index}`} dir="auto">
+                  {item}
+                </li>
+              ))}
+            </ol>
+          </Card>
+          <div className="flex flex-col gap-4">
+            <Card padding="lg">
+              <h2 className="text-lg font-semibold text-ink">
+                {t('photosHeading')}
+              </h2>
+              <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-sm text-ink">
+                {requiredPhotos.map((item, index) => (
+                  <li key={`photo-${index}`} dir="auto">
+                    {item}
+                  </li>
+                ))}
+              </ul>
+            </Card>
+            <Card padding="lg">
+              <h2 className="text-lg font-semibold text-ink">
+                {t('markingHeading')}
+              </h2>
+              <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-sm text-ink">
+                {markingList.map((item, index) => (
+                  <li key={`marking-${index}`} dir="auto">
+                    {item}
+                  </li>
+                ))}
+              </ul>
+            </Card>
+          </div>
+        </div>
+
+        {latest?.status === 'returned' ? (
+          <Notice tone="warning" title={t('returnedTitle')}>
+            <p>{t('returnedText')}</p>
+            {latest.feedback ? (
+              <div className="mt-2">
+                <p className="font-medium">{t('feedbackLabel')}</p>
+                <p dir="auto" className="mt-1">
+                  {latest.feedback}
+                </p>
+              </div>
+            ) : null}
+          </Notice>
+        ) : null}
+        {latest?.status === 'withdrawn' ? (
+          <Notice tone="warning" title={t('withdrawnTitle')}>
+            <p>{t('withdrawnText')}</p>
+            {latest.feedback ? (
+              <div className="mt-2">
+                <p className="font-medium">{t('feedbackLabel')}</p>
+                <p dir="auto" className="mt-1">
+                  {latest.feedback}
+                </p>
+              </div>
+            ) : null}
+          </Notice>
+        ) : null}
+        {latest?.status === 'approved' ? (
+          <Notice tone="success" title={t('approvedTitle')}>
+            <p>{t('approvedText')}</p>
+          </Notice>
+        ) : null}
+
+        <Section title={t('formTitle')}>
+          <Card padding="lg">
+            <PracticalSubmissionForm
+              taskId={task.id}
+              locale={pageLocale}
+              projectChoices={projectChoices}
+              lockedStatus={latest?.status ?? null}
+            />
+          </Card>
+        </Section>
+
+        {submissions.length > 0 ? (
+          <Section title={t('previousSubmissions')}>
+            <ul className="flex flex-col gap-3">
+              {submissions.map((submission) => (
+                <li
+                  key={submission.id}
+                  className="flex flex-col gap-1 rounded-card border border-line bg-card p-4"
+                >
+                  <div className="flex flex-wrap items-center gap-2">
+                    <Badge
+                      tone={
+                        submission.status === 'approved'
+                          ? 'success'
+                          : submission.status === 'submitted'
+                            ? 'info'
+                            : 'warning'
+                      }
+                    >
+                      {t(statusLabelKey(submission.status))}
+                    </Badge>
+                    <span className="text-xs text-muted">
+                      <Tech>
+                        {t('submittedOn', {
+                          date: formatSkillDate(
+                            submission.createdAt,
+                            pageLocale,
+                          ),
+                        })}
+                      </Tech>
+                    </span>
+                  </div>
+                  {submission.feedback ? (
+                    <p dir="auto" className="text-sm text-ink">
+                      {submission.feedback}
+                    </p>
+                  ) : null}
+                </li>
+              ))}
+            </ul>
+          </Section>
+        ) : null}
+      </div>
+    );
+  }
+
+  await syncAchievements(user.id);
+  const [t, record, tasks] = await Promise.all([
+    getTranslations('skills.record'),
+    getLearningRecord(user.id, pageLocale),
+    listPracticalTasksForSkills(),
+  ]);
+
+  return (
+    <div className="flex flex-col gap-6">
+      <div className="print:hidden">
+        <PageHeader
+          eyebrow={t('eyebrow')}
+          title={t('title')}
+          description={t('description')}
+          backHref="/skills"
+          backLabel={t('backToSkills')}
+          action={<SkillsPrintButton label={t('printButton')} />}
+        />
+      </div>
+
+      <RecordDocument record={record} locale={pageLocale} />
+
+      <Section
+        id="practical-tasks-list"
+        title={t('tasksTitle')}
+        description={t('tasksDescription')}
+        className="print:hidden"
+      >
+        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
+          {tasks.map((task) => (
+            <li key={task.id} className="min-w-0">
+              <Card padding="md" className="flex h-full flex-col gap-2">
+                <h3 dir="auto" className="text-base font-semibold text-ink">
+                  {task.title[pageLocale]}
+                </h3>
+                <p className="text-xs text-muted">
+                  <Tech>
+                    {task.level === 1 ? '1' : String(task.level)}
+                  </Tech>
+                </p>
+                <div>
+                  <LinkButton
+                    href={`/skills/record?task=${encodeURIComponent(task.id)}`}
+                    variant="secondary"
+                    size="md"
+                  >
+                    <span>{t('taskLink')}</span>
+                  </LinkButton>
+                </div>
+              </Card>
+            </li>
+          ))}
+        </ul>
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
new file mode 100644
index 0000000..b77332b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
@@ -0,0 +1,22 @@
+import { getTranslations } from 'next-intl/server';
+import { LinkButton } from '@/components/ui';
+
+export default async function VerifyNotFound() {
+  const t = await getTranslations('skills.verify');
+  return (
+    <section
+      className="flex w-full max-w-xl flex-col gap-3 rounded-card border border-line bg-card p-6 text-start sm:p-8"
+      data-testid="verify-not-found"
+    >
+      <h1 className="text-2xl font-semibold text-ink">
+        {t('notFoundTitle')}
+      </h1>
+      <p className="text-base text-muted">{t('notFoundText')}</p>
+      <div>
+        <LinkButton href="/" variant="secondary" size="md">
+          <span>{t('backHome')}</span>
+        </LinkButton>
+      </div>
+    </section>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
new file mode 100644
index 0000000..c5e3323
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
@@ -0,0 +1,115 @@
+import { Badge } from '@/components/ui';
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { formatSkillDate } from '@/modules/skills/format';
+import { lookupPublicCertificate } from '@/modules/skills/service';
+import {
+  SKILLS_VERIFY_RATE_LIMIT,
+  SKILLS_VERIFY_WINDOW_SECONDS,
+} from '@/modules/skills/types';
+import { getClientAddressKey, rateLimit } from '@/server/rate-limit';
+
+export const dynamic = 'force-dynamic';
+
+type VerifyPageProps = {
+  params: Promise<{ locale: string; code: string }>;
+};
+
+export default async function VerifyCertificatePage({
+  params,
+}: VerifyPageProps) {
+  const { locale, code } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const limit = await rateLimit(
+    `skills-verify:${getClientAddressKey()}`,
+    SKILLS_VERIFY_RATE_LIMIT,
+    SKILLS_VERIFY_WINDOW_SECONDS,
+  );
+  if (!limit.allowed) {
+    notFound();
+  }
+
+  const [t, certificate] = await Promise.all([
+    getTranslations('skills'),
+    lookupPublicCertificate(code, pageLocale),
+  ]);
+  if (!certificate) {
+    notFound();
+  }
+
+  return (
+    <div
+      className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-line bg-card p-6 text-start shadow-sm sm:p-8"
+      data-testid="verify-certificate"
+    >
+      <div className="flex flex-col gap-2">
+        <p className="text-sm font-medium text-primary">{t('verify.eyebrow')}</p>
+        <h1 className="text-2xl font-semibold text-ink">
+          {t('verify.title')}
+        </h1>
+        <div>
+          <Badge tone="success">{t('verify.validBadge')}</Badge>
+        </div>
+      </div>
+
+      <dl className="flex flex-col gap-3 text-base">
+        <div>
+          <dt className="text-sm font-medium text-muted">
+            {t('verify.holder')}
+          </dt>
+          <dd dir="auto" className="break-words font-medium text-ink">
+            {certificate.holderName}
+          </dd>
+        </div>
+        <div>
+          <dt className="text-sm font-medium text-muted">
+            {t('verify.titleLabel')}
+          </dt>
+          <dd dir="auto" className="break-words font-medium text-ink">
+            {certificate.title}
+          </dd>
+        </div>
+        <div>
+          <dt className="text-sm font-medium text-muted">
+            {t('verify.kind')}
+          </dt>
+          <dd className="font-medium text-ink">
+            {t(`kinds.${certificate.kindKey}`)}
+          </dd>
+        </div>
+        <div>
+          <dt className="text-sm font-medium text-muted">
+            {t('verify.date')}
+          </dt>
+          <dd className="font-medium text-ink">
+            {formatSkillDate(certificate.date, pageLocale)}
+          </dd>
+        </div>
+        <div>
+          <dt className="text-sm font-medium text-muted">
+            {t('certificate.reviewLabel')}
+          </dt>
+          <dd className="font-medium text-ink">
+            {t('reviewedBy', { count: certificate.reviewerCount })}
+          </dd>
+        </div>
+      </dl>
+
+      <p
+        dir="auto"
+        data-testid="verify-statement"
+        className="border-t border-line pt-4 text-sm font-semibold leading-relaxed text-ink"
+      >
+        {certificate.statement}
+      </p>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/achievements/route.ts b/projects/sanad/product/src/app/api/achievements/route.ts
new file mode 100644
index 0000000..e1d8c49
--- /dev/null
+++ b/projects/sanad/product/src/app/api/achievements/route.ts
@@ -0,0 +1,8 @@
+import {
+  createAchievementVisibilityPatchRoute,
+  createAchievementsGetRoute,
+} from '@/modules/skills/http';
+
+export const GET = createAchievementsGetRoute();
+export const PATCH = createAchievementVisibilityPatchRoute();
+export const PUT = createAchievementVisibilityPatchRoute();
diff --git a/projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts b/projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts
new file mode 100644
index 0000000..b71982f
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts
@@ -0,0 +1,4 @@
+import { createReviewDecisionPostRoute } from '@/modules/skills/http';
+
+export const POST = createReviewDecisionPostRoute();
+export const PATCH = createReviewDecisionPostRoute();
diff --git a/projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts b/projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts
new file mode 100644
index 0000000..ed06966
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts
@@ -0,0 +1,9 @@
+import {
+  createReviewDecisionPostRoute,
+  createReviewDetailGetRoute,
+} from '@/modules/skills/http';
+
+export const GET = createReviewDetailGetRoute();
+export const POST = createReviewDecisionPostRoute();
+export const PATCH = createReviewDecisionPostRoute();
+export const PUT = createReviewDecisionPostRoute();
diff --git a/projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts b/projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts
new file mode 100644
index 0000000..06edab0
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts
@@ -0,0 +1,3 @@
+import { createReviewWithdrawPostRoute } from '@/modules/skills/http';
+
+export const POST = createReviewWithdrawPostRoute();
diff --git a/projects/sanad/product/src/app/api/admin/reviews/route.ts b/projects/sanad/product/src/app/api/admin/reviews/route.ts
new file mode 100644
index 0000000..e11f450
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/reviews/route.ts
@@ -0,0 +1,3 @@
+import { createReviewQueueGetRoute } from '@/modules/skills/http';
+
+export const GET = createReviewQueueGetRoute();
diff --git a/projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts b/projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts
new file mode 100644
index 0000000..6c7415f
--- /dev/null
+++ b/projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts
@@ -0,0 +1,3 @@
+import { createPracticalSubmissionGetRoute } from '@/modules/skills/http';
+
+export const GET = createPracticalSubmissionGetRoute();
diff --git a/projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts b/projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts
new file mode 100644
index 0000000..0fa8787
--- /dev/null
+++ b/projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts
@@ -0,0 +1,7 @@
+import {
+  createPracticalSubmitPostRoute,
+  createPracticalSubmissionsGetRoute,
+} from '@/modules/skills/http';
+
+export const GET = createPracticalSubmissionsGetRoute();
+export const POST = createPracticalSubmitPostRoute();
diff --git a/projects/sanad/product/src/app/api/skills/route.ts b/projects/sanad/product/src/app/api/skills/route.ts
new file mode 100644
index 0000000..9c79528
--- /dev/null
+++ b/projects/sanad/product/src/app/api/skills/route.ts
@@ -0,0 +1,3 @@
+import { createSkillsGetRoute } from '@/modules/skills/http';
+
+export const GET = createSkillsGetRoute();
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index 00270d9..626ceda 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -119,6 +119,28 @@ html[data-ar-font="almarai"] {
   }
 }
 
+@page {
+  size: A4;
+  margin: 16mm;
+}
+
+@media print {
+  body {
+    background: #fff;
+  }
+
+  [data-print-document] .text-xs,
+  [data-print-document] .text-sm,
+  [data-print-document] p,
+  [data-print-document] dd,
+  [data-print-document] dt,
+  [data-print-document] li,
+  [data-print-document] span {
+    font-size: 12pt !important;
+    line-height: 1.5;
+  }
+}
+
 @media (prefers-reduced-motion: reduce) {
   *,
   *::before,
diff --git a/projects/sanad/product/src/components/shell/AppShell.tsx b/projects/sanad/product/src/components/shell/AppShell.tsx
index 7e755e7..d90670e 100644
--- a/projects/sanad/product/src/components/shell/AppShell.tsx
+++ b/projects/sanad/product/src/components/shell/AppShell.tsx
@@ -59,13 +59,13 @@ export async function AppShell({
           id="main-content"
           tabIndex={-1}
           className={cn(
-            'min-w-0 flex-1 focus:outline-none',
+            'min-w-0 flex-1 focus:outline-none print:pb-0',
             navItems.length > 0
               ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10'
               : 'pb-10',
           )}
         >
-          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
+          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:p-0">
             {children}
           </div>
         </main>
diff --git a/projects/sanad/product/src/components/shell/BottomNav.tsx b/projects/sanad/product/src/components/shell/BottomNav.tsx
index bb6ed36..5860475 100644
--- a/projects/sanad/product/src/components/shell/BottomNav.tsx
+++ b/projects/sanad/product/src/components/shell/BottomNav.tsx
@@ -32,7 +32,7 @@ export function BottomNav({ items, activeKey }: BottomNavProps) {
     <>
       <nav
         aria-label={t('primaryNavigation')}
-        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
+        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
       >
         <div className="mx-auto grid max-w-[1120px] auto-cols-fr grid-flow-col">
           {primaryItems.map((item) => {
diff --git a/projects/sanad/product/src/components/shell/SideNav.tsx b/projects/sanad/product/src/components/shell/SideNav.tsx
index 04410c1..f09f17b 100644
--- a/projects/sanad/product/src/components/shell/SideNav.tsx
+++ b/projects/sanad/product/src/components/shell/SideNav.tsx
@@ -87,7 +87,7 @@ export function SideNav({ brandName, items, activeKey, user }: SideNavProps) {
   const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
 
   return (
-    <div className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-e lg:border-line lg:bg-card">
+    <div className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-e lg:border-line lg:bg-card print:hidden">
       <div className="sticky top-0 flex max-h-dvh flex-col">
         <div className="flex min-h-16 shrink-0 items-center border-b border-line px-4">
           <Link
diff --git a/projects/sanad/product/src/components/shell/TestModeBanner.tsx b/projects/sanad/product/src/components/shell/TestModeBanner.tsx
index 05b3876..a5242cb 100644
--- a/projects/sanad/product/src/components/shell/TestModeBanner.tsx
+++ b/projects/sanad/product/src/components/shell/TestModeBanner.tsx
@@ -23,7 +23,7 @@ export async function TestModeBanner({
     <div
       role="status"
       className={cn(
-        'w-full border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning',
+        'w-full border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning print:hidden',
         className,
       )}
     >
diff --git a/projects/sanad/product/src/components/shell/TopBar.tsx b/projects/sanad/product/src/components/shell/TopBar.tsx
index 1c5ddbc..e6011d5 100644
--- a/projects/sanad/product/src/components/shell/TopBar.tsx
+++ b/projects/sanad/product/src/components/shell/TopBar.tsx
@@ -9,7 +9,7 @@ export type TopBarProps = {
 
 export function TopBar({ brandName, user }: TopBarProps) {
   return (
-    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm lg:hidden">
+    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm print:hidden lg:hidden">
       <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-1.5">
         <Link
           href="/"
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index affd4ff..3845208 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -81,7 +81,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'skills',
     href: '/skills',
     icon: 'award',
-    enabled: false,
+    enabled: true,
     phonePrimary: false,
   },
 
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 8242427..d434680 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -70,14 +70,17 @@ export {
   lessonContents,
   lessonProgress,
   lessons,
+  practicalReviews,
   practicalSubmissions,
   practicalTasks,
-  priceNotes,
   quizAttempts,
+} from './learning';
+export {
+  priceNotes,
   regionReports,
   supplierSearches,
   suppliers,
-} from './learning';
+} from './regions';
 export {
   fixLibrary,
   fixLibraryUses,
@@ -90,10 +93,10 @@ export type {
   LessonContentSource,
   LessonContentStatus,
   LessonProgressStatus,
+  PracticalReviewDecision,
   PracticalSubmissionStatus,
-  PriceNoteStatus,
-  SupplierStatus,
 } from './learning';
+export type { PriceNoteStatus, SupplierStatus } from './regions';
 
 export {
   bookmarks,
diff --git a/projects/sanad/product/src/db/schema/learning.ts b/projects/sanad/product/src/db/schema/learning.ts
index 9764397..1358709 100644
--- a/projects/sanad/product/src/db/schema/learning.ts
+++ b/projects/sanad/product/src/db/schema/learning.ts
@@ -1,4 +1,5 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import { sql } from 'drizzle-orm';
 import {
   boolean,
   index,
@@ -10,6 +11,7 @@ import {
   uniqueIndex,
 } from 'drizzle-orm/pg-core';
 import { user } from './accounts';
+import { projects } from './projects';
 import { categories } from './shared';
 import type { LocaleCode, LocalizedText, TrustLevel } from './types';
 
@@ -200,8 +202,8 @@ export const practicalTasks = pgTable(
       .notNull()
       .references(() => courses.id, { onDelete: 'cascade' }),
     title: jsonb('title').$type<LocalizedText>().notNull(),
-    instructions: jsonb('instructions').$type<LocalizedText>().notNull(),
-    rubric: jsonb('rubric').$type<unknown[]>().notNull().default([]),
+    instructions: jsonb('instructions').$type<unknown>().notNull(),
+    rubric: jsonb('rubric').$type<unknown>().notNull().default([]),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -212,7 +214,11 @@ export const practicalTasks = pgTable(
   (t) => [index('practical_tasks_course_id_idx').on(t.courseId)],
 );
 
-export type PracticalSubmissionStatus = 'submitted' | 'approved' | 'returned';
+export type PracticalSubmissionStatus =
+  | 'submitted'
+  | 'approved'
+  | 'returned'
+  | 'withdrawn';
 
 export const practicalSubmissions = pgTable(
   'practical_submissions',
@@ -234,6 +240,17 @@ export const practicalSubmissions = pgTable(
       onDelete: 'set null',
     }),
     feedback: text('feedback'),
+    projectId: text('project_id').references(() => projects.id, {
+      onDelete: 'set null',
+    }),
+    ownWorkConfirmedAt: timestamp('own_work_confirmed_at', {
+      withTimezone: true,
+    })
+      .notNull()
+      .defaultNow(),
+    precheck: jsonb('precheck').$type<Record<string, unknown>>(),
+    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
+    decidedAt: timestamp('decided_at', { withTimezone: true }),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -245,141 +262,76 @@ export const practicalSubmissions = pgTable(
     index('practical_submissions_task_id_idx').on(t.taskId),
     index('practical_submissions_user_id_idx').on(t.userId),
     index('practical_submissions_reviewer_id_idx').on(t.reviewerId),
+    index('practical_submissions_project_id_idx').on(t.projectId),
+    uniqueIndex('practical_submissions_one_submitted_uidx')
+      .on(t.taskId, t.userId)
+      .where(sql`status = 'submitted'`),
   ],
 );
 
-export type AchievementKind =
-  | 'lesson'
-  | 'course'
-  | 'practical'
-  | 'skill'
-  | 'certificate';
+export type PracticalReviewDecision = 'approved' | 'returned' | 'withdrawn';
 
-export const achievements = pgTable(
-  'achievements',
+export const practicalReviews = pgTable(
+  'practical_reviews',
   {
     id: text('id').primaryKey(),
-    userId: text('user_id')
-      .notNull()
-      .references(() => user.id, { onDelete: 'cascade' }),
-    kind: text('kind').$type<AchievementKind>().notNull(),
-    refId: text('ref_id').notNull(),
-    publicCode: text('public_code').unique(),
-    data: jsonb('data')
-      .$type<Record<string, unknown>>()
+    submissionId: text('submission_id')
       .notNull()
-      .default({}),
-    createdAt: timestamp('created_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
-  },
-  (t) => [index('achievements_user_id_idx').on(t.userId)],
-);
-
-export type SupplierStatus = 'pending' | 'approved' | 'rejected';
-
-export const suppliers = pgTable(
-  'suppliers',
-  {
-    id: text('id').primaryKey(),
-    country: text('country').notNull(),
-    city: text('city'),
-    name: text('name').notNull(),
-    categories: jsonb('categories').$type<string[]>().notNull().default([]),
-    url: text('url'),
-    phone: text('phone'),
-    addedBy: text('added_by').references(() => user.id, {
+      .references(() => practicalSubmissions.id, { onDelete: 'cascade' }),
+    reviewerId: text('reviewer_id').references(() => user.id, {
       onDelete: 'set null',
     }),
-    status: text('status')
-      .$type<SupplierStatus>()
+    decision: text('decision').$type<PracticalReviewDecision>().notNull(),
+    marking: jsonb('marking')
+      .$type<Array<{ index: number; result: string }>>()
       .notNull()
-      .default('pending'),
+      .default([]),
+    feedback: text('feedback'),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
-    updatedAt: timestamp('updated_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
   },
   (t) => [
-    index('suppliers_added_by_idx').on(t.addedBy),
-    index('suppliers_country_idx').on(t.country),
+    index('practical_reviews_submission_id_idx').on(t.submissionId),
+    index('practical_reviews_reviewer_id_idx').on(t.reviewerId),
   ],
 );
 
-export type PriceNoteStatus = 'pending' | 'approved' | 'rejected';
+export type AchievementKind =
+  | 'lesson'
+  | 'course'
+  | 'practical'
+  | 'skill'
+  | 'certificate';
 
-export const priceNotes = pgTable(
-  'price_notes',
+export const achievements = pgTable(
+  'achievements',
   {
     id: text('id').primaryKey(),
     userId: text('user_id')
       .notNull()
       .references(() => user.id, { onDelete: 'cascade' }),
-    country: text('country').notNull(),
-    item: text('item').notNull(),
-    // Money is stored as an integer in the currency's smallest unit.
-    amount: integer('amount').notNull(),
-    currency: text('currency').notNull(),
-    // The shop name is kept in the existing source column.
-    source: text('source'),
-    status: text('status')
-      .$type<PriceNoteStatus>()
-      .notNull()
-      .default('pending'),
-    notedOn: timestamp('noted_on', { withTimezone: true })
+    kind: text('kind').$type<AchievementKind>().notNull(),
+    refId: text('ref_id').notNull(),
+    publicCode: text('public_code').unique(),
+    data: jsonb('data')
+      .$type<Record<string, unknown>>()
       .notNull()
-      .defaultNow(),
+      .default({}),
+    revokedAt: timestamp('revoked_at', { withTimezone: true }),
+    public: boolean('public').notNull().default(true),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
-    updatedAt: timestamp('updated_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
   },
   (t) => [
-    index('price_notes_user_id_idx').on(t.userId),
-    index('price_notes_country_idx').on(t.country),
+    index('achievements_user_id_idx').on(t.userId),
+    uniqueIndex('achievements_user_kind_ref_uidx').on(
+      t.userId,
+      t.kind,
+      t.refId,
+    ),
   ],
 );
 
-export const supplierSearches = pgTable(
-  'supplier_searches',
-  {
-    id: text('id').primaryKey(),
-    userId: text('user_id')
-      .notNull()
-      .references(() => user.id, { onDelete: 'cascade' }),
-    country: text('country').notNull(),
-    city: text('city'),
-    item: text('item').notNull(),
-    query: text('query').notNull(),
-    answer: jsonb('answer').$type<Record<string, unknown>>().notNull(),
-    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
-    createdAt: timestamp('created_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
-  },
-  (t) => [
-    index('supplier_searches_user_id_idx').on(t.userId),
-    index('supplier_searches_expires_at_idx').on(t.expiresAt),
-  ],
-);
 
-export const regionReports = pgTable(
-  'region_reports',
-  {
-    id: text('id').primaryKey(),
-    userId: text('user_id')
-      .notNull()
-      .references(() => user.id, { onDelete: 'cascade' }),
-    country: text('country').notNull(),
-    statementKey: text('statement_key').notNull(),
-    message: text('message').notNull(),
-    createdAt: timestamp('created_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
-  },
-  (t) => [index('region_reports_user_id_idx').on(t.userId)],
-);
diff --git a/projects/sanad/product/src/db/schema/regions.ts b/projects/sanad/product/src/db/schema/regions.ts
new file mode 100644
index 0000000..764207b
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/regions.ts
@@ -0,0 +1,119 @@
+// Regional suppliers, price notes and searches (task 23 tables).
+// Shared by server runtime and CLI scripts, so this file omits 'server-only'.
+import {
+  index,
+  integer,
+  jsonb,
+  pgTable,
+  text,
+  timestamp,
+} from 'drizzle-orm/pg-core';
+import { user } from './accounts';
+
+export type SupplierStatus = 'pending' | 'approved' | 'rejected';
+
+export const suppliers = pgTable(
+  'suppliers',
+  {
+    id: text('id').primaryKey(),
+    country: text('country').notNull(),
+    city: text('city'),
+    name: text('name').notNull(),
+    categories: jsonb('categories').$type<string[]>().notNull().default([]),
+    url: text('url'),
+    phone: text('phone'),
+    addedBy: text('added_by').references(() => user.id, {
+      onDelete: 'set null',
+    }),
+    status: text('status')
+      .$type<SupplierStatus>()
+      .notNull()
+      .default('pending'),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('suppliers_added_by_idx').on(t.addedBy),
+    index('suppliers_country_idx').on(t.country),
+  ],
+);
+
+export type PriceNoteStatus = 'pending' | 'approved' | 'rejected';
+
+export const priceNotes = pgTable(
+  'price_notes',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    country: text('country').notNull(),
+    item: text('item').notNull(),
+    // Money is stored as an integer in the currency's smallest unit.
+    amount: integer('amount').notNull(),
+    currency: text('currency').notNull(),
+    // The shop name is kept in the existing source column.
+    source: text('source'),
+    status: text('status')
+      .$type<PriceNoteStatus>()
+      .notNull()
+      .default('pending'),
+    notedOn: timestamp('noted_on', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('price_notes_user_id_idx').on(t.userId),
+    index('price_notes_country_idx').on(t.country),
+  ],
+);
+
+export const supplierSearches = pgTable(
+  'supplier_searches',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    country: text('country').notNull(),
+    city: text('city'),
+    item: text('item').notNull(),
+    query: text('query').notNull(),
+    answer: jsonb('answer').$type<Record<string, unknown>>().notNull(),
+    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('supplier_searches_user_id_idx').on(t.userId),
+    index('supplier_searches_expires_at_idx').on(t.expiresAt),
+  ],
+);
+
+export const regionReports = pgTable(
+  'region_reports',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    country: text('country').notNull(),
+    statementKey: text('statement_key').notNull(),
+    message: text('message').notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('region_reports_user_id_idx').on(t.userId)],
+);
diff --git a/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx b/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
index d904e51..889bdaa 100644
--- a/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
+++ b/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
@@ -1,11 +1,81 @@
+import { Award } from 'lucide-react';
+import { getTranslations } from 'next-intl/server';
+import {
+  Badge,
+  Card,
+  CardContent,
+  LinkButton,
+  Section,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { selectTopCategories } from '@/modules/skills/rules';
+import { getSkillProfile } from '@/modules/skills/service';
+
 export type SkillsSlotProps = {
   userId: string;
-  locale: 'en' | 'ar';
+  locale: LocaleCode;
 };
 
-// Slot for task 22-skills: the skill profile, practical assessments and
-// certificates summary on the home screen. Returns null until that task
-// fills it.
-export async function SkillsSlot(_props: SkillsSlotProps): Promise<null> {
-  return null;
+export async function SkillsSlot({ userId, locale }: SkillsSlotProps) {
+  const [t, tLevels, profile] = await Promise.all([
+    getTranslations('skills.homeSlot'),
+    getTranslations('skills.levels'),
+    getSkillProfile(userId),
+  ]);
+  const top = selectTopCategories(profile.categories, 3);
+  if (top.length === 0) {
+    return null;
+  }
+
+  const completed = profile.experience.completedProjects;
+  const days = profile.experience.daysWorked;
+
+  return (
+    <Section
+      id="home-skills"
+      title={t('title')}
+      description={t('description')}
+      action={
+        <LinkButton href="/skills" variant="secondary" size="md">
+          <span>{t('all')}</span>
+        </LinkButton>
+      }
+    >
+      <div data-testid="skills-slot" className="flex flex-col gap-3">
+        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
+          {top.map((category) => (
+            <li key={category.slug} className="min-w-0">
+              <Card as="article" padding="md" className="h-full">
+                <CardContent className="mt-0 flex flex-col gap-2">
+                  <Badge tone="primary" icon={<Award className="h-3.5 w-3.5" />}>
+                    {tLevels(category.level)}
+                  </Badge>
+                  <h3 className="min-w-0 text-base font-semibold text-ink">
+                    <Link
+                      href="/skills"
+                      dir="auto"
+                      className="inline-flex min-h-11 items-center break-words text-ink hover:text-primary"
+                    >
+                      {category.name[locale]}
+                    </Link>
+                  </h3>
+                  <p className="text-xs text-muted">
+                    {t('approvedTasksCount', {
+                      count: category.approvedTasks.length,
+                    })}
+                  </p>
+                </CardContent>
+              </Card>
+            </li>
+          ))}
+        </ul>
+        {completed > 0 || days > 0 ? (
+          <p className="text-xs text-muted" dir="auto">
+            {t('summary', { completed, days })}
+          </p>
+        ) : null}
+      </div>
+    </Section>
+  );
 }
diff --git a/projects/sanad/product/src/modules/skills/achievement-views.ts b/projects/sanad/product/src/modules/skills/achievement-views.ts
new file mode 100644
index 0000000..4044567
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/achievement-views.ts
@@ -0,0 +1,198 @@
+import 'server-only';
+import { asc, eq, inArray } from 'drizzle-orm';
+import type { Db } from '@/db/client';
+import {
+  achievements,
+  categories,
+  courses,
+  practicalReviews,
+  practicalSubmissions,
+  practicalTasks,
+  type LocalizedText,
+} from '@/db/schema';
+import { formatPublicCode } from './rules';
+import { fillTemplate, skillsCopy } from './skills-copy';
+import {
+  parseLocalizedText,
+  resolveSkillsDb,
+  type DbOrSkillsOptions,
+} from './service-helpers';
+import type { AchievementView } from './types';
+
+type AchievementRow = typeof achievements.$inferSelect;
+
+function parseSkillRef(refId: string): { field: string; level: number } {
+  const splitAt = refId.lastIndexOf(':');
+  if (splitAt <= 0) return { field: refId, level: 1 };
+  const field = refId.slice(0, splitAt);
+  const parsed = Number.parseInt(refId.slice(splitAt + 1), 10);
+  return {
+    field,
+    level: Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
+  };
+}
+
+function skillTitle(categoryName: LocalizedText, level: number): LocalizedText {
+  const enCopy = skillsCopy('en');
+  const arCopy = skillsCopy('ar');
+  const enLevel = fillTemplate(enCopy.category.taskLevel, { level });
+  const arLevel = fillTemplate(arCopy.category.taskLevel, { level });
+  return {
+    en: `${categoryName.en} — ${enLevel}`,
+    ar: `${categoryName.ar} — ${arLevel}`,
+  };
+}
+
+export async function buildAchievementViews(
+  db: Db,
+  rows: AchievementRow[],
+): Promise<AchievementView[]> {
+  if (rows.length === 0) return [];
+
+  const courseIds = rows
+    .filter((row) => row.kind === 'course')
+    .map((row) => row.refId);
+  const skillRefs = rows
+    .filter((row) => row.kind === 'skill')
+    .map((row) => parseSkillRef(row.refId));
+  const skillFields = Array.from(new Set(skillRefs.map((ref) => ref.field)));
+  const practicalIds = rows
+    .filter((row) => row.kind === 'practical')
+    .map((row) => row.refId);
+
+  const courseRows =
+    courseIds.length > 0
+      ? await db
+          .select({ id: courses.id, title: courses.title })
+          .from(courses)
+          .where(inArray(courses.id, courseIds))
+      : [];
+  const courseTitleById = new Map(
+    courseRows.map((row) => [row.id, parseLocalizedText(row.title)]),
+  );
+
+  const categoryRows =
+    skillFields.length > 0
+      ? await db
+          .select({ slug: categories.slug, name: categories.name })
+          .from(categories)
+          .where(inArray(categories.slug, skillFields))
+      : [];
+  const categoryNameBySlug = new Map(
+    categoryRows.map((row) => [row.slug, parseLocalizedText(row.name)]),
+  );
+
+  const practicalRows =
+    practicalIds.length > 0
+      ? await db
+          .select({
+            id: practicalSubmissions.id,
+            taskId: practicalSubmissions.taskId,
+            taskTitle: practicalTasks.title,
+            categorySlug: courses.categorySlug,
+            courseLevel: courses.level,
+          })
+          .from(practicalSubmissions)
+          .leftJoin(
+            practicalTasks,
+            eq(practicalSubmissions.taskId, practicalTasks.id),
+          )
+          .leftJoin(courses, eq(practicalTasks.courseId, courses.id))
+          .where(inArray(practicalSubmissions.id, practicalIds))
+      : [];
+  const practicalById = new Map(practicalRows.map((row) => [row.id, row]));
+
+  const reviewRows =
+    practicalIds.length > 0
+      ? await db
+          .select({
+            submissionId: practicalReviews.submissionId,
+            reviewerId: practicalReviews.reviewerId,
+            decision: practicalReviews.decision,
+          })
+          .from(practicalReviews)
+          .where(inArray(practicalReviews.submissionId, practicalIds))
+      : [];
+  const reviewersBySubmission = new Map<string, Set<string>>();
+  for (const review of reviewRows) {
+    if (review.decision !== 'approved') continue;
+    const set =
+      reviewersBySubmission.get(review.submissionId) ?? new Set<string>();
+    if (review.reviewerId) set.add(review.reviewerId);
+    reviewersBySubmission.set(review.submissionId, set);
+  }
+
+  return rows.map((row) => {
+    let title: LocalizedText = { en: row.refId, ar: row.refId };
+    let courseStatus: 'finished' | 'tested_out' | null = null;
+    let level: number | null = null;
+    let field: string | null = null;
+    let taskId: string | null = null;
+    let reviewerCount = 0;
+
+    if (row.kind === 'course') {
+      title = courseTitleById.get(row.refId) ?? title;
+      courseStatus =
+        row.data.status === 'tested_out' ? 'tested_out' : 'finished';
+    } else if (row.kind === 'skill') {
+      const parsed = parseSkillRef(row.refId);
+      field = parsed.field;
+      level = parsed.level;
+      title = skillTitle(
+        categoryNameBySlug.get(parsed.field) ?? {
+          en: parsed.field,
+          ar: parsed.field,
+        },
+        parsed.level,
+      );
+    } else if (row.kind === 'practical') {
+      const practical = practicalById.get(row.refId);
+      const dataField =
+        typeof row.data.field === 'string' ? row.data.field : null;
+      const dataLevel =
+        typeof row.data.level === 'number' ? row.data.level : null;
+      const dataTaskId =
+        typeof row.data.taskId === 'string' ? row.data.taskId : null;
+      field = dataField ?? practical?.categorySlug ?? null;
+      level = dataLevel ?? practical?.courseLevel ?? null;
+      taskId = dataTaskId ?? practical?.taskId ?? null;
+      title = practical?.taskTitle
+        ? parseLocalizedText(practical.taskTitle)
+        : title;
+      reviewerCount = reviewersBySubmission.get(row.refId)?.size ?? 0;
+    }
+
+    return {
+      id: row.id,
+      kind: row.kind,
+      refId: row.refId,
+      publicCode: row.publicCode,
+      publicCodeFormatted: row.publicCode
+        ? formatPublicCode(row.publicCode)
+        : null,
+      public: row.public,
+      revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
+      data: row.data,
+      createdAt: row.createdAt.toISOString(),
+      title,
+      courseStatus,
+      level,
+      field,
+      taskId,
+      reviewerCount,
+    };
+  });
+}
+
+export async function getAchievementsForUser(
+  userId: string,
+  dbOrOptions?: DbOrSkillsOptions,
+): Promise<AchievementView[]> {
+  const db = await resolveSkillsDb(dbOrOptions);
+  const rows = await db
+    .select()
+    .from(achievements)
+    .where(eq(achievements.userId, userId))
+    .orderBy(asc(achievements.createdAt), asc(achievements.id));
+  return buildAchievementViews(db, rows);
+}
diff --git a/projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx b/projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx
new file mode 100644
index 0000000..6430b5e
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx
@@ -0,0 +1,67 @@
+'use client';
+
+import { useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { Notice, Switch } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+
+export type CertificateVisibilityToggleProps = {
+  achievementId: string;
+  initialPublic: boolean;
+};
+
+export function CertificateVisibilityToggle({
+  achievementId,
+  initialPublic,
+}: CertificateVisibilityToggleProps) {
+  const t = useTranslations('skills.certificate');
+  const router = useRouter();
+  const [isPublic, setIsPublic] = useState(initialPublic);
+  const [saving, setSaving] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+
+  const toggle = async (next: boolean) => {
+    setSaving(true);
+    setError(null);
+    try {
+      const response = await fetch('/api/achievements', {
+        method: 'PATCH',
+        headers: { 'Content-Type': 'application/json' },
+        body: JSON.stringify({ id: achievementId, public: next }),
+      });
+      if (!response.ok) {
+        setError(t('toggleError'));
+        setSaving(false);
+        return;
+      }
+      setIsPublic(next);
+      setSaving(false);
+      router.refresh();
+    } catch {
+      setError(t('toggleError'));
+      setSaving(false);
+    }
+  };
+
+  return (
+    <div className="flex flex-col gap-3 print:hidden">
+      <Switch
+        label={t('publicSwitch')}
+        description={t('publicSwitchDescription')}
+        checked={isPublic}
+        disabled={saving}
+        onCheckedChange={(next) => {
+          void toggle(next);
+        }}
+      />
+      {!isPublic ? (
+        <Notice tone="warning">{t('hiddenNotice')}</Notice>
+      ) : null}
+      {error ? (
+        <p role="alert" className="text-sm text-danger">
+          {error}
+        </p>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx b/projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx
new file mode 100644
index 0000000..921513a
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx
@@ -0,0 +1,68 @@
+import { ArrowRight } from 'lucide-react';
+import { getTranslations } from 'next-intl/server';
+import { Link } from '@/i18n/navigation';
+import type { LocaleCode } from '@/db/schema';
+import type { MissingRequirement } from '../types';
+
+export type MissingRequirementsListProps = {
+  items: readonly MissingRequirement[];
+  locale: LocaleCode;
+};
+
+export async function MissingRequirementsList({
+  items,
+  locale,
+}: MissingRequirementsListProps) {
+  const t = await getTranslations('skills.missing');
+  if (items.length === 0) return null;
+
+  return (
+    <ul className="flex flex-col gap-2" data-testid="missing-list">
+      {items.map((item, index) => {
+        const category = item.categoryName[locale];
+        let text = '';
+        if (item.key === 'level') {
+          text = t('level', { level: item.level ?? 1, category });
+        } else if (item.key === 'module') {
+          text = t('module', {
+            module: item.moduleTitle?.[locale] ?? item.moduleSlug ?? '',
+          });
+        } else if (item.key === 'module_not_written') {
+          text = t('moduleNotWritten', {
+            module: item.moduleTitle?.[locale] ?? item.moduleSlug ?? '',
+          });
+        } else if (item.key === 'finish_lessons') {
+          text = t('finishLesson', { count: item.count ?? 1, category });
+        } else if (item.key === 'start_project') {
+          text = t('startProject', { count: item.count ?? 1, category });
+        } else if (item.key === 'complete_project') {
+          text = t('completeProject', { count: item.count ?? 1, category });
+        } else if (item.key === 'solved_project') {
+          text = t('solvedProject', { count: item.count ?? 1, category });
+        } else if (item.key === 'approved_practical') {
+          text = t('approvedPractical', { count: item.count ?? 1, category });
+        } else if (item.key === 'practical_level2') {
+          text = t('practicalLevel2', { category });
+        } else if (item.key === 'reviewers') {
+          text = t('reviewers', { count: item.count ?? 1, category });
+        }
+        return (
+          <li key={`${item.key}-${item.href}-${index}`} className="min-w-0">
+            <Link
+              href={item.href}
+              className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-medium text-primary hover:underline"
+            >
+              <span dir="auto" className="break-words">
+                {text}
+              </span>
+              <ArrowRight
+                aria-hidden="true"
+                className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+              />
+            </Link>
+          </li>
+        );
+      })}
+    </ul>
+  );
+}
diff --git a/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx b/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
new file mode 100644
index 0000000..707355e
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
@@ -0,0 +1,224 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Send } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Checkbox,
+  Field,
+  Notice,
+  Select,
+  Textarea,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
+import type { Upload } from '@/modules/uploads/types';
+import type {
+  PracticalSubmissionStatus,
+  SkillProjectChoice,
+} from '../types';
+
+export type PracticalSubmissionFormProps = {
+  taskId: string;
+  locale: LocaleCode;
+  projectChoices: readonly SkillProjectChoice[];
+  lockedStatus: PracticalSubmissionStatus | null;
+};
+
+export function PracticalSubmissionForm({
+  taskId,
+  locale,
+  projectChoices,
+  lockedStatus,
+}: PracticalSubmissionFormProps) {
+  const t = useTranslations('skills.practical');
+  const router = useRouter();
+  const [uploads, setUploads] = useState<Upload[]>([]);
+  const [notes, setNotes] = useState('');
+  const [projectId, setProjectId] = useState('');
+  const [ownWork, setOwnWork] = useState(false);
+  const [submitting, setSubmitting] = useState(false);
+  const [submittedNow, setSubmittedNow] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+
+  const effectiveLocked =
+    lockedStatus === 'submitted' || lockedStatus === 'approved'
+      ? lockedStatus
+      : null;
+  const disabled = Boolean(effectiveLocked) || submittedNow || submitting;
+
+  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    if (disabled) return;
+    setError(null);
+    const trimmedNotes = notes.trim();
+    if (trimmedNotes.length === 0) {
+      setError(t('errorNoNotes'));
+      return;
+    }
+    if (!ownWork) {
+      setError(t('errorOwnWork'));
+      return;
+    }
+    const imageCount = uploads.filter((u) => u.kind === 'image').length;
+    const videoCount = uploads.filter((u) => u.kind === 'video').length;
+    const evidenceOk =
+      (uploads.length === imageCount &&
+        imageCount >= 2 &&
+        imageCount <= 10) ||
+      (videoCount === 1 && uploads.length === 1);
+    if (!evidenceOk) {
+      setError(t('errorUploads'));
+      return;
+    }
+
+    setSubmitting(true);
+    try {
+      const response = await fetch(
+        `/api/practical/${encodeURIComponent(taskId)}/submissions`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({
+            uploadIds: uploads.map((upload) => upload.id),
+            notes: trimmedNotes,
+            projectId: projectId.length > 0 ? projectId : null,
+            ownWorkConfirmed: ownWork,
+            locale,
+          }),
+        },
+      );
+      if (!response.ok) {
+        let message = t('errorGeneric');
+        try {
+          const payload = (await response.json()) as {
+            error?: { message?: string };
+          };
+          if (payload.error?.message) message = payload.error.message;
+        } catch {
+          // wf-ok: keep the localized fallback when the error body is not JSON.
+        }
+        setError(message);
+        setSubmitting(false);
+        return;
+      }
+      setSubmittedNow(true);
+      setSubmitting(false);
+      router.refresh();
+    } catch {
+      setError(t('errorGeneric'));
+      setSubmitting(false);
+    }
+  };
+
+  return (
+    <form
+      onSubmit={handleSubmit}
+      className="flex flex-col gap-5"
+      data-testid="practical-submission-form"
+    >
+      {effectiveLocked === 'submitted' || submittedNow ? (
+        <Notice tone="success" title={t('submittedTitle')} live>
+          {t('submittedText')}
+        </Notice>
+      ) : null}
+      {effectiveLocked === 'approved' ? (
+        <Notice tone="success" title={t('approvedTitle')} live>
+          {t('approvedText')}
+        </Notice>
+      ) : null}
+
+      <div className="flex flex-col gap-2">
+        <p className="text-sm font-medium text-ink">{t('evidenceLabel')}</p>
+        <p className="text-sm text-muted">{t('evidenceHint')}</p>
+        <UploadButton
+          kinds={['image', 'video']}
+          multiple
+          disabled={disabled || uploads.length >= 10}
+          onUploaded={(upload) =>
+            setUploads((current) => {
+              if (current.some((entry) => entry.id === upload.id)) {
+                return current;
+              }
+              return [...current, upload];
+            })
+          }
+          onError={(message) => setError(message)}
+        />
+        <UploadGrid
+          uploads={uploads}
+          onRemove={(upload) =>
+            setUploads((current) =>
+              current.filter((entry) => entry.id !== upload.id),
+            )
+          }
+        />
+      </div>
+
+      <Field id="practical-notes" label={t('notesLabel')} required>
+        <Textarea
+          id="practical-notes"
+          data-testid="submission-notes-input"
+          value={notes}
+          onChange={(event) => setNotes(event.target.value)}
+          placeholder={t('notesPlaceholder')}
+          disabled={disabled}
+          dir="auto"
+          maxLength={5000}
+        />
+      </Field>
+
+      <Field id="practical-project" label={t('projectLabel')}>
+        <Select
+          id="practical-project"
+          data-testid="submission-project-select"
+          value={projectId}
+          onChange={(event) => setProjectId(event.target.value)}
+          disabled={disabled}
+          options={[
+            { value: '', label: t('projectNone') },
+            ...projectChoices.map((project) => ({
+              value: project.id,
+              label: project.title,
+            })),
+          ]}
+        />
+      </Field>
+
+      <Checkbox
+        data-testid="own-work-checkbox"
+        label={t('ownWorkLabel')}
+        description={t('ownWorkDescription')}
+        checked={ownWork}
+        disabled={disabled}
+        onChange={(event) => setOwnWork(event.target.checked)}
+      />
+
+      {error ? (
+        <p role="alert" className="text-sm font-medium text-danger">
+          {error}
+        </p>
+      ) : null}
+
+      <div>
+        <Button
+          type="submit"
+          variant="action"
+          size="lg"
+          loading={submitting}
+          disabled={disabled}
+          data-testid="practical-submit-button"
+        >
+          <Send aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{submitting ? t('submitting') : t('submitButton')}</span>
+        </Button>
+      </div>
+    </form>
+  );
+}
diff --git a/projects/sanad/product/src/modules/skills/components/PrintButton.tsx b/projects/sanad/product/src/modules/skills/components/PrintButton.tsx
new file mode 100644
index 0000000..63a561b
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/PrintButton.tsx
@@ -0,0 +1,26 @@
+'use client';
+
+import { Printer } from 'lucide-react';
+import { Button } from '@/components/ui';
+
+export type SkillsPrintButtonProps = {
+  label: string;
+  testId?: string;
+};
+
+export function SkillsPrintButton({
+  label,
+  testId = 'print-button',
+}: SkillsPrintButtonProps) {
+  return (
+    <Button
+      variant="secondary"
+      onClick={() => window.print()}
+      data-testid={testId}
+      className="print:hidden"
+    >
+      <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
+      <span>{label}</span>
+    </Button>
+  );
+}
diff --git a/projects/sanad/product/src/modules/skills/components/RecordDocument.tsx b/projects/sanad/product/src/modules/skills/components/RecordDocument.tsx
new file mode 100644
index 0000000..c4917cb
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/RecordDocument.tsx
@@ -0,0 +1,234 @@
+import { getTranslations } from 'next-intl/server';
+import {
+  Badge,
+  Card,
+  CardContent,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { formatSkillDate } from '../format';
+import type {
+  AchievementView,
+  LearningRecordView,
+} from '../types';
+
+export type RecordDocumentProps = {
+  record: LearningRecordView;
+  locale: LocaleCode;
+};
+
+export async function RecordDocument({ record, locale }: RecordDocumentProps) {
+  const t = await getTranslations('skills');
+
+  const kindLabel = (entry: AchievementView): string => {
+    if (entry.kind === 'course') {
+      return entry.courseStatus === 'tested_out'
+        ? t('kinds.course_tested_out')
+        : t('kinds.course_finished');
+    }
+    if (entry.kind === 'skill') return t('kinds.skill');
+    if (entry.kind === 'practical') return t('kinds.practical');
+    return t('kinds.course_finished');
+  };
+
+  const renderAchievement = (
+    entry: AchievementView,
+    options: {
+      dateKey:
+        | 'completedOn'
+        | 'testedOutOn'
+        | 'levelDoneOn'
+        | 'approvedOn'
+        | 'withdrawnOn';
+      showReviewer?: boolean;
+      showWithdrawn?: boolean;
+    },
+  ) => {
+    const earnedDateValue =
+      typeof entry.data.earnedAt === 'string'
+        ? entry.data.earnedAt
+        : entry.createdAt;
+    const dateValue =
+      options.dateKey === 'withdrawnOn'
+        ? (entry.revokedAt ?? entry.createdAt)
+        : earnedDateValue;
+    const certificateHref =
+      entry.publicCode && entry.revokedAt === null
+        ? `/skills/certificate/${encodeURIComponent(entry.publicCode)}`
+        : null;
+    return (
+      <li
+        key={entry.id}
+        className="flex flex-col gap-1 border-b border-line pb-3 last:border-b-0 last:pb-0"
+      >
+        <div className="flex flex-wrap items-start justify-between gap-2">
+          <p dir="auto" className="min-w-0 flex-1 break-words font-medium text-ink">
+            {entry.title[locale]}
+          </p>
+          <Badge tone={entry.revokedAt ? 'danger' : 'success'}>
+            {kindLabel(entry)}
+          </Badge>
+        </div>
+        <p className="text-sm text-muted">
+          {t(`record.${options.dateKey}`, {
+            date: formatSkillDate(dateValue, locale),
+          })}
+        </p>
+        {options.showReviewer ? (
+          <p className="text-sm text-muted">
+            {t('reviewedBy', { count: entry.reviewerCount })}
+          </p>
+        ) : null}
+        {options.showWithdrawn || entry.revokedAt ? (
+          <Badge tone="danger">{t('record.withdrawnBadge')}</Badge>
+        ) : null}
+        {entry.publicCode ? (
+          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
+            <span>
+              <Tech mono>{entry.publicCodeFormatted ?? entry.publicCode}</Tech>
+            </span>
+            {!entry.public && entry.revokedAt === null ? (
+              <Badge tone="warning">{t('record.hiddenBadge')}</Badge>
+            ) : null}
+            {certificateHref ? (
+              <Link
+                href={certificateHref}
+                className="inline-flex min-h-11 items-center font-medium text-primary hover:underline print:hidden"
+              >
+                {t('record.viewCertificate')}
+              </Link>
+            ) : null}
+          </div>
+        ) : null}
+      </li>
+    );
+  };
+
+  return (
+    <div
+      className="mx-auto flex w-full max-w-4xl flex-col gap-6 print:max-w-none"
+      data-testid="learning-record"
+      data-print-document="true"
+    >
+      <Card padding="lg" className="print:border-0 print:p-0">
+        <CardContent className="mt-0 flex flex-col gap-5 text-base text-ink print:text-[12pt]">
+          <div className="flex flex-col gap-1">
+            <p className="text-sm font-medium text-primary">
+              {t('record.eyebrow')}
+            </p>
+            <h2 className="text-2xl font-semibold text-ink print:text-[18pt]">
+              {t('record.title')}
+            </h2>
+            <p className="text-sm text-muted">
+              {t('record.holder')}:{' '}
+              <span dir="auto" className="font-medium text-ink">
+                {record.holderName}
+              </span>
+            </p>
+          </div>
+
+          <section className="flex flex-col gap-2">
+            <h2 className="text-lg font-semibold text-ink">
+              {t('record.modulesFinishedTitle')}
+            </h2>
+            {record.modulesFinished.length === 0 ? (
+              <p className="text-sm text-muted">
+                {t('record.noModulesFinished')}
+              </p>
+            ) : (
+              <ul className="flex flex-col gap-3">
+                {record.modulesFinished.map((entry) =>
+                  renderAchievement(entry, { dateKey: 'completedOn' }),
+                )}
+              </ul>
+            )}
+          </section>
+
+          <section className="flex flex-col gap-2">
+            <h2 className="text-lg font-semibold text-ink">
+              {t('record.modulesTestedOutTitle')}
+            </h2>
+            {record.modulesTestedOut.length === 0 ? (
+              <p className="text-sm text-muted">
+                {t('record.noModulesTestedOut')}
+              </p>
+            ) : (
+              <ul className="flex flex-col gap-3">
+                {record.modulesTestedOut.map((entry) =>
+                  renderAchievement(entry, { dateKey: 'testedOutOn' }),
+                )}
+              </ul>
+            )}
+          </section>
+
+          <section className="flex flex-col gap-2">
+            <h2 className="text-lg font-semibold text-ink">
+              {t('record.levelsDoneTitle')}
+            </h2>
+            {record.levelsDone.length === 0 ? (
+              <p className="text-sm text-muted">
+                {t('record.noLevelsDone')}
+              </p>
+            ) : (
+              <ul className="flex flex-col gap-3">
+                {record.levelsDone.map((entry) =>
+                  renderAchievement(entry, { dateKey: 'levelDoneOn' }),
+                )}
+              </ul>
+            )}
+          </section>
+
+          <section className="flex flex-col gap-2">
+            <h2 className="text-lg font-semibold text-ink">
+              {t('record.practicalsApprovedTitle')}
+            </h2>
+            {record.practicalsApproved.length === 0 ? (
+              <p className="text-sm text-muted">
+                {t('record.noPracticalsApproved')}
+              </p>
+            ) : (
+              <ul className="flex flex-col gap-3">
+                {record.practicalsApproved.map((entry) =>
+                  renderAchievement(entry, {
+                    dateKey: 'approvedOn',
+                    showReviewer: true,
+                  }),
+                )}
+              </ul>
+            )}
+          </section>
+
+          {record.practicalsWithdrawn.length > 0 ? (
+            <section className="flex flex-col gap-2">
+              <h2 className="text-lg font-semibold text-ink">
+                {t('record.practicalsWithdrawnTitle')}
+              </h2>
+              <ul className="flex flex-col gap-3">
+                {record.practicalsWithdrawn.map((entry) =>
+                  renderAchievement(entry, {
+                    dateKey: 'withdrawnOn',
+                    showWithdrawn: true,
+                  }),
+                )}
+              </ul>
+            </section>
+          ) : null}
+
+          <div className="border-t border-line pt-4">
+            <p className="text-xs font-semibold text-muted">
+              {t('record.statementTitle')}
+            </p>
+            <p
+              dir="auto"
+              data-testid="record-statement"
+              className="mt-1 font-medium text-ink print:text-[11pt]"
+            >
+              {record.statement}
+            </p>
+          </div>
+        </CardContent>
+      </Card>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx b/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
new file mode 100644
index 0000000..ae4ab30
--- /dev/null
+++ b/projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
@@ -0,0 +1,197 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Check, RotateCcw, X } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Field, Textarea } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import type {
+  LocalizedList,
+  MarkingResult,
+} from '../types';
+
+export type ReviewDecisionFormProps = {
+  submissionId: string;
+  markingList: LocalizedList;
+  locale: LocaleCode;
+};
+
+export function ReviewDecisionForm({
+  submissionId,
````

Cut off after 3000 of 18186 lines. See the rest with: git show ba0ec28
