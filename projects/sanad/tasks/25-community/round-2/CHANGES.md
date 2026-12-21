# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5f3c6bd`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0025_community.sql                     |  74 +++++
 projects/sanad/product/messages/ar/community.json                           | 259 +++++++++++++++++
 projects/sanad/product/messages/en/community.json                           | 259 +++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx       | 137 +++++++++
 projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx        | 119 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/community/page.tsx            | 207 ++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx                    |   4 +
 projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx                |  14 +-
 projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx           | 113 ++++++++
 projects/sanad/product/src/app/api/auth/[...all]/route.ts                   |   4 +-
 projects/sanad/product/src/app/api/bookmarks/route.ts                       |   9 +
 projects/sanad/product/src/app/api/community/activity/route.ts              |   3 +
 projects/sanad/product/src/app/api/community/blocks/route.ts                |   7 +
 projects/sanad/product/src/app/api/community/comments/[id]/route.ts         |   3 +
 projects/sanad/product/src/app/api/community/posts/[id]/comments/route.ts   |   7 +
 projects/sanad/product/src/app/api/community/posts/[id]/like/route.ts       |   7 +
 projects/sanad/product/src/app/api/community/posts/[id]/publish/route.ts    |   3 +
 projects/sanad/product/src/app/api/community/posts/[id]/react/route.ts      |   7 +
 projects/sanad/product/src/app/api/community/posts/[id]/route.ts            |   7 +
 projects/sanad/product/src/app/api/community/posts/preview/route.ts         |   3 +
 projects/sanad/product/src/app/api/community/posts/route.ts                 |   7 +
 projects/sanad/product/src/app/api/community/profile/route.ts               |   9 +
 projects/sanad/product/src/app/api/community/profiles/[handle]/route.ts     |   3 +
 projects/sanad/product/src/app/api/community/videos/route.ts                |   3 +
 projects/sanad/product/src/app/api/follows/route.ts                         |   7 +
 projects/sanad/product/src/app/api/reports/route.ts                         |  14 +
 projects/sanad/product/src/app/global-error.tsx                             |   4 +-
 projects/sanad/product/src/components/shell/AppShell.tsx                    |   9 +-
 projects/sanad/product/src/components/shell/BottomNav.tsx                   |  25 +-
 projects/sanad/product/src/components/shell/MoreSheet.tsx                   |  19 ++
 projects/sanad/product/src/components/shell/SideNav.tsx                     |  21 +-
 projects/sanad/product/src/components/ui/page-header.tsx                    |  10 +-
 projects/sanad/product/src/config/nav.ts                                    |   2 +-
 projects/sanad/product/src/db/schema/community.ts                           |  81 +++++-
 projects/sanad/product/src/db/schema/index.ts                               |   4 +
 projects/sanad/product/src/lib/hydraulics/pipes.ts                          |   2 +-
 projects/sanad/product/src/lib/units.ts                                     |   6 +-
 projects/sanad/product/src/modules/academy/service-practicals.ts            |   2 +-
 projects/sanad/product/src/modules/accounts/types.ts                        |   4 +-
 projects/sanad/product/src/modules/assistant/context.ts                     |   4 +-
 projects/sanad/product/src/modules/assistant/service.ts                     |   4 +-
 projects/sanad/product/src/modules/community/activity.ts                    | 172 ++++++++++++
 projects/sanad/product/src/modules/community/comments.ts                    | 206 ++++++++++++++
 projects/sanad/product/src/modules/community/components/ActivityList.tsx    |  68 +++++
 projects/sanad/product/src/modules/community/components/AdminActions.tsx    | 104 +++++++
 projects/sanad/product/src/modules/community/components/CommentSection.tsx  | 373 +++++++++++++++++++++++++
 .../product/src/modules/community/components/CommunityFeedControls.tsx      | 119 ++++++++
 projects/sanad/product/src/modules/community/components/PostActions.tsx     | 326 ++++++++++++++++++++++
 projects/sanad/product/src/modules/community/components/PostCard.tsx        | 121 ++++++++
 projects/sanad/product/src/modules/community/components/PostContent.tsx     | 324 ++++++++++++++++++++++
 projects/sanad/product/src/modules/community/components/ProfileActions.tsx  | 234 ++++++++++++++++
 projects/sanad/product/src/modules/community/components/ProfileForm.tsx     | 212 ++++++++++++++
 projects/sanad/product/src/modules/community/components/ReportDialog.tsx    | 117 ++++++++
 .../sanad/product/src/modules/community/components/SavedPostsSection.tsx    |  35 +++
 projects/sanad/product/src/modules/community/components/ShareFields.tsx     | 288 +++++++++++++++++++
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       | 399 +++++++++++++++++++++++++++
 projects/sanad/product/src/modules/community/components/SharePreview.tsx    |  51 ++++
 projects/sanad/product/src/modules/community/components/share-form-utils.ts |  57 ++++
 projects/sanad/product/src/modules/community/components/useSharePreview.ts  |  69 +++++
 projects/sanad/product/src/modules/community/feed.ts                        | 235 ++++++++++++++++
 projects/sanad/product/src/modules/community/follows.ts                     | 147 ++++++++++
 projects/sanad/product/src/modules/community/hooks.ts                       |  27 ++
 projects/sanad/product/src/modules/community/http-client.ts                 |   8 +
 projects/sanad/product/src/modules/community/http-posts.ts                  | 260 +++++++++++++++++
 projects/sanad/product/src/modules/community/http-social.ts                 | 255 +++++++++++++++++
 projects/sanad/product/src/modules/community/http-types.ts                  |  10 +
 projects/sanad/product/src/modules/community/http.ts                        |  32 +++
 projects/sanad/product/src/modules/community/post-admin.ts                  | 177 ++++++++++++
 projects/sanad/product/src/modules/community/post-create.ts                 | 339 +++++++++++++++++++++++
 projects/sanad/product/src/modules/community/post-extra.ts                  |  69 +++++
 projects/sanad/product/src/modules/community/post-helpers.ts                | 122 ++++++++
 projects/sanad/product/src/modules/community/post-read.ts                   | 372 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/community/profile.ts                     | 368 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/community/reactions.ts                   | 182 ++++++++++++
 projects/sanad/product/src/modules/community/reports.ts                     | 136 +++++++++
 projects/sanad/product/src/modules/community/schemas.ts                     | 152 ++++++++++
 projects/sanad/product/src/modules/community/search-provider.ts             | 174 +++++++++++-
 projects/sanad/product/src/modules/community/service.ts                     | 104 +++++++
 projects/sanad/product/src/modules/community/share-data.ts                  | 157 +++++++++++
 projects/sanad/product/src/modules/community/share.ts                       | 307 +++++++++++++++++++++
 projects/sanad/product/src/modules/community/social-common.ts               |  37 +++
 projects/sanad/product/src/modules/community/social.ts                      |  22 ++
 projects/sanad/product/src/modules/community/types.ts                       | 306 ++++++++++++++++++++
 projects/sanad/product/src/modules/community/upload-access.ts               |  34 +++
 projects/sanad/product/src/modules/community/user-data.ts                   | 134 ++++++++-
 projects/sanad/product/src/modules/community/video-duration.ts              | 340 +++++++++++++++++++++++
 projects/sanad/product/src/modules/community/video.ts                       | 108 ++++++++
 projects/sanad/product/src/modules/community/view-helpers.ts                | 310 +++++++++++++++++++++
 projects/sanad/product/src/modules/documents/service.ts                     |   4 +-
 projects/sanad/product/src/modules/examples/service.ts                      |   2 +-
 projects/sanad/product/src/modules/farm/design.ts                           |   4 +-
 projects/sanad/product/src/modules/fixes/adapt.ts                           |   4 +-
 projects/sanad/product/src/modules/fixes/service.ts                         |   4 +-
 projects/sanad/product/src/modules/guides/checks.ts                         |   4 +-
 projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx  |  36 ++-
 projects/sanad/product/src/modules/lesson-editor/service.ts                 |   2 +-
 projects/sanad/product/src/modules/records/export.ts                        |   4 +-
 projects/sanad/product/src/modules/regions/packs.ts                         |   8 +-
 projects/sanad/product/src/modules/safety/rules.ts                          |   4 +-
 projects/sanad/product/src/modules/safety/service.ts                        |   4 +-
 projects/sanad/product/src/modules/search/display.ts                        |   4 +-
 projects/sanad/product/src/modules/skills/practical-definitions.ts          |   2 +-
 projects/sanad/product/src/modules/skills/skills-copy.ts                    |   4 +-
 projects/sanad/product/src/modules/uploads/service.ts                       |  16 +-
 projects/sanad/product/src/server/http.ts                                   |   4 +-
 projects/sanad/product/tests/e2e/community-seed.ts                          | 120 ++++++++
 projects/sanad/product/tests/e2e/community.spec.ts                          | 415 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/skills-helpers.ts                          |  20 +-
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   9 +
 projects/sanad/product/tests/unit/community/account-delete.test.ts          | 200 ++++++++++++++
 projects/sanad/product/tests/unit/community/activity-badge.test.ts          | 108 ++++++++
 projects/sanad/product/tests/unit/community/helpers.ts                      | 434 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/community/interactions.test.ts            | 270 ++++++++++++++++++
 projects/sanad/product/tests/unit/community/routes-privacy.test.ts          | 406 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/community/search.test.ts                  | 117 ++++++++
 projects/sanad/product/tests/unit/community/share-privacy.test.ts           | 426 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/community/video-duration.test.ts          | 172 ++++++++++++
 projects/sanad/product/tests/unit/community/visibility.test.ts              | 247 +++++++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/senior/25-community/feed-search.test.ts   | 401 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/25-community/fix-1.test.ts         | 126 +++++++++
 projects/sanad/product/tests/unit/senior/25-community/helpers.ts            | 182 ++++++++++++
 .../sanad/product/tests/unit/senior/25-community/messages-and-nav.test.ts   | 149 ++++++++++
 .../sanad/product/tests/unit/senior/25-community/moderation-hooks.test.ts   | 150 ++++++++++
 .../sanad/product/tests/unit/senior/25-community/profile-social.test.ts     | 536 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/25-community/route-access.test.ts  | 230 ++++++++++++++++
 projects/sanad/product/tests/unit/senior/25-community/share-privacy.test.ts | 476 ++++++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/25-community/ui-post-content.test.ts    | 252 +++++++++++++++++
 .../sanad/product/tests/unit/senior/25-community/ui-profile-page.test.ts    | 302 ++++++++++++++++++++
 .../sanad/product/tests/unit/senior/25-community/ui-shell-digits.test.ts    |  93 +++++++
 projects/sanad/product/tests/unit/senior/25-community/video.test.ts         | 362 ++++++++++++++++++++++++
 132 files changed, 15920 insertions(+), 81 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/community.json b/projects/sanad/product/messages/ar/community.json
