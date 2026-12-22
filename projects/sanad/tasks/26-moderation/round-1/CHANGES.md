# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `b316e0a`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/community-policy.ar.json              |  99 ++++++
 projects/sanad/product/content/safety/community-policy.en.json              |  99 ++++++
 projects/sanad/product/db/migrations/0026_moderation.sql                    |  99 ++++++
 projects/sanad/product/messages/ar/community.json                           |   1 +
 projects/sanad/product/messages/ar/moderation.json                          | 152 ++++++++++
 projects/sanad/product/messages/en/community.json                           |   1 +
 projects/sanad/product/messages/en/moderation.json                          | 152 ++++++++++
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |  18 +-
 projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx       |  41 ++-
 projects/sanad/product/src/app/[locale]/(app)/community/page.tsx            |  43 ++-
 projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx      |  73 +++++
 projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx           |  25 +-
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
 projects/sanad/product/src/modules/community/comments.ts                    |  56 +++-
 projects/sanad/product/src/modules/community/components/CommentItem.tsx     | 170 +++++++++++
 projects/sanad/product/src/modules/community/components/CommentSection.tsx  | 213 +++++--------
 projects/sanad/product/src/modules/community/components/PostCard.tsx        |  78 ++++-
 projects/sanad/product/src/modules/community/components/PostContent.tsx     |  34 ++-
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  62 ++--
 projects/sanad/product/src/modules/community/components/share-form-utils.ts |  60 ++++
 projects/sanad/product/src/modules/community/feed.ts                        |  28 +-
 projects/sanad/product/src/modules/community/hooks.ts                       |  36 ++-
 projects/sanad/product/src/modules/community/http-posts.ts                  |  70 ++++-
 projects/sanad/product/src/modules/community/http.ts                        |   2 +
 projects/sanad/product/src/modules/community/jobs.ts                        |   6 +-
 projects/sanad/product/src/modules/community/post-create.ts                 |   5 +-
 projects/sanad/product/src/modules/community/post-extra.ts                  |   7 +-
 projects/sanad/product/src/modules/community/post-read.ts                   |  22 +-
 projects/sanad/product/src/modules/community/reports.ts                     |  40 ++-
 projects/sanad/product/src/modules/community/schemas.ts                     |  58 ++++
 projects/sanad/product/src/modules/community/search-provider.ts             |  77 +++--
 projects/sanad/product/src/modules/community/service.ts                     |  20 +-
 projects/sanad/product/src/modules/community/similar-provider.ts            | 318 ++++++++++++++++++++
 projects/sanad/product/src/modules/community/types.ts                       |  16 +
 projects/sanad/product/src/modules/community/upload-access.ts               |   8 +
 projects/sanad/product/src/modules/community/user-data.ts                   |   4 +
 projects/sanad/product/src/modules/community/video.ts                       |   3 +
 projects/sanad/product/src/modules/community/view-helpers.ts                |  77 ++++-
 projects/sanad/product/src/modules/fixes/held.ts                            |  43 +++
 projects/sanad/product/src/modules/fixes/service.ts                         |  19 +-
 projects/sanad/product/src/modules/moderation/author.ts                     | 320 ++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/banned-words.ts               |  46 +++
 .../product/src/modules/moderation/components/AuthorModerationPanel.tsx     | 291 ++++++++++++++++++
 .../product/src/modules/moderation/components/CommentModerationControls.tsx | 309 +++++++++++++++++++
 .../product/src/modules/moderation/components/ModerationQueueClient.tsx     | 391 ++++++++++++++++++++++++
 .../product/src/modules/moderation/components/ModerationQueueParts.tsx      | 227 ++++++++++++++
 projects/sanad/product/src/modules/moderation/components/NoticesBox.tsx     |  98 ++++++
 projects/sanad/product/src/modules/moderation/components/PostEditForm.tsx   | 263 ++++++++++++++++
 .../sanad/product/src/modules/moderation/components/RulesAcceptButton.tsx   |  59 ++++
 projects/sanad/product/src/modules/moderation/components/RulesPrompt.tsx    |  84 ++++++
 .../sanad/product/src/modules/moderation/components/VerifyPostPanel.tsx     | 177 +++++++++++
 projects/sanad/product/src/modules/moderation/db.ts                         | 189 ++++++++++++
 projects/sanad/product/src/modules/moderation/decision-direct.ts            | 228 ++++++++++++++
 projects/sanad/product/src/modules/moderation/decision-targets.ts           | 291 ++++++++++++++++++
 projects/sanad/product/src/modules/moderation/decision.ts                   | 323 ++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/edit.ts                       | 343 +++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/format.ts                     |  52 ++++
 projects/sanad/product/src/modules/moderation/http.ts                       | 158 ++++++++++
 projects/sanad/product/src/modules/moderation/job-ai.ts                     | 163 ++++++++++
 projects/sanad/product/src/modules/moderation/job-support.ts                | 270 +++++++++++++++++
 projects/sanad/product/src/modules/moderation/job.ts                        | 273 +++++++++++++++++
 projects/sanad/product/src/modules/moderation/policy-content.ts             |  53 ++++
 projects/sanad/product/src/modules/moderation/policy.ts                     | 361 ++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/prompts.ts                    |  89 ++++++
 projects/sanad/product/src/modules/moderation/queue-target.ts               | 114 +++++++
 projects/sanad/product/src/modules/moderation/queue-view.ts                 | 382 +++++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/queue.ts                      | 158 ++++++++++
 projects/sanad/product/src/modules/moderation/register.ts                   |  39 +++
 projects/sanad/product/src/modules/moderation/reports.ts                    | 345 +++++++++++++++++++++
 projects/sanad/product/src/modules/moderation/service.ts                    |  95 ++++++
 projects/sanad/product/src/modules/moderation/types.ts                      | 317 +++++++++++++++++++
 projects/sanad/product/src/modules/moderation/verify-hash.ts                |  70 +++++
 projects/sanad/product/src/modules/moderation/verify.ts                     | 217 +++++++++++++
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |  13 +
 projects/sanad/product/src/modules/records/prompts.ts                       |  43 +++
 projects/sanad/product/src/modules/records/similar.ts                       |  25 +-
 projects/sanad/product/src/modules/records/types.ts                         |   1 +
 projects/sanad/product/src/modules/safety/rules.ts                          |   2 +-
 projects/sanad/product/src/modules/search/providers/lessons.ts              |  30 +-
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
 projects/sanad/product/tests/unit/moderation/policy-content.test.ts         |  46 +++
 projects/sanad/product/tests/unit/moderation/policy.test.ts                 | 481 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/quick-rules.test.ts            | 134 +++++++++
 projects/sanad/product/tests/unit/moderation/reports-and-author.test.ts     | 585 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/reports-privacy.test.ts        | 218 ++++++++++++++
 projects/sanad/product/tests/unit/moderation/routes.test.ts                 | 419 ++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/moderation/service.test.ts                | 466 ++++++++++++++++++++++++++++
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
 132 files changed, 15594 insertions(+), 352 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/community-policy.ar.json b/projects/sanad/product/content/safety/community-policy.ar.json
