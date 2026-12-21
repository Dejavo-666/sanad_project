# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `507f6d4`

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
 projects/sanad/product/src/components/shell/BottomNav.tsx                   |  18 +-
 projects/sanad/product/src/components/shell/MoreSheet.tsx                   |  13 +
 projects/sanad/product/src/components/shell/SideNav.tsx                     |  15 +-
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
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       | 400 +++++++++++++++++++++++++++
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
 131 files changed, 15794 insertions(+), 81 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0025_community.sql b/projects/sanad/product/db/migrations/0025_community.sql
new file mode 100644
index 0000000..9eee80a
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0025_community.sql
@@ -0,0 +1,74 @@
+-- Community sharing: profile visibility values, post snapshots/videos/progress,
+-- reply threads, post media copies, and user blocks.
+
+ALTER TABLE community_profiles
+  DROP CONSTRAINT IF EXISTS community_profiles_visibility_check;
+
+UPDATE community_profiles
+SET visibility = CASE
+  WHEN visibility = 'public' THEN 'everyone'
+  WHEN visibility = 'private' THEN 'nobody'
+  ELSE visibility
+END;
+
+ALTER TABLE community_profiles
+  ALTER COLUMN visibility SET DEFAULT 'everyone';
+
+ALTER TABLE community_profiles
+  ADD CONSTRAINT community_profiles_visibility_check
+  CHECK (visibility IN ('everyone', 'followers', 'nobody'));
+
+ALTER TABLE community_profiles
+  ADD COLUMN seen_at timestamptz;
+
+ALTER TABLE posts
+  DROP CONSTRAINT IF EXISTS posts_kind_check;
+
+UPDATE posts SET kind = 'tip' WHERE kind = 'question';
+
+ALTER TABLE posts
+  ADD CONSTRAINT posts_kind_check
+  CHECK (kind IN ('project', 'video', 'tip', 'progress'));
+
+ALTER TABLE posts
+  ADD COLUMN audience text NOT NULL DEFAULT 'everyone'
+    CHECK (audience IN ('everyone', 'followers')),
+  ADD COLUMN parent_post_id text REFERENCES posts(id) ON DELETE CASCADE,
+  ADD COLUMN share jsonb NOT NULL DEFAULT '{}'::jsonb,
+  ADD COLUMN video_description text;
+
+CREATE INDEX posts_parent_post_id_idx ON posts(parent_post_id);
+
+ALTER TABLE comments
+  ADD COLUMN parent_comment_id text REFERENCES comments(id) ON DELETE CASCADE;
+
+CREATE INDEX comments_parent_comment_id_idx ON comments(parent_comment_id);
+
+CREATE TABLE community_post_media (
+  id text PRIMARY KEY,
+  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
+  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
+  role text NOT NULL CHECK (role IN ('before', 'after', 'video', 'poster')),
+  position integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE UNIQUE INDEX community_post_media_post_upload_uidx
+  ON community_post_media(post_id, upload_id);
+CREATE INDEX community_post_media_upload_id_idx
+  ON community_post_media(upload_id);
+CREATE INDEX community_post_media_post_id_idx
+  ON community_post_media(post_id);
+
+CREATE TABLE blocks (
+  id text PRIMARY KEY,
+  blocker_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  blocked_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  CHECK (blocker_id <> blocked_id)
+);
+
+CREATE UNIQUE INDEX blocks_blocker_blocked_uidx
+  ON blocks(blocker_id, blocked_id);
+CREATE INDEX blocks_blocked_id_idx ON blocks(blocked_id);
+CREATE INDEX blocks_blocker_id_idx ON blocks(blocker_id);
diff --git a/projects/sanad/product/messages/ar/community.json b/projects/sanad/product/messages/ar/community.json
new file mode 100644
index 0000000..b0db3ac
--- /dev/null
+++ b/projects/sanad/product/messages/ar/community.json
@@ -0,0 +1,259 @@
+{
+  "feed": {
+    "eyebrow": "المجتمع",
+    "title": "تعلّم من أشخاص يصلحون الأشياء",
+    "description": "شارك مشاريع منتهية أو جارية، ومقاطع فيديو قصيرة، ونصائح عملية. المنشورات من مستخدمين آخرين ولم تتحقّق منها سند.",
+    "newPost": "شارك شيئاً",
+    "searchLabel": "ابحث في المنشورات",
+    "searchPlaceholder": "ابحث في النصائح والمشاريع، مثل خرطوشة خلاط تسرّب",
+    "tabs": {
+      "newest": "الأحدث",
+      "following": "المتابَعون",
+      "pending": "بانتظار النشر",
+      "activity": "النشاط"
+    },
+    "filterCategory": "المجال",
+    "filterKind": "النوع",
+    "allCategories": "كل المجالات",
+    "allKinds": "كل الأنواع",
+    "empty": "لا توجد منشورات بعد. شارك أول ما أصلحته أو تعلّمته.",
+    "emptyFollowing": "تظهر هنا منشورات الأشخاص الذين تتابعهم. افتح منشوراً وتابع صاحبه لترى المزيد.",
+    "emptyPending": "لا شيء بانتظار النشر.",
+    "emptySearch": "لا يوجد منشور يطابق {query}",
+    "loadMore": "عرض المزيد",
+    "byline": "بقلم {name}",
+    "comments": "{count, plural, =0 {لا توجد تعليقات} one {تعليق واحد} two {تعليقان} few {# تعليقات} many {# تعليقاً} other {# تعليق}}"
+  },
+  "kinds": {
+    "project": "مشروع",
+    "video": "فيديو قصير",
+    "tip": "نصيحة",
+    "progress": "تحديث تقدّم"
+  },
+  "status": {
+    "pending": "بانتظار النشر",
+    "published": "منشور",
+    "rejected": "غير منشور",
+    "removed": "محذوف",
+    "pendingNote": "يراجع أحد المشرفين المنشورات قبل أن يراها الآخرون."
+  },
+  "audience": {
+    "everyone": "الجميع",
+    "followers": "المتابِعون",
+    "nobody": "لا أحد",
+    "everyoneHelp": "كل من سجّل الدخول إلى سند هذا يستطيع رؤيته",
+    "followersHelp": "يراه فقط الأشخاص الذين يتابعونك",
+    "nobodyHelp": "أنت وحدك تراه"
+  },
+  "post": {
+    "notVerified": "لم يتحقّق منه سند",
+    "like": "أعجبني",
+    "unlike": "إلغاء الإعجاب",
+    "likes": "{count, plural, =0 {لا إعجابات بعد} one {إعجاب واحد} two {إعجابان} few {# إعجابات} many {# إعجاباً} other {# إعجاب}}",
+    "bookmark": "احفظ",
+    "unbookmark": "محفوظ",
+    "follow": "تابع {name}",
+    "unfollow": "تتابعه (اضغط للإيقاف)",
+    "copyLink": "انسخ الرابط",
+    "linkCopied": "تم نسخ الرابط",
+    "linkNote": "يفتح الرابط فقط لمن سجّل الدخول إلى سند هذا ويستطيع رؤية المنشور.",
+    "report": "أبلغ",
+    "startSimilar": "ابدأ مشروعاً مثل هذا",
+    "startSimilarHelp": "يبدأ مشروع جديد بهذا العنوان والوصف، ولا تزال سند تتعرّف على القطعة وتجري فحوص السلامة.",
+    "addProgress": "أضف تحديث تقدّم",
+    "timelineTitle": "من البداية إلى النهاية",
+    "timelineStart": "البداية",
+    "delete": "احذف المنشور",
+    "deleteConfirm": "هل تحذف هذا المنشور؟ ستُحذف صوره وتعليقاته أيضاً.",
+    "deleted": "تم حذف المنشور",
+    "notFound": "المنشور غير موجود أو لا تستطيع رؤيته.",
+    "sections": {
+      "result": "النتيجة",
+      "description": "ما فعلته",
+      "beforePhotos": "قبل",
+      "afterPhotos": "بعد",
+      "steps": "الخطوات",
+      "tools": "الأدوات",
+      "materials": "القطع والمواد",
+      "problems": "المشكلات وكيف حللتها",
+      "notes": "ملاحظات",
+      "product": "القطعة",
+      "facts": "قيم من الدليل",
+      "video": "الفيديو"
+    },
+    "factLine": "{value} من الدليل، صفحة {page} من {pages}",
+    "factLineNoPage": "{value} من الدليل",
+    "factSource": "{document}",
+    "outcome": {
+      "solved": "تم الحل",
+      "partly": "تم الحل جزئياً",
+      "not_solved": "لم يُحل",
+      "handed_to_professional": "سُلّم إلى مختص",
+      "running": "ما زال العمل جارياً"
+    },
+    "videoDescriptionLabel": "ماذا يظهر في الفيديو (لمن لا يستطيع مشاهدته)"
+  },
+  "admin": {
+    "title": "مشرف",
+    "publish": "انشر",
+    "reject": "لا تنشر",
+    "remove": "احذف",
+    "published": "تم النشر",
+    "rejected": "لم يُنشر",
+    "removed": "تم الحذف"
+  },
+  "comments": {
+    "title": "التعليقات",
+    "label": "اكتب تعليقاً",
+    "placeholder": "ما مقاس الخرطوشة التي احتجتها، 35 أم 40 مم؟",
+    "submit": "علّق",
+    "reply": "ردّ",
+    "replyLabel": "ردّ على {name}",
+    "counter": "{count} من {max} حرفاً",
+    "tooLong": "يمكن أن يصل التعليق إلى {max} حرفاً.",
+    "empty": "لا توجد تعليقات بعد",
+    "linksNote": "تظهر الروابط في التعليقات كنص عادي.",
+    "delete": "احذف",
+    "deleted": "تم حذف التعليق"
+  },
+  "share": {
+    "title": "شارك مع المجتمع",
+    "intro": "اختر بالضبط ما يراه الآخرون. تعرض المعاينة شكل منشورك، وينشر أحد المشرفين المنشورات قبل أن يراها غيرك.",
+    "kindLabel": "ماذا تريد أن تشارك؟",
+    "kindHelp": {
+      "project": "مشروع أنهيته أو ما زلت تعمل عليه",
+      "video": "فيديو قصير، حتى 60 ثانية",
+      "tip": "نصيحة قصيرة من عملك",
+      "progress": "تحديث لمشروع شاركته سابقاً"
+    },
+    "chooseProject": "أي مشروع؟",
+    "noProjects": "ليست لديك مشاريع بعد. ابدأ مشروعاً أولاً.",
+    "chooseEarlierPost": "أي منشور سابق يحدّثه هذا المنشور؟",
+    "noEarlierPosts": "ليست لديك منشورات مشاريع لتحديثها بعد.",
+    "titleLabel": "العنوان",
+    "titleHelp": "عنوان قصير يفهمه الآخرون",
+    "tipLabel": "نصيحتك",
+    "tipPlaceholder": "لفّ شريط التفلون مع اتجاه عقارب الساعة، أي باتجاه شدّ الوصلة، وإلا انفكّ عند التركيب.",
+    "updateLabel": "ما الذي تغيّر منذ المرة الماضية؟",
+    "fieldsTitle": "اختر ما تشاركه",
+    "fieldsHelp": "كل شيء متوقف حتى تشغّله، ما عدا العنوان والنتيجة.",
+    "fields": {
+      "result": "النتيجة (تُشارك دائماً)",
+      "description": "الوصف",
+      "beforePhotos": "صور قبل",
+      "afterPhotos": "صور بعد",
+      "steps": "الخطوات",
+      "tools": "الأدوات والمواد",
+      "problems": "المشكلات والحلول",
+      "notes": "ملاحظات",
+      "product": "اسم القطعة (الشركة والطراز)",
+      "facts": "قيم من الدليل (القيمة والصفحة وعنوان المستند فقط)"
+    },
+    "neverSharedTitle": "لا يُشارك أبداً",
+    "neverShared": "لا تُشارك أبداً: الأرقام التسلسلية، وأرقام هيكل السيارة (VIN)، وموقعك، وملفاتك الأصلية، والأدلة، ومحادثاتك مع الخبير الذكي.",
+    "audienceTitle": "من يستطيع رؤيته؟",
+    "audienceHelp": "اختر واحداً؛ لا شيء محدد حتى تختار.",
+    "previewTitle": "المعاينة، بالضبط ما سيراه الآخرون",
+    "previewEmpty": "تظهر المعاينة هنا مع النتيجة وأي حقول تختارها.",
+    "photoReminder": "راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.",
+    "photoReminderNeeded": "ضع علامة على فحص الصور قبل مشاركة الصور.",
+    "audienceNeeded": "اختر من يستطيع رؤيته.",
+    "submit": "أرسل للنشر",
+    "submitted": "تم الإرسال. يراه الآخرون عندما ينشره أحد المشرفين.",
+    "dailyLimit": "يمكنك مشاركة حتى 10 منشورات يومياً. حاول مرة أخرى غداً.",
+    "video": {
+      "label": "ملف الفيديو",
+      "help": "MP4 أو WebM، حتى {seconds} ثانية و{megabytes} ميغابايت. لا يشغّل الصوت من تلقاء نفسه.",
+      "descriptionLabel": "ماذا يظهر في الفيديو",
+      "descriptionHelp": "مطلوب ليتمكن من لا يستطيع مشاهدة الفيديو من متابعته.",
+      "descriptionNeeded": "صِف ما يظهر في الفيديو.",
+      "tooLong": "يمكن أن يبلغ الفيديو {seconds} ثانية. اختصره وحاول مرة أخرى.",
+      "tooBig": "يمكن أن يبلغ الفيديو {megabytes} ميغابايت. اختر ملفاً أصغر وحاول مرة أخرى.",
+      "wrongType": "يمكن مشاركة فيديوهات MP4 أو WebM فقط.",
+      "unknownLength": "لم تستطع سند قراءة مدة الفيديو. احفظه مرة أخرى بصيغة MP4 وحاول مجدداً.",
+      "posterNeeded": "يحتاج الفيديو إلى صورة ثابتة. اختر الملف مرة أخرى."
+    }
+  },
+  "profileSetup": {
+    "title": "ملفك في المجتمع",
+    "intro": "يظهر هذا الملف أول مرة تشارك فيها أو تعلّق أو تتابع شخصاً.",
+    "handleLabel": "المعرّف",
+    "handleHelp": "من 3 إلى 20 حرفاً: حروف إنجليزية صغيرة وأرقام وشرطات؛ يظهر كـ @{handle}",
+    "handleTaken": "هذا المعرّف مستخدم. اختر غيره.",
+    "handleReserved": "هذا المعرّف محجوز لسند. اختر غيره.",
+    "handleInvalid": "استخدم من 3 إلى 20 حرفاً إنجليزياً صغيراً أو رقماً أو شرطة مفردة، وابدأ وانتهِ بحرف أو رقم.",
+    "displayNameLabel": "الاسم المعروض",
+    "displayNameHelp": "أي اسم تحبه؛ لا يلزم أن يكون اسمك الحقيقي.",
+    "bioLabel": "عنك (اختياري)",
+    "bioPlaceholder": "أهوى إصلاح السيارات العائلية القديمة وصنابير المطبخ في وقت فراغي.",
+    "visibilityLabel": "من يستطيع رؤية ملفك ومنشوراتك؟",
+    "privacyNote": "لا يظهر بريد حسابك ولا اسم حسابك للآخرين أبداً.",
+    "save": "احفظ الملف",
+    "saved": "تم حفظ الملف"
+  },
+  "profile": {
+    "handle": "@{handle}",
+    "followers": "{count, plural, =0 {لا متابعين} one {متابع واحد} two {متابعان} few {# متابعين} many {# متابعاً} other {# متابع}}",
+    "portfolioTitle": "المشاريع",
+    "skillsTitle": "المهارات",
+    "noPosts": "لا توجد منشورات منشورة بعد",
+    "noSkills": "لا توجد مهارات عامة بعد",
+    "hidden": "هذا الملف غير مرئي لك",
+    "edit": "حرّر الملف",
+    "block": "احجب",
+    "unblock": "أزل الحجب",
+    "blockConfirm": "هل تحجب {name}؟ لن ترى منشورات بعضكما وتعليقاتها، وتنتهي المتابعة.",
+    "blocked": "تم حجب {name}",
+    "unblocked": "تم إزالة حجب {name}",
+    "followLimit": "يمكنك متابعة حتى 200 شخص."
+  },
+  "report": {
+    "title": "أبلغ عن هذا",
+    "reasonLabel": "ما الخطأ؟",
+    "reasons": {
+      "unsafe": "نصيحة غير آمنة",
+      "wrong": "معلومات خاطئة",
+      "privacy": "يعرض تفاصيل خاصة",
+      "rude": "وقاحة أو إيذاء",
+      "spam": "إعلان أو رسائل مزعجة",
+      "other": "شيء آخر"
+    },
+    "detailsLabel": "أخبرنا بالمزيد (اختياري)",
+    "submit": "أرسل البلاغ",
+    "sent": "شكراً. سيراجعه أحد المشرفين."
+  },
+  "activity": {
+    "title": "النشاط",
+    "empty": "لا جديد",
+    "newComment": "علّق {name} على {title}",
+    "newReply": "ردّ {name} على تعليقك في {title}",
+    "newFollower": "بدأ {name} بمتابعتك",
+    "badge": "{count, plural, =0 {لا جديد} one {جديد واحد} two {جديدان} few {# جديدة} many {# جديداً} other {# جديد}}"
+  },
+  "limits": {
+    "commentsPerDay": "يمكنك كتابة حتى 60 تعليقاً يومياً. حاول مرة أخرى غداً.",
+    "rateLimited": "محاولات كثيرة. انتظر قليلاً وحاول مرة أخرى."
+  },
+  "errors": {
+    "generic": "حدث خطأ ما. حاول مرة أخرى.",
+    "notAllowed": "لا تستطيع فعل ذلك.",
+    "blocked": "لا تستطيع التفاعل مع هذا الشخص."
+  },
+  "saved": {
+    "postsTitle": "المنشورات المحفوظة",
+    "postsEmpty": "تظهر هنا المنشورات التي تحفظها"
+  },
+  "home": {
+    "title": "من المجتمع",
+    "seeAll": "عرض الكل"
+  },
+  "guidelines": {
+    "title": "قبل أن تشارك",
+    "items": {
+      "own": "شارك عملك وصورك أنت.",
+      "safety": "المنشور عن الغاز أو كهرباء الشبكة أو الفرامل أو المقود أو العمل على ارتفاع يجب أن يحتفظ بخطوات السلامة: افصل التيار، واعزل، وفتّح التهوية، واستخدم الحماية المناسبة. ولا تخبر أحداً بتخطّيها.",
+      "kind": "كن لطيفاً؛ فالناس يتعلّمون.",
+      "notVerified": "المنشورات من المستخدمين ولم تتحقّق منها سند. راجع القيم في دليلك."
+    }
+  }
+}
diff --git a/projects/sanad/product/messages/en/community.json b/projects/sanad/product/messages/en/community.json
new file mode 100644
index 0000000..7bc3e23
--- /dev/null
+++ b/projects/sanad/product/messages/en/community.json
@@ -0,0 +1,259 @@
+{
+  "feed": {
+    "eyebrow": "Community",
+    "title": "Learn from people fixing things",
+    "description": "Share finished and running projects, short videos and practical tips. Posts come from other users and are not checked by Sanad.",
+    "newPost": "Share something",
+    "searchLabel": "Search posts",
+    "searchPlaceholder": "Search tips and projects, like leaking mixer cartridge",
+    "tabs": {
+      "newest": "Newest",
+      "following": "Following",
+      "pending": "Waiting to publish",
+      "activity": "Activity"
+    },
+    "filterCategory": "Field",
+    "filterKind": "Kind",
+    "allCategories": "All fields",
+    "allKinds": "All kinds",
+    "empty": "No posts yet. Share the first thing you fixed or learned.",
+    "emptyFollowing": "Posts from people you follow appear here. Open a post and follow its author to see more.",
+    "emptyPending": "Nothing is waiting to be published.",
+    "emptySearch": "No post matched {query}",
+    "loadMore": "Show more",
+    "byline": "By {name}",
+    "comments": "{count, plural, =0 {No comments} one {# comment} other {# comments}}"
+  },
+  "kinds": {
+    "project": "Project",
+    "video": "Short video",
+    "tip": "Tip",
+    "progress": "Progress update"
+  },
+  "status": {
+    "pending": "Waiting to be published",
+    "published": "Published",
+    "rejected": "Not published",
+    "removed": "Removed",
+    "pendingNote": "An administrator checks posts before others can see them."
+  },
+  "audience": {
+    "everyone": "Everyone",
+    "followers": "Followers",
+    "nobody": "Nobody",
+    "everyoneHelp": "Everyone signed in to this Sanad can see it",
+    "followersHelp": "Only people who follow you can see it",
+    "nobodyHelp": "Only you can see it"
+  },
+  "post": {
+    "notVerified": "Not verified by Sanad",
+    "like": "Like",
+    "unlike": "Liked",
+    "likes": "{count, plural, =0 {No likes yet} one {# like} other {# likes}}",
+    "bookmark": "Save",
+    "unbookmark": "Saved",
+    "follow": "Follow {name}",
+    "unfollow": "Following (tap to stop)",
+    "copyLink": "Copy link",
+    "linkCopied": "Link copied",
+    "linkNote": "The link opens only for people signed in to this Sanad who may see the post.",
+    "report": "Report",
+    "startSimilar": "Start a project like this",
+    "startSimilarHelp": "A new project starts with this title and description, and Sanad still identifies the item and runs its safety checks.",
+    "addProgress": "Add a progress update",
+    "timelineTitle": "From start to finish",
+    "timelineStart": "Started",
+    "delete": "Delete post",
+    "deleteConfirm": "Delete this post? Its photos and comments go too.",
+    "deleted": "Post deleted",
+    "notFound": "The post does not exist or you cannot see it.",
+    "sections": {
+      "result": "Result",
+      "description": "What I did",
+      "beforePhotos": "Before",
+      "afterPhotos": "After",
+      "steps": "Steps",
+      "tools": "Tools",
+      "materials": "Parts and materials",
+      "problems": "Problems and how I solved them",
+      "notes": "Notes",
+      "product": "Item",
+      "facts": "Values from the manual",
+      "video": "Video"
+    },
+    "factLine": "{value} from the manual, page {page} of {pages}",
+    "factLineNoPage": "{value} from the manual",
+    "factSource": "{document}",
+    "outcome": {
+      "solved": "Solved",
+      "partly": "Partly solved",
+      "not_solved": "Not solved",
+      "handed_to_professional": "Handed to a professional",
+      "running": "Still working on it"
+    },
+    "videoDescriptionLabel": "What the video shows (for people who cannot watch it)"
+  },
+  "admin": {
+    "title": "Administrator",
+    "publish": "Publish",
+    "reject": "Do not publish",
+    "remove": "Remove",
+    "published": "Published",
+    "rejected": "Not published",
+    "removed": "Removed"
+  },
+  "comments": {
+    "title": "Comments",
+    "label": "Write a comment",
+    "placeholder": "Which cartridge size did you need, 35 or 40 mm?",
+    "submit": "Comment",
+    "reply": "Reply",
+    "replyLabel": "Reply to {name}",
+    "counter": "{count} of {max} characters",
+    "tooLong": "Comments can be up to {max} characters.",
+    "empty": "No comments yet",
+    "linksNote": "Links in comments show as plain text.",
+    "delete": "Delete",
+    "deleted": "Comment deleted"
+  },
+  "share": {
+    "title": "Share with the community",
+    "intro": "Choose exactly what others can see. The preview shows what your post will look like, and an administrator publishes posts before other people can see them.",
+    "kindLabel": "What do you want to share?",
+    "kindHelp": {
+      "project": "A project you finished or are working on",
+      "video": "A short video, up to 60 seconds",
+      "tip": "A short tip from your own work",
+      "progress": "An update to a project you shared before"
+    },
+    "chooseProject": "Which project?",
+    "noProjects": "You have no projects yet. Start a project first.",
+    "chooseEarlierPost": "Which earlier post does this update?",
+    "noEarlierPosts": "You have no project posts to update yet.",
+    "titleLabel": "Title",
+    "titleHelp": "A short title others will understand",
+    "tipLabel": "Your tip",
+    "tipPlaceholder": "Wrap thread tape clockwise, the way the fitting tightens, or it unwinds when you screw it in.",
+    "updateLabel": "What changed since last time?",
+    "fieldsTitle": "Choose what to share",
+    "fieldsHelp": "Everything is off until you switch it on, except the title and the result.",
+    "fields": {
+      "result": "Result (always shared)",
+      "description": "Description",
+      "beforePhotos": "Before photos",
+      "afterPhotos": "After photos",
+      "steps": "Steps",
+      "tools": "Tools and materials",
+      "problems": "Problems and solutions",
+      "notes": "Notes",
+      "product": "Item name (make and model)",
+      "facts": "Values from the manual (value, page and document title only)"
+    },
+    "neverSharedTitle": "Never shared",
+    "neverShared": "Serial numbers, VINs (vehicle identification numbers), your location, your original files, manuals, and your conversations with the AI expert are never shared.",
+    "audienceTitle": "Who can see it?",
+    "audienceHelp": "Choose one; nothing is selected until you choose.",
+    "previewTitle": "Preview, exactly what others will see",
+    "previewEmpty": "The preview appears here with the result and any fields you choose.",
+    "photoReminder": "I checked my photos: no faces, number plates, addresses or documents can be read.",
+    "photoReminderNeeded": "Tick the photo check before sharing photos.",
+    "audienceNeeded": "Choose who can see it.",
+    "submit": "Send for publishing",
+    "submitted": "Sent. Others can see it once an administrator publishes it.",
+    "dailyLimit": "You can share up to 10 posts a day. Try again tomorrow.",
+    "video": {
+      "label": "Video file",
+      "help": "MP4 or WebM, up to {seconds} seconds and {megabytes} MB. It never plays sound by itself.",
+      "descriptionLabel": "What the video shows",
+      "descriptionHelp": "Needed so people who cannot watch it can follow.",
+      "descriptionNeeded": "Describe what the video shows.",
+      "tooLong": "Videos can be up to {seconds} seconds. Cut it shorter and try again.",
+      "tooBig": "Videos can be up to {megabytes} MB. Choose a smaller file and try again.",
+      "wrongType": "Only MP4 or WebM videos can be shared.",
+      "unknownLength": "Sanad could not read how long the video is. Save it again as MP4 and try again.",
+      "posterNeeded": "The video needs a still picture. Choose the file again."
+    }
+  },
+  "profileSetup": {
+    "title": "Your community profile",
+    "intro": "This profile appears the first time you share, comment or follow someone.",
+    "handleLabel": "Handle",
+    "handleHelp": "3 to 20 characters: small English letters, numbers and dashes; it shows as @{handle}",
+    "handleTaken": "That handle is taken. Choose another one.",
+    "handleReserved": "That handle is kept for Sanad. Choose another one.",
+    "handleInvalid": "Use 3 to 20 small English letters, numbers or single dashes, starting and ending with a letter or number.",
+    "displayNameLabel": "Display name",
+    "displayNameHelp": "Any name you like; it does not have to be your real name.",
+    "bioLabel": "About you (optional)",
+    "bioPlaceholder": "Hobby mechanic fixing old family cars and kitchen taps in my spare time.",
+    "visibilityLabel": "Who can see your profile and posts?",
+    "privacyNote": "Your account email and account name are never shown to others.",
+    "save": "Save profile",
+    "saved": "Profile saved"
+  },
+  "profile": {
+    "handle": "@{handle}",
+    "followers": "{count, plural, =0 {No followers} one {# follower} other {# followers}}",
+    "portfolioTitle": "Projects",
+    "skillsTitle": "Skills",
+    "noPosts": "No published posts yet",
+    "noSkills": "No public skills yet",
+    "hidden": "This profile is not visible to you",
+    "edit": "Edit profile",
+    "block": "Block",
+    "unblock": "Unblock",
+    "blockConfirm": "Block {name}? You will not see each other's posts or comments, and follows end.",
+    "blocked": "{name} is blocked",
+    "unblocked": "{name} is unblocked",
+    "followLimit": "You can follow up to 200 people."
+  },
+  "report": {
+    "title": "Report this",
+    "reasonLabel": "What is wrong?",
+    "reasons": {
+      "unsafe": "Unsafe advice",
+      "wrong": "Wrong information",
+      "privacy": "Shows private details",
+      "rude": "Rude or hurtful",
+      "spam": "Advertising or spam",
+      "other": "Something else"
+    },
+    "detailsLabel": "Tell us more (optional)",
+    "submit": "Send report",
+    "sent": "Thanks. An administrator will look at it."
+  },
+  "activity": {
+    "title": "Activity",
+    "empty": "Nothing new",
+    "newComment": "{name} commented on {title}",
+    "newReply": "{name} replied to your comment on {title}",
+    "newFollower": "{name} started following you",
+    "badge": "{count, plural, one {# new} other {# new}}"
+  },
+  "limits": {
+    "commentsPerDay": "You can write up to 60 comments a day. Try again tomorrow.",
+    "rateLimited": "Too many tries. Wait a little and try again."
+  },
+  "errors": {
+    "generic": "Something went wrong. Try again.",
+    "notAllowed": "You cannot do that.",
+    "blocked": "You cannot interact with this person."
+  },
+  "saved": {
+    "postsTitle": "Saved posts",
+    "postsEmpty": "Posts you save appear here"
+  },
+  "home": {
+    "title": "From the community",
+    "seeAll": "See all"
+  },
+  "guidelines": {
+    "title": "Before you share",
+    "items": {
+      "own": "Share your own work and your own photos.",
+      "safety": "A post about gas, mains electricity, brakes, steering or work at height must keep its safety steps: switch off, isolate, ventilate, and use the right protection. Never tell anyone to skip them.",
+      "kind": "Be kind; people are learning.",
+      "notVerified": "Posts are from users and not checked by Sanad. Check values against your manual."
+    }
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
new file mode 100644
index 0000000..d7a2286
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
@@ -0,0 +1,137 @@
+import { hasLocale } from 'next-intl';
+import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { ArrowLeft } from 'lucide-react';
+import { Badge, Notice } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { AdminActions } from '@/modules/community/components/AdminActions';
+import { CommentSection } from '@/modules/community/components/CommentSection';
+import { PostActions } from '@/modules/community/components/PostActions';
+import { PostContent } from '@/modules/community/components/PostContent';
+import { getPostDetail } from '@/modules/community/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type PostPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+};
+
+export default async function CommunityPostPage({ params }: PostPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+
+  let post;
+  try {
+    post = await getPostDetail(user.id, id, { role: user.role });
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') notFound();
+    throw error;
+  }
+
+  const t = await getTranslations('community');
+  const format = await getFormatter();
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="community-post-page">
+      <Link
+        href="/community"
+        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
+      >
+        <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
+        <span>{t('feed.eyebrow')}</span>
+      </Link>
+
+      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
+        <Link
+          href={`/u/${post.author.handle}`}
+          className="font-medium text-ink hover:text-primary"
+          dir="auto"
+        >
+          {post.author.displayName || post.author.handle}
+        </Link>
+        <span dir="ltr">@{post.author.handle}</span>
+        <Badge tone="primary">{t(`kinds.${post.kind}`)}</Badge>
+        {post.status !== 'published' ? (
+          <Badge tone="warning">{t(`status.${post.status}` as never)}</Badge>
+        ) : null}
+        <span>
+          {format.dateTime(
+            new Date(post.publishedAt ?? post.createdAt),
+            'short',
+          )}
+        </span>
+      </div>
+
+      {post.status === 'pending' && post.isOwner ? (
+        <Notice tone="info">
+          <span data-testid="pending-note">{t('status.pendingNote')}</span>
+        </Notice>
+      ) : null}
+
+      <AdminActions
+        postId={post.id}
+        status={post.status}
+        canModerate={post.canModerate}
+      />
+
+      <PostContent
+        title={post.title}
+        snapshot={post.share}
+        sections={post.sections}
+        media={post.media}
+        videoDescription={post.videoDescription}
+        body={post.body}
+      />
+
+      {post.timeline.length > 0 &&
+      (post.kind === 'project' || post.kind === 'progress') ? (
+        <section
+          className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
+          data-testid="community-timeline"
+        >
+          <h2 className="text-xl font-semibold text-ink">
+            {t('post.timelineTitle')}
+          </h2>
+          <ol className="flex flex-col gap-2">
+            {post.timeline.map((entry, index) => (
+              <li
+                key={entry.id}
+                className="rounded-control border border-line bg-page p-3"
+                data-testid={`timeline-entry-${index}`}
+              >
+                <div className="flex flex-wrap items-center gap-2">
+                  {index === 0 ? (
+                    <Badge tone="success">{t('post.timelineStart')}</Badge>
+                  ) : null}
+                  <Link
+                    href={`/community/${entry.id}`}
+                    className="font-medium text-ink hover:text-primary"
+                    dir="auto"
+                  >
+                    {entry.title}
+                  </Link>
+                  {entry.outcome ? (
+                    <span className="text-xs text-muted">
+                      {t(`post.outcome.${entry.outcome}`)}
+                    </span>
+                  ) : null}
+                </div>
+              </li>
+            ))}
+          </ol>
+        </section>
+      ) : null}
+
+      <PostActions post={post} />
+
+      <CommentSection postId={post.id} initialComments={post.comments} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx
new file mode 100644
index 0000000..a79ac08
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx
@@ -0,0 +1,119 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import {
+  ShareForm,
+  type SharePhotoOption,
+} from '@/modules/community/components/ShareForm';
+import { listOwnProjectPosts } from '@/modules/community/service';
+import { getProject, listProjects } from '@/modules/projects/service';
+import { getProjectPhotoRoles } from '@/modules/records/service';
+import { requirePageUser } from '@/server/auth';
+import { logEvent } from '@/server/log';
+
+export const dynamic = 'force-dynamic';
+
+type NewPostPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function first(value: string | string[] | undefined): string {
+  if (Array.isArray(value)) return value[0] ?? '';
+  return value ?? '';
+}
+
+export default async function NewCommunityPostPage({
+  params,
+  searchParams,
+}: NewPostPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('community');
+
+  const [projectList, earlierPosts] = await Promise.all([
+    listProjects(user.id, {}),
+    listOwnProjectPosts(user.id),
+  ]);
+  const listedProjects = projectList.items.slice(0, 20);
+  const details = await Promise.all(
+    listedProjects.map(async (project) => {
+      try {
+        const [detail, roles] = await Promise.all([
+          getProject(user.id, project.id),
+          getProjectPhotoRoles(user.id, project.id),
+        ]);
+        return { project, detail, roles };
+      } catch (error) {
+        logEvent('warn', 'community.share_page_project_failed', {
+          projectId: project.id,
+          message: error instanceof Error ? error.message : String(error),
+        });
+        return null;
+      }
+    }),
+  );
+  const projectPhotos: Record<string, SharePhotoOption[]> = {};
+  for (const entry of details) {
+    if (!entry) continue;
+    const photos: SharePhotoOption[] = [];
+    for (const upload of entry.detail.uploads) {
+      const role = entry.roles[upload.id];
+      if (role !== 'before' && role !== 'after') continue;
+      if (upload.kind !== 'image') continue;
+      photos.push({
+        id: upload.id,
+        role,
+        url: upload.url,
+        thumbUrl: upload.thumbUrl,
+        mime: upload.mime,
+        width: upload.width,
+        height: upload.height,
+      });
+    }
+    projectPhotos[entry.project.id] = photos;
+  }
+
+  const queryKind = first(query.kind);
+  const initialKind =
+    queryKind === 'progress' ||
+    queryKind === 'tip' ||
+    queryKind === 'video'
+      ? queryKind
+      : 'project';
+  const requestedProject = first(query.project);
+  const initialProjectId =
+    listedProjects.find((project) => project.id === requestedProject)?.id ??
+    listedProjects[0]?.id ??
+    '';
+  const initialParentId = first(query.parent);
+
+  return (
+    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
+      <PageHeader
+        title={t('share.title')}
+        backHref="/community"
+        backLabel={t('feed.eyebrow')}
+      />
+      <ShareForm
+        projects={listedProjects.map((project) => ({
+          id: project.id,
+          title: project.title,
+          status: project.status,
+        }))}
+        earlierPosts={earlierPosts}
+        projectPhotos={projectPhotos}
+        initialKind={initialKind}
+        initialProjectId={initialProjectId}
+        initialParentId={initialParentId}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
new file mode 100644
index 0000000..7eb7ff4
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
@@ -0,0 +1,207 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Plus } from 'lucide-react';
+import { EmptyState, LinkButton, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { listTopCategories } from '@/modules/categories/service';
+import { ActivityList } from '@/modules/community/components/ActivityList';
+import { CommunityFeedControls } from '@/modules/community/components/CommunityFeedControls';
+import { PostCardList } from '@/modules/community/components/PostCard';
+import {
+  getActivityCount,
+  getFeed,
+  listActivity,
+  markActivitySeen,
+} from '@/modules/community/service';
+import type { FeedTab } from '@/modules/community/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type CommunityPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function first(value: string | string[] | undefined): string {
+  if (Array.isArray(value)) return value[0] ?? '';
+  return value ?? '';
+}
+
+function buildQuery(values: Record<string, string | undefined>): string {
+  const params = new URLSearchParams();
+  for (const [key, value] of Object.entries(values)) {
+    if (value && value.trim()) params.set(key, value.trim());
+  }
+  const text = params.toString();
+  return text ? `?${text}` : '';
+}
+
+export default async function CommunityPage({
+  params,
+  searchParams,
+}: CommunityPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+
+  const requestedTab = first(query.tab);
+  const allowedTabs: FeedTab[] =
+    user.role === 'admin'
+      ? ['newest', 'following', 'pending', 'activity']
+      : ['newest', 'following', 'activity'];
+  const tab: FeedTab = (allowedTabs as string[]).includes(requestedTab)
+    ? (requestedTab as FeedTab)
+    : 'newest';
+  const category = first(query.category);
+  const kind = first(query.kind);
+  const q = first(query.q);
+  const cursor = first(query.cursor);
+
+  const t = await getTranslations('community');
+  const [categories, activityCount] = await Promise.all([
+    listTopCategories(),
+    getActivityCount(user.id),
+  ]);
+
+  const tabLabels: Array<{ id: FeedTab; label: string }> = [
+    { id: 'newest', label: t('feed.tabs.newest') },
+    { id: 'following', label: t('feed.tabs.following') },
+    ...(user.role === 'admin'
+      ? [{ id: 'pending' as const, label: t('feed.tabs.pending') }]
+      : []),
+    { id: 'activity', label: t('feed.tabs.activity') },
+  ];
+
+  let feed: { items: Awaited<ReturnType<typeof getFeed>>['items']; nextCursor: string | null } = {
+    items: [],
+    nextCursor: null,
+  };
+  let activityItems: Awaited<ReturnType<typeof listActivity>> = [];
+  if (tab === 'activity') {
+    activityItems = await listActivity(user.id);
+    await markActivitySeen(user.id);
+  } else {
+    feed = await getFeed(
+      user.id,
+      {
+        tab,
+        category: category || undefined,
+        kind: (kind || undefined) as never,
+        q: q || undefined,
+        cursor: cursor || undefined,
+      },
+      { role: user.role },
+    );
+  }
+
+  const emptyText =
+    q.trim().length > 0
+      ? t('feed.emptySearch', { query: q.trim() })
+      : tab === 'following'
+        ? t('feed.emptyFollowing')
+        : tab === 'pending'
+          ? t('feed.emptyPending')
+          : t('feed.empty');
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="community-feed-page">
+      <PageHeader
+        eyebrow={t('feed.eyebrow')}
+        title={t('feed.title')}
+        description={t('feed.description')}
+        action={
+          <LinkButton href="/community/new" variant="action">
+            <Plus aria-hidden="true" className="h-4 w-4" />
+            <span>{t('feed.newPost')}</span>
+          </LinkButton>
+        }
+      />
+
+      <nav aria-label={t('feed.title')} className="overflow-x-auto border-b border-line">
+        <ul className="flex gap-1">
+          {tabLabels.map((entry) => {
+            const active = entry.id === tab;
+            const href = `/community${buildQuery({
+              tab: entry.id === 'newest' ? undefined : entry.id,
+              category,
+              kind,
+              q,
+            })}`;
+            return (
+              <li key={entry.id}>
+                <Link
+                  href={href}
+                  aria-current={active ? 'page' : undefined}
+                  data-testid={`feed-tab-${entry.id}`}
+                  className={
+                    active
+                      ? 'inline-flex min-h-11 items-center gap-2 border-b-2 border-primary px-4 py-2 text-sm font-medium text-primary'
+                      : 'inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted hover:text-ink'
+                  }
+                >
+                  <span>{entry.label}</span>
+                  {entry.id === 'activity' && activityCount > 0 ? (
+                    <span
+                      className="rounded-full bg-action px-1.5 py-0.5 text-xs font-semibold text-on-solid"
+                      data-testid="activity-tab-badge"
+                    >
+                      {t('activity.badge', { count: activityCount })}
+                    </span>
+                  ) : null}
+                </Link>
+              </li>
+            );
+          })}
+        </ul>
+      </nav>
+
+      {tab !== 'activity' ? (
+        <CommunityFeedControls
+          tab={tab}
+          initialQuery={q}
+          initialCategory={category}
+          initialKind={kind}
+          categories={categories}
+          locale={pageLocale}
+        />
+      ) : null}
+
+      {tab === 'activity' ? (
+        <ActivityList items={activityItems} />
+      ) : feed.items.length > 0 ? (
+        <>
+          <PostCardList posts={feed.items} locale={pageLocale} />
+          {feed.nextCursor ? (
+            <div className="flex justify-center">
+              <LinkButton
+                href={`/community${buildQuery({
+                  tab: tab === 'newest' ? undefined : tab,
+                  category,
+                  kind,
+                  q,
+                  cursor: feed.nextCursor,
+                })}`}
+                variant="secondary"
+              >
+                {t('feed.loadMore')}
+              </LinkButton>
+            </div>
+          ) : null}
+        </>
+      ) : (
+        <EmptyState
+          icon={<Plus aria-hidden="true" className="h-6 w-6" />}
+          title={t('feed.title')}
+          text={emptyText}
+        />
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
index f121115..57859a8 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
@@ -1,5 +1,6 @@
 import type { ReactNode } from 'react';
 import { AppShell } from '@/components/shell/AppShell';
+import { getActivityCount } from '@/modules/community/service';
 import { requirePageUser } from '@/server/auth';
 
 export const dynamic = 'force-dynamic';
@@ -10,6 +11,8 @@ type AppLayoutProps = {
 
 export default async function AppLayout({ children }: AppLayoutProps) {
   const user = await requirePageUser({ allowUnonboarded: true });
+  const communityActivityCount =
+    user.profile.onboardedAt !== null ? await getActivityCount(user.id) : 0;
 
   return (
     <AppShell
@@ -21,6 +24,7 @@ export default async function AppLayout({ children }: AppLayoutProps) {
       }}
       items={user.profile.onboardedAt ? undefined : []}
       showSearch={user.profile.onboardedAt !== null}
+      communityActivityCount={communityActivityCount}
     >
       {children}
     </AppShell>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
index d7396d9..df70c61 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
@@ -3,6 +3,8 @@ import { setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
+import { SavedPostsSection } from '@/modules/community/components/SavedPostsSection';
+import { listSavedPosts } from '@/modules/community/service';
 import { SavedDocumentsClient } from '@/modules/documents/components/SavedDocumentsClient';
 import { listUserDocuments } from '@/modules/documents/service';
 import { requirePageUser } from '@/server/auth';
@@ -24,7 +26,15 @@ export default async function SavedPage({ params }: SavedPageProps) {
   const pageLocale = locale as LocaleCode;
 
   const user = await requirePageUser({ locale: pageLocale });
-  const docs = await listUserDocuments(user.id);
+  const [docs, posts] = await Promise.all([
+    listUserDocuments(user.id),
+    listSavedPosts(user.id),
+  ]);
 
-  return <SavedDocumentsClient locale={pageLocale} initialDocuments={docs} />;
+  return (
+    <>
+      <SavedDocumentsClient locale={pageLocale} initialDocuments={docs} />
+      <SavedPostsSection posts={posts} locale={pageLocale} />
+    </>
+  );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx
new file mode 100644
index 0000000..a3956ca
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx
@@ -0,0 +1,113 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Award } from 'lucide-react';
+import {
+  Badge,
+  Card,
+  CardContent,
+  EmptyState,
+  PageHeader,
+  Section,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { PostCardList } from '@/modules/community/components/PostCard';
+import { ProfileActions } from '@/modules/community/components/ProfileActions';
+import {
+  getProfileByHandle,
+  listProfilePosts,
+} from '@/modules/community/service';
+import { getPublicSkills } from '@/modules/skills/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ProfilePageProps = {
+  params: Promise<{ locale: string; handle: string }>;
+};
+
+export default async function PublicProfilePage({ params }: ProfilePageProps) {
+  const { locale, handle } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const result = await getProfileByHandle(user.id, handle);
+  if (!result) notFound();
+  const t = await getTranslations('community');
+  const skillsT = await getTranslations('skills');
+
+  if (!result.relation.visible) {
+    return (
+      <div className="flex flex-col gap-6" data-testid="profile-hidden">
+        <PageHeader title={t('profile.hidden')} backHref="/community" backLabel={t('feed.eyebrow')} />
+      </div>
+    );
+  }
+
+  const [posts, skills] = await Promise.all([
+    listProfilePosts(user.id, result.userId),
+    getPublicSkills(result.userId),
+  ]);
+  const { profile } = result;
+
+  return (
+    <div className="flex flex-col gap-8" data-testid="community-profile-page">
+      <PageHeader
+        title={profile.displayName || profile.handle}
+        description={profile.bio ?? undefined}
+        backHref="/community"
+        backLabel={t('feed.eyebrow')}
+      />
+
+      <div className="flex flex-wrap items-center gap-3">
+        <Badge tone="primary">{t('profile.handle', { handle: profile.handle })}</Badge>
+        <span className="text-sm text-muted">
+          {t('profile.followers', { count: profile.followersCount })}
+        </span>
+      </div>
+
+      <ProfileActions
+        handle={profile.handle}
+        profile={profile}
+        relation={result.relation}
+      />
+
+      <Section id="profile-posts" title={t('profile.portfolioTitle')}>
+        {posts.length > 0 ? (
+          <PostCardList posts={posts} locale={pageLocale} />
+        ) : (
+          <EmptyState
+            icon={<Award aria-hidden="true" className="h-6 w-6" />}
+            title={t('profile.portfolioTitle')}
+            text={t('profile.noPosts')}
+          />
+        )}
+      </Section>
+
+      <Section id="profile-skills" title={t('profile.skillsTitle')}>
+        {skills.categories.length > 0 ? (
+          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="profile-skills">
+            {skills.categories.map((category) => (
+              <li key={category.slug}>
+                <Card padding="md">
+                  <CardContent className="mt-0 flex flex-wrap items-center justify-between gap-2">
+                    <span className="font-medium text-ink" dir="auto">
+                      {category.name[pageLocale]}
+                    </span>
+                    <Badge tone="success">
+                      {skillsT(`levels.${category.level}`)}
+                    </Badge>
+                  </CardContent>
+                </Card>
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="text-sm text-muted">{t('profile.noSkills')}</p>
+        )}
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/auth/[...all]/route.ts b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
index 2b87dba..42f9297 100644
--- a/projects/sanad/product/src/app/api/auth/[...all]/route.ts
+++ b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
@@ -1,8 +1,8 @@
 import { toNextJsHandler } from 'better-auth/next-js';
 import { eq, sql } from 'drizzle-orm';
 import { NextResponse } from 'next/server';
-import arAccounts from '../../../../../messages/ar/accounts.json';
-import enAccounts from '../../../../../messages/en/accounts.json';
+import arAccounts from '../../../../../messages/ar/accounts.json' with { type: 'json' };
+import enAccounts from '../../../../../messages/en/accounts.json' with { type: 'json' };
 import { getDb } from '@/db/client';
 import { user, userProfiles, type LocaleCode } from '@/db/schema';
 import { isAppError, type ErrorCode } from '@/lib/errors';
diff --git a/projects/sanad/product/src/app/api/bookmarks/route.ts b/projects/sanad/product/src/app/api/bookmarks/route.ts
new file mode 100644
index 0000000..fbfc05d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/bookmarks/route.ts
@@ -0,0 +1,9 @@
+import {
+  createBookmarksDeleteRoute,
+  createBookmarksGetRoute,
+  createBookmarksPostRoute,
+} from '@/modules/community/http';
+
+export const GET = createBookmarksGetRoute();
+export const POST = createBookmarksPostRoute();
+export const DELETE = createBookmarksDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/community/activity/route.ts b/projects/sanad/product/src/app/api/community/activity/route.ts
new file mode 100644
index 0000000..fc62be5
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/activity/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityActivityGetRoute } from '@/modules/community/http';
+
+export const GET = createCommunityActivityGetRoute();
diff --git a/projects/sanad/product/src/app/api/community/blocks/route.ts b/projects/sanad/product/src/app/api/community/blocks/route.ts
new file mode 100644
index 0000000..09d348b
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/blocks/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityBlocksDeleteRoute,
+  createCommunityBlocksPostRoute,
+} from '@/modules/community/http';
+
+export const POST = createCommunityBlocksPostRoute();
+export const DELETE = createCommunityBlocksDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/community/comments/[id]/route.ts b/projects/sanad/product/src/app/api/community/comments/[id]/route.ts
new file mode 100644
index 0000000..b6f08bc
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/comments/[id]/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityCommentDeleteRoute } from '@/modules/community/http';
+
+export const DELETE = createCommunityCommentDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/comments/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/comments/route.ts
new file mode 100644
index 0000000..ab218a4
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/comments/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityPostCommentsGetRoute,
+  createCommunityPostCommentsPostRoute,
+} from '@/modules/community/http';
+
+export const GET = createCommunityPostCommentsGetRoute();
+export const POST = createCommunityPostCommentsPostRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/like/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/like/route.ts
new file mode 100644
index 0000000..2772a3b
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/like/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityPostLikeRoute,
+  createCommunityPostUnreactRoute,
+} from '@/modules/community/http';
+
+export const POST = createCommunityPostLikeRoute();
+export const DELETE = createCommunityPostUnreactRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/publish/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/publish/route.ts
new file mode 100644
index 0000000..7960aaf
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/publish/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityPostPublishRoute } from '@/modules/community/http';
+
+export const POST = createCommunityPostPublishRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/react/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/react/route.ts
new file mode 100644
index 0000000..1447659
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/react/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityPostReactRoute,
+  createCommunityPostUnreactRoute,
+} from '@/modules/community/http';
+
+export const POST = createCommunityPostReactRoute();
+export const DELETE = createCommunityPostUnreactRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/[id]/route.ts b/projects/sanad/product/src/app/api/community/posts/[id]/route.ts
new file mode 100644
index 0000000..8d28719
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/[id]/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityPostDeleteRoute,
+  createCommunityPostGetRoute,
+} from '@/modules/community/http';
+
+export const GET = createCommunityPostGetRoute();
+export const DELETE = createCommunityPostDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/preview/route.ts b/projects/sanad/product/src/app/api/community/posts/preview/route.ts
new file mode 100644
index 0000000..3552b94
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/preview/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityPreviewPostRoute } from '@/modules/community/http';
+
+export const POST = createCommunityPreviewPostRoute();
diff --git a/projects/sanad/product/src/app/api/community/posts/route.ts b/projects/sanad/product/src/app/api/community/posts/route.ts
new file mode 100644
index 0000000..6e4c80d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/posts/route.ts
@@ -0,0 +1,7 @@
+import {
+  createCommunityPostsGetRoute,
+  createCommunityPostsPostRoute,
+} from '@/modules/community/http';
+
+export const GET = createCommunityPostsGetRoute();
+export const POST = createCommunityPostsPostRoute();
diff --git a/projects/sanad/product/src/app/api/community/profile/route.ts b/projects/sanad/product/src/app/api/community/profile/route.ts
new file mode 100644
index 0000000..1795912
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/profile/route.ts
@@ -0,0 +1,9 @@
+import {
+  createCommunityProfileGetRoute,
+  createCommunityProfilePatchRoute,
+  createCommunityProfilePostRoute,
+} from '@/modules/community/http';
+
+export const GET = createCommunityProfileGetRoute();
+export const POST = createCommunityProfilePostRoute();
+export const PATCH = createCommunityProfilePatchRoute();
diff --git a/projects/sanad/product/src/app/api/community/profiles/[handle]/route.ts b/projects/sanad/product/src/app/api/community/profiles/[handle]/route.ts
new file mode 100644
index 0000000..cff292a
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/profiles/[handle]/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityProfileByHandleGetRoute } from '@/modules/community/http';
+
+export const GET = createCommunityProfileByHandleGetRoute();
diff --git a/projects/sanad/product/src/app/api/community/videos/route.ts b/projects/sanad/product/src/app/api/community/videos/route.ts
new file mode 100644
index 0000000..ed64541
--- /dev/null
+++ b/projects/sanad/product/src/app/api/community/videos/route.ts
@@ -0,0 +1,3 @@
+import { createCommunityVideosPostRoute } from '@/modules/community/http';
+
+export const POST = createCommunityVideosPostRoute();
diff --git a/projects/sanad/product/src/app/api/follows/route.ts b/projects/sanad/product/src/app/api/follows/route.ts
new file mode 100644
index 0000000..2d0ad8e
--- /dev/null
+++ b/projects/sanad/product/src/app/api/follows/route.ts
@@ -0,0 +1,7 @@
+import {
+  createFollowsDeleteRoute,
+  createFollowsPostRoute,
+} from '@/modules/community/http';
+
+export const POST = createFollowsPostRoute();
+export const DELETE = createFollowsDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/reports/route.ts b/projects/sanad/product/src/app/api/reports/route.ts
index 245402e..d35e5b8 100644
--- a/projects/sanad/product/src/app/api/reports/route.ts
+++ b/projects/sanad/product/src/app/api/reports/route.ts
@@ -5,6 +5,7 @@ import { getDb } from '@/db/client';
 import { reports } from '@/db/schema';
 import { AppError } from '@/lib/errors';
 import { reportLesson } from '@/modules/academy/service';
+import { reportContent } from '@/modules/community/service';
 import { apiRoute } from '@/server/http';
 
 const reportSchema = z
@@ -27,6 +28,19 @@ export const POST = apiRoute(
       });
       return NextResponse.json({ report }, { status: 201 });
     }
+    if (
+      body.targetType === 'post' ||
+      body.targetType === 'comment' ||
+      body.targetType === 'profile'
+    ) {
+      const report = await reportContent(user.id, {
+        targetType: body.targetType,
+        targetId: body.targetId,
+        reason: body.reason,
+        details: body.details ?? body.note,
+      });
+      return NextResponse.json({ report }, { status: 201 });
+    }
     const db = await getDb();
     const now = new Date();
     const id = crypto.randomUUID();
diff --git a/projects/sanad/product/src/app/global-error.tsx b/projects/sanad/product/src/app/global-error.tsx
index 879469e..6e806c2 100644
--- a/projects/sanad/product/src/app/global-error.tsx
+++ b/projects/sanad/product/src/app/global-error.tsx
@@ -1,8 +1,8 @@
 'use client';
 
 import { useEffect } from 'react';
-import arCommon from '../../messages/ar/common.json';
-import enCommon from '../../messages/en/common.json';
+import arCommon from '../../messages/ar/common.json' with { type: 'json' };
+import enCommon from '../../messages/en/common.json' with { type: 'json' };
 import './globals.css';
 
 type GlobalErrorProps = {
diff --git a/projects/sanad/product/src/components/shell/AppShell.tsx b/projects/sanad/product/src/components/shell/AppShell.tsx
index 233af50..289be62 100644
--- a/projects/sanad/product/src/components/shell/AppShell.tsx
+++ b/projects/sanad/product/src/components/shell/AppShell.tsx
@@ -19,6 +19,7 @@ export type AppShellProps = {
   activeKey?: NavItemKey;
   showTestBanner?: boolean;
   showSearch?: boolean;
+  communityActivityCount?: number;
 };
 
 export async function AppShell({
@@ -28,6 +29,7 @@ export async function AppShell({
   activeKey,
   showTestBanner = false,
   showSearch,
+  communityActivityCount = 0,
 }: AppShellProps) {
   const rawLocale = await getLocale();
   const locale: AppLocale = hasLocale(routing.locales, rawLocale)
@@ -57,6 +59,7 @@ export async function AppShell({
           activeKey={activeKey}
           user={user}
           showSearch={searchVisible}
+          communityActivityCount={communityActivityCount}
         />
 
         <main
@@ -75,7 +78,11 @@ export async function AppShell({
         </main>
       </div>
 
-      <BottomNav items={navItems} activeKey={activeKey} />
+      <BottomNav
+        items={navItems}
+        activeKey={activeKey}
+        communityActivityCount={communityActivityCount}
+      />
     </div>
   );
 }
diff --git a/projects/sanad/product/src/components/shell/BottomNav.tsx b/projects/sanad/product/src/components/shell/BottomNav.tsx
index 5860475..ee323d2 100644
--- a/projects/sanad/product/src/components/shell/BottomNav.tsx
+++ b/projects/sanad/product/src/components/shell/BottomNav.tsx
@@ -12,9 +12,14 @@ import { renderNavIcon, resolveActiveNavKey } from './SideNav';
 export type BottomNavProps = {
   items: readonly NavItem[];
   activeKey?: NavItemKey;
+  communityActivityCount?: number;
 };
 
-export function BottomNav({ items, activeKey }: BottomNavProps) {
+export function BottomNav({
+  items,
+  activeKey,
+  communityActivityCount = 0,
+}: BottomNavProps) {
   const pathname = usePathname();
   const t = useTranslations('nav');
   const [moreOpen, setMoreOpen] = useState(false);
@@ -79,11 +84,19 @@ export function BottomNav({ items, activeKey }: BottomNavProps) {
             >
               <span
                 className={cn(
-                  'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
+                  'relative inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
                   (isMoreActive || moreOpen) && 'bg-primary-soft',
                 )}
               >
                 <Ellipsis aria-hidden="true" className="h-5 w-5" />
+                {communityActivityCount > 0 ? (
+                  <span
+                    className="absolute -top-1 end-0 rounded-full bg-action px-1 text-[10px] font-semibold leading-4 text-on-solid"
+                    data-testid="community-activity-badge-mobile"
+                  >
+                    {communityActivityCount}
+                  </span>
+                ) : null}
               </span>
               <span className="max-w-full truncate leading-tight">
                 {t('more')}
@@ -99,6 +112,7 @@ export function BottomNav({ items, activeKey }: BottomNavProps) {
           onClose={() => setMoreOpen(false)}
           items={moreItems}
           activeKey={resolvedActiveKey}
+          communityActivityCount={communityActivityCount}
         />
       ) : null}
     </>
diff --git a/projects/sanad/product/src/components/shell/MoreSheet.tsx b/projects/sanad/product/src/components/shell/MoreSheet.tsx
index b357799..beebc49 100644
--- a/projects/sanad/product/src/components/shell/MoreSheet.tsx
+++ b/projects/sanad/product/src/components/shell/MoreSheet.tsx
@@ -13,6 +13,7 @@ export type MoreSheetProps = {
   onClose: () => void;
   items: readonly NavItem[];
   activeKey: NavItemKey | null;
+  communityActivityCount?: number;
 };
 
 export function MoreSheet({
@@ -20,8 +21,10 @@ export function MoreSheet({
   onClose,
   items,
   activeKey,
+  communityActivityCount = 0,
 }: MoreSheetProps) {
   const t = useTranslations('nav');
+  const tCommunity = useTranslations('community');
 
   return (
     <Sheet
@@ -52,6 +55,16 @@ export function MoreSheet({
                   <span className="flex-1 truncate">
                     {t(`items.${item.key}`)}
                   </span>
+                  {item.key === 'community' && communityActivityCount > 0 ? (
+                    <span
+                      className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
+                      data-testid="community-activity-badge-more"
+                    >
+                      {tCommunity('activity.badge', {
+                        count: communityActivityCount,
+                      })}
+                    </span>
+                  ) : null}
                   <ChevronRight
                     aria-hidden="true"
                     className="h-4 w-4 shrink-0 text-muted rtl:-scale-x-100"
diff --git a/projects/sanad/product/src/components/shell/SideNav.tsx b/projects/sanad/product/src/components/shell/SideNav.tsx
index 76ab9d2..676b233 100644
--- a/projects/sanad/product/src/components/shell/SideNav.tsx
+++ b/projects/sanad/product/src/components/shell/SideNav.tsx
@@ -81,6 +81,7 @@ export type SideNavProps = {
   activeKey?: NavItemKey;
   user?: ShellUser | null;
   showSearch?: boolean;
+  communityActivityCount?: number;
 };
 
 export function SideNav({
@@ -89,9 +90,11 @@ export function SideNav({
   activeKey,
   user,
   showSearch = false,
+  communityActivityCount = 0,
 }: SideNavProps) {
   const pathname = usePathname();
   const t = useTranslations('nav');
+  const tCommunity = useTranslations('community');
   const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
 
   return (
@@ -139,9 +142,19 @@ export function SideNav({
                       )}
                     >
                       {renderNavIcon(item.icon)}
-                      <span className="truncate">
+                      <span className="min-w-0 flex-1 truncate">
                         {t(`items.${item.key}`)}
                       </span>
+                      {item.key === 'community' && communityActivityCount > 0 ? (
+                        <span
+                          className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
+                          data-testid="community-activity-badge"
+                        >
+                          {tCommunity('activity.badge', {
+                            count: communityActivityCount,
+                          })}
+                        </span>
+                      ) : null}
                     </Link>
                   </li>
                 );
diff --git a/projects/sanad/product/src/components/ui/page-header.tsx b/projects/sanad/product/src/components/ui/page-header.tsx
index 77798e2..2e74830 100644
--- a/projects/sanad/product/src/components/ui/page-header.tsx
+++ b/projects/sanad/product/src/components/ui/page-header.tsx
@@ -49,11 +49,17 @@ export function PageHeader({
           {eyebrow ? (
             <p className="text-sm font-medium text-primary">{eyebrow}</p>
           ) : null}
-          <h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">
+          <h1
+            className="mt-1 text-2xl font-semibold text-ink sm:text-3xl"
+            dir="auto"
+          >
             {title}
           </h1>
           {description ? (
-            <p className="mt-2 max-w-[68ch] text-base text-muted">
+            <p
+              className="mt-2 max-w-[68ch] text-base text-muted"
+              dir="auto"
+            >
               {description}
             </p>
           ) : null}
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index 3845208..6757c23 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -73,7 +73,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'community',
     href: '/community',
     icon: 'users',
-    enabled: false,
+    enabled: true,
     phonePrimary: false,
   },
 
diff --git a/projects/sanad/product/src/db/schema/community.ts b/projects/sanad/product/src/db/schema/community.ts
index 905c537..f0e96ad 100644
--- a/projects/sanad/product/src/db/schema/community.ts
+++ b/projects/sanad/product/src/db/schema/community.ts
@@ -1,18 +1,20 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
 import {
   index,
+  integer,
   jsonb,
   pgTable,
   text,
   timestamp,
   uniqueIndex,
+  type AnyPgColumn,
 } from 'drizzle-orm/pg-core';
 import { user } from './accounts';
 import { projects } from './projects';
-import { categories } from './shared';
+import { categories, uploads } from './shared';
 import type { LocaleCode, TrustLevel } from './types';
 
-export type ProfileVisibility = 'private' | 'public';
+export type ProfileVisibility = 'everyone' | 'followers' | 'nobody';
 
 export const communityProfiles = pgTable('community_profiles', {
   userId: text('user_id')
@@ -24,7 +26,8 @@ export const communityProfiles = pgTable('community_profiles', {
   visibility: text('visibility')
     .$type<ProfileVisibility>()
     .notNull()
-    .default('private'),
+    .default('everyone'),
+  seenAt: timestamp('seen_at', { withTimezone: true }),
   createdAt: timestamp('created_at', { withTimezone: true })
     .notNull()
     .defaultNow(),
@@ -33,7 +36,9 @@ export const communityProfiles = pgTable('community_profiles', {
     .defaultNow(),
 });
 
-export type PostKind = 'project' | 'tip' | 'video' | 'question';
+export type PostKind = 'project' | 'video' | 'tip' | 'progress';
+
+export type PostAudience = 'everyone' | 'followers';
 
 export type PostStatus =
   | 'pending'
@@ -52,6 +57,9 @@ export const posts = pgTable(
     projectId: text('project_id').references(() => projects.id, {
       onDelete: 'set null',
     }),
+    parentPostId: text('parent_post_id').references((): AnyPgColumn => posts.id, {
+      onDelete: 'cascade',
+    }),
     kind: text('kind').$type<PostKind>().notNull().default('project'),
     title: text('title').notNull(),
     body: text('body').notNull(),
@@ -59,7 +67,13 @@ export const posts = pgTable(
       onDelete: 'set null',
     }),
     locale: text('locale').$type<LocaleCode>().notNull().default('en'),
+    audience: text('audience').$type<PostAudience>().notNull().default('everyone'),
     media: jsonb('media').$type<unknown[]>().notNull().default([]),
+    share: jsonb('share')
+      .$type<Record<string, unknown>>()
+      .notNull()
+      .default({}),
+    videoDescription: text('video_description'),
     status: text('status').$type<PostStatus>().notNull().default('pending'),
     trust: text('trust').$type<TrustLevel>().notNull().default('community'),
     publishedAt: timestamp('published_at', { withTimezone: true }),
@@ -73,6 +87,7 @@ export const posts = pgTable(
   (t) => [
     index('posts_user_id_idx').on(t.userId),
     index('posts_project_id_idx').on(t.projectId),
+    index('posts_parent_post_id_idx').on(t.parentPostId),
     index('posts_category_slug_idx').on(t.categorySlug),
     index('posts_status_published_at_idx').on(t.status, t.publishedAt.desc()),
   ],
@@ -90,6 +105,10 @@ export const comments = pgTable(
     userId: text('user_id')
       .notNull()
       .references(() => user.id, { onDelete: 'cascade' }),
+    parentCommentId: text('parent_comment_id').references(
+      (): AnyPgColumn => comments.id,
+      { onDelete: 'cascade' },
+    ),
     body: text('body').notNull(),
     status: text('status')
       .$type<CommentStatus>()
@@ -105,6 +124,7 @@ export const comments = pgTable(
   (t) => [
     index('comments_post_id_idx').on(t.postId),
     index('comments_user_id_idx').on(t.userId),
+    index('comments_parent_comment_id_idx').on(t.parentCommentId),
   ],
 );
 
@@ -222,7 +242,9 @@ export const moderationDecisions = pgTable(
     id: text('id').primaryKey(),
     target: text('target').notNull(),
     source: text('source').$type<ModerationSource>().notNull(),
-    decision: text('decision').$type<ModerationDecisionKind>().notNull(),
+    decision: text('decision')
+      .$type<ModerationDecisionKind>()
+      .notNull(),
     reasons: jsonb('reasons').$type<string[]>().notNull().default([]),
     reviewerId: text('reviewer_id').references(() => user.id, {
       onDelete: 'set null',
@@ -233,3 +255,52 @@ export const moderationDecisions = pgTable(
   },
   (t) => [index('moderation_decisions_reviewer_id_idx').on(t.reviewerId)],
 );
+
+export type CommunityMediaRole = 'before' | 'after' | 'video' | 'poster';
+
+export const communityPostMedia = pgTable(
+  'community_post_media',
+  {
+    id: text('id').primaryKey(),
+    postId: text('post_id')
+      .notNull()
+      .references(() => posts.id, { onDelete: 'cascade' }),
+    uploadId: text('upload_id')
+      .notNull()
+      .references(() => uploads.id, { onDelete: 'cascade' }),
+    role: text('role').$type<CommunityMediaRole>().notNull(),
+    position: integer('position').notNull().default(0),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    uniqueIndex('community_post_media_post_upload_uidx').on(
+      t.postId,
+      t.uploadId,
+    ),
+    index('community_post_media_upload_id_idx').on(t.uploadId),
+    index('community_post_media_post_id_idx').on(t.postId),
+  ],
+);
+
+export const blocks = pgTable(
+  'blocks',
+  {
+    id: text('id').primaryKey(),
+    blockerId: text('blocker_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    blockedId: text('blocked_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    uniqueIndex('blocks_blocker_blocked_uidx').on(t.blockerId, t.blockedId),
+    index('blocks_blocked_id_idx').on(t.blockedId),
+    index('blocks_blocker_id_idx').on(t.blockerId),
+  ],
+);
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index bedc6c0..29484f6 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -102,8 +102,10 @@ export type {
 export type { PriceNoteStatus, SupplierStatus } from './regions';
 
 export {
+  blocks,
   bookmarks,
   comments,
+  communityPostMedia,
   communityProfiles,
   follows,
   moderationDecisions,
@@ -114,8 +116,10 @@ export {
 export type {
   BookmarkTargetType,
   CommentStatus,
+  CommunityMediaRole,
   ModerationDecisionKind,
   ModerationSource,
+  PostAudience,
   PostKind,
   PostStatus,
   ProfileVisibility,
diff --git a/projects/sanad/product/src/lib/hydraulics/pipes.ts b/projects/sanad/product/src/lib/hydraulics/pipes.ts
index 9491af1..3bfc0f0 100644
--- a/projects/sanad/product/src/lib/hydraulics/pipes.ts
+++ b/projects/sanad/product/src/lib/hydraulics/pipes.ts
@@ -1,6 +1,6 @@
 // Pure Hazen-Williams friction, velocity, Christiansen factor and pipe catalogue helpers.
 // SI units inside: length in m, diameter in m, flow in m³/s, head loss in m.
-import pipesJson from '../../../content/farm/pipes.json';
+import pipesJson from '../../../content/farm/pipes.json' with { type: 'json' };
 import { m3hToM3s } from './units';
 
 export const HAZEN_WILLIAMS_EXPONENT_FLOW = 1.852;
diff --git a/projects/sanad/product/src/lib/units.ts b/projects/sanad/product/src/lib/units.ts
index fe6c4f8..bcbb6a4 100644
--- a/projects/sanad/product/src/lib/units.ts
+++ b/projects/sanad/product/src/lib/units.ts
@@ -1,8 +1,8 @@
 // Pure money and unit formatting; usable in both browser and server.
-import arRegions from '../../messages/ar/regions.json';
-import enRegions from '../../messages/en/regions.json';
+import arRegions from '../../messages/ar/regions.json' with { type: 'json' };
+import enRegions from '../../messages/en/regions.json' with { type: 'json' };
 import type { LocaleCode, UnitsSystem } from '@/db/schema';
-import currenciesData from '../../content/regions/currencies.json';
+import currenciesData from '../../content/regions/currencies.json' with { type: 'json' };
 import {
   UNIT_BY_ID,
   findUnit,
diff --git a/projects/sanad/product/src/modules/academy/service-practicals.ts b/projects/sanad/product/src/modules/academy/service-practicals.ts
index 79d351f..9dabb85 100644
--- a/projects/sanad/product/src/modules/academy/service-practicals.ts
+++ b/projects/sanad/product/src/modules/academy/service-practicals.ts
@@ -1,6 +1,6 @@
 import 'server-only';
 import { eq, or } from 'drizzle-orm';
-import practicalsJson from '../../../content/academy/practicals.json';
+import practicalsJson from '../../../content/academy/practicals.json' with { type: 'json' };
 import { getDb, type Db } from '@/db/client';
 import { courses } from '@/db/schema';
 import { practicalsFileSchema, type PracticalTask } from './types-practicals';
diff --git a/projects/sanad/product/src/modules/accounts/types.ts b/projects/sanad/product/src/modules/accounts/types.ts
index 169837a..6a55fdc 100644
--- a/projects/sanad/product/src/modules/accounts/types.ts
+++ b/projects/sanad/product/src/modules/accounts/types.ts
@@ -1,6 +1,6 @@
 import { z } from 'zod';
-import countriesData from '../../../content/regions/countries.json';
-import currenciesData from '../../../content/regions/currencies.json';
+import countriesData from '../../../content/regions/countries.json' with { type: 'json' };
+import currenciesData from '../../../content/regions/currencies.json' with { type: 'json' };
 import type {
   ExperienceLevel,
   LocaleCode,
diff --git a/projects/sanad/product/src/modules/assistant/context.ts b/projects/sanad/product/src/modules/assistant/context.ts
index 2217ae9..7d22b7f 100644
--- a/projects/sanad/product/src/modules/assistant/context.ts
+++ b/projects/sanad/product/src/modules/assistant/context.ts
@@ -37,8 +37,8 @@ import {
 } from '@/modules/farm/design';
 import { toGuideView } from '@/modules/guides/compose';
 import type { GuideStep, GuideView } from '@/modules/guides/types';
-import arAssistantMessages from '../../../messages/ar/assistant.json';
-import enAssistantMessages from '../../../messages/en/assistant.json';
+import arAssistantMessages from '../../../messages/ar/assistant.json' with { type: 'json' };
+import enAssistantMessages from '../../../messages/en/assistant.json' with { type: 'json' };
 import {
   getConfirmedProduct,
   listMeasurements,
diff --git a/projects/sanad/product/src/modules/assistant/service.ts b/projects/sanad/product/src/modules/assistant/service.ts
index 7f88df5..5187add 100644
--- a/projects/sanad/product/src/modules/assistant/service.ts
+++ b/projects/sanad/product/src/modules/assistant/service.ts
@@ -1,8 +1,8 @@
 import 'server-only';
 import crypto from 'node:crypto';
 import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
-import arAssistantMessages from '../../../messages/ar/assistant.json';
-import enAssistantMessages from '../../../messages/en/assistant.json';
+import arAssistantMessages from '../../../messages/ar/assistant.json' with { type: 'json' };
+import enAssistantMessages from '../../../messages/en/assistant.json' with { type: 'json' };
 import { getDb, type Db } from '@/db/client';
 import {
   conversations,
diff --git a/projects/sanad/product/src/modules/community/activity.ts b/projects/sanad/product/src/modules/community/activity.ts
new file mode 100644
index 0000000..8738b37
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/activity.ts
@@ -0,0 +1,172 @@
+import 'server-only';
+import { and, desc, eq, ne, or, sql } from 'drizzle-orm';
+import {
+  comments,
+  communityProfiles,
+  follows,
+  posts,
+} from '@/db/schema';
+import { resolveCommunityDb } from './feed';
+import type { SocialServiceOptions } from './social-common';
+import { loadAuthorMap } from './view-helpers';
+import type { ActivityItem, CommunityAuthor } from './types';
+
+function extractRows<T>(result: unknown): T[] {
+  if (
+    typeof result === 'object' &&
+    result !== null &&
+    'rows' in result &&
+    Array.isArray((result as { rows: unknown }).rows)
+  ) {
+    return (result as { rows: T[] }).rows;
+  }
+  if (Array.isArray(result)) return result as T[];
+  return [];
+}
+
+export async function getActivityCount(
+  userId: string,
+  opts: SocialServiceOptions = {},
+): Promise<number> {
+  const db = await resolveCommunityDb(opts.db);
+  const result = await db.execute(sql`
+    select count(*)::int as count
+    from (
+      select 'c:' || c.id as event_key
+      from comments c
+      join posts p on p.id = c.post_id
+      left join comments parent on parent.id = c.parent_comment_id
+      where c.user_id <> ${userId}
+        and c.status = 'published'
+        and c.created_at > coalesce(
+          (select seen_at from community_profiles where user_id = ${userId}),
+          '-infinity'::timestamptz
+        )
+        and (p.user_id = ${userId} or parent.user_id = ${userId})
+        and not exists (
+          select 1 from blocks b
+          where (b.blocker_id = ${userId} and b.blocked_id = c.user_id)
+             or (b.blocker_id = c.user_id and b.blocked_id = ${userId})
+        )
+      union
+      select 'f:' || f.id as event_key
+      from follows f
+      where f.followed_id = ${userId}
+        and f.follower_id <> ${userId}
+        and f.created_at > coalesce(
+          (select seen_at from community_profiles where user_id = ${userId}),
+          '-infinity'::timestamptz
+        )
+        and not exists (
+          select 1 from blocks b
+          where (b.blocker_id = ${userId} and b.blocked_id = f.follower_id)
+             or (b.blocker_id = f.follower_id and b.blocked_id = ${userId})
+        )
+    ) events
+  `);
+  const rows = extractRows<{ count: number }>(result);
+  return Number(rows[0]?.count ?? 0);
+}
+
+export async function listActivity(
+  userId: string,
+  opts: SocialServiceOptions = {},
+): Promise<ActivityItem[]> {
+  const db = await resolveCommunityDb(opts.db);
+  const blockedCondition = sql`not exists (
+    select 1 from blocks b
+    where (b.blocker_id = ${userId} and b.blocked_id = ${comments.userId})
+       or (b.blocker_id = ${comments.userId} and b.blocked_id = ${userId})
+  )`;
+
+  const commentRows = await db
+    .select({
+      id: comments.id,
+      actorId: comments.userId,
+      postId: comments.postId,
+      postTitle: posts.title,
+      postUserId: posts.userId,
+      parentCommentId: comments.parentCommentId,
+      parentUserId: sql<string | null>`(select pc.user_id from comments pc where pc.id = ${comments.parentCommentId})`,
+      createdAt: comments.createdAt,
+    })
+    .from(comments)
+    .innerJoin(posts, eq(comments.postId, posts.id))
+    .where(
+      and(
+        ne(comments.userId, userId),
+        eq(comments.status, 'published'),
+        or(
+          eq(posts.userId, userId),
+          sql`exists (select 1 from comments pc where pc.id = ${comments.parentCommentId} and pc.user_id = ${userId})`,
+        ),
+        blockedCondition,
+      ),
+    )
+    .orderBy(desc(comments.createdAt))
+    .limit(50);
+
+  const followRows = await db
+    .select({
+      id: follows.id,
+      actorId: follows.followerId,
+      createdAt: follows.createdAt,
+    })
+    .from(follows)
+    .where(
+      and(
+        eq(follows.followedId, userId),
+        ne(follows.followerId, userId),
+        sql`not exists (
+          select 1 from blocks b
+          where (b.blocker_id = ${userId} and b.blocked_id = ${follows.followerId})
+             or (b.blocker_id = ${follows.followerId} and b.blocked_id = ${userId})
+        )`,
+      ),
+    )
+    .orderBy(desc(follows.createdAt))
+    .limit(50);
+
+  const actorIds = [
+    ...commentRows.map((row) => row.actorId),
+    ...followRows.map((row) => row.actorId),
+  ];
+  const authorMap = await loadAuthorMap(db, actorIds);
+  const fallbackAuthor: CommunityAuthor = { handle: 'unknown', displayName: '' };
+  const items: ActivityItem[] = [];
+  for (const row of commentRows) {
+    const isReply = row.parentCommentId !== null && row.parentUserId === userId;
+    items.push({
+      id: `comment:${row.id}`,
+      type: isReply ? 'reply' : 'comment',
+      actor: authorMap.get(row.actorId) ?? fallbackAuthor,
+      postId: row.postId,
+      postTitle: row.postTitle,
+      createdAt: row.createdAt.toISOString(),
+    });
+  }
+  for (const row of followRows) {
+    items.push({
+      id: `follow:${row.id}`,
+      type: 'follow',
+      actor: authorMap.get(row.actorId) ?? fallbackAuthor,
+      postId: null,
+      postTitle: null,
+      createdAt: row.createdAt.toISOString(),
+    });
+  }
+  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
+  return items.slice(0, 50);
+}
+
+export async function markActivitySeen(
+  userId: string,
+  opts: SocialServiceOptions = {},
+): Promise<void> {
+  const db = await resolveCommunityDb(opts.db);
+  const now = opts.now ?? new Date();
+  await db
+    .update(communityProfiles)
+    .set({ seenAt: now, updatedAt: now })
+    .where(eq(communityProfiles.userId, userId));
+}
diff --git a/projects/sanad/product/src/modules/community/comments.ts b/projects/sanad/product/src/modules/community/comments.ts
new file mode 100644
index 0000000..1078515
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/comments.ts
@@ -0,0 +1,206 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, asc, eq } from 'drizzle-orm';
+import type { Db } from '@/db/client';
+import { comments, posts as postsTable } from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import {
+  canView,
+  isBlockedBetween,
+  resolveCommunityDb,
+  visibleCommentsWhere,
+} from './feed';
+import { requireCommunityProfile } from './profile';
+import { loadAuthorMap } from './view-helpers';
+import type { CommunityCommentView } from './types';
+import {
+  COMMENT_RATE_LIMIT_KEY_PREFIX,
+  COMMENTS_PER_DAY,
+  MAX_COMMENT_CHARS,
+} from './types';
+import { rateLimit } from '@/server/rate-limit';
+
+export type CommentServiceOptions = { db?: Db; now?: Date };
+export type CommentInput = { body?: string; text?: string; parentCommentId?: string | null };
+
+function characterLength(value: string): number {
+  return Array.from(value).length;
+}
+
+export async function listComments(
+  db: Db,
+  viewerId: string,
+  postId: string,
+  postAuthorId: string,
+): Promise<CommunityCommentView[]> {
+  const rows = await db
+    .select()
+    .from(comments)
+    .where(and(eq(comments.postId, postId), visibleCommentsWhere(viewerId)))
+    .orderBy(asc(comments.createdAt), asc(comments.id));
+  if (rows.length === 0) return [];
+  const authorMap = await loadAuthorMap(
+    db,
+    rows.map((row) => row.userId),
+  );
+  const viewById = new Map<string, CommunityCommentView>();
+  const topLevel: CommunityCommentView[] = [];
+  for (const row of rows) {
+    viewById.set(row.id, {
+      id: row.id,
+      postId: row.postId,
+      parentCommentId: row.parentCommentId,
+      body: row.body,
+      status: row.status,
+      author: authorMap.get(row.userId) ?? { handle: 'unknown', displayName: '' },
+      createdAt: row.createdAt.toISOString(),
+      canDelete: viewerId === row.userId || viewerId === postAuthorId,
+      replies: [],
+    });
+  }
+  for (const row of rows) {
+    const view = viewById.get(row.id)!;
+    if (row.parentCommentId) {
+      const parent = viewById.get(row.parentCommentId);
+      if (parent) {
+        parent.replies.push(view);
+        continue;
+      }
+    }
+    topLevel.push(view);
+  }
+  return topLevel;
+}
+
+export async function createComment(
+  userId: string,
+  postId: string,
+  input: CommentInput,
+  opts: CommentServiceOptions = {},
+): Promise<CommunityCommentView> {
+  const db = await resolveCommunityDb(opts.db);
+  const now = opts.now ?? new Date();
+  const authorProfile = await requireCommunityProfile(userId, { db });
+
+  const [postRow] = await db
+    .select()
+    .from(postsTable)
+    .where(eq(postsTable.id, postId))
+    .limit(1);
+  if (!postRow) {
+    throw new AppError('not_found', 404);
+  }
+  if (postRow.userId !== userId) {
+    if (await isBlockedBetween(db, userId, postRow.userId)) {
+      throw new AppError('forbidden', 403, { detail: 'blocked' });
+    }
+    const visible = await canView(userId, postRow, { db });
+    if (!visible) {
+      throw new AppError('not_found', 404);
+    }
+  }
+
+  const trimmed = (input.body ?? input.text ?? '').trim();
+  if (trimmed.length === 0) {
+    throw new AppError('bad_request', 400, { detail: 'comment_empty' });
+  }
+  if (characterLength(trimmed) > MAX_COMMENT_CHARS) {
+    throw new AppError('bad_request', 400, { detail: 'comment_too_long' });
+  }
+
+  let parentCommentId: string | null = null;
+  if (input.parentCommentId !== undefined && input.parentCommentId !== null) {
+    const candidate = input.parentCommentId.trim();
+    if (!candidate) {
+      throw new AppError('bad_request', 400, { detail: 'parent_not_found' });
+    }
+    const [parent] = await db
+      .select()
+      .from(comments)
+      .where(and(eq(comments.id, candidate), eq(comments.postId, postId)))
+      .limit(1);
+    if (!parent) {
+      throw new AppError('not_found', 404, { detail: 'parent_not_found' });
+    }
+    if (parent.parentCommentId !== null) {
+      throw new AppError('bad_request', 400, { detail: 'reply_to_reply' });
+    }
+    if (
+      parent.userId !== userId &&
+      (await isBlockedBetween(db, userId, parent.userId))
+    ) {
+      throw new AppError('forbidden', 403, { detail: 'blocked' });
+    }
+    parentCommentId = parent.id;
+  }
+
+  const limit = await rateLimit(
+    `${COMMENT_RATE_LIMIT_KEY_PREFIX}${userId}`,
+    COMMENTS_PER_DAY,
+    86400,
+    { db, now },
+  );
+  if (!limit.allowed) {
+    throw new AppError('rate_limited', 429, {
+      detail: 'comment_daily_limit',
+      retryAfterSeconds: limit.retryAfterSeconds,
+    });
+  }
+
+  const id = crypto.randomUUID();
+  const [inserted] = await db
+    .insert(comments)
+    .values({
+      id,
+      postId,
+      userId,
+      parentCommentId,
+      body: trimmed,
+      status: 'published',
+      createdAt: now,
+      updatedAt: now,
+    })
+    .returning();
+  if (!inserted) throw new AppError('internal', 500);
+  return {
+    id: inserted.id,
+    postId: inserted.postId,
+    parentCommentId: inserted.parentCommentId,
+    body: inserted.body,
+    status: inserted.status,
+    author: { handle: authorProfile.handle, displayName: authorProfile.displayName },
+    createdAt: inserted.createdAt.toISOString(),
+    canDelete: true,
+    replies: [],
+  };
+}
+
+export async function deleteComment(
+  userId: string,
+  commentId: string,
+  opts: CommentServiceOptions = {},
+): Promise<{ deleted: true; id: string }> {
+  const db = await resolveCommunityDb(opts.db);
+  const [commentRow] = await db
+    .select()
+    .from(comments)
+    .where(eq(comments.id, commentId))
+    .limit(1);
+  if (!commentRow) {
+    throw new AppError('not_found', 404);
+  }
+  const [postRow] = await db
+    .select({ userId: postsTable.userId })
+    .from(postsTable)
+    .where(eq(postsTable.id, commentRow.postId))
+    .limit(1);
+  if (!postRow) {
+    throw new AppError('not_found', 404);
+  }
+  if (commentRow.userId !== userId && postRow.userId !== userId) {
+    throw new AppError('forbidden', 403, { detail: 'not_allowed' });
+  }
+  await db.delete(comments).where(eq(comments.id, commentId));
+  return { deleted: true, id: commentId };
+}
+
diff --git a/projects/sanad/product/src/modules/community/components/ActivityList.tsx b/projects/sanad/product/src/modules/community/components/ActivityList.tsx
new file mode 100644
index 0000000..c58523e
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/components/ActivityList.tsx
@@ -0,0 +1,68 @@
+'use client';
+
+import { useFormatter, useTranslations } from 'next-intl';
+import { Card, CardContent, EmptyState } from '@/components/ui';
+import { Link } from '@/i18n/navigation';
+import type { ActivityItem } from '../types';
+
+export function ActivityList({ items }: { items: readonly ActivityItem[] }) {
+  const t = useTranslations('community');
+  const format = useFormatter();
+
+  if (items.length === 0) {
+    return (
+      <EmptyState
+        icon={<span aria-hidden="true">•</span>}
+        title={t('activity.title')}
+        text={t('activity.empty')}
+      />
+    );
+  }
+
+  const messageFor = (item: ActivityItem) => {
+    if (item.type === 'follow') {
+      return t('activity.newFollower', {
+        name: item.actor.displayName || item.actor.handle,
+      });
+    }
+    if (item.type === 'reply') {
+      return t('activity.newReply', {
+        name: item.actor.displayName || item.actor.handle,
+        title: item.postTitle ?? '',
+      });
+    }
+    return t('activity.newComment', {
+      name: item.actor.displayName || item.actor.handle,
+      title: item.postTitle ?? '',
+    });
+  };
+
+  return (
+    <ul className="flex flex-col gap-2" data-testid="activity-list">
+      {items.map((item) => (
+        <li key={item.id} data-testid="activity-item">
+          <Card padding="md">
+            <CardContent className="mt-0 flex flex-wrap items-center justify-between gap-2">
+              <p className="text-sm text-ink" dir="auto">
+                {messageFor(item)}
+              </p>
+              <div className="flex items-center gap-3 text-xs text-muted">
+                <time dateTime={item.createdAt}>
+                  {format.dateTime(new Date(item.createdAt), 'short')}
+                </time>
+                {item.postId ? (
+                  <Link
+                    href={`/community/${item.postId}`}
+                    className="font-medium text-primary hover:underline"
+                  >
+                    {t('home.seeAll')}
+                  </Link>
+                ) : null}
+              </div>
+            </CardContent>
+          </Card>
+        </li>
+      ))}
+    </ul>
+  );
+}
diff --git a/projects/sanad/product/src/modules/community/components/AdminActions.tsx b/projects/sanad/product/src/modules/community/components/AdminActions.tsx
new file mode 100644
index 0000000..5be127a
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/components/AdminActions.tsx
@@ -0,0 +1,104 @@
+'use client';
+
+import { useState } from 'react';
+import { useLocale, useTranslations } from 'next-intl';
+import { Button, Notice } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+import { readJsonSafe } from '../http-client';
+import type { ModerationOutcome } from '../types';
+
+export type AdminActionsProps = {
+  postId: string;
+  status: string;
+  canModerate: boolean;
+};
+
+export function AdminActions({ postId, status, canModerate }: AdminActionsProps) {
+  const locale = useLocale();
+  const t = useTranslations('community');
+  const router = useRouter();
+  const [busy, setBusy] = useState<string | null>(null);
+  const [message, setMessage] = useState<string | null>(null);
+  const [error, setError] = useState<string | null>(null);
+
+  if (!canModerate) return null;
+
+  const moderate = async (outcome: ModerationOutcome) => {
+    setBusy(outcome);
+    setError(null);
+    setMessage(null);
+    try {
+      const response = await fetch(
+        `/api/community/posts/${encodeURIComponent(postId)}/publish`,
+        {
+          method: 'POST',
+          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
+          body: JSON.stringify({ status: outcome }),
+        },
+      );
+      if (!response.ok) {
+        const payload = await readJsonSafe<{ error?: { message?: string } }>(
+          response,
+        );
+        setError(payload?.error?.message ?? t('errors.generic'));
+        return;
+      }
+      setMessage(t(`admin.${outcome}`));
+      router.refresh();
+    } catch {
+      setError(t('errors.generic'));
+    } finally {
+      setBusy(null);
+    }
+  };
+
+  return (
+    <section
+      className="flex flex-col gap-3 rounded-card border border-warning/40 bg-warning-soft p-4 text-start"
+      data-testid="admin-actions"
+    >
+      <h2 className="text-base font-semibold text-ink">{t('admin.title')}</h2>
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+      {message ? (
+        <Notice tone="success" live>
+          {message}
+        </Notice>
+      ) : null}
+      {status === 'pending' ? (
+        <div className="flex flex-wrap gap-2">
+          <Button
+            type="button"
+            variant="action"
+            loading={busy === 'published'}
+            onClick={() => void moderate('published')}
+            data-testid="admin-publish-button"
+          >
+            {t('admin.publish')}
+          </Button>
+          <Button
+            type="button"
+            variant="secondary"
+            loading={busy === 'rejected'}
+            onClick={() => void moderate('rejected')}
+            data-testid="admin-reject-button"
+          >
+            {t('admin.reject')}
+          </Button>
+          <Button
+            type="button"
+            variant="danger"
+            loading={busy === 'removed'}
+            onClick={() => void moderate('removed')}
+            data-testid="admin-remove-button"
+          >
+            {t('admin.remove')}
+          </Button>
+        </div>
+      ) : null}
+    </section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/community/components/CommentSection.tsx b/projects/sanad/product/src/modules/community/components/CommentSection.tsx
new file mode 100644
index 0000000..50d68e1
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/components/CommentSection.tsx
@@ -0,0 +1,373 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { useLocale, useTranslations } from 'next-intl';
+import {
+  Button,
+  Field,
+  Notice,
+  RichText,
+  Textarea,
+} from '@/components/ui';
+import { Link } from '@/i18n/navigation';
+import { readJsonSafe } from '../http-client';
+import type { CommunityCommentView } from '../types';
+import { MAX_COMMENT_CHARS } from '../types';
+import { ProfileForm } from './ProfileForm';
+
+type PendingComment = {
+  body: string;
+  parentCommentId: string | null;
+};
+
+type ErrorPayload = {
+  error?: { code?: string; message?: string; details?: { detail?: string } };
+};
+
+export function CommentSection({
+  postId,
+  initialComments,
+}: {
+  postId: string;
+  initialComments: CommunityCommentView[];
+}) {
+  const locale = useLocale();
+  const t = useTranslations('community');
+  const tUi = useTranslations('ui');
+  const [comments, setComments] = useState(initialComments);
+  const [body, setBody] = useState('');
+  const [replyTo, setReplyTo] = useState<string | null>(null);
+  const [replyBody, setReplyBody] = useState('');
+  const [error, setError] = useState<string | null>(null);
+  const [notice, setNotice] = useState<string | null>(null);
+  const [submitting, setSubmitting] = useState(false);
+  const [pending, setPending] = useState<PendingComment | null>(null);
+  const [profileRequired, setProfileRequired] = useState(false);
+
+  const errorText = (payload: ErrorPayload | null): string => {
+    const code = payload?.error?.code;
+    const detail = payload?.error?.details?.detail;
+    if (detail === 'comment_daily_limit') return t('limits.commentsPerDay');
+    if (detail === 'blocked') return t('errors.blocked');
+    if (code === 'rate_limited') return t('limits.rateLimited');
+    if (code === 'forbidden') return t('errors.notAllowed');
+    return payload?.error?.message ?? t('errors.generic');
+  };
+
+  const parseError = async (response: Response): Promise<string> => {
+    const payload = await readJsonSafe<ErrorPayload>(response);
+    return errorText(payload);
+  };
+
+  const insertComment = (
+    list: CommunityCommentView[],
+    created: CommunityCommentView,
+  ): CommunityCommentView[] => {
+    if (created.parentCommentId) {
+      return list.map((comment) =>
+        comment.id === created.parentCommentId
+          ? { ...comment, replies: [...comment.replies, created] }
+          : comment,
+      );
+    }
+    return [...list, created];
+  };
+
+  const submit = async (input: PendingComment) => {
+    setError(null);
+    setNotice(null);
+    const charCount = Array.from(input.body.trim()).length;
+    if (charCount === 0) return;
+    if (charCount > MAX_COMMENT_CHARS) {
+      setError(t('comments.tooLong', { max: MAX_COMMENT_CHARS }));
+      return;
+    }
+    setSubmitting(true);
+    try {
+      const response = await fetch(
+        `/api/community/posts/${encodeURIComponent(postId)}/comments`,
+        {
+          method: 'POST',
+          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
+          body: JSON.stringify({
+            body: input.body.trim(),
+            parentCommentId: input.parentCommentId,
+          }),
+        },
+      );
+      if (response.status === 409) {
+        const payload = await readJsonSafe<ErrorPayload>(response);
+        if (payload?.error?.details?.detail === 'profile_required') {
+          setPending(input);
+          setProfileRequired(true);
+          return;
+        }
+      }
+      if (!response.ok) {
+        const payload = await readJsonSafe<ErrorPayload>(response);
+        const detail = payload?.error?.details?.detail;
+        if (detail === 'comment_too_long') {
+          setError(t('comments.tooLong', { max: MAX_COMMENT_CHARS }));
+        } else {
+          setError(errorText(payload));
+        }
+        return;
+      }
+      const payload = (await response.json()) as { comment?: CommunityCommentView };
+      if (payload.comment) {
+        setComments((current) => insertComment(current, payload.comment!));
+      }
+      if (input.parentCommentId) {
+        setReplyBody('');
+        setReplyTo(null);
+      } else {
+        setBody('');
+      }
+    } catch {
+      setError(t('errors.generic'));
+    } finally {
+      setSubmitting(false);
+    }
+  };
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    void submit({ body, parentCommentId: null });
+  };
+
+  const handleReplySubmit = (
+    event: FormEvent<HTMLFormElement>,
+    parentCommentId: string,
+  ) => {
+    event.preventDefault();
+    void submit({ body: replyBody, parentCommentId });
+  };
+
+  const deleteComment = async (id: string, parentId: string | null) => {
+    setError(null);
+    try {
+      const response = await fetch(
+        `/api/community/comments/${encodeURIComponent(id)}`,
+        {
+          method: 'DELETE',
+          headers: { 'x-locale': locale },
+        },
+      );
+      if (!response.ok) {
+        setError(await parseError(response));
+        return;
+      }
+      setComments((current) =>
+        parentId
+          ? current.map((comment) =>
+              comment.id === parentId
+                ? {
+                    ...comment,
+                    replies: comment.replies.filter((reply) => reply.id !== id),
+                  }
+                : comment,
+            )
+          : current.filter((comment) => comment.id !== id),
+      );
+      setNotice(t('comments.deleted'));
+    } catch {
+      setError(t('errors.generic'));
+    }
+  };
+
+  const renderComment = (comment: CommunityCommentView) => (
+    <li
+      key={comment.id}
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
+      <div className="mt-2 flex flex-wrap gap-2">
+        <Button
+          type="button"
+          variant="quiet"
+          size="md"
+          onClick={() => {
+            setReplyTo(replyTo === comment.id ? null : comment.id);
+            setReplyBody('');
+          }}
+          data-testid={`comment-reply-button-${comment.id}`}
+        >
+          {t('comments.reply')}
+        </Button>
+        {comment.canDelete ? (
+          <Button
+            type="button"
+            variant="quiet"
+            size="md"
+            onClick={() => void deleteComment(comment.id, comment.parentCommentId)}
+            data-testid={`comment-delete-button-${comment.id}`}
+          >
+            {t('comments.delete')}
+          </Button>
+        ) : null}
+      </div>
+
+      {replyTo === comment.id ? (
+        <form
+          onSubmit={(event) => handleReplySubmit(event, comment.id)}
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
+              onChange={(event) => setReplyBody(event.target.value)}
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
+            <Button
+              type="button"
+              variant="secondary"
+              onClick={() => setReplyTo(null)}
+            >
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
+              {reply.canDelete ? (
+                <div className="mt-2">
+                  <Button
+                    type="button"
+                    variant="quiet"
+                    size="md"
+                    onClick={() => void deleteComment(reply.id, comment.id)}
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
+
+  const mainCount = Array.from(body.trim()).length;
+  const tooLong = mainCount > MAX_COMMENT_CHARS;
+
+  return (
+    <section className="flex flex-col gap-4" data-testid="comments-section">
+      <h2 className="text-xl font-semibold text-ink">{t('comments.title')}</h2>
+
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+      {notice ? (
+        <Notice tone="success" live>
+          {notice}
+        </Notice>
+      ) : null}
+
+      {profileRequired ? (
+        <ProfileForm
+          onSaved={() => {
+            setProfileRequired(false);
+            const action = pending;
+            setPending(null);
+            if (action) void submit(action);
+          }}
+          onCancel={() => {
+            setProfileRequired(false);
+            setPending(null);
+          }}
+        />
+      ) : null}
+
+      <form onSubmit={handleSubmit} className="flex flex-col gap-2" data-testid="comment-form">
+        <Field label={t('comments.label')}>
+          <Textarea
+            name="comment"
+            dir="auto"
+            placeholder={t('comments.placeholder')}
+            value={body}
+            onChange={(event) => setBody(event.target.value)}
+            data-testid="comment-input"
+          />
+        </Field>
+        <div className="flex flex-wrap items-center justify-between gap-2">
+          <p className={tooLong ? 'text-xs text-danger' : 'text-xs text-muted'}>
+            {t('comments.counter', { count: mainCount, max: MAX_COMMENT_CHARS })}
+          </p>
+          <Button
+            type="submit"
+            variant="action"
+            loading={submitting}
+            disabled={tooLong || mainCount === 0}
+            data-testid="comment-submit-button"
+          >
+            {t('comments.submit')}
+          </Button>
+        </div>
+        <p className="text-xs text-muted">{t('comments.linksNote')}</p>
+      </form>
+
+      {comments.length === 0 ? (
+        <p className="text-sm text-muted">{t('comments.empty')}</p>
+      ) : (
+        <ul className="flex flex-col gap-3" data-testid="comments-list">
+          {comments.map(renderComment)}
+        </ul>
+      )}
+    </section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx b/projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx
new file mode 100644
index 0000000..5c8494d
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx
@@ -0,0 +1,119 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Search } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Input, Select } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+import type { LocaleCode, LocalizedText } from '@/db/schema';
+
+export type CommunityFeedControlsProps = {
+  tab: string;
+  initialQuery: string;
+  initialCategory: string;
+  initialKind: string;
+  categories: readonly { slug: string; name: LocalizedText }[];
+  locale: LocaleCode;
+};
+
+export function CommunityFeedControls({
+  tab,
+  initialQuery,
+  initialCategory,
+  initialKind,
+  categories,
+  locale,
+}: CommunityFeedControlsProps) {
+  const t = useTranslations('community');
+  const router = useRouter();
+  const [query, setQuery] = useState(initialQuery);
+
+  const navigate = (next: {
+    q?: string;
+    category?: string;
+    kind?: string;
+  }) => {
+    const params = new URLSearchParams();
+    if (tab && tab !== 'newest') params.set('tab', tab);
+    const nextQuery = next.q ?? query;
+    const nextCategory = next.category ?? initialCategory;
+    const nextKind = next.kind ?? initialKind;
+    if (nextQuery.trim()) params.set('q', nextQuery.trim());
+    if (nextCategory) params.set('category', nextCategory);
+    if (nextKind) params.set('kind', nextKind);
+    const text = params.toString();
+    router.push(text ? `/community?${text}` : '/community');
+  };
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    navigate({ q: query });
+  };
````

Cut off after 3000 of 17082 lines. See the rest with: git show 507f6d4