index b0db3ac..122c5bf 100644
--- a/projects/sanad/product/messages/ar/community.json
+++ b/projects/sanad/product/messages/ar/community.json
@@ -1,14 +1,14 @@
 {
   "feed": {
     "eyebrow": "المجتمع",
-    "title": "تعلّم من أشخاص يصلحون الأشياء",
-    "description": "شارك مشاريع منتهية أو جارية، ومقاطع فيديو قصيرة، ونصائح عملية. المنشورات من مستخدمين آخرين ولم تتحقّق منها سند.",
-    "newPost": "شارك شيئاً",
-    "searchLabel": "ابحث في المنشورات",
-    "searchPlaceholder": "ابحث في النصائح والمشاريع، مثل خرطوشة خلاط تسرّب",
+    "title": "تعلّم من تجارب الآخرين في الإصلاح",
+    "description": "مشاريع حقيقية وفيديوهات قصيرة ونصائح يشاركها الأعضاء؛ المنشورات من مستخدمين ولم يتحقّق منها سند.",
+    "newPost": "شارك شيئًا",
+    "searchLabel": "ابحث في المجتمع",
+    "searchPlaceholder": "مثال: فلتر تصريف غسالة Bosch E18، خرطوشة خلاط المطبخ",
     "tabs": {
       "newest": "الأحدث",
-      "following": "المتابَعون",
+      "following": "من أتابعهم",
       "pending": "بانتظار النشر",
       "activity": "النشاط"
     },
@@ -16,13 +16,13 @@
     "filterKind": "النوع",
     "allCategories": "كل المجالات",
     "allKinds": "كل الأنواع",
-    "empty": "لا توجد منشورات بعد. شارك أول ما أصلحته أو تعلّمته.",
-    "emptyFollowing": "تظهر هنا منشورات الأشخاص الذين تتابعهم. افتح منشوراً وتابع صاحبه لترى المزيد.",
-    "emptyPending": "لا شيء بانتظار النشر.",
-    "emptySearch": "لا يوجد منشور يطابق {query}",
+    "empty": "لا توجد منشورات بعد. شارك مشروعًا أو نصيحة مفيدة من عملك لتبدأ.",
+    "emptyFollowing": "لا يوجد شيء هنا بعد. افتح المنشورات من تبويب الأحدث وتابِع من تفيدك أعمالهم.",
+    "emptyPending": "لا يوجد ما ينتظر النشر.",
+    "emptySearch": "لم يطابق أي منشور «{query}».",
     "loadMore": "عرض المزيد",
-    "byline": "بقلم {name}",
-    "comments": "{count, plural, =0 {لا توجد تعليقات} one {تعليق واحد} two {تعليقان} few {# تعليقات} many {# تعليقاً} other {# تعليق}}"
+    "byline": "نشره {name}",
+    "comments": "{count, plural, =0 {لا توجد تعليقات} one {تعليق واحد} two {تعليقان} few {# تعليقات} many {# تعليقًا} other {# تعليق}}"
   },
   "kinds": {
     "project": "مشروع",
@@ -34,39 +34,39 @@
     "pending": "بانتظار النشر",
     "published": "منشور",
     "rejected": "غير منشور",
-    "removed": "محذوف",
-    "pendingNote": "يراجع أحد المشرفين المنشورات قبل أن يراها الآخرون."
+    "removed": "مُزال",
+    "pendingNote": "أنت وحدك من يرى هذا المنشور الآن. يراجع المسؤول المنشورات قبل نشرها للآخرين."
   },
   "audience": {
     "everyone": "الجميع",
     "followers": "المتابِعون",
     "nobody": "لا أحد",
-    "everyoneHelp": "كل من سجّل الدخول إلى سند هذا يستطيع رؤيته",
-    "followersHelp": "يراه فقط الأشخاص الذين يتابعونك",
-    "nobodyHelp": "أنت وحدك تراه"
+    "everyoneHelp": "يمكن لجميع المسجّلين في هذه النسخة من سند رؤيته.",
+    "followersHelp": "لا يراه إلا المتابِعون لك.",
+    "nobodyHelp": "أنت وحدك من يراه."
   },
   "post": {
     "notVerified": "لم يتحقّق منه سند",
-    "like": "أعجبني",
-    "unlike": "إلغاء الإعجاب",
-    "likes": "{count, plural, =0 {لا إعجابات بعد} one {إعجاب واحد} two {إعجابان} few {# إعجابات} many {# إعجاباً} other {# إعجاب}}",
-    "bookmark": "احفظ",
+    "like": "إعجاب",
+    "unlike": "أعجبني",
+    "likes": "{count, plural, =0 {لا توجد إعجابات بعد} one {إعجاب واحد} two {إعجابان} few {# إعجابات} many {# إعجابًا} other {# إعجاب}}",
+    "bookmark": "حفظ",
     "unbookmark": "محفوظ",
-    "follow": "تابع {name}",
-    "unfollow": "تتابعه (اضغط للإيقاف)",
-    "copyLink": "انسخ الرابط",
+    "follow": "متابعة {name}",
+    "unfollow": "تتابعه",
+    "copyLink": "نسخ الرابط",
     "linkCopied": "تم نسخ الرابط",
-    "linkNote": "يفتح الرابط فقط لمن سجّل الدخول إلى سند هذا ويستطيع رؤية المنشور.",
-    "report": "أبلغ",
-    "startSimilar": "ابدأ مشروعاً مثل هذا",
-    "startSimilarHelp": "يبدأ مشروع جديد بهذا العنوان والوصف، ولا تزال سند تتعرّف على القطعة وتجري فحوص السلامة.",
+    "linkNote": "لا يفتح هذا الرابط إلا لمن سجّلوا الدخول في هذه النسخة من سند ويُسمح لهم برؤية المنشور.",
+    "report": "إبلاغ",
+    "startSimilar": "ابدأ مشروعًا مشابهًا",
+    "startSimilarHelp": "يبدأ مشروعًا جديدًا بهذا الوصف، وسيظل سند يتعرّف على منتجك بدقة ويُجري فحوصات السلامة.",
     "addProgress": "أضف تحديث تقدّم",
     "timelineTitle": "من البداية إلى النهاية",
     "timelineStart": "البداية",
-    "delete": "احذف المنشور",
-    "deleteConfirm": "هل تحذف هذا المنشور؟ ستُحذف صوره وتعليقاته أيضاً.",
+    "delete": "حذف المنشور",
+    "deleteConfirm": "هل تريد حذف هذا المنشور؟ ستُحذف أيضًا صوره المنسوخة وجميع التعليقات عليه.",
     "deleted": "تم حذف المنشور",
-    "notFound": "المنشور غير موجود أو لا تستطيع رؤيته.",
+    "notFound": "هذا المنشور غير موجود أو لا يمكنك رؤيته.",
     "sections": {
       "result": "النتيجة",
       "description": "ما فعلته",
@@ -75,173 +75,173 @@
       "steps": "الخطوات",
       "tools": "الأدوات",
       "materials": "القطع والمواد",
-      "problems": "المشكلات وكيف حللتها",
+      "problems": "المشاكل وكيف حللتها",
       "notes": "ملاحظات",
-      "product": "القطعة",
+      "product": "المنتج",
       "facts": "قيم من الدليل",
       "video": "الفيديو"
     },
     "factLine": "{value} من الدليل، صفحة {page} من {pages}",
     "factLineNoPage": "{value} من الدليل",
-    "factSource": "{document}",
+    "factSource": "المصدر: {document}",
     "outcome": {
       "solved": "تم الحل",
-      "partly": "تم الحل جزئياً",
+      "partly": "حُلّ جزئيًا",
       "not_solved": "لم يُحل",
       "handed_to_professional": "سُلّم إلى مختص",
-      "running": "ما زال العمل جارياً"
+      "running": "ما زلت أعمل عليه"
     },
-    "videoDescriptionLabel": "ماذا يظهر في الفيديو (لمن لا يستطيع مشاهدته)"
+    "videoDescriptionLabel": "ما يظهر في الفيديو"
   },
   "admin": {
-    "title": "مشرف",
-    "publish": "انشر",
-    "reject": "لا تنشر",
-    "remove": "احذف",
+    "title": "المسؤول",
+    "publish": "نشر",
+    "reject": "عدم النشر",
+    "remove": "إزالة",
     "published": "تم النشر",
     "rejected": "لم يُنشر",
-    "removed": "تم الحذف"
+    "removed": "تمت الإزالة"
   },
   "comments": {
     "title": "التعليقات",
-    "label": "اكتب تعليقاً",
-    "placeholder": "ما مقاس الخرطوشة التي احتجتها، 35 أم 40 مم؟",
-    "submit": "علّق",
+    "label": "أضف تعليقًا",
+    "placeholder": "مثال: ما مقاس الخرطوشة التي ركّبتها للخلاط، 35 أم 40 ملم؟",
+    "submit": "تعليق",
     "reply": "ردّ",
-    "replyLabel": "ردّ على {name}",
-    "counter": "{count} من {max} حرفاً",
-    "tooLong": "يمكن أن يصل التعليق إلى {max} حرفاً.",
-    "empty": "لا توجد تعليقات بعد",
-    "linksNote": "تظهر الروابط في التعليقات كنص عادي.",
-    "delete": "احذف",
+    "replyLabel": "الردّ على {name}",
+    "counter": "{count} من {max} حرف",
+    "tooLong": "الحد الأقصى للتعليق هو {max} حرف. اختصر تعليقك وحاول مرة أخرى.",
+    "empty": "لا توجد تعليقات بعد.",
+    "linksNote": "تظهر الروابط كنص عادي فقط.",
+    "delete": "حذف",
     "deleted": "تم حذف التعليق"
   },
   "share": {
     "title": "شارك مع المجتمع",
-    "intro": "اختر بالضبط ما يراه الآخرون. تعرض المعاينة شكل منشورك، وينشر أحد المشرفين المنشورات قبل أن يراها غيرك.",
+    "intro": "أنت تختار كل تفصيل تريد مشاركته، وتعرض المعاينة بالضبط ما سيراه الآخرون. تبقى المنشورات الجديدة بانتظار موافقة المسؤول قبل نشرها.",
     "kindLabel": "ماذا تريد أن تشارك؟",
     "kindHelp": {
-      "project": "مشروع أنهيته أو ما زلت تعمل عليه",
-      "video": "فيديو قصير، حتى 60 ثانية",
-      "tip": "نصيحة قصيرة من عملك",
-      "progress": "تحديث لمشروع شاركته سابقاً"
+      "project": "مشروع أنهيته أو ما زلت تعمل عليه.",
+      "video": "فيديو قصير بمدة لا تتجاوز 60 ثانية.",
+      "tip": "نصيحة عملية قصيرة من تجربتك الخاصة.",
+      "progress": "تحديث لمشروع شاركته سابقًا."
     },
     "chooseProject": "أي مشروع؟",
-    "noProjects": "ليست لديك مشاريع بعد. ابدأ مشروعاً أولاً.",
-    "chooseEarlierPost": "أي منشور سابق يحدّثه هذا المنشور؟",
-    "noEarlierPosts": "ليست لديك منشورات مشاريع لتحديثها بعد.",
+    "noProjects": "ليس لديك مشاريع بعد. ابدأ مشروعًا أولًا ثم عد إلى هنا لمشاركته.",
+    "chooseEarlierPost": "أي منشور سابق يحدّثه هذا التحديث؟",
+    "noEarlierPosts": "ليس لديك منشورات مشاريع لتحديثها بعد. شارك مشروعًا أولًا.",
     "titleLabel": "العنوان",
-    "titleHelp": "عنوان قصير يفهمه الآخرون",
+    "titleHelp": "اكتب عنوانًا قصيرًا وواضحًا ليفهم الآخرون موضوع المنشور.",
     "tipLabel": "نصيحتك",
     "tipPlaceholder": "لفّ شريط التفلون مع اتجاه عقارب الساعة، أي باتجاه شدّ الوصلة، وإلا انفكّ عند التركيب.",
-    "updateLabel": "ما الذي تغيّر منذ المرة الماضية؟",
-    "fieldsTitle": "اختر ما تشاركه",
-    "fieldsHelp": "كل شيء متوقف حتى تشغّله، ما عدا العنوان والنتيجة.",
+    "updateLabel": "ما الجديد منذ آخر مرة؟",
+    "fieldsTitle": "اختر ما تريد مشاركته",
+    "fieldsHelp": "كل شيء مغلق افتراضيًا باستثناء العنوان والنتيجة. فعّل فقط ما تريد أن يراه الآخرون.",
     "fields": {
-      "result": "النتيجة (تُشارك دائماً)",
+      "result": "النتيجة (تُشارك دائمًا)",
       "description": "الوصف",
-      "beforePhotos": "صور قبل",
-      "afterPhotos": "صور بعد",
+      "beforePhotos": "صور قبل العمل",
+      "afterPhotos": "صور بعد العمل",
       "steps": "الخطوات",
       "tools": "الأدوات والمواد",
-      "problems": "المشكلات والحلول",
-      "notes": "ملاحظات",
-      "product": "اسم القطعة (الشركة والطراز)",
-      "facts": "قيم من الدليل (القيمة والصفحة وعنوان المستند فقط)"
+      "problems": "المشاكل والحلول",
+      "notes": "الملاحظات",
+      "product": "اسم المنتج (الشركة المصنّعة والطراز)",
+      "facts": "قيم من الدليل (القيمة والصفحة وعنوان الدليل فقط)"
     },
-    "neverSharedTitle": "لا يُشارك أبداً",
-    "neverShared": "لا تُشارك أبداً: الأرقام التسلسلية، وأرقام هيكل السيارة (VIN)، وموقعك، وملفاتك الأصلية، والأدلة، ومحادثاتك مع الخبير الذكي.",
-    "audienceTitle": "من يستطيع رؤيته؟",
-    "audienceHelp": "اختر واحداً؛ لا شيء محدد حتى تختار.",
-    "previewTitle": "المعاينة، بالضبط ما سيراه الآخرون",
-    "previewEmpty": "تظهر المعاينة هنا مع النتيجة وأي حقول تختارها.",
+    "neverSharedTitle": "لا يُشارك أبدًا",
+    "neverShared": "لا تُشارك أبدًا الأرقام التسلسلية، وأرقام هيكل السيارة (VIN)، وموقعك، وملفاتك الأصلية، والأدلة، ومحادثاتك مع الخبير الذكي.",
+    "audienceTitle": "من يمكنه رؤيته؟",
+    "audienceHelp": "اختر خيارًا واحدًا؛ لا يُحدّد أي خيار تلقائيًا قبل اختيارك.",
+    "previewTitle": "المعاينة — هذا بالضبط ما سيراه الآخرون",
+    "previewEmpty": "سيظهر العنوان والنتيجة فقط. فعّل أي تفاصيل أخرى أعلاه إذا أردت إضافتها.",
     "photoReminder": "راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.",
-    "photoReminderNeeded": "ضع علامة على فحص الصور قبل مشاركة الصور.",
-    "audienceNeeded": "اختر من يستطيع رؤيته.",
-    "submit": "أرسل للنشر",
-    "submitted": "تم الإرسال. يراه الآخرون عندما ينشره أحد المشرفين.",
-    "dailyLimit": "يمكنك مشاركة حتى 10 منشورات يومياً. حاول مرة أخرى غداً.",
+    "photoReminderNeeded": "ضع علامة على إقرار مراجعة الصور قبل مشاركة الصور للتأكد من عدم ظهور بيانات خاصة.",
+    "audienceNeeded": "اختر من يمكنه رؤية هذا المنشور قبل إرساله.",
+    "submit": "إرسال للنشر",
+    "submitted": "تم الإرسال للنشر. سيرى الآخرون منشورك بعد أن ينشره المسؤول.",
+    "dailyLimit": "وصلت إلى الحد اليومي البالغ 10 منشورات. حاول مرة أخرى غدًا.",
     "video": {
       "label": "ملف الفيديو",
-      "help": "MP4 أو WebM، حتى {seconds} ثانية و{megabytes} ميغابايت. لا يشغّل الصوت من تلقاء نفسه.",
-      "descriptionLabel": "ماذا يظهر في الفيديو",
-      "descriptionHelp": "مطلوب ليتمكن من لا يستطيع مشاهدة الفيديو من متابعته.",
-      "descriptionNeeded": "صِف ما يظهر في الفيديو.",
-      "tooLong": "يمكن أن يبلغ الفيديو {seconds} ثانية. اختصره وحاول مرة أخرى.",
-      "tooBig": "يمكن أن يبلغ الفيديو {megabytes} ميغابايت. اختر ملفاً أصغر وحاول مرة أخرى.",
-      "wrongType": "يمكن مشاركة فيديوهات MP4 أو WebM فقط.",
-      "unknownLength": "لم تستطع سند قراءة مدة الفيديو. احفظه مرة أخرى بصيغة MP4 وحاول مجدداً.",
-      "posterNeeded": "يحتاج الفيديو إلى صورة ثابتة. اختر الملف مرة أخرى."
+      "help": "بصيغة MP4 أو WebM، بمدة أقصاها {seconds} ثانية وحجم أقصاه {megabytes} ميجابايت. لا يعمل الصوت تلقائيًا أبدًا.",
+      "descriptionLabel": "ما يظهر في الفيديو",
+      "descriptionHelp": "مطلوب ليتمكّن من لا يستطيع مشاهدة الفيديو من متابعة عملك.",
+      "descriptionNeeded": "اكتب وصفًا لما يظهر في الفيديو ثم حاول الإرسال مرة أخرى.",
+      "tooLong": "الحد الأقصى لمدة الفيديو هو {seconds} ثانية. قصّ الفيديو ليصبح أقصر وحاول مرة أخرى.",
+      "tooBig": "الحد الأقصى لحجم الفيديو هو {megabytes} ميجابايت. اضغط الملف أو قصّه وحاول مرة أخرى.",
+      "wrongType": "يُقبل هنا فيديو بصيغة MP4 أو WebM فقط. حوّل الفيديو إلى إحدى هاتين الصيغتين وحاول مرة أخرى.",
+      "unknownLength": "تعذّر على سند قراءة مدة هذا الفيديو. أعد حفظه أو تصديره بصيغة MP4 وحاول مرة أخرى.",
+      "posterNeeded": "يحتاج الفيديو إلى صورة معاينة ثابتة. اختر ملف الفيديو مرة أخرى لإنشائها."
     }
   },
   "profileSetup": {
     "title": "ملفك في المجتمع",
-    "intro": "يظهر هذا الملف أول مرة تشارك فيها أو تعلّق أو تتابع شخصاً.",
+    "intro": "أنشئ ملفك في المجتمع مرة واحدة قبل أن تشارك أو تعلّق أو تتابع الآخرين.",
     "handleLabel": "المعرّف",
-    "handleHelp": "من 3 إلى 20 حرفاً: حروف إنجليزية صغيرة وأرقام وشرطات؛ يظهر كـ @{handle}",
-    "handleTaken": "هذا المعرّف مستخدم. اختر غيره.",
-    "handleReserved": "هذا المعرّف محجوز لسند. اختر غيره.",
-    "handleInvalid": "استخدم من 3 إلى 20 حرفاً إنجليزياً صغيراً أو رقماً أو شرطة مفردة، وابدأ وانتهِ بحرف أو رقم.",
+    "handleHelp": "استخدم من 3 إلى 20 حرفًا: أحرفًا إنجليزية صغيرة وأرقامًا وشرطات مفردة. يظهر هكذا: @{handle}.",
+    "handleTaken": "هذا المعرّف مستخدم بالفعل. اختر معرّفًا آخر وحاول مرة أخرى.",
+    "handleReserved": "هذا المعرّف محجوز لسند. اختر معرّفًا آخر وحاول مرة أخرى.",
+    "handleInvalid": "استخدم من 3 إلى 20 حرفًا من الأحرف الإنجليزية الصغيرة والأرقام والشرطات المفردة، بحيث يبدأ وينتهي بحرف أو رقم.",
     "displayNameLabel": "الاسم المعروض",
-    "displayNameHelp": "أي اسم تحبه؛ لا يلزم أن يكون اسمك الحقيقي.",
-    "bioLabel": "عنك (اختياري)",
-    "bioPlaceholder": "أهوى إصلاح السيارات العائلية القديمة وصنابير المطبخ في وقت فراغي.",
-    "visibilityLabel": "من يستطيع رؤية ملفك ومنشوراتك؟",
-    "privacyNote": "لا يظهر بريد حسابك ولا اسم حسابك للآخرين أبداً.",
-    "save": "احفظ الملف",
+    "displayNameHelp": "أي اسم تحب أن يظهر للآخرين؛ لا يشترط أن يكون اسمك الحقيقي.",
+    "bioLabel": "نبذة عنك (اختياري)",
+    "bioPlaceholder": "أعتني بصيانة سيارة العائلة، وأصلح أعطال السباكة والأجهزة المنزلية، وأهتم ببستان زيتون صغير.",
+    "visibilityLabel": "من يمكنه رؤية ملفك ومنشوراتك؟",
+    "privacyNote": "لا يظهر بريد حسابك الإلكتروني ولا اسم حسابك للآخرين أبدًا.",
+    "save": "حفظ الملف",
     "saved": "تم حفظ الملف"
   },
   "profile": {
     "handle": "@{handle}",
-    "followers": "{count, plural, =0 {لا متابعين} one {متابع واحد} two {متابعان} few {# متابعين} many {# متابعاً} other {# متابع}}",
+    "followers": "{count, plural, =0 {لا يوجد متابِعون} one {متابِع واحد} two {متابِعان} few {# متابِعين} many {# متابِعًا} other {# متابِع}}",
     "portfolioTitle": "المشاريع",
     "skillsTitle": "المهارات",
-    "noPosts": "لا توجد منشورات منشورة بعد",
-    "noSkills": "لا توجد مهارات عامة بعد",
-    "hidden": "هذا الملف غير مرئي لك",
-    "edit": "حرّر الملف",
-    "block": "احجب",
-    "unblock": "أزل الحجب",
-    "blockConfirm": "هل تحجب {name}؟ لن ترى منشورات بعضكما وتعليقاتها، وتنتهي المتابعة.",
-    "blocked": "تم حجب {name}",
-    "unblocked": "تم إزالة حجب {name}",
-    "followLimit": "يمكنك متابعة حتى 200 شخص."
+    "noPosts": "لم يُنشر أي منشور بعد.",
+    "noSkills": "لا توجد مهارات معروضة بعد.",
+    "hidden": "هذا الملف غير متاح لك.",
+    "edit": "تعديل الملف",
+    "block": "حظر",
+    "unblock": "إلغاء الحظر",
+    "blockConfirm": "هل تريد حظر {name}؟ لن يرى أيّ منكما منشورات الآخر أو تعليقاته، وستُزال المتابعة بينكما من الطرفين.",
+    "blocked": "تم حظر {name}.",
+    "unblocked": "تم إلغاء حظر {name}.",
+    "followLimit": "يمكنك متابعة ما يصل إلى 200 شخص. ألغِ متابعة أحدهم أولًا إذا أردت متابعة شخص آخر."
   },
   "report": {
-    "title": "أبلغ عن هذا",
-    "reasonLabel": "ما الخطأ؟",
+    "title": "الإبلاغ عن هذا المحتوى",
+    "reasonLabel": "ما المشكلة؟",
     "reasons": {
       "unsafe": "نصيحة غير آمنة",
-      "wrong": "معلومات خاطئة",
-      "privacy": "يعرض تفاصيل خاصة",
-      "rude": "وقاحة أو إيذاء",
-      "spam": "إعلان أو رسائل مزعجة",
-      "other": "شيء آخر"
+      "wrong": "معلومات غير صحيحة",
+      "privacy": "يعرض بيانات خاصة",
+      "rude": "مسيء أو جارح",
+      "spam": "إعلان أو محتوى مزعج",
+      "other": "سبب آخر"
     },
     "detailsLabel": "أخبرنا بالمزيد (اختياري)",
-    "submit": "أرسل البلاغ",
-    "sent": "شكراً. سيراجعه أحد المشرفين."
+    "submit": "إرسال البلاغ",
+    "sent": "شكرًا لك. أُرسل البلاغ وسيراجعه المسؤول."
   },
   "activity": {
     "title": "النشاط",
-    "empty": "لا جديد",
+    "empty": "لا يوجد جديد.",
     "newComment": "علّق {name} على {title}",
     "newReply": "ردّ {name} على تعليقك في {title}",
     "newFollower": "بدأ {name} بمتابعتك",
-    "badge": "{count, plural, =0 {لا جديد} one {جديد واحد} two {جديدان} few {# جديدة} many {# جديداً} other {# جديد}}"
+    "badge": "{count, plural, =0 {لا يوجد جديد} one {عنصر جديد} two {عنصران جديدان} few {# عناصر جديدة} many {# عنصرًا جديدًا} other {# عنصر جديد}}"
   },
   "limits": {
-    "commentsPerDay": "يمكنك كتابة حتى 60 تعليقاً يومياً. حاول مرة أخرى غداً.",
-    "rateLimited": "محاولات كثيرة. انتظر قليلاً وحاول مرة أخرى."
+    "commentsPerDay": "وصلت إلى الحد اليومي البالغ 60 تعليقًا. حاول مرة أخرى غدًا.",
+    "rateLimited": "محاولات كثيرة في وقت قصير. انتظر قليلًا ثم حاول مرة أخرى."
   },
   "errors": {
-    "generic": "حدث خطأ ما. حاول مرة أخرى.",
-    "notAllowed": "لا تستطيع فعل ذلك.",
-    "blocked": "لا تستطيع التفاعل مع هذا الشخص."
+    "generic": "حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل.",
+    "notAllowed": "ليس لديك صلاحية للقيام بهذا الإجراء. عُد للخلف أو تحقّق من تسجيل الدخول بالحساب الصحيح.",
+    "blocked": "لا يمكنك التفاعل مع هذا الشخص لوجود حظر بينكما. يمكنك إلغاء الحظر من ملفه الشخصي إذا كنت أنت من حظره."
   },
   "saved": {
     "postsTitle": "المنشورات المحفوظة",
-    "postsEmpty": "تظهر هنا المنشورات التي تحفظها"
+    "postsEmpty": "ستظهر هنا المنشورات التي تحفظها."
   },
   "home": {
     "title": "من المجتمع",
@@ -250,10 +250,10 @@
   "guidelines": {
     "title": "قبل أن تشارك",
     "items": {
-      "own": "شارك عملك وصورك أنت.",
-      "safety": "المنشور عن الغاز أو كهرباء الشبكة أو الفرامل أو المقود أو العمل على ارتفاع يجب أن يحتفظ بخطوات السلامة: افصل التيار، واعزل، وفتّح التهوية، واستخدم الحماية المناسبة. ولا تخبر أحداً بتخطّيها.",
-      "kind": "كن لطيفاً؛ فالناس يتعلّمون.",
-      "notVerified": "المنشورات من المستخدمين ولم تتحقّق منها سند. راجع القيم في دليلك."
+      "own": "شارك عملك الخاص والصور التي التقطتها بنفسك فقط.",
+      "safety": "عند الكتابة عن الغاز أو كهرباء الشبكة أو الفرامل أو المقود ونظام التوجيه أو العمل على ارتفاع، أبقِ خطوات السلامة كما هي: افصل التيار أو أغلق المصدر، واعزل الجزء، وأمّن التهوية، واستخدم الحماية المناسبة، ولا تدعُ أحدًا إلى تخطّيها.",
+      "kind": "كن محترمًا ومتعاونًا؛ الجميع هنا للتعلّم.",
+      "notVerified": "المنشورات من مستخدمين ولم يتحقّق منها سند. راجع القيم والمواصفات دائمًا في دليل منتجك."
     }
   }
 }
diff --git a/projects/sanad/product/messages/en/community.json b/projects/sanad/product/messages/en/community.json
index 7bc3e23..882dd9e 100644
--- a/projects/sanad/product/messages/en/community.json
+++ b/projects/sanad/product/messages/en/community.json
@@ -2,10 +2,10 @@
   "feed": {
     "eyebrow": "Community",
     "title": "Learn from people fixing things",
-    "description": "Share finished and running projects, short videos and practical tips. Posts come from other users and are not checked by Sanad.",
+    "description": "Real projects, short videos and tips shared by members; posts come from users and are not checked by Sanad.",
     "newPost": "Share something",
-    "searchLabel": "Search posts",
-    "searchPlaceholder": "Search tips and projects, like leaking mixer cartridge",
+    "searchLabel": "Search community",
+    "searchPlaceholder": "e.g. Bosch E18 drain filter, kitchen mixer cartridge",
     "tabs": {
       "newest": "Newest",
       "following": "Following",
@@ -16,10 +16,10 @@
     "filterKind": "Kind",
     "allCategories": "All fields",
     "allKinds": "All kinds",
-    "empty": "No posts yet. Share the first thing you fixed or learned.",
-    "emptyFollowing": "Posts from people you follow appear here. Open a post and follow its author to see more.",
-    "emptyPending": "Nothing is waiting to be published.",
-    "emptySearch": "No post matched {query}",
+    "empty": "No posts yet. Share a project or a useful tip from your own work to start.",
+    "emptyFollowing": "Nothing here yet. Open posts from the Newest tab and follow people whose work helps you.",
+    "emptyPending": "Nothing waiting to publish.",
+    "emptySearch": "No post matched “{query}”.",
     "loadMore": "Show more",
     "byline": "By {name}",
     "comments": "{count, plural, =0 {No comments} one {# comment} other {# comments}}"
@@ -35,15 +35,15 @@
     "published": "Published",
     "rejected": "Not published",
     "removed": "Removed",
-    "pendingNote": "An administrator checks posts before others can see them."
+    "pendingNote": "Only you can see this for now. An administrator checks posts before publishing them for others."
   },
   "audience": {
     "everyone": "Everyone",
     "followers": "Followers",
     "nobody": "Nobody",
-    "everyoneHelp": "Everyone signed in to this Sanad can see it",
-    "followersHelp": "Only people who follow you can see it",
-    "nobodyHelp": "Only you can see it"
+    "everyoneHelp": "Everyone signed in to this Sanad can see it.",
+    "followersHelp": "Only people who follow you can see it.",
+    "nobodyHelp": "Only you can see it."
   },
   "post": {
     "notVerified": "Not verified by Sanad",
@@ -53,20 +53,20 @@
     "bookmark": "Save",
     "unbookmark": "Saved",
     "follow": "Follow {name}",
-    "unfollow": "Following (tap to stop)",
+    "unfollow": "Following",
     "copyLink": "Copy link",
     "linkCopied": "Link copied",
-    "linkNote": "The link opens only for people signed in to this Sanad who may see the post.",
+    "linkNote": "This link opens only for people signed in to this Sanad who are allowed to see the post.",
     "report": "Report",
     "startSimilar": "Start a project like this",
-    "startSimilarHelp": "A new project starts with this title and description, and Sanad still identifies the item and runs its safety checks.",
+    "startSimilarHelp": "Starts a new project with this description. Sanad still identifies your exact item and runs its safety checks.",
     "addProgress": "Add a progress update",
     "timelineTitle": "From start to finish",
     "timelineStart": "Started",
     "delete": "Delete post",
-    "deleteConfirm": "Delete this post? Its photos and comments go too.",
+    "deleteConfirm": "Delete this post? Its copied photos and all comments on it will be removed too.",
     "deleted": "Post deleted",
-    "notFound": "The post does not exist or you cannot see it.",
+    "notFound": "This post does not exist or you cannot see it.",
     "sections": {
       "result": "Result",
       "description": "What I did",
@@ -83,7 +83,7 @@
     },
     "factLine": "{value} from the manual, page {page} of {pages}",
     "factLineNoPage": "{value} from the manual",
-    "factSource": "{document}",
+    "factSource": "Source: {document}",
     "outcome": {
       "solved": "Solved",
       "partly": "Partly solved",
@@ -91,7 +91,7 @@
       "handed_to_professional": "Handed to a professional",
       "running": "Still working on it"
     },
-    "videoDescriptionLabel": "What the video shows (for people who cannot watch it)"
+    "videoDescriptionLabel": "What the video shows"
   },
   "admin": {
     "title": "Administrator",
@@ -104,39 +104,39 @@
   },
   "comments": {
     "title": "Comments",
-    "label": "Write a comment",
-    "placeholder": "Which cartridge size did you need, 35 or 40 mm?",
+    "label": "Add a comment",
+    "placeholder": "e.g. Which cartridge size did your mixer take, 35 or 40 mm?",
     "submit": "Comment",
     "reply": "Reply",
     "replyLabel": "Reply to {name}",
     "counter": "{count} of {max} characters",
-    "tooLong": "Comments can be up to {max} characters.",
-    "empty": "No comments yet",
-    "linksNote": "Links in comments show as plain text.",
+    "tooLong": "Comments can be up to {max} characters. Shorten your comment and try again.",
+    "empty": "No comments yet.",
+    "linksNote": "Links show as plain text.",
     "delete": "Delete",
     "deleted": "Comment deleted"
   },
   "share": {
     "title": "Share with the community",
-    "intro": "Choose exactly what others can see. The preview shows what your post will look like, and an administrator publishes posts before other people can see them.",
+    "intro": "You choose every detail to share, and the preview shows exactly what others will see. New posts wait until an administrator publishes them.",
     "kindLabel": "What do you want to share?",
     "kindHelp": {
-      "project": "A project you finished or are working on",
-      "video": "A short video, up to 60 seconds",
-      "tip": "A short tip from your own work",
-      "progress": "An update to a project you shared before"
+      "project": "A project you finished or are still working on.",
+      "video": "A short video, up to 60 seconds.",
+      "tip": "A short practical tip from your own work.",
+      "progress": "An update to a project you shared earlier."
     },
     "chooseProject": "Which project?",
-    "noProjects": "You have no projects yet. Start a project first.",
+    "noProjects": "You have no projects yet. Start a project first, then come back here to share it.",
     "chooseEarlierPost": "Which earlier post does this update?",
-    "noEarlierPosts": "You have no project posts to update yet.",
+    "noEarlierPosts": "You have no project posts to update yet. Share a project first.",
     "titleLabel": "Title",
-    "titleHelp": "A short title others will understand",
+    "titleHelp": "Write a short, clear title so others know what this is about.",
     "tipLabel": "Your tip",
     "tipPlaceholder": "Wrap thread tape clockwise, the way the fitting tightens, or it unwinds when you screw it in.",
     "updateLabel": "What changed since last time?",
     "fieldsTitle": "Choose what to share",
-    "fieldsHelp": "Everything is off until you switch it on, except the title and the result.",
+    "fieldsHelp": "Everything starts switched off except the title and result. Turn on only what you want others to see.",
     "fields": {
       "result": "Result (always shared)",
       "description": "Description",
@@ -150,42 +150,42 @@
       "facts": "Values from the manual (value, page and document title only)"
     },
     "neverSharedTitle": "Never shared",
-    "neverShared": "Serial numbers, VINs (vehicle identification numbers), your location, your original files, manuals, and your conversations with the AI expert are never shared.",
+    "neverShared": "Serial numbers, VINs (vehicle identification numbers), your location, your original files, manuals and your conversations with the AI expert are never shared.",
     "audienceTitle": "Who can see it?",
-    "audienceHelp": "Choose one; nothing is selected until you choose.",
-    "previewTitle": "Preview, exactly what others will see",
-    "previewEmpty": "The preview appears here with the result and any fields you choose.",
+    "audienceHelp": "Choose one option. Nothing is selected until you pick.",
+    "previewTitle": "Preview — exactly what others will see",
+    "previewEmpty": "Only your title and result will appear. Switch on any other details above if you want to include them.",
     "photoReminder": "I checked my photos: no faces, number plates, addresses or documents can be read.",
-    "photoReminderNeeded": "Tick the photo check before sharing photos.",
-    "audienceNeeded": "Choose who can see it.",
+    "photoReminderNeeded": "Confirm the photo check before sharing photos so no private details appear.",
+    "audienceNeeded": "Choose who can see this post before sending it.",
     "submit": "Send for publishing",
-    "submitted": "Sent. Others can see it once an administrator publishes it.",
-    "dailyLimit": "You can share up to 10 posts a day. Try again tomorrow.",
+    "submitted": "Sent for publishing. Others will see your post once an administrator publishes it.",
+    "dailyLimit": "You have reached the daily limit of 10 posts. Try again tomorrow.",
     "video": {
       "label": "Video file",
-      "help": "MP4 or WebM, up to {seconds} seconds and {megabytes} MB. It never plays sound by itself.",
+      "help": "MP4 or WebM, up to {seconds} seconds and {megabytes} MB. Videos never play sound on their own.",
       "descriptionLabel": "What the video shows",
-      "descriptionHelp": "Needed so people who cannot watch it can follow.",
-      "descriptionNeeded": "Describe what the video shows.",
-      "tooLong": "Videos can be up to {seconds} seconds. Cut it shorter and try again.",
-      "tooBig": "Videos can be up to {megabytes} MB. Choose a smaller file and try again.",
-      "wrongType": "Only MP4 or WebM videos can be shared.",
-      "unknownLength": "Sanad could not read how long the video is. Save it again as MP4 and try again.",
-      "posterNeeded": "The video needs a still picture. Choose the file again."
+      "descriptionHelp": "Required so people who cannot watch the video can still follow your work.",
+      "descriptionNeeded": "Describe what the video shows, then try sending again.",
+      "tooLong": "Videos can be up to {seconds} seconds. Trim it shorter and try again.",
+      "tooBig": "Videos can be up to {megabytes} MB. Compress or trim the file and try again.",
+      "wrongType": "Only MP4 and WebM videos are accepted here. Convert the video to MP4 or WebM and try again.",
+      "unknownLength": "Sanad could not read how long this video is. Save or export it again as MP4 and try again.",
+      "posterNeeded": "This video needs a still preview picture. Pick the video file again so one can be created."
     }
   },
   "profileSetup": {
     "title": "Your community profile",
-    "intro": "This profile appears the first time you share, comment or follow someone.",
+    "intro": "Set up your community profile once before you share, comment or follow others.",
     "handleLabel": "Handle",
-    "handleHelp": "3 to 20 characters: small English letters, numbers and dashes; it shows as @{handle}",
-    "handleTaken": "That handle is taken. Choose another one.",
-    "handleReserved": "That handle is kept for Sanad. Choose another one.",
-    "handleInvalid": "Use 3 to 20 small English letters, numbers or single dashes, starting and ending with a letter or number.",
+    "handleHelp": "Use 3 to 20 characters: lowercase English letters, numbers and single dashes. It shows as @{handle}.",
+    "handleTaken": "That handle is already taken. Choose a different one and try again.",
+    "handleReserved": "That handle is reserved for Sanad. Pick another handle and try again.",
+    "handleInvalid": "Use 3 to 20 lowercase English letters, numbers or single dashes, starting and ending with a letter or number.",
     "displayNameLabel": "Display name",
-    "displayNameHelp": "Any name you like; it does not have to be your real name.",
+    "displayNameHelp": "Any name you want others to see. It does not have to be your real name.",
     "bioLabel": "About you (optional)",
-    "bioPlaceholder": "Hobby mechanic fixing old family cars and kitchen taps in my spare time.",
+    "bioPlaceholder": "I maintain our family car, fix home plumbing and appliances, and look after a small olive grove.",
     "visibilityLabel": "Who can see your profile and posts?",
     "privacyNote": "Your account email and account name are never shown to others.",
     "save": "Save profile",
@@ -196,16 +196,16 @@
     "followers": "{count, plural, =0 {No followers} one {# follower} other {# followers}}",
     "portfolioTitle": "Projects",
     "skillsTitle": "Skills",
-    "noPosts": "No published posts yet",
-    "noSkills": "No public skills yet",
-    "hidden": "This profile is not visible to you",
+    "noPosts": "No published posts yet.",
+    "noSkills": "No skills shown yet.",
+    "hidden": "This profile is not visible to you.",
     "edit": "Edit profile",
     "block": "Block",
     "unblock": "Unblock",
-    "blockConfirm": "Block {name}? You will not see each other's posts or comments, and follows end.",
-    "blocked": "{name} is blocked",
-    "unblocked": "{name} is unblocked",
-    "followLimit": "You can follow up to 200 people."
+    "blockConfirm": "Block {name}? Neither of you will see the other's posts or comments, and any follows between you will be removed.",
+    "blocked": "{name} is blocked.",
+    "unblocked": "{name} is unblocked.",
+    "followLimit": "You can follow up to 200 people. Unfollow someone first if you want to follow another person."
   },
   "report": {
     "title": "Report this",
@@ -220,28 +220,28 @@
     },
     "detailsLabel": "Tell us more (optional)",
     "submit": "Send report",
-    "sent": "Thanks. An administrator will look at it."
+    "sent": "Thanks. Your report was sent and an administrator will review it."
   },
   "activity": {
     "title": "Activity",
-    "empty": "Nothing new",
+    "empty": "Nothing new.",
     "newComment": "{name} commented on {title}",
     "newReply": "{name} replied to your comment on {title}",
     "newFollower": "{name} started following you",
-    "badge": "{count, plural, one {# new} other {# new}}"
+    "badge": "{count, plural, =0 {Nothing new} one {# new} other {# new}}"
   },
   "limits": {
-    "commentsPerDay": "You can write up to 60 comments a day. Try again tomorrow.",
-    "rateLimited": "Too many tries. Wait a little and try again."
+    "commentsPerDay": "You have reached the daily limit of 60 comments. Try again tomorrow.",
+    "rateLimited": "Too many attempts in a short time. Wait a little and try again."
   },
   "errors": {
-    "generic": "Something went wrong. Try again.",
-    "notAllowed": "You cannot do that.",
-    "blocked": "You cannot interact with this person."
+    "generic": "Something went wrong. Please try again in a moment.",
+    "notAllowed": "You do not have permission to do that. Go back or check that you are signed in to the right account.",
+    "blocked": "You cannot interact with this person because one of you has blocked the other. Unblock them from their profile if you blocked them."
   },
   "saved": {
     "postsTitle": "Saved posts",
-    "postsEmpty": "Posts you save appear here"
+    "postsEmpty": "Posts you save appear here."
   },
   "home": {
     "title": "From the community",
@@ -250,10 +250,10 @@
   "guidelines": {
     "title": "Before you share",
     "items": {
-      "own": "Share your own work and your own photos.",
-      "safety": "A post about gas, mains electricity, brakes, steering or work at height must keep its safety steps: switch off, isolate, ventilate, and use the right protection. Never tell anyone to skip them.",
-      "kind": "Be kind; people are learning.",
-      "notVerified": "Posts are from users and not checked by Sanad. Check values against your manual."
+      "own": "Share only your own work and photos you took yourself.",
+      "safety": "Posts about gas, mains electricity, brakes, steering or work at height must keep their safety steps (switch off, isolate, ventilate and use the right protection) and never tell anyone to skip them.",
+      "kind": "Be respectful and helpful; people here are learning.",
+      "notVerified": "Posts are from users and not checked by Sanad. Always check values and specifications against your own manual."
     }
   }
 }
diff --git a/projects/sanad/product/src/components/shell/BottomNav.tsx b/projects/sanad/product/src/components/shell/BottomNav.tsx
index ee323d2..a5af9a0 100644
--- a/projects/sanad/product/src/components/shell/BottomNav.tsx
+++ b/projects/sanad/product/src/components/shell/BottomNav.tsx
@@ -22,6 +22,7 @@ export function BottomNav({
 }: BottomNavProps) {
   const pathname = usePathname();
   const t = useTranslations('nav');
+  const tCommunity = useTranslations('community');
   const [moreOpen, setMoreOpen] = useState(false);
 
   if (items.length === 0) {
@@ -93,10 +94,16 @@ export function BottomNav({
                   <span
                     className="absolute -top-1 end-0 rounded-full bg-action px-1 text-[10px] font-semibold leading-4 text-on-solid"
                     data-testid="community-activity-badge-mobile"
+                    aria-hidden="true"
                   >
                     {communityActivityCount}
                   </span>
                 ) : null}
+                {communityActivityCount > 0 ? (
+                  <span className="sr-only">
+                    {tCommunity('activity.badge', { count: communityActivityCount })}
+                  </span>
+                ) : null}
               </span>
               <span className="max-w-full truncate leading-tight">
                 {t('more')}
diff --git a/projects/sanad/product/src/components/shell/MoreSheet.tsx b/projects/sanad/product/src/components/shell/MoreSheet.tsx
index beebc49..7fc0a26 100644
--- a/projects/sanad/product/src/components/shell/MoreSheet.tsx
+++ b/projects/sanad/product/src/components/shell/MoreSheet.tsx
@@ -56,14 +56,20 @@ export function MoreSheet({
                     {t(`items.${item.key}`)}
                   </span>
                   {item.key === 'community' && communityActivityCount > 0 ? (
-                    <span
-                      className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
-                      data-testid="community-activity-badge-more"
-                    >
-                      {tCommunity('activity.badge', {
-                        count: communityActivityCount,
-                      })}
-                    </span>
+                    <>
+                      <span
+                        aria-hidden="true"
+                        className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
+                        data-testid="community-activity-badge-more"
+                      >
+                        {communityActivityCount}
+                      </span>
+                      <span className="sr-only">
+                        {tCommunity('activity.badge', {
+                          count: communityActivityCount,
+                        })}
+                      </span>
+                    </>
                   ) : null}
                   <ChevronRight
                     aria-hidden="true"
diff --git a/projects/sanad/product/src/components/shell/SideNav.tsx b/projects/sanad/product/src/components/shell/SideNav.tsx
index 676b233..09926f9 100644
--- a/projects/sanad/product/src/components/shell/SideNav.tsx
+++ b/projects/sanad/product/src/components/shell/SideNav.tsx
@@ -146,14 +146,20 @@ export function SideNav({
                         {t(`items.${item.key}`)}
                       </span>
                       {item.key === 'community' && communityActivityCount > 0 ? (
-                        <span
-                          className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
-                          data-testid="community-activity-badge"
-                        >
-                          {tCommunity('activity.badge', {
-                            count: communityActivityCount,
-                          })}
-                        </span>
+                        <>
+                          <span
+                            aria-hidden="true"
+                            className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
+                            data-testid="community-activity-badge"
+                          >
+                            {communityActivityCount}
+                          </span>
+                          <span className="sr-only">
+                            {tCommunity('activity.badge', {
+                              count: communityActivityCount,
+                            })}
+                          </span>
+                        </>
                       ) : null}
                     </Link>
                   </li>
diff --git a/projects/sanad/product/src/modules/community/components/ShareForm.tsx b/projects/sanad/product/src/modules/community/components/ShareForm.tsx
index f8048cb..2166701 100644
--- a/projects/sanad/product/src/modules/community/components/ShareForm.tsx
+++ b/projects/sanad/product/src/modules/community/components/ShareForm.tsx
@@ -307,19 +307,8 @@ export function ShareForm({
   const showPreview = kind !== 'project' || previewSnapshot !== null;
 
   return (
-    <form onSubmit={handleSubmit} className="flex flex-col gap-6" data-testid="share-form">
-      <p className="text-base text-muted">{t('share.intro')}</p>
-
-      {error ? (
-        <Notice tone="danger" live>
-          <span data-testid="share-error">{error}</span>
-        </Notice>
-      ) : null}
-      {submitted ? (
-        <Notice tone="success" live>
-          <span data-testid="share-submitted">{t('share.submitted')}</span>
-        </Notice>
-      ) : null}
+    <>
+      {/* Kept outside the share form: browsers drop a nested form, so its button would submit this one. */}
       {profileRequired ? (
         <ProfileForm
           onSaved={(profile) => {
@@ -330,71 +319,81 @@ export function ShareForm({
           onCancel={() => setProfileRequired(false)}
         />
       ) : null}
-      {savedProfile ? (
-        <Notice tone="success" live>
-          {t('profileSetup.saved')}
-        </Notice>
-      ) : null}
-
-      <ShareFields
-        kind={kind}
-        projects={projects}
-        projectId={projectId}
-        parentPostId={parentPostId}
-        earlierPosts={earlierPosts}
-        title={title}
-        tip={tip}
-        update={update}
-        choices={choices}
-        audience={audience}
-        photoChecked={photoChecked}
-        videoDescription={videoDescription}
-        onKindChange={setKind}
-        onProjectChange={handleProjectChange}
-        onParentChange={setParentPostId}
-        onTitleChange={setTitle}
-        onTipChange={setTip}
-        onUpdateChange={setUpdate}
-        onChoiceChange={(key, checked) =>
-          setChoices((current) => ({ ...current, [key]: checked }))
-        }
-        onAudienceChange={setAudience}
-        onPhotoCheckedChange={setPhotoChecked}
-        onVideoFileChange={setVideoFile}
-        onPosterFileChange={setPosterFile}
-        onVideoDescriptionChange={setVideoDescription}
-      />
-
-      {showPreview ? (
-        <SharePreview
-          title={previewTitle}
-          snapshot={previewSnapshot}
-          sections={previewSectionsForKind}
-          media={kind === 'project' ? selectedPhotos : []}
-          videoDescription={kind === 'video' ? videoDescription : null}
-          error={kind === 'project' ? projectPreviewError : null}
+      <form onSubmit={handleSubmit} className="flex flex-col gap-6" data-testid="share-form">
+        <p className="text-base text-muted">{t('share.intro')}</p>
+        {error ? (
+          <Notice tone="danger" live>
+            <span data-testid="share-error">{error}</span>
+          </Notice>
+        ) : null}
+        {submitted ? (
+          <Notice tone="success" live>
+            <span data-testid="share-submitted">{t('share.submitted')}</span>
+          </Notice>
+        ) : null}
+        {savedProfile ? (
+          <Notice tone="success" live>
+            {t('profileSetup.saved')}
+          </Notice>
+        ) : null}
+        <ShareFields
+          kind={kind}
+          projects={projects}
+          projectId={projectId}
+          parentPostId={parentPostId}
+          earlierPosts={earlierPosts}
+          title={title}
+          tip={tip}
+          update={update}
+          choices={choices}
+          audience={audience}
+          photoChecked={photoChecked}
+          videoDescription={videoDescription}
+          onKindChange={setKind}
+          onProjectChange={handleProjectChange}
+          onParentChange={setParentPostId}
+          onTitleChange={setTitle}
+          onTipChange={setTip}
+          onUpdateChange={setUpdate}
+          onChoiceChange={(key, checked) =>
+            setChoices((current) => ({ ...current, [key]: checked }))
+          }
+          onAudienceChange={setAudience}
+          onPhotoCheckedChange={setPhotoChecked}
+          onVideoFileChange={setVideoFile}
+          onPosterFileChange={setPosterFile}
+          onVideoDescriptionChange={setVideoDescription}
         />
-      ) : (
-        <SharePreview
-          title={previewTitle}
-          snapshot={null}
-          sections={[]}
-          media={[]}
-          error={projectPreviewError}
-        />
-      )}
-
-      <div>
-        <Button
-          type="submit"
-          variant="action"
-          size="lg"
-          loading={submitting}
-          data-testid="share-submit-button"
-        >
-          {t('share.submit')}
-        </Button>
-      </div>
-    </form>
+        {showPreview ? (
+          <SharePreview
+            title={previewTitle}
+            snapshot={previewSnapshot}
+            sections={previewSectionsForKind}
+            media={kind === 'project' ? selectedPhotos : []}
+            videoDescription={kind === 'video' ? videoDescription : null}
+            error={kind === 'project' ? projectPreviewError : null}
+          />
+        ) : (
+          <SharePreview
+            title={previewTitle}
+            snapshot={null}
+            sections={[]}
+            media={[]}
+            error={projectPreviewError}
+          />
+        )}
+        <div>
+          <Button
+            type="submit"
+            variant="action"
+            size="lg"
+            loading={submitting}
+            data-testid="share-submit-button"
+          >
+            {t('share.submit')}
+          </Button>
+        </div>
+      </form>
+    </>
   );
 }
diff --git a/projects/sanad/product/tests/unit/community/activity-badge.test.ts b/projects/sanad/product/tests/unit/community/activity-badge.test.ts
new file mode 100644
index 0000000..9bb5a8b
--- /dev/null
+++ b/projects/sanad/product/tests/unit/community/activity-badge.test.ts
@@ -0,0 +1,108 @@
+import { createElement, type ComponentProps, type ReactNode } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { describe, expect, it, vi } from 'vitest';
+
+const state = vi.hoisted(() => ({ locale: 'ar' as 'en' | 'ar' }));
+
+vi.mock('next-intl', async () => {
+  const { IntlMessageFormat } = await import('intl-messageformat');
+  const fsModule = await import('node:fs');
+  const pathModule = await import('node:path');
+  const loadMessages = (): Record<string, unknown> => {
+    const dir = pathModule.join(process.cwd(), 'messages', state.locale);
+    const merged: Record<string, unknown> = {};
+    for (const name of fsModule.readdirSync(dir)) {
+      if (!name.endsWith('.json')) continue;
+      merged[name.slice(0, -5)] = JSON.parse(
+        fsModule.readFileSync(pathModule.join(dir, name), 'utf8'),
+      ) as Record<string, unknown>;
+    }
+    return merged;
+  };
+  return {
+    useLocale: () => state.locale,
+    useTranslations: (namespace?: string) => {
+      const all = loadMessages();
+      const root = namespace ? all[namespace] : all;
+      return (key: string, values?: Record<string, string | number>): string => {
+        let current: unknown = root;
+        for (const part of key.split('.')) {
+          current =
+            typeof current === 'object' && current !== null
+              ? (current as Record<string, unknown>)[part]
+              : undefined;
+        }
+        if (typeof current !== 'string') return key;
+        try {
+          return String(
+            new IntlMessageFormat(current, state.locale).format(values ?? {}),
+          );
+        } catch {
+          return current;
+        }
+      };
+    },
+    useFormatter: () => ({
+      dateTime: () => '21 Dec 2026',
+      number: (value: number) => String(value),
+    }),
+  };
+});
+
+vi.mock('@/i18n/navigation', async () => {
+  const React = await import('react');
+  return {
+    Link: function MockLink(
+      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
+    ) {
+      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
+      void _prefetch;
+      return React.createElement(
+        'a',
+        { href, ...rest } as unknown as ComponentProps<'a'>,
+        children,
+      );
+    },
+    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
+    usePathname: () => '/community',
+  };
+});
+
+import { BottomNav } from '@/components/shell/BottomNav';
+import { SideNav } from '@/components/shell/SideNav';
+import { getNavItems } from '@/config/nav';
+
+function badge(html: string, testId: string): string {
+  const match = new RegExp(
+    `<span[^>]*data-testid="${testId}"[^>]*>([\\s\\S]*?)</span>`,
+  ).exec(html);
+  return match?.[1] ?? '';
+}
+
+// Review fix (round 1): the Arabic dual form of activity.badge has no number ("جديدان"), so the badge
+// showed no count for two new items. The badge now shows the number and keeps the sentence for screen readers.
+describe('community activity badge shows the number in every language', () => {
+  for (const locale of ['en', 'ar'] as const) {
+    for (const count of [1, 2, 3, 11]) {
+      it(`shows ${count} in ${locale} on the side nav and the more sheet`, () => {
+        state.locale = locale;
+        const side = renderToStaticMarkup(
+          createElement(SideNav, {
+            brandName: 'Sanad',
+            items: getNavItems(),
+            activeKey: 'home',
+            communityActivityCount: count,
+          }),
+        );
+        const bottom = renderToStaticMarkup(
+          createElement(BottomNav, { items: getNavItems(), communityActivityCount: count }),
+        );
+        expect(badge(side, 'community-activity-badge')).toBe(String(count));
+        expect(badge(bottom, 'community-activity-badge-more')).toBe(String(count));
+        expect(badge(bottom, 'community-activity-badge-mobile')).toBe(String(count));
+        expect(side).toContain('class="sr-only"');
+        expect(side).toMatch(/aria-hidden="true"[^>]*data-testid="community-activity-badge"/);
+      });
+    }
+  }
+});
````