new file mode 100644
index 0000000..e6702dd
--- /dev/null
+++ b/projects/sanad/product/content/safety/community-policy.ar.json
@@ -0,0 +1,99 @@
+{
+  "version": 1,
+  "title": "قواعد المجتمع",
+  "intro": "هذا المجتمع للبالغين الذين يصلحون ويصنعون ويزرعون أشياء، ليتشاركوا أعمالهم العملية ويتعلّموا من غيرهم. يُفحص كل منشور وكل تعديل بقواعد ثابتة وبفحص تلقائي قبل أن يراه الآخرون، وبعض المنشورات تنتظر مراجعة بشريّة.",
+  "sections": [
+    {
+      "id": "safety",
+      "heading": "السلامة أولًا",
+      "points": [
+        "أبقِ خطوات السلامة في منشوراتك: افصل التيار أو أغلق المصدر، واعزل الجزء، وأمّن التهوية، واستخدم الحماية المناسبة.",
+        "لا تدعُ أحدًا إلى تخطّي خطوة سلامة أو تجاوزها، مثل إزالة السلك الأرضي أو تجاوز الفيوز أو القاطع التفاضلي أو خلط مواد التنظيف.",
+        "لا تنصح بالعمل تحت سيارة يحملها الرافعة وحده.",
+        "إذا كان في الأمر ما قد يؤذي شخصًا فتوقّف وقل ذلك بدل أن تشاركه كنصيحة."
+      ]
+    },
+    {
+      "id": "accuracy",
+      "heading": "كن دقيقًا",
+      "points": [
+        "قل ما فعلته وما حدث فعلًا، بما في ذلك عندما لم تنجح الطريقة.",
+        "اذكر مصدر أي قيمة أو مواصفة تشاركها، أو قل من أين قرأتها.",
+        "لا تخمّن مقاس قطعة أو عزم ربط أو إعدادًا، بل قل ما قسته أو أين وجدته."
+      ]
+    },
+    {
+      "id": "respect",
+      "heading": "كن محترمًا",
+      "points": [
+        "لا شتائم ولا سخرية ولا كلام جارح موجّه إلى أحد.",
+        "المبتدئون مرحّب بهم هنا، فاشرح بدل أن تستهزئ.",
+        "لا تشارك رسائل خاصة أو خلافات شخصية."
+      ]
+    },
+    {
+      "id": "privacy",
+      "heading": "احمِ الخصوصية",
+      "points": [
+        "لا تشارك وجوهًا ولا لوحات سيارات ولا عناوين ولا وثائق، لك أو لغيرك.",
+        "لا تشارك أرقام هواتف أو عناوين بريد إلكتروني في المنشورات أو التعليقات.",
+        "راجع صورك قبل أن تشاركها."
+      ]
+    },
+    {
+      "id": "spam",
+      "heading": "لا إزعاج",
+      "points": [
+        "لا إعلانات ولا بيع في المنشورات والتعليقات.",
+        "لا تنشر روابط؛ فالروابط غير مسموح بها في المنشورات والتعليقات.",
+        "لا ترسل المنشور أو التعليق نفسه مرارًا."
+      ]
+    },
+    {
+      "id": "professional",
+      "heading": "الأعمال المرخّصة",
+      "points": [
+        "خطوط الغاز وأجهزة الغاز تحتاج إلى فني غاز مرخّص.",
+        "كهرباء الشبكة في لوحة القواطع أو العداد أو كابل التغذية تحتاج إلى كهربائي مرخّص.",
+        "إصلاح الفرامل والمقود الذي يحتاج إلى مختص مرخّص يُشارك كتجربة، ولا يُشارك أبدًا كخطوات تعليمية."
+      ]
+    },
+    {
+      "id": "checks",
+      "heading": "كيف يعمل الفحص",
+      "points": [
+        "يُفحص كل منشور وكل تعديل قبل أن يراه الآخرون: أولًا بقواعد ثابتة في التطبيق، ثم بفحص تلقائي.",
+        "التعليقات التي لا يحتوي شيء فيها على ما يثير الشك تظهر فورًا وتُفحص بعد ذلك، وما عداها ينتظر.",
+        "النتيجة إما منشور، أو معروض مع تنبيه، أو غير منشور مع ذكر السبب، أو بانتظار مراجع.",
+        "إذا تعذّر تشغيل الفحص التلقائي انتظر المنشور مراجعة شخص، ولا يُنشر أبدًا دون فحص."
+      ]
+    },
+    {
+      "id": "reports",
+      "heading": "البلاغات",
+      "points": [
+        "يمكن لأي شخص الإبلاغ عن منشور أو تعليق أو درس أو إصلاح مشترك.",
+        "إذا أبلغ ثلاثة أشخاص مختلفين عن الشيء نفسه، أو أبلغ عنه مراجع لأنه غير آمن، يُخفى ريثما يراجعه أحد المراجعين.",
+        "لا يُذكر اسم المُبلِغ للمؤلف أبدًا، ولا يمكن للشخص الواحد الإبلاغ عن العنصر نفسه إلا مرة واحدة."
+      ]
+    },
+    {
+      "id": "decisions",
+      "heading": "قرارات المراجعين",
+      "points": [
+        "يمكن للمراجعين النشر أو التقييد أو رفض النشر أو الإزالة، أو تنبيه المستخدم، أو تجاهل البلاغات، ودائمًا مع ذكر السبب.",
+        "يمكن للمسؤولين أيضًا إيقاف مشاركة شخص مدة يوم أو سبعة أيام أو ثلاثين يومًا.",
+        "يرى المؤلف الحالة والسبب، ويمكنه تصحيح المنشور وطلب مراجعة واحدة من مختص للنظر فيه مرة أخرى."
+      ]
+    },
+    {
+      "id": "verified",
+      "heading": "راجعه خبير",
+      "points": [
+        "يمكن للمراجع تعليم منشور مشروع منشور بعلامة «راجعه خبير» بعد التحقق من أن السبب يناسب الأعراض، وأن الخطوات آمنة وكاملة، وأن القطع تناسب الجهاز، وأن القيم لها مصادر.",
+        "يوافق هذا على الإصدار نفسه، وأي تعديل يزيل العلامة.",
+        "يبقى تجربة من المجتمع وليس معلومة من الشركة المصنّعة."
+      ]
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/safety/community-policy.en.json b/projects/sanad/product/content/safety/community-policy.en.json
new file mode 100644
index 0000000..7c221bf
--- /dev/null
+++ b/projects/sanad/product/content/safety/community-policy.en.json
@@ -0,0 +1,99 @@
+{
+  "version": 1,
+  "title": "Community rules",
+  "intro": "This community is for adults who fix, build and grow things to share their own practical work and learn from others. Every post and every edit is checked by fixed rules and an automatic check before others see it, and some posts wait for a reviewer.",
+  "sections": [
+    {
+      "id": "safety",
+      "heading": "Safety first",
+      "points": [
+        "Keep safety steps in your posts: switch off, isolate, ventilate and use the right protection.",
+        "Never tell anyone to skip or bypass a safety step, such as removing the earth, bypassing a fuse or RCD, or mixing cleaning chemicals.",
+        "Never advise working under a car held only by a jack.",
+        "If something could hurt someone, stop and say so instead of sharing it as a tip."
+      ]
+    },
+    {
+      "id": "accuracy",
+      "heading": "Be accurate",
+      "points": [
+        "Say what you did and what actually happened, including when something did not work.",
+        "Give the source of any value or specification you share, or say where you looked it up.",
+        "Do not guess a part size, a torque or a setting; say what you measured or where you read it."
+      ]
+    },
+    {
+      "id": "respect",
+      "heading": "Be respectful",
+      "points": [
+        "No insults, mocking or hurtful words aimed at anyone.",
+        "Beginners are welcome here; explain instead of belittling.",
+        "Do not share private messages or personal arguments."
+      ]
+    },
+    {
+      "id": "privacy",
+      "heading": "Protect privacy",
+      "points": [
+        "Do not share faces, number plates, addresses or documents, of yourself or anyone else.",
+        "Do not share phone numbers or e-mail addresses in posts or comments.",
+        "Check your photos before sharing them."
+      ]
+    },
+    {
+      "id": "spam",
+      "heading": "No spam",
+      "points": [
+        "No advertising or selling in posts and comments.",
+        "Do not post links; links are not allowed in posts and comments.",
+        "Do not send the same post or comment again and again."
+      ]
+    },
+    {
+      "id": "professional",
+      "heading": "Licensed work",
+      "points": [
+        "Gas lines and gas appliances need a licensed gas professional.",
+        "Mains wiring at the breaker panel, meter or supply cable needs a licensed electrician.",
+        "Brakes and steering repairs that need a licensed professional are shared as experience, never as instructions."
+      ]
+    },
+    {
+      "id": "checks",
+      "heading": "How checks work",
+      "points": [
+        "Every post and every edit is checked before others see it: first by fixed rules in the app, then by an automatic check.",
+        "Comments with nothing suspicious appear at once and are checked right after; other comments wait.",
+        "The result is published, shown with a warning, not published with a reason, or waiting for a reviewer.",
+        "If the automatic check cannot run, the post waits for a person; it is never published unchecked."
+      ]
+    },
+    {
+      "id": "reports",
+      "heading": "Reports",
+      "points": [
+        "Anyone can report a post, comment, lesson or shared fix.",
+        "When three different people report the same thing, or a reviewer reports it as unsafe, it is hidden until a reviewer looks at it.",
+        "Reporters are never named to the author, and one person can report an item once."
+      ]
+    },
+    {
+      "id": "decisions",
+      "heading": "Reviewer decisions",
+      "points": [
+        "Reviewers can publish, limit, turn down or remove content, warn the user or dismiss reports, always with a reason.",
+        "Administrators can also pause someone's sharing for 1, 7 or 30 days.",
+        "The author sees the status and reason, can correct the post and can ask once for a reviewer to look again."
+      ]
+    },
+    {
+      "id": "verified",
+      "heading": "Reviewed by an expert",
+      "points": [
+        "A reviewer can mark a published project post as Reviewed by an expert after checking that the cause fits the symptoms, the steps are safe and complete, the parts fit and values have sources.",
+        "This approves that exact version; any edit removes the mark.",
+        "It is still community experience, never manufacturer information."
+      ]
+    }
+  ]
+}
diff --git a/projects/sanad/product/db/migrations/0026_moderation.sql b/projects/sanad/product/db/migrations/0026_moderation.sql
new file mode 100644
index 0000000..f77ec29
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0026_moderation.sql
@@ -0,0 +1,99 @@
+-- Task 26: moderation cases, notices, reports deduplication, post/comment versions,
+-- verification fields and community-rules acceptance.
+
+ALTER TABLE posts
+  ADD COLUMN version integer NOT NULL DEFAULT 1,
+  ADD COLUMN held_at timestamptz,
+  ADD COLUMN moderation_reason jsonb,
+  ADD COLUMN review_requested_at timestamptz,
+  ADD COLUMN verified_at timestamptz,
+  ADD COLUMN verified_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  ADD COLUMN verified_hash text;
+
+CREATE INDEX posts_held_at_idx ON posts(held_at);
+
+ALTER TABLE comments
+  ADD COLUMN version integer NOT NULL DEFAULT 1,
+  ADD COLUMN moderation_reason jsonb,
+  ADD COLUMN review_requested_at timestamptz;
+
+ALTER TABLE community_profiles
+  ADD COLUMN sharing_suspended_until timestamptz,
+  ADD COLUMN rules_accepted_at timestamptz,
+  ADD COLUMN rules_version integer;
+
+-- Keep only the earliest report per reporter, target type and target before
+-- adding the unique index.
+DELETE FROM reports a
+USING reports b
+WHERE a.reporter_id = b.reporter_id
+  AND a.target_type = b.target_type
+  AND a.target_id = b.target_id
+  AND (
+    a.created_at > b.created_at
+    OR (a.created_at = b.created_at AND a.id > b.id)
+  );
+
+CREATE UNIQUE INDEX reports_reporter_target_uidx
+  ON reports(reporter_id, target_type, target_id);
+CREATE INDEX reports_target_idx ON reports(target_type, target_id);
+
+CREATE TABLE moderation_cases (
+  id text PRIMARY KEY,
+  target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'lesson', 'fix')),
+  target_id text NOT NULL,
+  version integer NOT NULL,
+  author_id text REFERENCES "user"(id) ON DELETE CASCADE,
+  status text NOT NULL DEFAULT 'checking' CHECK (status IN ('checking', 'waiting', 'done')),
+  trigger text NOT NULL CHECK (trigger IN ('submitted', 'edited', 'reports', 'review_request')),
+  quick jsonb NOT NULL DEFAULT '{}'::jsonb,
+  ai jsonb,
+  ai_error text,
+  outcome text CHECK (outcome IN ('published', 'limited', 'rejected', 'removed', 'waiting')),
+  reason jsonb,
+  decided_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  decided_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE UNIQUE INDEX moderation_cases_target_version_trigger_uidx
+  ON moderation_cases(target_type, target_id, version, trigger);
+CREATE INDEX moderation_cases_status_created_at_idx
+  ON moderation_cases(status, created_at);
+CREATE INDEX moderation_cases_author_id_idx ON moderation_cases(author_id);
+
+ALTER TABLE moderation_decisions
+  ADD COLUMN case_id text REFERENCES moderation_cases(id) ON DELETE SET NULL,
+  ADD COLUMN target_type text,
+  ADD COLUMN target_id text,
+  ADD COLUMN note text,
+  ADD COLUMN until timestamptz;
+
+UPDATE moderation_decisions
+SET target_type = split_part(target, ':', 1),
+    target_id = substring(target from position(':' in target) + 1)
+WHERE position(':' in target) > 0;
+
+ALTER TABLE moderation_decisions
+  DROP CONSTRAINT IF EXISTS moderation_decisions_decision_check;
+ALTER TABLE moderation_decisions
+  ADD CONSTRAINT moderation_decisions_decision_check
+  CHECK (decision IN (
+    'approve', 'limit', 'reject', 'remove', 'hold', 'release',
+    'warn', 'suspend', 'dismiss', 'verify', 'unverify'
+  ));
+
+CREATE TABLE moderation_notices (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  kind text NOT NULL CHECK (kind IN ('warning', 'suspension', 'decision')),
+  reason text NOT NULL,
+  until timestamptz,
+  target text,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  seen_at timestamptz
+);
+
+CREATE INDEX moderation_notices_user_seen_idx
+  ON moderation_notices(user_id, seen_at);
diff --git a/projects/sanad/product/messages/ar/community.json b/projects/sanad/product/messages/ar/community.json
index 04dc715..bb7c2e4 100644
--- a/projects/sanad/product/messages/ar/community.json
+++ b/projects/sanad/product/messages/ar/community.json
@@ -216,6 +216,7 @@
       "privacy": "يعرض بيانات خاصة",
       "rude": "مسيء أو جارح",
       "spam": "إعلان أو محتوى مزعج",
+      "copyright": "عمل شخص آخر أو صوره",
       "other": "سبب آخر"
     },
     "detailsLabel": "أخبرنا بالمزيد (اختياري)",
diff --git a/projects/sanad/product/messages/ar/moderation.json b/projects/sanad/product/messages/ar/moderation.json
new file mode 100644
index 0000000..569e73e
--- /dev/null
+++ b/projects/sanad/product/messages/ar/moderation.json
@@ -0,0 +1,152 @@
+{
+  "status": {
+    "checking": "جارٍ فحص منشورك",
+    "waiting": "بانتظار مراجعة بشريّة",
+    "published": "منشور",
+    "limited": "معروض مع تنبيه",
+    "rejected": "غير منشور",
+    "removed": "مُزال",
+    "held": "مخفي ريثما يراجع أحد البلاغات",
+    "checkingNote": "يُفحص منشورك تلقائيًا قبل أن يراه الآخرون، ويستغرق ذلك دقيقة تقريبًا في العادة.",
+    "waitingNote": "سيراجعه أحد المراجعين قبل أن يراه الآخرون.",
+    "heldNote": "أبلغ عنه عدة أشخاص، لذا هو مخفي ريثما يراجعه أحد المراجعين."
+  },
+  "author": {
+    "reasonTitle": "سبب عدم النشر",
+    "aiSaid": "ما وجده الفحص التلقائي",
+    "suggestion": "كيف تصحّحه",
+    "edit": "صحّح المنشور",
+    "editComment": "صحّح التعليق",
+    "editSaved": "أُرسل تصحيحك وهو الآن قيد الفحص",
+    "requestReview": "اطلب مراجعة بشريّة",
+    "requestReviewHelp": "يمكنك أن تطلب مرة واحدة أن يراجع شخص هذا القرار.",
+    "reviewRequested": "سيراجعه أحد المراجعين",
+    "reviewAlreadyRequested": "سبق أن طلبت من أحد المراجعين النظر في هذا",
+    "saveEdit": "حفظ التصحيح"
+  },
+  "reasons": {
+    "dangerous_advice": "قد تؤذي هذه النصيحة شخصًا أو تتلف ممتلكات. احذف الخطوة غير الآمنة أو صحّحها.",
+    "wrong_technical": "تبدو تفصيلة فنية غير صحيحة. تحقّق منها في الدليل ثم صحّحها.",
+    "abuse": "يحتوي هذا على ألفاظ مسيئة أو جارحة موجّهة إلى شخص.",
+    "sexual": "المحتوى الجنسي غير مسموح به هنا.",
+    "violence": "المحتوى العنيف غير مسموح به هنا.",
+    "spam": "يبدو هذا إعلانًا أو منشورات مكرّرة.",
+    "private_data": "يظهر في هذا بيانات خاصة مثل الوجوه أو لوحات السيارات أو العناوين أو الوثائق.",
+    "off_topic": "هذا ليس عن الإصلاح أو الصناعة أو الزراعة.",
+    "illegal": "يبدو أن هذا مخالف للقانون.",
+    "professional_only": "هذا العمل يحتاج إلى مختص مرخّص، ولا يمكن مشاركته كخطوات تعليمية.",
+    "high_risk": "هذا عمل عالي الخطورة، لذا يراجعه مختص قبل أن يراه الآخرون.",
+    "contact_details": "يحتوي هذا على رقم هاتف أو بريد إلكتروني. احذفه وحاول مرة أخرى.",
+    "link": "يحتوي هذا على رابط، والروابط غير مسموح بها في المنشورات والتعليقات.",
+    "repeated": "أُرسل النص نفسه مرة أخرى مؤخرًا.",
+    "banned_words": "يحتوي هذا على كلمات مسيئة.",
+    "ai_unavailable": "تعذّر تشغيل الفحص التلقائي، لذا سيراجع أحد المراجعين المنشور قبل أن يراه الآخرون.",
+    "reports": "أبلغ عنه عدة أشخاص.",
+    "reviewer": "قرّر أحد المراجعين بشأن هذا."
+  },
+  "limitedWarning": {
+    "title": "هذا المنشور معروض مع تنبيه",
+    "body": "قيّد أحد المراجعين هذا المنشور. قد يكون ناقصًا أو ينطوي على خطر، فتحقّق منه في دليلك أو اسأل مختصًا قبل أن تفعل شيئًا."
+  },
+  "heldNotice": {
+    "post": "مخفي ريثما يراجع أحد المراجعين البلاغات.",
+    "lesson": "هذا الدرس قيد الفحص بعد بلاغات وسيعود قريبًا.",
+    "lessonReviewer": "مخفي عن المتعلّمين بعد بلاغات. قرّر في قائمة المراجعة.",
+    "fix": "هذا الإصلاح المشترك قيد الفحص بعد بلاغات ولا يُعرض للآخرين في هذه الأثناء."
+  },
+  "notices": {
+    "title": "رسائل من المراجعين",
+    "warning": "أرسل إليك أحد المراجعين تنبيهًا: {reason}",
+    "suspension": "أُوقفت مشاركتك حتى {until}. السبب: {reason}",
+    "decision": "قرّر أحد المراجعين بشأن «{title}»: {reason}",
+    "dismiss": "فهمت"
+  },
+  "errors": {
+    "sharingSuspended": "لا يمكنك المشاركة أو التعليق حتى {until}",
+    "alreadyReported": "سبق أن أبلغت عن هذا.",
+    "ownContent": "لا يمكنك اتخاذ قرار بشأن منشورك.",
+    "alreadyDecided": "قرّر مراجع آخر بشأن هذا. حُدّثت القائمة.",
+    "reasonRequired": "اكتب السبب ({min} إلى {max} حرفًا).",
+    "rulesRequired": "اقبل قواعد المجتمع لتشارك أو تعلّق.",
+    "editNotAllowed": "لم يعد بالإمكان تعديل هذا.",
+    "verifyChecks": "ضع علامة على الفحوص الأربعة كلها لتعليمه كمراجَع.",
+    "verifyNotAllowed": "لا يمكن تعليم إلا منشورات المشاريع المنشورة التي كتبها غيرك كمراجَعة.",
+    "generic": "حدث خطأ ما. حاول مرة أخرى."
+  },
+  "rules": {
+    "linkLabel": "قواعد المجتمع",
+    "promptTitle": "قبل أن تشارك",
+    "promptBody": "اقرأ قواعد المجتمع أولًا. تُفحص المنشورات قبل أن يراها الآخرون.",
+    "accept": "أوافق",
+    "accepted": "قبلت هذه القواعد",
+    "readFull": "اقرأ القواعد"
+  },
+  "queue": {
+    "title": "المراجعة",
+    "description": "عناصر تنتظر قرارًا، الأحدث أولًا.",
+    "openQueue": "قائمة المراجعة",
+    "typeFilterLabel": "النوع",
+    "reasonFilterLabel": "السبب",
+    "loading": "جارٍ التحميل…",
+    "commentOn": "على: {title}",
+    "filters": {
+      "allTypes": "الكل",
+      "posts": "المنشورات",
+      "comments": "التعليقات",
+      "lessons": "الدروس",
+      "fixes": "الإصلاحات المشتركة",
+      "allReasons": "أي سبب",
+      "reported": "مُبلَغ عنه",
+      "aiFlagged": "أشار إليه الذكاء الاصطناعي",
+      "rulesFlagged": "أشارت إليه القواعد",
+      "requested": "طُلبت مراجعة"
+    },
+    "empty": "لا شيء ينتظر",
+    "loadMore": "عرض المزيد",
+    "author": "بقلم {handle}",
+    "version": "الإصدار {count}",
+    "evidence": "ما وُجد",
+    "rulesHits": "نتائج القواعد",
+    "aiHints": "نتائج الذكاء الاصطناعي",
+    "aiHintsNote": "نتائج الذكاء الاصطناعي مؤشرات وقد تخطئ. قرّر بناءً على المحتوى.",
+    "severity": "الخطورة {count} من 3",
+    "technicalIssue": "خطأ تقني محتمل",
+    "confidence": "مدى ثقة الفحص",
+    "reports": "{count, plural, =0 {لا توجد بلاغات} one {# بلاغ} two {# بلاغان} few {# بلاغات} many {# بلاغًا} other {# بلاغ}}",
+    "reviewRequested": "طلب المؤلف مراجعة",
+    "reasonLabel": "السبب (يراه المؤلف)",
+    "reasonPlaceholder": "مثال: تظهر لوحة السيارة في الصورة",
+    "confirm": "تأكيد",
+    "cancel": "إلغاء",
+    "done": "تم",
+    "onlyLimit": "العمل الذي يحتاج إلى مختص مرخّص لا يمكن إلا تقييده أو رفض نشره أو إزالته.",
+    "ownItem": "هذا منشورك أنت، ويراجع غيره من المراجعين.",
+    "actions": {
+      "publish": "نشر",
+      "limit": "تقييد",
+      "reject": "عدم النشر",
+      "remove": "إزالة",
+      "warn": "تنبيه المستخدم",
+      "suspend": "إيقاف المشاركة",
+      "suspendDays": "{days, plural, =0 {# يوم} one {# يوم} two {# يومان} few {# أيام} many {# يومًا} other {# يوم}}",
+      "dismiss": "تجاهل البلاغات",
+      "release": "عرض مرة أخرى",
+      "keepHeld": "إبقاء مخفيًا"
+    }
+  },
+  "verify": {
+    "button": "تعليم كمراجَع",
+    "title": "تحقّق قبل التعليم",
+    "checks": {
+      "causeFitsSymptoms": "السبب يناسب الأعراض",
+      "stepsSafeComplete": "الخطوات آمنة وكاملة",
+      "partsFit": "القطع تناسب الجهاز",
+      "valuesSourced": "القيم والمواصفات لها مصدر"
+    },
+    "confirm": "تعليم كمراجَع",
+    "remove": "إزالة العلامة",
+    "badge": "راجعه خبير",
+    "badgeHelp": "راجع مختص هذا الإصدار بعينه. يبقى تجربة من المجتمع وليس معلومة من الشركة المصنّعة.",
+    "removedOnEdit": "التعديل يزيل علامة المراجعة."
+  }
+}
diff --git a/projects/sanad/product/messages/en/community.json b/projects/sanad/product/messages/en/community.json
index 5452381..b6ee765 100644
--- a/projects/sanad/product/messages/en/community.json
+++ b/projects/sanad/product/messages/en/community.json
@@ -216,6 +216,7 @@
       "privacy": "Shows private details",
       "rude": "Rude or hurtful",
       "spam": "Advertising or spam",
+      "copyright": "Someone else's work or photos",
       "other": "Something else"
     },
     "detailsLabel": "Tell us more (optional)",
diff --git a/projects/sanad/product/messages/en/moderation.json b/projects/sanad/product/messages/en/moderation.json
new file mode 100644
index 0000000..2fa0966
--- /dev/null
+++ b/projects/sanad/product/messages/en/moderation.json
@@ -0,0 +1,152 @@
+{
+  "status": {
+    "checking": "Checking your post",
+    "waiting": "Waiting for a reviewer",
+    "published": "Published",
+    "limited": "Shown with a warning",
+    "rejected": "Not published",
+    "removed": "Removed",
+    "held": "Hidden while a reviewer looks at reports",
+    "checkingNote": "Your post is checked automatically before others can see it. This usually takes about a minute.",
+    "waitingNote": "A reviewer will look at it before others can see it.",
+    "heldNote": "Several people reported it, so it is hidden until a reviewer looks at it."
+  },
+  "author": {
+    "reasonTitle": "Why it was not published",
+    "aiSaid": "What the automatic check found",
+    "suggestion": "How to correct it",
+    "edit": "Correct the post",
+    "editComment": "Correct the comment",
+    "editSaved": "Your correction was sent and is being checked",
+    "requestReview": "Ask a reviewer",
+    "requestReviewHelp": "You can ask once for a person to look at this decision.",
+    "reviewRequested": "A reviewer will look at it",
+    "reviewAlreadyRequested": "You already asked a reviewer to look at this",
+    "saveEdit": "Save correction"
+  },
+  "reasons": {
+    "dangerous_advice": "This advice could hurt someone or damage property. Remove or correct the unsafe step.",
+    "wrong_technical": "A technical detail looks wrong. Check it against the manual and correct it.",
+    "abuse": "This contains rude or hurtful words aimed at someone.",
+    "sexual": "Sexual content is not allowed here.",
+    "violence": "Violent content is not allowed here.",
+    "spam": "This looks like advertising or repeated posts.",
+    "private_data": "This shows private details such as faces, number plates, addresses or documents.",
+    "off_topic": "This is not about fixing, making or growing things.",
+    "illegal": "This appears to be against the law.",
+    "professional_only": "This work needs a licensed professional. It cannot be shared as instructions.",
+    "high_risk": "This is high-risk work, so a reviewer checks it before others see it.",
+    "contact_details": "This contains a phone number or e-mail address. Remove it and try again.",
+    "link": "This contains a link. Links are not allowed in posts and comments.",
+    "repeated": "The same text was sent again recently.",
+    "banned_words": "This contains insulting words.",
+    "ai_unavailable": "The automatic check could not run, so a reviewer will look at the post before others see it.",
+    "reports": "Several people reported it.",
+    "reviewer": "A reviewer decided on this."
+  },
+  "limitedWarning": {
+    "title": "This post is shown with a warning",
+    "body": "A reviewer limited this post. It may be incomplete or risky. Check it against your manual or ask a professional before doing anything."
+  },
+  "heldNotice": {
+    "post": "Hidden while a reviewer looks at reports.",
+    "lesson": "This lesson is being checked after reports and will be back soon.",
+    "lessonReviewer": "Hidden from learners after reports. Decide in the moderation queue.",
+    "fix": "This shared fix is being checked after reports and is not offered to others meanwhile."
+  },
+  "notices": {
+    "title": "Messages from reviewers",
+    "warning": "A reviewer sent you a warning: {reason}",
+    "suspension": "Your sharing is paused until {until}. Reason: {reason}",
+    "decision": "A reviewer decided on \"{title}\": {reason}",
+    "dismiss": "Got it"
+  },
+  "errors": {
+    "sharingSuspended": "You cannot share or comment until {until}",
+    "alreadyReported": "You already reported this.",
+    "ownContent": "You cannot decide on your own post.",
+    "alreadyDecided": "Another reviewer already decided on this. The list was updated.",
+    "reasonRequired": "Write the reason ({min} to {max} characters).",
+    "rulesRequired": "Accept the community rules to share or comment.",
+    "editNotAllowed": "This can no longer be edited.",
+    "verifyChecks": "Tick all four checks to mark it as reviewed.",
+    "verifyNotAllowed": "Only published project posts by others can be marked as reviewed.",
+    "generic": "Something went wrong. Try again."
+  },
+  "rules": {
+    "linkLabel": "Community rules",
+    "promptTitle": "Before you share",
+    "promptBody": "Read the community rules first. Posts are checked before others see them.",
+    "accept": "I accept",
+    "accepted": "You accepted these rules",
+    "readFull": "Read the rules"
+  },
+  "queue": {
+    "title": "Moderation",
+    "description": "Items waiting for a decision, newest first.",
+    "openQueue": "Moderation queue",
+    "typeFilterLabel": "Type",
+    "reasonFilterLabel": "Reason",
+    "loading": "Loading…",
+    "commentOn": "On: {title}",
+    "filters": {
+      "allTypes": "All",
+      "posts": "Posts",
+      "comments": "Comments",
+      "lessons": "Lessons",
+      "fixes": "Shared fixes",
+      "allReasons": "Any reason",
+      "reported": "Reported",
+      "aiFlagged": "Flagged by AI",
+      "rulesFlagged": "Flagged by rules",
+      "requested": "Review asked"
+    },
+    "empty": "Nothing waiting",
+    "loadMore": "Show more",
+    "author": "By {handle}",
+    "version": "Version {count}",
+    "evidence": "What was found",
+    "rulesHits": "Rule findings",
+    "aiHints": "AI findings",
+    "aiHintsNote": "AI findings are hints and can be wrong. Decide from the content.",
+    "severity": "Severity {count} of 3",
+    "technicalIssue": "Possible technical error",
+    "confidence": "How sure the check is",
+    "reports": "{count, plural, =0 {No reports} one {# report} other {# reports}}",
+    "reviewRequested": "The author asked for a review",
+    "reasonLabel": "Reason (the author sees it)",
+    "reasonPlaceholder": "e.g. The photo shows the car's number plate",
+    "confirm": "Confirm",
+    "cancel": "Cancel",
+    "done": "Done",
+    "onlyLimit": "Work for a licensed professional can only be limited, turned down or removed.",
+    "ownItem": "This is your own post. Another reviewer decides on it.",
+    "actions": {
+      "publish": "Publish",
+      "limit": "Limit",
+      "reject": "Do not publish",
+      "remove": "Remove",
+      "warn": "Warn the user",
+      "suspend": "Pause sharing",
+      "suspendDays": "{days, plural, one {# day} other {# days}}",
+      "dismiss": "Dismiss reports",
+      "release": "Show again",
+      "keepHeld": "Keep hidden"
+    }
+  },
+  "verify": {
+    "button": "Mark as reviewed",
+    "title": "Check before marking",
+    "checks": {
+      "causeFitsSymptoms": "The cause fits the symptoms",
+      "stepsSafeComplete": "The steps are safe and complete",
+      "partsFit": "The parts fit the item",
+      "valuesSourced": "Values and specifications have a source"
+    },
+    "confirm": "Mark as reviewed",
+    "remove": "Remove the mark",
+    "badge": "Reviewed by an expert",
+    "badgeHelp": "A reviewer checked this exact version. It is still community experience, not manufacturer information.",
+    "removedOnEdit": "Editing removes the reviewed mark."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
index e1889e5..d32cf09 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
@@ -2,10 +2,11 @@ import { BookOpen, History, Pencil } from 'lucide-react';
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
-import { EmptyState, LinkButton, PageHeader } from '@/components/ui';
+import { EmptyState, LinkButton, Notice, PageHeader } from '@/components/ui';
 import { routing } from '@/i18n/routing';
 import { LessonReader } from '@/modules/academy/components/LessonReader';
 import { getLesson } from '@/modules/academy/service';
+import { isLessonHeld } from '@/modules/moderation/service';
 import { requirePageUser } from '@/server/auth';
 
 export const dynamic = 'force-dynamic';
@@ -24,16 +25,19 @@ export default async function AcademyLessonPage({ params }: LessonPageProps) {
   setRequestLocale(locale);
 
   const user = await requirePageUser({ locale });
-  const [t, tLevels, tEditor, lesson] = await Promise.all([
+  const [t, tLevels, tEditor, tModeration, lesson] = await Promise.all([
     getTranslations('academy.lesson'),
     getTranslations('academy.levels'),
     getTranslations('lessonEditor'),
+    getTranslations('moderation'),
     getLesson(slug, locale, user.id),
   ]);
 
   if (!lesson) {
     notFound();
   }
+  const held = await isLessonHeld(lesson.id);
+  const canReview = user.role === 'reviewer' || user.role === 'admin';
 
   const levelKey = String(lesson.course.level) as '1' | '2' | '3' | '4';
   const eyebrow = `${lesson.category.name[locale]} · ${tLevels('label', { level: lesson.course.level })} — ${tLevels(levelKey)}`;
@@ -69,7 +73,15 @@ export default async function AcademyLessonPage({ params }: LessonPageProps) {
         }
       />
 
-      {lesson.hasContent && lesson.content ? (
+      {held ? (
+        <Notice tone="info" data-testid="held-lesson-notice">
+          {tModeration(
+            canReview ? 'heldNotice.lessonReviewer' : 'heldNotice.lesson',
+          )}
+        </Notice>
+      ) : null}
+
+      {held && !canReview ? null : lesson.hasContent && lesson.content ? (
         <LessonReader lesson={lesson} locale={locale} isAdmin={user.role === 'admin'} />
       ) : (
         <EmptyState
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
index d7a2286..cdcbe93 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
@@ -11,6 +11,8 @@ import { AdminActions } from '@/modules/community/components/AdminActions';
 import { CommentSection } from '@/modules/community/components/CommentSection';
 import { PostActions } from '@/modules/community/components/PostActions';
 import { PostContent } from '@/modules/community/components/PostContent';
+import { AuthorModerationPanel } from '@/modules/moderation/components/AuthorModerationPanel';
+import { VerifyPostPanel } from '@/modules/moderation/components/VerifyPostPanel';
 import { getPostDetail } from '@/modules/community/service';
 import { requirePageUser } from '@/server/auth';
 
@@ -35,8 +37,12 @@ export default async function CommunityPostPage({ params }: PostPageProps) {
     throw error;
   }
 
-  const t = await getTranslations('community');
+  const [t, tModeration] = await Promise.all([
+    getTranslations('community'),
+    getTranslations('moderation'),
+  ]);
   const format = await getFormatter();
+  const statusKey = post.moderation?.status ?? post.status;
 
   return (
     <div className="flex flex-col gap-6" data-testid="community-post-page">
@@ -58,8 +64,10 @@ export default async function CommunityPostPage({ params }: PostPageProps) {
         </Link>
         <span dir="ltr">@{post.author.handle}</span>
         <Badge tone="primary">{t(`kinds.${post.kind}`)}</Badge>
-        {post.status !== 'published' ? (
-          <Badge tone="warning">{t(`status.${post.status}` as never)}</Badge>
+        {post.moderation || post.status !== 'published' ? (
+          <Badge tone={statusKey === 'published' ? 'success' : 'warning'}>
+            {tModeration(`status.${statusKey}` as never)}
+          </Badge>
         ) : null}
         <span>
           {format.dateTime(
@@ -69,18 +77,38 @@ export default async function CommunityPostPage({ params }: PostPageProps) {
         </span>
       </div>
 
-      {post.status === 'pending' && post.isOwner ? (
-        <Notice tone="info">
-          <span data-testid="pending-note">{t('status.pendingNote')}</span>
+      {post.status === 'limited' ? (
+        <Notice
+          tone="warning"
+          title={tModeration('limitedWarning.title')}
+          data-testid="limited-warning-banner"
+        >
+          {tModeration('limitedWarning.body')}
         </Notice>
       ) : null}
 
+      {post.isOwner && post.moderation ? (
+        <AuthorModerationPanel
+          postId={post.id}
+          kind={post.kind}
+          moderation={post.moderation}
+          initialTitle={post.title}
+          initialBody={post.body}
+          initialVideoDescription={post.videoDescription}
+          initialShare={post.share}
+        />
+      ) : null}
+
       <AdminActions
         postId={post.id}
         status={post.status}
         canModerate={post.canModerate}
       />
 
+      {post.canVerify ? (
+        <VerifyPostPanel postId={post.id} verified={Boolean(post.verified)} />
+      ) : null}
+
       <PostContent
         title={post.title}
         snapshot={post.share}
@@ -88,6 +116,7 @@ export default async function CommunityPostPage({ params }: PostPageProps) {
         media={post.media}
         videoDescription={post.videoDescription}
         body={post.body}
+        verified={Boolean(post.verified)}
       />
 
       {post.timeline.length > 0 &&
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
index 7eb7ff4..0511c62 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
@@ -10,10 +10,12 @@ import { listTopCategories } from '@/modules/categories/service';
 import { ActivityList } from '@/modules/community/components/ActivityList';
 import { CommunityFeedControls } from '@/modules/community/components/CommunityFeedControls';
 import { PostCardList } from '@/modules/community/components/PostCard';
+import { NoticesBox } from '@/modules/moderation/components/NoticesBox';
 import {
   getActivityCount,
   getFeed,
   listActivity,
+  listUserNotices,
   markActivitySeen,
 } from '@/modules/community/service';
 import type { FeedTab } from '@/modules/community/types';
@@ -52,10 +54,10 @@ export default async function CommunityPage({
   const query = await searchParams;
 
   const requestedTab = first(query.tab);
-  const allowedTabs: FeedTab[] =
-    user.role === 'admin'
-      ? ['newest', 'following', 'pending', 'activity']
-      : ['newest', 'following', 'activity'];
+  const canReview = user.role === 'reviewer' || user.role === 'admin';
+  const allowedTabs: FeedTab[] = canReview
+    ? ['newest', 'following', 'pending', 'activity']
+    : ['newest', 'following', 'activity'];
   const tab: FeedTab = (allowedTabs as string[]).includes(requestedTab)
     ? (requestedTab as FeedTab)
     : 'newest';
@@ -65,15 +67,17 @@ export default async function CommunityPage({
   const cursor = first(query.cursor);
 
   const t = await getTranslations('community');
-  const [categories, activityCount] = await Promise.all([
+  const tModeration = await getTranslations('moderation');
+  const [categories, activityCount, notices] = await Promise.all([
     listTopCategories(),
     getActivityCount(user.id),
+    listUserNotices(user.id),
   ]);
 
   const tabLabels: Array<{ id: FeedTab; label: string }> = [
     { id: 'newest', label: t('feed.tabs.newest') },
     { id: 'following', label: t('feed.tabs.following') },
-    ...(user.role === 'admin'
+    ...(canReview
       ? [{ id: 'pending' as const, label: t('feed.tabs.pending') }]
       : []),
     { id: 'activity', label: t('feed.tabs.activity') },
@@ -112,15 +116,34 @@ export default async function CommunityPage({
 
   return (
     <div className="flex flex-col gap-6" data-testid="community-feed-page">
+      <NoticesBox initialNotices={notices} />
       <PageHeader
         eyebrow={t('feed.eyebrow')}
         title={t('feed.title')}
         description={t('feed.description')}
         action={
-          <LinkButton href="/community/new" variant="action">
-            <Plus aria-hidden="true" className="h-4 w-4" />
-            <span>{t('feed.newPost')}</span>
-          </LinkButton>
+          <div className="flex flex-wrap items-center gap-2">
+            <LinkButton href="/community/new" variant="action">
+              <Plus aria-hidden="true" className="h-4 w-4" />
+              <span>{t('feed.newPost')}</span>
+            </LinkButton>
+            <LinkButton
+              href="/community/rules"
+              variant="secondary"
+              data-testid="community-rules-link"
+            >
+              {tModeration('rules.linkLabel')}
+            </LinkButton>
+            {canReview ? (
+              <LinkButton
+                href="/moderation"
+                variant="secondary"
+                data-testid="moderation-queue-link"
+              >
+                {tModeration('queue.openQueue')}
+              </LinkButton>
+            ) : null}
+          </div>
         }
       />
 
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx
new file mode 100644
index 0000000..f2537a2
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx
@@ -0,0 +1,73 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Notice, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { RulesAcceptButton } from '@/modules/moderation/components/RulesAcceptButton';
+import {
+  getCommunityPolicy,
+  getRulesAcceptance,
+} from '@/modules/moderation/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type RulesPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function CommunityRulesPage({ params }: RulesPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const [t, tCommunity, acceptance] = await Promise.all([
+    getTranslations('moderation'),
+    getTranslations('community'),
+    getRulesAcceptance(user.id),
+  ]);
+  const policy = getCommunityPolicy(pageLocale);
+
+  return (
+    <div
+      className="mx-auto flex w-full max-w-3xl flex-col gap-6"
+      data-testid="community-rules-page"
+    >
+      <PageHeader
+        title={policy.title}
+        description={policy.intro}
+        backHref="/community"
+        backLabel={tCommunity('feed.eyebrow')}
+      />
+      {acceptance.accepted ? (
+        <Notice tone="success" data-testid="rules-accepted">
+          {t('rules.accepted')}
+        </Notice>
+      ) : (
+        <RulesAcceptButton />
+      )}
+      <div className="flex flex-col gap-5">
+        {policy.sections.map((section) => (
+          <section
+            key={section.id}
+            className="flex flex-col gap-2 rounded-card border border-line bg-card p-4"
+            data-section-id={section.id}
+          >
+            <h2 className="text-lg font-semibold text-ink" dir="auto">
+              {section.heading}
+            </h2>
+            <ul className="flex list-disc flex-col gap-2 ps-5 text-base text-ink">
+              {section.points.map((point, index) => (
+                <li key={`${section.id}-${index}`} dir="auto">
+                  {point}
+                </li>
+              ))}
+            </ul>
+          </section>
+        ))}
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
index 210e8b8..35017f3 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
@@ -1,10 +1,11 @@
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
-import { PageHeader } from '@/components/ui';
+import { Notice, PageHeader } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { FixView } from '@/modules/fixes/components/FixView';
+import { getHeldFixSummary } from '@/modules/fixes/held';
 import { getFix } from '@/modules/fixes/service';
 import { requirePageUser } from '@/server/auth';
 
@@ -22,9 +23,29 @@ export default async function FixPage({ params }: FixPageProps) {
   setRequestLocale(locale);
   const pageLocale = locale as LocaleCode;
   await requirePageUser({ locale: pageLocale });
-  const t = await getTranslations('fixes.page');
+  const [t, tModeration] = await Promise.all([
+    getTranslations('fixes.page'),
+    getTranslations('moderation'),
+  ]);
   const fix = await getFix(id);
   if (!fix) {
+    const raw = await getHeldFixSummary(id);
+    if (raw) {
+      return (
+        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
+          <PageHeader
+            eyebrow={t('eyebrow')}
+            title={raw.faultKey}
+            description={raw.productType}
+            backHref="/home"
+            backLabel={t('back')}
+          />
+          <Notice tone="info" data-testid="held-fix-notice">
+            {tModeration('heldNotice.fix')}
+          </Notice>
+        </div>
+      );
+    }
     notFound();
   }
   const needLabel = t('needValue');
diff --git a/projects/sanad/product/src/app/[locale]/(app)/moderation/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/moderation/page.tsx
new file mode 100644
index 0000000..f14e05c
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/moderation/page.tsx
@@ -0,0 +1,46 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { ModerationQueueClient } from '@/modules/moderation/components/ModerationQueueClient';
+import { listModerationCases } from '@/modules/moderation/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ModerationPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function ModerationPage({ params }: ModerationPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') {
+    notFound();
+  }
+  const [t, tCommunity] = await Promise.all([
+    getTranslations('moderation'),
+    getTranslations('community'),
+  ]);
+  const initial = await listModerationCases(
+    { id: user.id, role: user.role, locale: pageLocale },
+    {},
+    {},
+  );
+  return (
+    <div className="flex flex-col gap-6" data-testid="moderation-page">
+      <PageHeader
+        title={t('queue.title')}
+        description={t('queue.description')}
+        backHref="/community"
+        backLabel={tCommunity('feed.eyebrow')}
+      />
+      <ModerationQueueClient initial={initial} viewerRole={user.role} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/admin/moderation/cases/[id]/decision/route.ts b/projects/sanad/product/src/app/api/admin/moderation/cases/[id]/decision/route.ts
new file mode 100644
index 0000000..ec8dba1
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/moderation/cases/[id]/decision/route.ts
@@ -0,0 +1,3 @@
+import { createAdminModerationDecisionPostRoute } from '@/modules/moderation/http';
+
+export const POST = createAdminModerationDecisionPostRoute();
diff --git a/projects/sanad/product/src/app/api/admin/moderation/cases/route.ts b/projects/sanad/product/src/app/api/admin/moderation/cases/route.ts
new file mode 100644
index 0000000..cc0d4e5
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/moderation/cases/route.ts
@@ -0,0 +1,4 @@
+import { createAdminModerationCasesGetRoute } from '@/modules/moderation/http';
+
+export const dynamic = 'force-dynamic';
+export const GET = createAdminModerationCasesGetRoute();
diff --git a/projects/sanad/product/src/app/api/admin/moderation/posts/[id]/verify/route.ts b/projects/sanad/product/src/app/api/admin/moderation/posts/[id]/verify/route.ts
new file mode 100644
index 0000000..9c50acc
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/moderation/posts/[id]/verify/route.ts
@@ -0,0 +1,7 @@
+import {
+  createAdminModerationVerifyDeleteRoute,
+  createAdminModerationVerifyPostRoute,
+} from '@/modules/moderation/http';
+
+export const POST = createAdminModerationVerifyPostRoute();
+export const DELETE = createAdminModerationVerifyDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/community/comments/[id]/route.ts b/projects/sanad/product/src/app/api/community/comments/[id]/route.ts
index b6f08bc..10eddec 100644
--- a/projects/sanad/product/src/app/api/community/comments/[id]/route.ts
+++ b/projects/sanad/product/src/app/api/community/comments/[id]/route.ts
@@ -1,3 +1,7 @@
-import { createCommunityCommentDeleteRoute } from '@/modules/community/http';
+import {
+  createCommunityCommentDeleteRoute,
+  createCommunityCommentPatchRoute,
+} from '@/modules/community/http';
 
 export const DELETE = createCommunityCommentDeleteRoute();
+export const PATCH = createCommunityCommentPatchRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/route.ts
index 8d28719..750da51 100644
--- a/projects/sanad/product/src/app/api/community/posts/[id]/route.ts
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/route.ts
@@ -1,7 +1,9 @@
 import {
   createCommunityPostDeleteRoute,
   createCommunityPostGetRoute,
+  createCommunityPostPatchRoute,
 } from '@/modules/community/http';
 
 export const GET = createCommunityPostGetRoute();
 export const DELETE = createCommunityPostDeleteRoute();
+export const PATCH = createCommunityPostPatchRoute();
diff --git a/projects/sanad/product/src/app/api/community/rules/accept/route.ts b/projects/sanad/product/src/app/api/community/rules/accept/route.ts
new file mode 100644
index 0000000..84878b5
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/rules/accept/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityRulesAcceptRoute } from '@/modules/moderation/http';
+
+export const POST = createCommunityRulesAcceptRoute();
diff --git a/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts b/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
index bd9189e..8f48595 100644
--- a/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
+++ b/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
@@ -2,6 +2,7 @@ import { NextResponse } from 'next/server';
 import { z } from 'zod';
 import { AppError } from '@/lib/errors';
 import { reportFix } from '@/modules/fixes/service';
+import { afterReport } from '@/modules/moderation/service';
 import { apiRoute } from '@/server/http';
 
 export const dynamic = 'force-dynamic';
@@ -23,6 +24,7 @@ export const POST = apiRoute(
       throw new AppError('not_found', 404);
     }
     const report = await reportFix(user.id, id, body ?? {});
+    await afterReport('fix', report.targetId, user.id);
     return NextResponse.json({ report }, { status: 201 });
   },
 );
diff --git a/projects/sanad/product/src/app/api/lessons/[id]/report/route.ts b/projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
index 3059da9..7ad7beb 100644
--- a/projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
+++ b/projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
@@ -2,6 +2,7 @@ import { NextResponse } from 'next/server';
 import { z } from 'zod';
 import { AppError } from '@/lib/errors';
 import { reportLesson } from '@/modules/academy/service';
+import { afterReport } from '@/modules/moderation/service';
 import { apiRoute } from '@/server/http';
 
 const lessonReportSchema = z
@@ -20,6 +21,7 @@ export const POST = apiRoute(
       throw new AppError('bad_request', 400);
     }
     const report = await reportLesson(user.id, lessonId, body ?? {});
+    await afterReport('lesson', report.targetId, user.id);
     return NextResponse.json({ report }, { status: 201 });
   },
 );
diff --git a/projects/sanad/product/src/app/api/moderation/notices/[id]/seen/route.ts b/projects/sanad/product/src/app/api/moderation/notices/[id]/seen/route.ts
new file mode 100644
index 0000000..4c35d49
--- /dev/null
+++ b/projects/sanad/product/src/app/api/moderation/notices/[id]/seen/route.ts
@@ -0,0 +1,3 @@
+import { createModerationNoticeSeenPostRoute } from '@/modules/moderation/http';
+
+export const POST = createModerationNoticeSeenPostRoute();
diff --git a/projects/sanad/product/src/app/api/moderation/requests/route.ts b/projects/sanad/product/src/app/api/moderation/requests/route.ts
new file mode 100644
index 0000000..8596840
--- /dev/null
+++ b/projects/sanad/product/src/app/api/moderation/requests/route.ts
@@ -0,0 +1,3 @@
+import { createModerationRequestPostRoute } from '@/modules/moderation/http';
+
+export const POST = createModerationRequestPostRoute();
diff --git a/projects/sanad/product/src/app/api/reports/route.ts b/projects/sanad/product/src/app/api/reports/route.ts
index d35e5b8..2e685b1 100644
--- a/projects/sanad/product/src/app/api/reports/route.ts
+++ b/projects/sanad/product/src/app/api/reports/route.ts
@@ -1,11 +1,9 @@
-import crypto from 'node:crypto';
 import { NextResponse } from 'next/server';
 import { z } from 'zod';
-import { getDb } from '@/db/client';
-import { reports } from '@/db/schema';
-import { AppError } from '@/lib/errors';
 import { reportLesson } from '@/modules/academy/service';
 import { reportContent } from '@/modules/community/service';
+import { reportFix } from '@/modules/fixes/service';
+import { afterReport } from '@/modules/moderation/service';
 import { apiRoute } from '@/server/http';
 
 const reportSchema = z
@@ -26,6 +24,7 @@ export const POST = apiRoute(
         reason: body.reason,
         details: body.details ?? body.note,
       });
+      await afterReport('lesson', report.targetId, user.id);
       return NextResponse.json({ report }, { status: 201 });
     }
     if (
@@ -39,35 +38,16 @@ export const POST = apiRoute(
         reason: body.reason,
         details: body.details ?? body.note,
       });
+      if (body.targetType !== 'profile') {
+        await afterReport(body.targetType, report.targetId, user.id);
+      }
       return NextResponse.json({ report }, { status: 201 });
     }
-    const db = await getDb();
-    const now = new Date();
-    const id = crypto.randomUUID();
-    const [inserted] = await db
-      .insert(reports)
-      .values({
-        id,
-        reporterId: user.id,
-        targetType: body.targetType,
-        targetId: body.targetId,
-        reason: body.reason?.trim() || 'other',
-        details: (body.details ?? body.note)?.trim() || null,
-        status: 'open',
-        createdAt: now,
-        updatedAt: now,
-      })
-      .returning();
-    if (!inserted) throw new AppError('internal', 500);
-    return NextResponse.json(
-      {
-        report: {
-          ...inserted,
-          createdAt: inserted.createdAt.toISOString(),
-          updatedAt: inserted.updatedAt.toISOString(),
-        },
-      },
-      { status: 201 },
-    );
+    const report = await reportFix(user.id, body.targetId, {
+      reason: body.reason,
+      details: body.details ?? body.note,
+    });
+    await afterReport('fix', report.targetId, user.id);
+    return NextResponse.json({ report }, { status: 201 });
   },
 );
diff --git a/projects/sanad/product/src/components/ui/notice.tsx b/projects/sanad/product/src/components/ui/notice.tsx
index f02c91d..d4c30cb 100644
--- a/projects/sanad/product/src/components/ui/notice.tsx
+++ b/projects/sanad/product/src/components/ui/notice.tsx
@@ -51,6 +51,7 @@ export type NoticeProps = {
   action?: ReactNode;
   live?: boolean;
   className?: string;
+  'data-testid'?: string;
 };
 
 export function Notice({
@@ -60,12 +61,14 @@ export function Notice({
   action,
   live = false,
   className,
+  'data-testid': dataTestId,
 }: NoticeProps) {
   const style = NOTICE_STYLES[tone];
 
   return (
     <div
       role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}
+      data-testid={dataTestId}
       className={cn(
         'flex items-start gap-3 rounded-card border border-s-4 p-4 text-start',
         style.container,
diff --git a/projects/sanad/product/src/db/schema/community.ts b/projects/sanad/product/src/db/schema/community.ts
index f0e96ad..a95df97 100644
--- a/projects/sanad/product/src/db/schema/community.ts
+++ b/projects/sanad/product/src/db/schema/community.ts
@@ -12,6 +12,7 @@ import {
 import { user } from './accounts';
 import { projects } from './projects';
 import { categories, uploads } from './shared';
+import type { ModerationReasonData } from './moderation';
 import type { LocaleCode, TrustLevel } from './types';
 
 export type ProfileVisibility = 'everyone' | 'followers' | 'nobody';
@@ -28,6 +29,11 @@ export const communityProfiles = pgTable('community_profiles', {
     .notNull()
     .default('everyone'),
   seenAt: timestamp('seen_at', { withTimezone: true }),
+  sharingSuspendedUntil: timestamp('sharing_suspended_until', {
+    withTimezone: true,
+  }),
+  rulesAcceptedAt: timestamp('rules_accepted_at', { withTimezone: true }),
+  rulesVersion: integer('rules_version'),
   createdAt: timestamp('created_at', { withTimezone: true })
     .notNull()
     .defaultNow(),
@@ -77,6 +83,15 @@ export const posts = pgTable(
     status: text('status').$type<PostStatus>().notNull().default('pending'),
     trust: text('trust').$type<TrustLevel>().notNull().default('community'),
     publishedAt: timestamp('published_at', { withTimezone: true }),
+    version: integer('version').notNull().default(1),
+    heldAt: timestamp('held_at', { withTimezone: true }),
+    moderationReason: jsonb('moderation_reason').$type<ModerationReasonData | null>(),
+    reviewRequestedAt: timestamp('review_requested_at', { withTimezone: true }),
+    verifiedAt: timestamp('verified_at', { withTimezone: true }),
+    verifiedBy: text('verified_by').references(() => user.id, {
+      onDelete: 'set null',
+    }),
+    verifiedHash: text('verified_hash'),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -90,6 +105,7 @@ export const posts = pgTable(
     index('posts_parent_post_id_idx').on(t.parentPostId),
     index('posts_category_slug_idx').on(t.categorySlug),
     index('posts_status_published_at_idx').on(t.status, t.publishedAt.desc()),
+    index('posts_held_at_idx').on(t.heldAt),
   ],
 );
 
@@ -114,6 +130,9 @@ export const comments = pgTable(
       .$type<CommentStatus>()
       .notNull()
       .default('published'),
+    version: integer('version').notNull().default(1),
+    moderationReason: jsonb('moderation_reason').$type<ModerationReasonData | null>(),
+    reviewRequestedAt: timestamp('review_requested_at', { withTimezone: true }),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -229,31 +248,15 @@ export const reports = pgTable(
       .notNull()
       .defaultNow(),
   },
-  (t) => [index('reports_reporter_id_idx').on(t.reporterId)],
-);
-
-export type ModerationSource = 'ai' | 'human';
-
-export type ModerationDecisionKind = 'approve' | 'limit' | 'reject' | 'remove';
-
-export const moderationDecisions = pgTable(
-  'moderation_decisions',
-  {
-    id: text('id').primaryKey(),
-    target: text('target').notNull(),
-    source: text('source').$type<ModerationSource>().notNull(),
-    decision: text('decision')
-      .$type<ModerationDecisionKind>()
-      .notNull(),
-    reasons: jsonb('reasons').$type<string[]>().notNull().default([]),
-    reviewerId: text('reviewer_id').references(() => user.id, {
-      onDelete: 'set null',
-    }),
-    createdAt: timestamp('created_at', { withTimezone: true })
-      .notNull()
-      .defaultNow(),
-  },
-  (t) => [index('moderation_decisions_reviewer_id_idx').on(t.reviewerId)],
+  (t) => [
+    index('reports_reporter_id_idx').on(t.reporterId),
+    uniqueIndex('reports_reporter_target_uidx').on(
+      t.reporterId,
+      t.targetType,
+      t.targetId,
+    ),
+    index('reports_target_idx').on(t.targetType, t.targetId),
+  ],
 );
 
 export type CommunityMediaRole = 'before' | 'after' | 'video' | 'poster';
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 29484f6..aa30fe8 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -108,7 +108,6 @@ export {
   communityPostMedia,
   communityProfiles,
   follows,
-  moderationDecisions,
   posts,
   reactions,
   reports,
@@ -117,8 +116,6 @@ export type {
   BookmarkTargetType,
   CommentStatus,
   CommunityMediaRole,
-  ModerationDecisionKind,
-  ModerationSource,
   PostAudience,
   PostKind,
   PostStatus,
@@ -128,6 +125,22 @@ export type {
   ReportTargetType,
 } from './community';
 
+export {
+  moderationCases,
+  moderationDecisions,
+  moderationNotices,
+} from './moderation';
+export type {
+  ModerationCaseOutcome,
+  ModerationCaseStatus,
+  ModerationCaseTargetType,
+  ModerationCaseTrigger,
+  ModerationDecisionKind,
+  ModerationNoticeKind,
+  ModerationReasonData,
+  ModerationSource,
+} from './moderation';
+
 export type {
   ExperienceLevel,
   LocaleCode,
diff --git a/projects/sanad/product/src/db/schema/moderation.ts b/projects/sanad/product/src/db/schema/moderation.ts
new file mode 100644
index 0000000..364adec
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/moderation.ts
@@ -0,0 +1,141 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import {
+  index,
+  integer,
+  jsonb,
+  pgTable,
+  text,
+  timestamp,
+  uniqueIndex,
+} from 'drizzle-orm/pg-core';
+import { user } from './accounts';
+
+export type ModerationReasonData = {
+  code: string;
+  quote?: string;
+  why?: string;
+  howToFix?: string;
+};
+
+export type ModerationSource = 'ai' | 'human';
+
+export type ModerationDecisionKind =
+  | 'approve'
+  | 'limit'
+  | 'reject'
+  | 'remove'
+  | 'hold'
+  | 'release'
+  | 'warn'
+  | 'suspend'
+  | 'dismiss'
+  | 'verify'
+  | 'unverify';
+
+export type ModerationCaseTargetType = 'post' | 'comment' | 'lesson' | 'fix';
+export type ModerationCaseStatus = 'checking' | 'waiting' | 'done';
+export type ModerationCaseTrigger =
+  | 'submitted'
+  | 'edited'
+  | 'reports'
+  | 'review_request';
+export type ModerationCaseOutcome =
+  | 'published'
+  | 'limited'
+  | 'rejected'
+  | 'removed'
+  | 'waiting';
+export type ModerationNoticeKind = 'warning' | 'suspension' | 'decision';
+
+export const moderationCases = pgTable(
+  'moderation_cases',
+  {
+    id: text('id').primaryKey(),
+    targetType: text('target_type')
+      .$type<ModerationCaseTargetType>()
+      .notNull(),
+    targetId: text('target_id').notNull(),
+    version: integer('version').notNull(),
+    authorId: text('author_id').references(() => user.id, {
+      onDelete: 'cascade',
+    }),
+    status: text('status')
+      .$type<ModerationCaseStatus>()
+      .notNull()
+      .default('checking'),
+    trigger: text('trigger').$type<ModerationCaseTrigger>().notNull(),
+    quick: jsonb('quick').$type<Record<string, unknown>>().notNull().default({}),
+    ai: jsonb('ai').$type<Record<string, unknown> | null>(),
+    aiError: text('ai_error'),
+    outcome: text('outcome').$type<ModerationCaseOutcome | null>(),
+    reason: jsonb('reason').$type<ModerationReasonData | null>(),
+    decidedBy: text('decided_by').references(() => user.id, {
+      onDelete: 'set null',
+    }),
+    decidedAt: timestamp('decided_at', { withTimezone: true }),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    uniqueIndex('moderation_cases_target_version_trigger_uidx').on(
+      t.targetType,
+      t.targetId,
+      t.version,
+      t.trigger,
+    ),
+    index('moderation_cases_status_created_at_idx').on(t.status, t.createdAt),
+    index('moderation_cases_author_id_idx').on(t.authorId),
+  ],
+);
+
+export const moderationDecisions = pgTable(
+  'moderation_decisions',
+  {
+    id: text('id').primaryKey(),
+    target: text('target').notNull(),
+    source: text('source').$type<ModerationSource>().notNull(),
+    decision: text('decision')
+      .$type<ModerationDecisionKind>()
+      .notNull(),
+    reasons: jsonb('reasons').$type<string[]>().notNull().default([]),
+    reviewerId: text('reviewer_id').references(() => user.id, {
+      onDelete: 'set null',
+    }),
+    caseId: text('case_id').references(() => moderationCases.id, {
+      onDelete: 'set null',
+    }),
+    targetType: text('target_type').$type<ModerationCaseTargetType>(),
+    targetId: text('target_id'),
+    note: text('note'),
+    until: timestamp('until', { withTimezone: true }),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('moderation_decisions_reviewer_id_idx').on(t.reviewerId)],
+);
+
+export const moderationNotices = pgTable(
+  'moderation_notices',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    kind: text('kind').$type<ModerationNoticeKind>().notNull(),
+    reason: text('reason').notNull(),
+    until: timestamp('until', { withTimezone: true }),
+    target: text('target'),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    seenAt: timestamp('seen_at', { withTimezone: true }),
+  },
+  (t) => [
+    index('moderation_notices_user_seen_idx').on(t.userId, t.seenAt),
+  ],
+);
diff --git a/projects/sanad/product/src/modules/academy/service-approval.ts b/projects/sanad/product/src/modules/academy/service-approval.ts
index 0e48926..aef0168 100644
--- a/projects/sanad/product/src/modules/academy/service-approval.ts
+++ b/projects/sanad/product/src/modules/academy/service-approval.ts
@@ -103,8 +103,13 @@ export async function reportLesson(
       createdAt: now,
       updatedAt: now,
     })
+    .onConflictDoNothing({
+      target: [reports.reporterId, reports.targetType, reports.targetId],
+    })
     .returning();
-  if (!inserted) throw new AppError('internal', 500);
+  if (!inserted) {
+    throw new AppError('conflict', 409, { detail: 'already_reported' });
+  }
   return {
     id: inserted.id,
     reporterId: inserted.reporterId,
diff --git a/projects/sanad/product/src/modules/assistant/context.ts b/projects/sanad/product/src/modules/assistant/context.ts
index 7d22b7f..9f976d7 100644
--- a/projects/sanad/product/src/modules/assistant/context.ts
+++ b/projects/sanad/product/src/modules/assistant/context.ts
@@ -50,6 +50,9 @@ import type {
 import { getRisk } from '@/modules/safety/service';
 import { maxRiskLevel } from '@/modules/safety/types';
 import type { RiskAssessment } from '@/modules/safety/types';
+import { findVerifiedCommunitySolutions } from '@/modules/community/similar-provider';
+import { VERIFIED_COMMUNITY_PROMPT_HEADER } from '@/modules/records/prompts';
+import type { SimilarProviderResult } from '@/modules/records/types';
 import { toUploadDto, toAiParts } from '@/modules/uploads/service';
 import type { Upload } from '@/modules/uploads/types';
 import { logEvent } from '@/server/log';
@@ -151,6 +154,7 @@ export type AssistantContext = {
   summary: string | null;
   recentMessages: AssistantMessageView[];
   passages: Passage[];
+  verifiedCommunity: SimilarProviderResult[];
   photos: AssistantContextPhotos;
   imageUploadIds: string[];
   allowedNumbers: AllowedNumber[];
@@ -855,6 +859,42 @@ export async function loadAssistantContext(
     farmDesignRow?.result ?? null,
   );
 
+  let verifiedCommunity: SimilarProviderResult[] = [];
+  try {
+    const communityQueryText = [
+      project.title,
+      project.goal ?? '',
+      question,
+      step?.title ?? '',
+    ]
+      .filter((part) => part.trim().length > 0)
+      .join('\n')
+      .slice(0, 5000);
+    if (communityQueryText.trim().length > 0) {
+      verifiedCommunity = await findVerifiedCommunitySolutions(
+        userId,
+        {
+          text: communityQueryText,
+          product: product
+            ? {
+                itemType: product.itemType,
+                manufacturer: product.manufacturer,
+                model: product.model,
+              }
+            : null,
+          categorySlug: project.categorySlug,
+        },
+        { db, limit: 3 },
+      );
+    }
+  } catch (error) {
+    logEvent('warn', 'assistant.verified_community_failed', {
+      projectId,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+    verifiedCommunity = [];
+  }
+
   const context: AssistantContext = {
     projectId: project.id,
     projectTitle: project.title,
@@ -885,6 +925,7 @@ export async function loadAssistantContext(
     summary,
     recentMessages,
     passages,
+    verifiedCommunity,
     photos: {
       newUploadIds: newImageIds,
       earlierStepPhotoId,
@@ -1231,6 +1272,34 @@ export function renderAssistantContextText(context: AssistantContext): string {
   ];
   push('11. Photos', clipText(photoLines.join('\n'), 1_500));
 
+  push(
+    `12. ${VERIFIED_COMMUNITY_PROMPT_HEADER}`,
+    clipText(
+      context.verifiedCommunity.length > 0
+        ? context.verifiedCommunity
+            .map((solution, index) =>
+              [
+                `[Solution ${index + 1}] id=${solution.id ?? '-'}`,
+                `title: ${solution.title ?? ''}`,
+                `problem: ${solution.fault ?? ''}`,
+                `cause: ${solution.cause ?? ''}`,
+                `solution: ${solution.solution ?? ''}`,
+                solution.parts && solution.parts.length > 0
+                  ? `parts: ${solution.parts.map((part) => [part.name, part.spec].filter(Boolean).join(' — ')).join('; ')}`
+                  : '',
+                solution.tools && solution.tools.length > 0
+                  ? `tools: ${solution.tools.map((tool) => [tool.name, tool.size].filter(Boolean).join(' — ')).join('; ')}`
+                  : '',
+              ]
+                .filter((line) => line.length > 0)
+                .join('\n'),
+            )
+            .join('\n\n')
+        : '(none)',
+      6_000,
+    ),
+  );
+
   const text = sections.join('\n\n');
   return clipText(text, ASSISTANT_MAX_CONTEXT_CHARS);
 }
diff --git a/projects/sanad/product/src/modules/community/comments.ts b/projects/sanad/product/src/modules/community/comments.ts
index 1078515..93e050a 100644
--- a/projects/sanad/product/src/modules/community/comments.ts
+++ b/projects/sanad/product/src/modules/community/comments.ts
@@ -11,8 +11,19 @@ import {
   visibleCommentsWhere,
 } from './feed';
 import { requireCommunityProfile } from './profile';
+import { runCommentSubmittedHooks } from './hooks';
 import { loadAuthorMap } from './view-helpers';
-import type { CommunityCommentView } from './types';
+import {
+  assertNotSuspended,
+  assertRulesAccepted,
+  recentTextsForUser,
+} from '@/modules/moderation/db';
+import { hasQuickHit, runQuickRules } from '@/modules/moderation/policy';
+import type {
+  AuthorModerationInfo,
+  CommunityCommentView,
+  ModerationReason,
+} from './types';
 import {
   COMMENT_RATE_LIMIT_KEY_PREFIX,
   COMMENTS_PER_DAY,
@@ -20,6 +31,31 @@ import {
 } from './types';
 import { rateLimit } from '@/server/rate-limit';
 
+function deriveCommentModeration(
+  row: typeof comments.$inferSelect,
+): AuthorModerationInfo {
+  const reason = (row.moderationReason ?? null) as ModerationReason | null;
+  let status: AuthorModerationInfo['status'];
+  if (row.status === 'pending') {
+    status = reason ? 'waiting' : 'checking';
+  } else if (row.status === 'hidden') {
+    status = reason && reason.code !== 'reports' ? 'rejected' : 'held';
+  } else if (row.status === 'removed') {
+    status = 'removed';
+  } else {
+    status = 'published';
+  }
+  const rejected =
+    row.status === 'hidden' && Boolean(reason) && reason?.code !== 'reports';
+  return {
+    status,
+    reason,
+    canEdit: row.status !== 'removed',
+    canRequestReview: rejected && row.reviewRequestedAt === null,
+    reviewRequested: row.reviewRequestedAt !== null,
+  };
+}
+
 export type CommentServiceOptions = { db?: Db; now?: Date };
 export type CommentInput = { body?: string; text?: string; parentCommentId?: string | null };
 
@@ -56,6 +92,8 @@ export async function listComments(
       createdAt: row.createdAt.toISOString(),
       canDelete: viewerId === row.userId || viewerId === postAuthorId,
       replies: [],
+      moderation:
+        viewerId === row.userId ? deriveCommentModeration(row) : null,
     });
   }
   for (const row of rows) {
@@ -81,6 +119,8 @@ export async function createComment(
   const db = await resolveCommunityDb(opts.db);
   const now = opts.now ?? new Date();
   const authorProfile = await requireCommunityProfile(userId, { db });
+  await assertNotSuspended(db, userId, now);
+  assertRulesAccepted(authorProfile);
 
   const [postRow] = await db
     .select()
@@ -147,6 +187,16 @@ export async function createComment(
     });
   }
 
+  const recentTexts = await recentTextsForUser(db, userId, now);
+  const quick = runQuickRules({
+    title: '',
+    text: trimmed,
+    locale: postRow.locale,
+    projectRisk: null,
+    recentTexts,
+  });
+  const status = hasQuickHit(quick) ? 'pending' : 'published';
+
   const id = crypto.randomUUID();
   const [inserted] = await db
     .insert(comments)
@@ -156,12 +206,13 @@ export async function createComment(
       userId,
       parentCommentId,
       body: trimmed,
-      status: 'published',
+      status,
       createdAt: now,
       updatedAt: now,
     })
     .returning();
   if (!inserted) throw new AppError('internal', 500);
+  await runCommentSubmittedHooks(inserted, db);
   return {
     id: inserted.id,
     postId: inserted.postId,
@@ -172,6 +223,7 @@ export async function createComment(
     createdAt: inserted.createdAt.toISOString(),
     canDelete: true,
     replies: [],
+    moderation: deriveCommentModeration(inserted),
   };
 }
 
diff --git a/projects/sanad/product/src/modules/community/components/CommentItem.tsx b/projects/sanad/product/src/modules/community/components/CommentItem.tsx
new file mode 100644
index 0000000..47ccdcb
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/components/CommentItem.tsx
@@ -0,0 +1,170 @@
+'use client';
+
+import type { FormEvent } from 'react';
+import { useTranslations } from 'next-intl';
+import { Button, Field, RichText, Textarea } from '@/components/ui';
+import { Link } from '@/i18n/navigation';
+import { CommentModerationControls } from '@/modules/moderation/components/CommentModerationControls';
+import type {
+  AuthorModerationInfo,
+  CommunityCommentView,
+} from '../types';
+
+export type CommentUpdate = {
+  id: string;
+  body?: string;
+  status?: string;
+  moderation?: AuthorModerationInfo | null;
+};
+
+export function CommentItem({
+  comment,
+  replyTo,
+  replyBody,
+  submitting,
+  onReplyToggle,
+  onReplyBodyChange,
+  onReplySubmit,
+  onCancelReply,
+  onDelete,
+  onUpdated,
+}: {
+  comment: CommunityCommentView;
+  replyTo: string | null;
+  replyBody: string;
+  submitting: boolean;
+  onReplyToggle: (id: string) => void;
+  onReplyBodyChange: (value: string) => void;
+  onReplySubmit: (event: FormEvent<HTMLFormElement>, id: string) => void;
+  onCancelReply: () => void;
+  onDelete: (id: string, parentId: string | null) => void;
+  onUpdated: (update: CommentUpdate) => void;
+}) {
+  const t = useTranslations('community');
+  const tUi = useTranslations('ui');
+  return (
+    <li
+      className="rounded-card border border-line bg-card p-4 text-start"
+      data-testid={`comment-${comment.id}`}
+    >
+      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
+        <Link
+          href={`/u/${comment.author.handle}`}
+          className="font-medium text-ink hover:text-primary"
+          dir="auto"
+        >
+          {comment.author.displayName || comment.author.handle}
+        </Link>
+        <span dir="ltr">@{comment.author.handle}</span>
+      </div>
+      <div className="mt-2 text-base text-ink" dir="auto" data-testid="comment-body">
+        <RichText text={comment.body} />
+      </div>
+      {comment.moderation ? (
+        <CommentModerationControls comment={comment} onUpdated={onUpdated} />
+      ) : null}
+      <div className="mt-2 flex flex-wrap gap-2">
+        <Button
+          type="button"
+          variant="quiet"
+          size="md"
+          onClick={() => onReplyToggle(comment.id)}
+          data-testid={`comment-reply-button-${comment.id}`}
+        >
+          {t('comments.reply')}
+        </Button>
+        {comment.canDelete ? (
+          <Button
+            type="button"
+            variant="quiet"
+            size="md"
+            onClick={() => onDelete(comment.id, comment.parentCommentId)}
+            data-testid={`comment-delete-button-${comment.id}`}
+          >
+            {t('comments.delete')}
+          </Button>
+        ) : null}
+      </div>
+
+      {replyTo === comment.id ? (
+        <form
+          onSubmit={(event) => onReplySubmit(event, comment.id)}
+          className="mt-3 flex flex-col gap-2"
+          data-testid={`reply-form-${comment.id}`}
+        >
+          <Field
+            label={t('comments.replyLabel', {
+              name: comment.author.displayName || comment.author.handle,
+            })}
+          >
+            <Textarea
+              name="reply"
+              dir="auto"
+              value={replyBody}
+              onChange={(event) => onReplyBodyChange(event.target.value)}
+              data-testid={`reply-input-${comment.id}`}
+            />
+          </Field>
+          <div className="flex flex-wrap gap-2">
+            <Button
+              type="submit"
+              variant="action"
+              loading={submitting}
+              data-testid={`reply-submit-${comment.id}`}
+            >
+              {t('comments.reply')}
+            </Button>
+            <Button type="button" variant="secondary" onClick={onCancelReply}>
+              {tUi('actions.cancel')}
+            </Button>
+          </div>
+        </form>
+      ) : null}
+
+      {comment.replies.length > 0 ? (
+        <ul className="mt-3 flex flex-col gap-2 ps-4">
+          {comment.replies.map((reply) => (
+            <li
+              key={reply.id}
+              className="rounded-control border border-line bg-page p-3 text-start"
+              data-testid={`comment-${reply.id}`}
+            >
+              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
+                <Link
+                  href={`/u/${reply.author.handle}`}
+                  className="font-medium text-ink hover:text-primary"
+                  dir="auto"
+                >
+                  {reply.author.displayName || reply.author.handle}
+                </Link>
+                <span dir="ltr">@{reply.author.handle}</span>
+              </div>
+              <div className="mt-1 text-base text-ink" dir="auto" data-testid="comment-body">
+                <RichText text={reply.body} />
+              </div>
+              {reply.moderation ? (
+                <CommentModerationControls
+                  comment={reply}
+                  onUpdated={onUpdated}
+                />
+              ) : null}
+              {reply.canDelete ? (
+                <div className="mt-2">
+                  <Button
+                    type="button"
+                    variant="quiet"
+                    size="md"
+                    onClick={() => onDelete(reply.id, comment.id)}
+                    data-testid={`comment-delete-button-${reply.id}`}
+                  >
+                    {t('comments.delete')}
+                  </Button>
+                </div>
+              ) : null}
+            </li>
+          ))}
+        </ul>
+      ) : null}
+    </li>
+  );
+}
diff --git a/projects/sanad/product/src/modules/community/components/CommentSection.tsx b/projects/sanad/product/src/modules/community/components/CommentSection.tsx
index 50d68e1..50788a4 100644
--- a/projects/sanad/product/src/modules/community/components/CommentSection.tsx
+++ b/projects/sanad/product/src/modules/community/components/CommentSection.tsx
@@ -2,19 +2,37 @@
 
 import { useState, type FormEvent } from 'react';
 import { useLocale, useTranslations } from 'next-intl';
-import {
-  Button,
-  Field,
-  Notice,
-  RichText,
-  Textarea,
-} from '@/components/ui';
-import { Link } from '@/i18n/navigation';
+import { Button, Field, Notice, Textarea } from '@/components/ui';
+import { RulesPrompt } from '@/modules/moderation/components/RulesPrompt';
+import { formatModerationDate } from '@/modules/moderation/format';
 import { readJsonSafe } from '../http-client';
 import type { CommunityCommentView } from '../types';
 import { MAX_COMMENT_CHARS } from '../types';
+import { CommentItem, type CommentUpdate } from './CommentItem';
 import { ProfileForm } from './ProfileForm';
 
+function applyCommentUpdate(
+  list: CommunityCommentView[],
+  update: CommentUpdate,
+): CommunityCommentView[] {
+  return list.map((comment) => {
+    const next: CommunityCommentView = {
+      ...comment,
+      ...(comment.id === update.id
+        ? {
+            ...(update.body !== undefined ? { body: update.body } : {}),
+            ...(update.status !== undefined ? { status: update.status } : {}),
+            ...(update.moderation !== undefined && update.moderation !== null
+              ? { moderation: update.moderation }
+              : {}),
+          }
+        : {}),
+      replies: applyCommentUpdate(comment.replies, update),
+    };
+    return next;
+  });
+}
+
 type PendingComment = {
   body: string;
   parentCommentId: string | null;
@@ -33,7 +51,7 @@ export function CommentSection({
 }) {
   const locale = useLocale();
   const t = useTranslations('community');
-  const tUi = useTranslations('ui');
+  const tAll = useTranslations();
   const [comments, setComments] = useState(initialComments);
   const [body, setBody] = useState('');
   const [replyTo, setReplyTo] = useState<string | null>(null);
@@ -43,12 +61,24 @@ export function CommentSection({
   const [submitting, setSubmitting] = useState(false);
   const [pending, setPending] = useState<PendingComment | null>(null);
   const [profileRequired, setProfileRequired] = useState(false);
+  const [rulesRequired, setRulesRequired] = useState(false);
 
   const errorText = (payload: ErrorPayload | null): string => {
     const code = payload?.error?.code;
     const detail = payload?.error?.details?.detail;
+    const details = payload?.error?.details as
+      | { detail?: string; until?: string }
+      | undefined;
     if (detail === 'comment_daily_limit') return t('limits.commentsPerDay');
     if (detail === 'blocked') return t('errors.blocked');
+    if (detail === 'sharing_suspended') {
+      return tAll('moderation.errors.sharingSuspended', {
+        until: formatModerationDate(locale, details?.until),
+      });
+    }
+    if (detail === 'rules_required') {
+      return tAll('moderation.errors.rulesRequired');
+    }
     if (code === 'rate_limited') return t('limits.rateLimited');
     if (code === 'forbidden') return t('errors.notAllowed');
     return payload?.error?.message ?? t('errors.generic');
@@ -102,6 +132,11 @@ export function CommentSection({
           setProfileRequired(true);
           return;
         }
+        if (payload?.error?.details?.detail === 'rules_required') {
+          setPending(input);
+          setRulesRequired(true);
+          return;
+        }
       }
       if (!response.ok) {
         const payload = await readJsonSafe<ErrorPayload>(response);
@@ -175,131 +210,6 @@ export function CommentSection({
     }
   };
 
-  const renderComment = (comment: CommunityCommentView) => (
-    <li
-      key={comment.id}
-      className="rounded-card border border-line bg-card p-4 text-start"
-      data-testid={`comment-${comment.id}`}
-    >
-      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
-        <Link
-          href={`/u/${comment.author.handle}`}
-          className="font-medium text-ink hover:text-primary"
-          dir="auto"
-        >
-          {comment.author.displayName || comment.author.handle}
-        </Link>
-        <span dir="ltr">@{comment.author.handle}</span>
-      </div>
-      <div className="mt-2 text-base text-ink" dir="auto" data-testid="comment-body">
-        <RichText text={comment.body} />
-      </div>
-      <div className="mt-2 flex flex-wrap gap-2">
-        <Button
-          type="button"
-          variant="quiet"
-          size="md"
-          onClick={() => {
-            setReplyTo(replyTo === comment.id ? null : comment.id);
-            setReplyBody('');
-          }}
-          data-testid={`comment-reply-button-${comment.id}`}
-        >
-          {t('comments.reply')}
-        </Button>
-        {comment.canDelete ? (
-          <Button
-            type="button"
-            variant="quiet"
-            size="md"
-            onClick={() => void deleteComment(comment.id, comment.parentCommentId)}
-            data-testid={`comment-delete-button-${comment.id}`}
-          >
-            {t('comments.delete')}
-          </Button>
-        ) : null}
-      </div>
-
-      {replyTo === comment.id ? (
-        <form
-          onSubmit={(event) => handleReplySubmit(event, comment.id)}
-          className="mt-3 flex flex-col gap-2"
-          data-testid={`reply-form-${comment.id}`}
-        >
-          <Field
-            label={t('comments.replyLabel', {
-              name: comment.author.displayName || comment.author.handle,
-            })}
-          >
-            <Textarea
-              name="reply"
-              dir="auto"
-              value={replyBody}
-              onChange={(event) => setReplyBody(event.target.value)}
-              data-testid={`reply-input-${comment.id}`}
-            />
-          </Field>
-          <div className="flex flex-wrap gap-2">
-            <Button
-              type="submit"
-              variant="action"
-              loading={submitting}
-              data-testid={`reply-submit-${comment.id}`}
-            >
-              {t('comments.reply')}
-            </Button>
-            <Button
-              type="button"
-              variant="secondary"
-              onClick={() => setReplyTo(null)}
-            >
-              {tUi('actions.cancel')}
-            </Button>
-          </div>
-        </form>
-      ) : null}
-
-      {comment.replies.length > 0 ? (
-        <ul className="mt-3 flex flex-col gap-2 ps-4">
-          {comment.replies.map((reply) => (
-            <li
-              key={reply.id}
-              className="rounded-control border border-line bg-page p-3 text-start"
-              data-testid={`comment-${reply.id}`}
-            >
-              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
-                <Link
-                  href={`/u/${reply.author.handle}`}
-                  className="font-medium text-ink hover:text-primary"
-                  dir="auto"
-                >
-                  {reply.author.displayName || reply.author.handle}
-                </Link>
-                <span dir="ltr">@{reply.author.handle}</span>
-              </div>
-              <div className="mt-1 text-base text-ink" dir="auto" data-testid="comment-body">
-                <RichText text={reply.body} />
-              </div>
-              {reply.canDelete ? (
-                <div className="mt-2">
-                  <Button
-                    type="button"
-                    variant="quiet"
-                    size="md"
-                    onClick={() => void deleteComment(reply.id, comment.id)}
-                    data-testid={`comment-delete-button-${reply.id}`}
-                  >
-                    {t('comments.delete')}
-                  </Button>
-                </div>
-              ) : null}
-            </li>
-          ))}
-        </ul>
-      ) : null}
-    </li>
-  );
-
   const mainCount = Array.from(body.trim()).length;
   const tooLong = mainCount > MAX_COMMENT_CHARS;
 
@@ -332,6 +242,20 @@ export function CommentSection({
           }}
         />
       ) : null}
+      {rulesRequired ? (
+        <RulesPrompt
+          onAccepted={() => {
+            setRulesRequired(false);
+            const action = pending;
+            setPending(null);
+            if (action) void submit(action);
+          }}
+          onCancel={() => {
+            setRulesRequired(false);
+            setPending(null);
+          }}
+        />
+      ) : null}
 
       <form onSubmit={handleSubmit} className="flex flex-col gap-2" data-testid="comment-form">
         <Field label={t('comments.label')}>
@@ -365,7 +289,26 @@ export function CommentSection({
         <p className="text-sm text-muted">{t('comments.empty')}</p>
       ) : (
         <ul className="flex flex-col gap-3" data-testid="comments-list">
-          {comments.map(renderComment)}
+          {comments.map((comment) => (
+            <CommentItem
+              key={comment.id}
+              comment={comment}
+              replyTo={replyTo}
+              replyBody={replyBody}
+              submitting={submitting}
+              onReplyToggle={(id) => {
+                setReplyTo(replyTo === id ? null : id);
+                setReplyBody('');
+              }}
+              onReplyBodyChange={setReplyBody}
+              onReplySubmit={handleReplySubmit}
+              onCancelReply={() => setReplyTo(null)}
+              onDelete={(id, parentId) => void deleteComment(id, parentId)}
+              onUpdated={(update) =>
+                setComments((current) => applyCommentUpdate(current, update))
+              }
+            />
+          ))}
         </ul>
       )}
     </section>
diff --git a/projects/sanad/product/src/modules/community/components/PostCard.tsx b/projects/sanad/product/src/modules/community/components/PostCard.tsx
index 4b5637d..3a7235d 100644
--- a/projects/sanad/product/src/modules/community/components/PostCard.tsx
+++ b/projects/sanad/product/src/modules/community/components/PostCard.tsx
@@ -11,16 +11,38 @@ export type PostCardProps = {
   locale: 'en' | 'ar';
 };
 
+const KNOWN_MODERATION_REASONS = new Set([
+  'dangerous_advice',
+  'wrong_technical',
+  'abuse',
+  'sexual',
+  'violence',
+  'spam',
+  'private_data',
+  'off_topic',
+  'illegal',
+  'professional_only',
+  'high_risk',
+  'contact_details',
+  'link',
+  'repeated',
+  'banned_words',
+  'ai_unavailable',
+  'reports',
+  'reviewer',
+]);
+
 export function PostCard({ post, locale }: PostCardProps) {
   const t = useTranslations('community');
+  const tAll = useTranslations();
   const format = useFormatter();
   const cover =
     post.media.find((item) => item.role === 'poster') ??
     post.media.find((item) => item.role === 'after') ??
     post.media.find((item) => item.role === 'before') ??
     post.media[0];
-  const visibleStatus =
-    post.status !== 'published' ? t(`status.${post.status}` as never) : null;
+  const statusKey =
+    post.authorStatus ?? (post.status !== 'published' ? post.status : null);
 
   return (
     <Card
@@ -33,7 +55,14 @@ export function PostCard({ post, locale }: PostCardProps) {
       <CardContent className="mt-0 flex flex-col gap-3">
         <div className="flex flex-wrap items-center gap-2">
           <Badge tone="primary">{t(`kinds.${post.kind}`)}</Badge>
-          {visibleStatus ? <Badge tone="warning">{visibleStatus}</Badge> : null}
+          {statusKey ? (
+            <Badge tone={statusKey === 'published' ? 'success' : 'warning'}>
+              {tAll(`moderation.status.${statusKey}` as never)}
+            </Badge>
+          ) : null}
+          {post.verified ? (
+            <Badge tone="success">{tAll('moderation.verify.badge')}</Badge>
+          ) : null}
           <span className="text-xs text-muted">
             {post.publishedAt ? (
               <time dateTime={post.publishedAt}>
@@ -47,6 +76,49 @@ export function PostCard({ post, locale }: PostCardProps) {
           </span>
         </div>
 
+        {post.status === 'limited' ? (
+          <div
+            className="rounded-control border border-warning/40 bg-warning-soft p-2 text-xs text-ink"
+            data-testid="limited-warning"
+          >
+            <p className="font-semibold">{tAll('moderation.limitedWarning.title')}</p>
+            <p dir="auto">{tAll('moderation.limitedWarning.body')}</p>
+          </div>
+        ) : null}
+
+        {post.moderation?.reason ? (
+          <div
+            className="rounded-control border border-line bg-page p-2 text-xs text-ink"
+            data-testid="post-card-moderation-reason"
+          >
+            <p className="font-semibold">
+              {tAll('moderation.author.reasonTitle')}:{' '}
+              {tAll(
+                `moderation.reasons.${
+                  KNOWN_MODERATION_REASONS.has(post.moderation.reason.code)
+                    ? post.moderation.reason.code
+                    : 'reviewer'
+                }` as never,
+              )}
+            </p>
+            {post.moderation.reason.quote ? (
+              <blockquote className="mt-1 border-s-2 border-line ps-2" dir="auto">
+                {post.moderation.reason.quote}
+              </blockquote>
+            ) : null}
+            {post.moderation.reason.why ? (
+              <p className="mt-1 text-muted" dir="auto">
+                {post.moderation.reason.why}
+              </p>
+            ) : null}
+            {post.moderation.reason.howToFix ? (
+              <p className="mt-1" dir="auto">
+                {post.moderation.reason.howToFix}
+              </p>
+            ) : null}
+          </div>
+        ) : null}
+
         <div className="flex gap-3">
           {cover ? (
             <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-control border border-line sm:block">
diff --git a/projects/sanad/product/src/modules/community/components/PostContent.tsx b/projects/sanad/product/src/modules/community/components/PostContent.tsx
index b720a4d..72ec548 100644
--- a/projects/sanad/product/src/modules/community/components/PostContent.tsx
+++ b/projects/sanad/product/src/modules/community/components/PostContent.tsx
@@ -1,8 +1,8 @@
 'use client';
 
 import { useTranslations } from 'next-intl';
-import { CheckCircle2 } from 'lucide-react';
-import { RichText, TrustBadge } from '@/components/ui';
+import { CheckCircle2, ShieldCheck } from 'lucide-react';
+import { Badge, RichText, TrustBadge } from '@/components/ui';
 import type {
   CommunityMediaView,
   PostSection,
@@ -18,6 +18,7 @@ export type PostContentProps = {
   media: readonly CommunityMediaView[];
   videoDescription?: string | null;
   body?: string;
+  verified?: boolean;
 };
 
 function outcomeKey(outcome: ShareOutcome) {
@@ -279,6 +280,7 @@ function sectionTitle(
 
 export function PostContent(props: PostContentProps) {
   const t = useTranslations('community');
+  const tAll = useTranslations();
   const { snapshot, sections } = props;
   return (
     <article className="flex flex-col gap-5" data-testid="community-post-content">
@@ -286,12 +288,28 @@ export function PostContent(props: PostContentProps) {
         <h1 className="break-words text-2xl font-semibold text-ink" dir="auto">
           <RichText text={props.title} className="text-2xl font-semibold text-ink" />
         </h1>
-        <div className="flex flex-wrap items-center gap-2">
-          <TrustBadge level="community" />
-          <span className="text-sm text-muted" data-testid="not-verified-label">
-            {t('post.notVerified')}
-          </span>
-        </div>
+        {props.verified ? (
+          <div className="flex flex-wrap items-center gap-2">
+            <span data-testid="verified-badge">
+              <Badge
+                tone="success"
+                icon={<ShieldCheck className="h-3.5 w-3.5" />}
+              >
+                {tAll('moderation.verify.badge')}
+              </Badge>
+            </span>
+            <span className="text-xs text-muted" data-testid="verified-badge-help">
+              {tAll('moderation.verify.badgeHelp')}
+            </span>
+          </div>
+        ) : (
+          <div className="flex flex-wrap items-center gap-2">
+            <TrustBadge level="community" />
+            <span className="text-sm text-muted" data-testid="not-verified-label">
+              {t('post.notVerified')}
+            </span>
+          </div>
+        )}
       </header>
 
       {sections.map((section) => {
diff --git a/projects/sanad/product/src/modules/community/components/ShareForm.tsx b/projects/sanad/product/src/modules/community/components/ShareForm.tsx
index 2166701..4e73277 100644
--- a/projects/sanad/product/src/modules/community/components/ShareForm.tsx
+++ b/projects/sanad/product/src/modules/community/components/ShareForm.tsx
@@ -3,6 +3,7 @@
 import { useMemo, useState, type FormEvent } from 'react';
 import { useLocale, useTranslations } from 'next-intl';
 import { Button, Notice } from '@/components/ui';
+import { RulesPrompt } from '@/modules/moderation/components/RulesPrompt';
 import { readJsonSafe } from '../http-client';
 import type {
   CommunityMediaView,
@@ -15,6 +16,7 @@ import { ShareFields } from './ShareFields';
 import { SharePreview } from './SharePreview';
 import { useSharePreview } from './useSharePreview';
 import {
+  mapShareError,
   previewSections,
   type ShareProjectOption,
   type SharePhotoOption,
@@ -45,6 +47,7 @@ export function ShareForm({
 }: ShareFormProps) {
   const locale = useLocale();
   const t = useTranslations('community');
+  const tModeration = useTranslations('moderation');
   const [kind, setKind] = useState<'project' | 'video' | 'tip' | 'progress'>(
     initialKind,
   );
@@ -64,6 +67,7 @@ export function ShareForm({
   const [submitting, setSubmitting] = useState(false);
   const [submitted, setSubmitted] = useState(false);
   const [profileRequired, setProfileRequired] = useState(false);
+  const [rulesRequired, setRulesRequired] = useState(false);
   const [savedProfile, setSavedProfile] = useState<CommunityProfileDto | null>(null);
   const [uploadedVideo, setUploadedVideo] = useState<{
     videoUploadId: string;
@@ -81,41 +85,13 @@ export function ShareForm({
     }
   };
 
-  const mapError = (payload: ApiError | null, fallback: string): string => {
-    const detail = payload?.error?.details?.detail;
-    switch (detail) {
-      case 'post_daily_limit':
-        return t('share.dailyLimit');
-      case 'photo_reminder_needed':
-        return t('share.photoReminderNeeded');
-      case 'audience_required':
-        return t('share.audienceNeeded');
-      case 'video_description_needed':
-        return t('share.video.descriptionNeeded');
-      case 'too_long':
-        return t('share.video.tooLong', { seconds: 60 });
-      case 'too_large':
-      case 'file_too_large':
-        return t('share.video.tooBig', { megabytes: 50 });
-      case 'wrong_type':
-        return t('share.video.wrongType');
-      case 'unknown_length':
-        return t('share.video.unknownLength');
-      case 'poster_needed':
-      case 'poster_invalid':
-        return t('share.video.posterNeeded');
-      case 'blocked':
-        return t('errors.blocked');
-      default:
-        if (payload?.error?.code === 'rate_limited') {
-          return t('limits.rateLimited');
-        }
-        if (payload?.error?.code === 'forbidden') {
-          return t('errors.notAllowed');
-        }
-        return payload?.error?.message ?? fallback;
-    }
-  };
+  const mapError = (payload: ApiError | null, fallback: string): string =>
+    mapShareError(payload, {
+      locale: locale === 'ar' ? 'ar' : 'en',
+      t: (key, values) => t(key as never, values as never),
+      tModeration: (key, values) => tModeration(key as never, values as never),
+      fallback,
+    });
 
   const uploadVideoIfNeeded = async (): Promise<{
     videoUploadId: string;
@@ -234,6 +210,13 @@ export function ShareForm({
         setProfileRequired(true);
         return;
       }
+      if (
+        response.status === 409 &&
+        payload?.error?.details?.detail === 'rules_required'
+      ) {
+        setRulesRequired(true);
+        return;
+      }
       if (!response.ok) {
         setError(mapError(payload, t('errors.generic')));
         return;
@@ -319,6 +302,15 @@ export function ShareForm({
           onCancel={() => setProfileRequired(false)}
         />
       ) : null}
+      {rulesRequired ? (
+        <RulesPrompt
+          onAccepted={() => {
+            setRulesRequired(false);
+            void submitPost();
+          }}
+          onCancel={() => setRulesRequired(false)}
+        />
+      ) : null}
       <form onSubmit={handleSubmit} className="flex flex-col gap-6" data-testid="share-form">
         <p className="text-base text-muted">{t('share.intro')}</p>
         {error ? (
diff --git a/projects/sanad/product/src/modules/community/components/share-form-utils.ts b/projects/sanad/product/src/modules/community/components/share-form-utils.ts
index eb2b515..f38e0db 100644
--- a/projects/sanad/product/src/modules/community/components/share-form-utils.ts
+++ b/projects/sanad/product/src/modules/community/components/share-form-utils.ts
@@ -1,9 +1,69 @@
+import { formatModerationDate } from '@/modules/moderation/format';
 import type {
   PostSection,
   ShareChoices,
   ShareSnapshot,
 } from '../types';
 
+type Translate = (key: string, values?: Record<string, string | number>) => string;
+
+export type ShareErrorPayload = {
+  error?: {
+    code?: string;
+    message?: string;
+    details?: { detail?: string; until?: string };
+  };
+};
+
+export function mapShareError(
+  payload: ShareErrorPayload | null,
+  opts: {
+    locale: 'en' | 'ar';
+    t: Translate;
+    tModeration: Translate;
+    fallback: string;
+  },
+): string {
+  const { locale, t, tModeration, fallback } = opts;
+  const detail = payload?.error?.details?.detail;
+  if (detail === 'sharing_suspended') {
+    return tModeration('errors.sharingSuspended', {
+      until: formatModerationDate(locale, payload?.error?.details?.until),
+    });
+  }
+  if (detail === 'rules_required') {
+    return tModeration('errors.rulesRequired');
+  }
+  switch (detail) {
+    case 'post_daily_limit':
+      return t('share.dailyLimit');
+    case 'photo_reminder_needed':
+      return t('share.photoReminderNeeded');
+    case 'audience_required':
+      return t('share.audienceNeeded');
+    case 'video_description_needed':
+      return t('share.video.descriptionNeeded');
+    case 'too_long':
+      return t('share.video.tooLong', { seconds: 60 });
+    case 'too_large':
+    case 'file_too_large':
+      return t('share.video.tooBig', { megabytes: 50 });
+    case 'wrong_type':
+      return t('share.video.wrongType');
+    case 'unknown_length':
+      return t('share.video.unknownLength');
+    case 'poster_needed':
+    case 'poster_invalid':
+      return t('share.video.posterNeeded');
+    case 'blocked':
+      return t('errors.blocked');
+    default:
+      if (payload?.error?.code === 'rate_limited') return t('limits.rateLimited');
+      if (payload?.error?.code === 'forbidden') return t('errors.notAllowed');
+      return payload?.error?.message ?? fallback;
+  }
+}
+
 export type ShareProjectOption = {
   id: string;
   title: string;
diff --git a/projects/sanad/product/src/modules/community/feed.ts b/projects/sanad/product/src/modules/community/feed.ts
index f313ac1..63db482 100644
--- a/projects/sanad/product/src/modules/community/feed.ts
+++ b/projects/sanad/product/src/modules/community/feed.ts
@@ -1,5 +1,5 @@
 import 'server-only';
-import { and, eq, or, sql, type SQL } from 'drizzle-orm';
+import { and, eq, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
 import { getDb, type Db } from '@/db/client';
 import {
   blocks,
@@ -24,6 +24,7 @@ export async function resolveCommunityDb(db?: Db): Promise<Db> {
 export type ViewablePost = {
   userId: string;
   status: PostStatus;
+  heldAt?: Date | string | null;
   audience?: PostAudience | null;
   authorVisibility?: ProfileVisibility | null;
   visibility?: ProfileVisibility | null;
@@ -48,7 +49,8 @@ export function visiblePostsWhere(viewerId: string): SQL | undefined {
     eq(posts.userId, viewerId),
     sql`exists (select 1 from user_profiles _viewer where _viewer.user_id = ${viewerId} and _viewer.role = 'admin')`,
     and(
-      eq(posts.status, 'published'),
+      inArray(posts.status, ['published', 'limited']),
+      isNull(posts.heldAt),
       sql`not exists (
         select 1 from blocks _viewer_block
         where (_viewer_block.blocker_id = ${viewerId} and _viewer_block.blocked_id = ${posts.userId})
@@ -79,13 +81,16 @@ export function visiblePostsWhere(viewerId: string): SQL | undefined {
 }
 
 export function visibleCommentsWhere(viewerId: string): SQL | undefined {
-  return and(
-    eq(comments.status, 'published'),
-    sql`not exists (
-      select 1 from blocks _comment_block
-      where (_comment_block.blocker_id = ${viewerId} and _comment_block.blocked_id = ${comments.userId})
-         or (_comment_block.blocker_id = ${comments.userId} and _comment_block.blocked_id = ${viewerId})
-    )`,
+  return or(
+    and(
+      eq(comments.status, 'published'),
+      sql`not exists (
+        select 1 from blocks _comment_block
+        where (_comment_block.blocker_id = ${viewerId} and _comment_block.blocked_id = ${comments.userId})
+           or (_comment_block.blocker_id = ${comments.userId} and _comment_block.blocked_id = ${viewerId})
+      )`,
+    ),
+    eq(comments.userId, viewerId),
   );
 }
 
@@ -116,7 +121,10 @@ export async function canView(
     return true;
   }
 
-  if (post.status !== 'published') {
+  if (post.heldAt !== null && post.heldAt !== undefined) {
+    return false;
+  }
+  if (post.status !== 'published' && post.status !== 'limited') {
     return false;
   }
 
diff --git a/projects/sanad/product/src/modules/community/hooks.ts b/projects/sanad/product/src/modules/community/hooks.ts
index 65c8069..98dbaf8 100644
--- a/projects/sanad/product/src/modules/community/hooks.ts
+++ b/projects/sanad/product/src/modules/community/hooks.ts
@@ -1,6 +1,6 @@
 import 'server-only';
 import type { Db } from '@/db/client';
-import type { posts } from '@/db/schema';
+import type { comments, posts } from '@/db/schema';
 import { logEvent } from '@/server/log';
 
 export type PostSubmittedHook = (
@@ -8,12 +8,29 @@ export type PostSubmittedHook = (
   context: { db: Db },
 ) => Promise<void> | void;
 
+export type CommentSubmittedHook = (
+  comment: typeof comments.$inferSelect,
+  context: { db: Db },
+) => Promise<void> | void;
+
 export const onPostSubmitted: PostSubmittedHook[] = [];
+export const onCommentSubmitted: CommentSubmittedHook[] = [];
+
+async function loadModerationRegistration(): Promise<void> {
+  try {
+    await import('@/modules/moderation/register');
+  } catch (error) {
+    logEvent('error', 'community.moderation_register_failed', {
+      message: error instanceof Error ? error.message : String(error),
+    });
+  }
+}
 
 export async function runPostSubmittedHooks(
   post: typeof posts.$inferSelect,
   db: Db,
 ): Promise<void> {
+  await loadModerationRegistration();
   for (const hook of onPostSubmitted) {
     try {
       await hook(post, { db });
@@ -25,3 +42,20 @@ export async function runPostSubmittedHooks(
     }
   }
 }
+
+export async function runCommentSubmittedHooks(
+  comment: typeof comments.$inferSelect,
+  db: Db,
+): Promise<void> {
+  await loadModerationRegistration();
+  for (const hook of onCommentSubmitted) {
+    try {
+      await hook(comment, { db });
+    } catch (error) {
+      logEvent('error', 'community.comment_submitted_hook_failed', {
+        commentId: comment.id,
+        message: error instanceof Error ? error.message : String(error),
+      });
+    }
+  }
+}
diff --git a/projects/sanad/product/src/modules/community/http-posts.ts b/projects/sanad/product/src/modules/community/http-posts.ts
index 0f0c35a..429e090 100644
--- a/projects/sanad/product/src/modules/community/http-posts.ts
+++ b/projects/sanad/product/src/modules/community/http-posts.ts
@@ -13,17 +13,23 @@ import {
   createPost,
   deleteComment,
   deletePost,
+  editComment,
+  editPost,
   getFeed,
   getPostDetail,
   markActivitySeen,
   previewShare,
-  publishPost,
   setReaction,
   uploadCommunityVideo,
 } from './service';
+import {
+  moderatePostDirect,
+} from '@/modules/moderation/service';
 import {
   commentBodySchema,
   createPostBodySchema,
+  editCommentBodySchema,
+  editPostBodySchema,
   feedQuerySchema,
   previewPostBodySchema,
   publishPostBodySchema,
@@ -155,22 +161,78 @@ export function createCommunityPostUnreactRoute(deps: CommunityRouteDeps = {}) {
 export function createCommunityPostPublishRoute(deps: CommunityRouteDeps = {}) {
   return apiRoute(
     {
-      auth: 'admin',
+      auth: 'reviewer',
       body: publishPostBodySchema,
       getSession: deps.getSession,
     },
     async ({ user, params, body }) => {
-      const post = await publishPost(
+      const post = await moderatePostDirect(
         { id: user.id, role: user.role },
         requireId(params),
         body.status,
-        { db: deps.db, now: deps.now },
+        { db: deps.db, now: deps.now, reason: body.reason },
       );
       return { post };
     },
   );
 }
 
+export function createCommunityPostPatchRoute(deps: CommunityRouteDeps = {}) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: editPostBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body }) => {
+      const postId = requireId(params);
+      await editPost(user.id, postId, body, {
+        db: deps.db,
+        now: deps.now,
+      });
+      const post = await getPostDetail(user.id, postId, {
+        db: deps.db,
+        role: user.role,
+      });
+      return { post };
+    },
+  );
+}
+
+export function createCommunityCommentPatchRoute(deps: CommunityRouteDeps = {}) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: editCommentBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body }) => {
+      const commentId = requireId(
+        params,
+        'commentId' in params ? 'commentId' : 'id',
+      );
+      const updated = await editComment(
+        user.id,
+        commentId,
+        { body: body.body },
+        { db: deps.db, now: deps.now },
+      );
+      return {
+        comment: {
+          id: updated.id,
+          postId: updated.postId,
+          parentCommentId: updated.parentCommentId,
+          body: updated.body,
+          status: updated.status,
+          version: updated.version,
+          createdAt: updated.createdAt.toISOString(),
+          updatedAt: updated.updatedAt.toISOString(),
+        },
+      };
+    },
+  );
+}
+
 export function createCommunityPostCommentsGetRoute(deps: CommunityRouteDeps = {}) {
   return apiRoute(
     { auth: 'user', getSession: deps.getSession },
diff --git a/projects/sanad/product/src/modules/community/http.ts b/projects/sanad/product/src/modules/community/http.ts
index 749d892..3590c47 100644
--- a/projects/sanad/product/src/modules/community/http.ts
+++ b/projects/sanad/product/src/modules/community/http.ts
@@ -11,9 +11,11 @@ export {
   createCommunityPostLikeRoute,
   createCommunityPostUnreactRoute,
   createCommunityPostPublishRoute,
+  createCommunityPostPatchRoute,
   createCommunityPostCommentsGetRoute,
   createCommunityPostCommentsPostRoute,
   createCommunityCommentDeleteRoute,
+  createCommunityCommentPatchRoute,
   createCommunityVideosPostRoute,
 } from './http-posts';
 export {
diff --git a/projects/sanad/product/src/modules/community/jobs.ts b/projects/sanad/product/src/modules/community/jobs.ts
index cb0ff5c..b0a5994 100644
--- a/projects/sanad/product/src/modules/community/jobs.ts
+++ b/projects/sanad/product/src/modules/community/jobs.ts
@@ -1 +1,5 @@
-export {};
+import { registerModerationJob } from '@/modules/moderation/job-support';
+
+registerModerationJob();
+
+export { registerModerationJob };
diff --git a/projects/sanad/product/src/modules/community/post-create.ts b/projects/sanad/product/src/modules/community/post-create.ts
index 93a4987..f5ed606 100644
--- a/projects/sanad/product/src/modules/community/post-create.ts
+++ b/projects/sanad/product/src/modules/community/post-create.ts
@@ -11,6 +11,7 @@ import {
 } from '@/db/schema';
 import { AppError, isAppError } from '@/lib/errors';
 import { deleteUpload } from '@/modules/uploads/service';
+import { assertNotSuspended, assertRulesAccepted } from '@/modules/moderation/db';
 import { getStorage, type Storage } from '@/server/storage';
 import { logEvent } from '@/server/log';
 import { rateLimit } from '@/server/rate-limit';
@@ -93,7 +94,9 @@ export async function createPost(
   const now = opts.now ?? new Date();
   const input = rawInput;
 
-  await requireCommunityProfile(userId, { db });
+  const profile = await requireCommunityProfile(userId, { db });
+  await assertNotSuspended(db, userId, now);
+  assertRulesAccepted(profile);
 
   const kind = input.kind as PostKind;
   if (!['project', 'video', 'tip', 'progress'].includes(kind)) {
diff --git a/projects/sanad/product/src/modules/community/post-extra.ts b/projects/sanad/product/src/modules/community/post-extra.ts
index d8aa7da..c3bb172 100644
--- a/projects/sanad/product/src/modules/community/post-extra.ts
+++ b/projects/sanad/product/src/modules/community/post-extra.ts
@@ -1,5 +1,5 @@
 import 'server-only';
-import { and, desc, eq } from 'drizzle-orm';
+import { and, desc, eq, inArray } from 'drizzle-orm';
 import type { Db } from '@/db/client';
 import { follows, posts } from '@/db/schema';
 import { resolveCommunityDb, visiblePostsWhere } from './feed';
@@ -12,13 +12,16 @@ export async function listProfilePosts(
   opts: { db?: Db; limit?: number } = {},
 ): Promise<CommunityPostCardView[]> {
   const db = await resolveCommunityDb(opts.db);
+  const ownView = viewerId === authorUserId;
   const rows = await db
     .select()
     .from(posts)
     .where(
       and(
         eq(posts.userId, authorUserId),
-        eq(posts.status, 'published'),
+        ...(ownView
+          ? []
+          : [inArray(posts.status, ['published', 'limited'])]),
         visiblePostsWhere(viewerId),
       ),
     )
diff --git a/projects/sanad/product/src/modules/community/post-read.ts b/projects/sanad/product/src/modules/community/post-read.ts
index 696bec4..c718206 100644
--- a/projects/sanad/product/src/modules/community/post-read.ts
+++ b/projects/sanad/product/src/modules/community/post-read.ts
@@ -14,6 +14,8 @@ import { listActivity } from './social';
 import { searchCommunityPostRows } from './search-provider';
 import {
   buildSections,
+  derivePostAuthorModeration,
+  isPostVerifiedRow,
   loadAuthorMap,
   loadMediaMap,
   loadPostCounts,
@@ -168,6 +170,7 @@ export async function getPostDetail(
     title: row.title,
     outcome: 'running' as const,
   };
+  const verified = isPostVerifiedRow(row);
   const detail: CommunityPostDetailView = {
     id: row.id,
     kind: row.kind,
@@ -177,7 +180,8 @@ export async function getPostDetail(
     categorySlug: row.categorySlug,
     locale: row.locale,
     status: row.status,
-    trust: row.trust,
+    trust:
+      verified ? row.trust : row.trust === 'expert' ? 'community' : row.trust,
     createdAt: row.createdAt.toISOString(),
     publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
     likeCount: counts.likeCount,
@@ -193,9 +197,21 @@ export async function getPostDetail(
     timeline: await loadTimeline(db, viewerId, row),
     comments,
     isOwner,
-    canModerate: isAdmin,
+    canModerate: (isAdmin || role === 'reviewer') && !isOwner,
````

Cut off after 3000 of 17938 lines. See the rest with: git show b316e0a
