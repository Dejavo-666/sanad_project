# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `be46a81`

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
 projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx   | 127 +++++++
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
 projects/sanad/product/src/modules/projects/http.ts                         | 160 ++++++++
 projects/sanad/product/src/modules/projects/prompts.ts                      |  32 ++
 projects/sanad/product/src/modules/projects/service.ts                      | 740 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/projects/types.ts                        | 196 ++++++++++
 projects/sanad/product/src/modules/projects/user-data.ts                    |  11 +-
 projects/sanad/product/tests/e2e/projects.spec.ts                           | 269 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/project.classify.json              |   6 +
 projects/sanad/product/tests/unit/projects/routes.test.ts                   | 356 +++++++++++++++++
 projects/sanad/product/tests/unit/projects/service.test.ts                  | 387 +++++++++++++++++++
 projects/sanad/product/tests/unit/projects/suggest.test.ts                  | 196 ++++++++++
 47 files changed, 5176 insertions(+), 110 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/explore.json b/projects/sanad/product/messages/ar/explore.json
new file mode 100644
index 0000000..2f90d05
--- /dev/null
+++ b/projects/sanad/product/messages/ar/explore.json
@@ -0,0 +1,16 @@
+{
+  "eyebrow": "استكشاف",
+  "title": "استكشف المجالات",
+  "description": "كل مجالات العمل العملي، من إصلاح السيارات إلى الزراعة.",
+  "openField": "افتح المجال",
+  "inYourInterests": "من اهتماماتك",
+  "backToExplore": "استكشاف",
+  "startInField": "ابدأ مشروعاً في هذا المجال",
+  "subcategoriesTitle": "التخصصات في هذا المجال",
+  "projectsTitle": "مشاريعك في هذا المجال",
+  "allProjectsInField": "شاهد مشاريعك هنا",
+  "projectsEmptyTitle": "لا توجد مشاريع في هذا المجال بعد",
+  "projectsEmptyText": "ابدأ واحداً وسيظهر هنا مع صوره وسجلاته.",
+  "coursesTitle": "الدورات في هذا المجال",
+  "coursesDescription": "من الأكاديمية، من المبتدئ حتى التطوير المهني."
+}
diff --git a/projects/sanad/product/messages/ar/home.json b/projects/sanad/product/messages/ar/home.json
new file mode 100644
index 0000000..38e625a
--- /dev/null
+++ b/projects/sanad/product/messages/ar/home.json
@@ -0,0 +1,30 @@
+{
+  "eyebrow": "ورشتك",
+  "greeting": "أهلاً بك، {name}",
+  "subtitle": "ماذا تريد أن تفعل اليوم؟",
+  "searchLabel": "صِف أو اسأل",
+  "searchPlaceholder": "صف ما تريد فعله، أو اطرح سؤالاً…",
+  "searchButton": "ابدأ بهذا",
+  "uploadPhoto": "ارفع صورة",
+  "startProject": "ابدأ مشروعاً",
+  "firstTimeTitle": "كيف يعمل التطبيق؟",
+  "firstTimeStep1": "صِف ما تريد فعله، أو التقط صورة للمشكلة.",
+  "firstTimeStep2": "اتبع الدليل مع فحوص السلامة والعدد المناسبة.",
+  "firstTimeStep3": "احتفظ بسجل، فتكون المرة القادمة لنفس المشكلة أسرع.",
+  "continueTitle": "أكمل من حيث توقفت",
+  "continueDescription": "أحدث مشاريعك الجاهزة أو قيد التنفيذ أو المتوقفة مؤقتاً.",
+  "continueEmptyTitle": "لا يوجد شيء قيد التنفيذ",
+  "continueEmptyText": "ابدأ مشروعاً وسيظهر هنا عندما تعمل عليه.",
+  "allProjects": "كل المشاريع",
+  "fieldsTitle": "مجالات شائعة",
+  "fieldsDescription": "اهتماماتك أولاً. اختر مجالاً لتستكشفه وتتعلمه وتبدأ فيه مشاريع.",
+  "allFields": "استكشف كل المجالات",
+  "recentTitle": "مشاريع حديثة",
+  "lessonsTitle": "دروس مقترحة",
+  "lessonsDescription": "من الأكاديمية، مختارة حسب اهتماماتك.",
+  "lessonsAll": "افتح الأكاديمية",
+  "lessonsLevel": "المستوى {level}",
+  "lessonsInInterests": "من اهتماماتك",
+  "lessonsCourse": "الدورة: {course}",
+  "lessonsMinutes": "{minutes} دقيقة"
+}
diff --git a/projects/sanad/product/messages/ar/projects.json b/projects/sanad/product/messages/ar/projects.json
new file mode 100644
index 0000000..30441c2
--- /dev/null
+++ b/projects/sanad/product/messages/ar/projects.json
@@ -0,0 +1,161 @@
+{
+  "status": {
+    "draft": "مسودة",
+    "identifying": "جارٍ التعرّف",
+    "ready": "جاهز",
+    "active": "قيد التنفيذ",
+    "paused": "متوقف مؤقتاً",
+    "completed": "مكتمل",
+    "abandoned": "متروك"
+  },
+  "kind": {
+    "repair": "إصلاح",
+    "build": "بناء",
+    "install": "تركيب",
+    "maintain": "صيانة",
+    "grow": "زراعة",
+    "create": "تصنيع"
+  },
+  "actions": {
+    "startProject": "ابدأ مشروعاً",
+    "toIdentifying": "ابدأ التعرّف على الجهاز",
+    "toReady": "علّمه جاهزاً",
+    "toActive": "ابدأ العمل",
+    "toPaused": "أوقفه مؤقتاً",
+    "toCompleted": "علّمه مكتمل",
+    "toAbandoned": "اتركه",
+    "toDraft": "أعده مسودة",
+    "reopen": "أعد فتح المشروع",
+    "edit": "تعديل التفاصيل",
+    "delete": "حذف المشروع",
+    "deleteTitle": "هل تريد حذف هذا المشروع؟",
+    "deleteDescription": "سيُحذف المشروع مع صوره وسجلّه، ولا يمكن التراجع عن ذلك."
+  },
+  "list": {
+    "eyebrow": "المشاريع",
+    "title": "مشاريعك",
+    "description": "كل المشاريع التي بدأتها، الأحدث تغييراً أولاً.",
+    "searchLabel": "ابحث في المشاريع",
+    "searchPlaceholder": "ابحث بالعنوان أو الوصف…",
+    "statusFilter": "الحالة",
+    "statusAll": "كل الحالات",
+    "categoryFilter": "المجال",
+    "categoryAll": "كل المجالات",
+    "apply": "تطبيق التصفية",
+    "updated": "آخر تحديث {date}",
+    "nextPage": "الصفحة التالية",
+    "noMatches": "لا توجد مشاريع تطابق هذه التصفية",
+    "noMatchesText": "جرّب كلمة بحث أخرى، أو أزل التصفية لعرض كل مشاريعك.",
+    "noMatchesAction": "إزالة التصفية",
+    "emptyTitle": "لا توجد مشاريع بعد",
+    "emptyText": "ابدأ مشروعك الأول وسيظهر هنا مع صوره وأدلته وسجلاته.",
+    "emptyAction": "ابدأ مشروعاً"
+  },
+  "new": {
+    "eyebrow": "مشروع جديد",
+    "title": "ابدأ مشروعاً",
+    "description": "صف ما تريد فعله بكلماتك، وأضف صوراً أو مستندات إن كانت لديك.",
+    "backToProjects": "المشاريع",
+    "questionLabel": "ماذا تريد أن تفعل؟",
+    "kindDescription": "اختر الأقرب لعملك، ويمكنك تغييره لاحقاً.",
+    "goalLabel": "صف العمل",
+    "goalHint": "اكتب ما تراه، وما يحدث، وما تريد الوصول إليه.",
+    "goalPlaceholder": "مثال: حنفية المطبخ تقطّر وأريد إصلاحها…",
+    "goalRequired": "من فضلك صف ما تريد فعله أولاً.",
+    "photosLabel": "صور أو مستندات",
+    "photosHint": "صورة المشكلة تساعد الخبير الذكي على الفهم أسرع.",
+    "photoNoticeTitle": "ابدأ بصورة",
+    "photoHint": "التقط أو اختر صورة لما تعمل عليه، ثم صفها في الأسفل.",
+    "fieldSectionTitle": "المجال",
+    "fieldSectionDescription": "إلى أي مجال ينتمي هذا العمل؟",
+    "fieldLabel": "المجال",
+    "fieldPlaceholder": "اختر مجالاً…",
+    "fieldHint": "اختياري: اتركه فارغاً وسنقترح عليك مجالاً.",
+    "fieldChosen": "المجال: {category}",
+    "changeField": "تغيير المجال",
+    "titleFallbackHint": "سيكون عنوان المشروع أول 60 حرفاً من وصفك.",
+    "suggestionTitle": "المجال المقترح",
+    "suggestionBody": "نرى أن هذا العمل ينتمي إلى «{category}».",
+    "suggestionTitleLabel": "العنوان المقترح: {title}",
+    "suggestionKindLabel": "النوع المقترح: {kind}",
+    "useSuggestion": "استخدم هذا المجال",
+    "chooseOwn": "سأختار المجال بنفسي",
+    "suggesting": "نستشير المساعد لاقتراح مجال…",
+    "aiUnavailable": "المساعد الذكي غير متاح حالياً، فمن فضلك اختر المجال بنفسك.",
+    "budgetReached": "انتهت ميزانية الذكاء الاصطناعي لليوم، فمن فضلك اختر المجال بنفسك.",
+    "suggestFailed": "لم نتمكن من اقتراح مجال، فمن فضلك اختره بنفسك.",
+    "suggestInvalid": "المجال المقترح غير معروف، فمن فضلك اختر المجال بنفسك.",
+    "createButton": "إنشاء المشروع",
+    "creating": "جارٍ الإنشاء…",
+    "cancel": "إلغاء",
+    "attachFailedTitle": "لم تُرفق الملفات",
+    "kinds": {
+      "repair": {
+        "label": "إصلاح شيء",
+        "description": "أصلح شيئاً تعطّل.",
+        "examples": "مثال: إصلاح حنفية تقطّر، أو معرفة سبب توقف الغسالة عن العصر."
+      },
+      "build": {
+        "label": "بناء شيء",
+        "description": "اصنع شيئاً جديداً من قطع أو مواد.",
+        "examples": "مثال: صنع مقعد خشبي، أو تركيب جدار أرفف."
+      },
+      "install": {
+        "label": "تركيب شيء",
+        "description": "ضع قطعة جديدة في مكانها ووصّلها.",
+        "examples": "مثال: تركيب مروحة سقف، أو توصيل حوض مطبخ جديد."
+      },
+      "maintain": {
+        "label": "صيانة شيء",
+        "description": "حافظ على شيء في حالة جيدة.",
+        "examples": "مثال: تنظيف فلتر مكيف، أو تنظيف سخان المياه من الرواسب."
+      },
+      "grow": {
+        "label": "زراعة شيء",
+        "description": "خطّط للنباتات أو للأرض واعتنِ بها.",
+        "examples": "مثال: إنشاء حوض خضار، أو تجهيز ري بالتنقيط للحديقة."
+      },
+      "create": {
+        "label": "تصنيع شيء",
+        "description": "اصنع أو أبدع شيئاً بيدك.",
+        "examples": "مثال: خياطة ستائر مبطنة، أو خبز خبزك بنفسك."
+      }
+    }
+  },
+  "detail": {
+    "eyebrow": "المشروع",
+    "backToProjects": "المشاريع",
+    "fieldLabelValue": "المجال: {field}",
+    "noField": "لم يُختر مجال",
+    "whatYouWrote": "ما كتبته",
+    "noGoalText": "لم يُكتب وصف لهذا المشروع.",
+    "photos": "الصور",
+    "noPhotos": "لا توجد صور مرفقة بعد.",
+    "documents": "المستندات",
+    "timeline": "السجل الزمني",
+    "timelineEmpty": "لم يُسجّل أي نشاط بعد.",
+    "sectionsNoteTitle": "تم حفظ المشروع",
+    "sectionsNote": "مشروعك محفوظ. اسأل الخبير الذكي عنه.",
+    "sectionsNoteLink": "اسأل الخبير الذكي",
+    "savedToastTitle": "تم تحديث المشروع",
+    "savedToastDescription": "تم حفظ تغييراتك.",
+    "deletedToastTitle": "تم حذف المشروع",
+    "editTitle": "تعديل تفاصيل المشروع",
+    "editDescription": "غيّر العنوان أو الوصف أو المجال أو النوع.",
+    "editFieldLabel": "عنوان المشروع",
+    "editGoalLabel": "الوصف",
+    "editCategoryLabel": "المجال",
+    "editCategoryPlaceholder": "اختر مجالاً…",
+    "editKindLabel": "النوع",
+    "save": "حفظ التغييرات",
+    "cancel": "إلغاء",
+    "loadError": "لم نتمكن من إكمال طلبك. من فضلك حاول مرة أخرى."
+  },
+  "timeline": {
+    "created": "تم إنشاء المشروع",
+    "updated": "تم تحديث التفاصيل",
+    "status_changed": "تغيّرت الحالة من {from} إلى {to}",
+    "photos_added": "{count, plural, =1 {أُرفقت صورة أو ملف واحد} other {أُرفقت # صور أو ملفات}}",
+    "other": "نشاط مسجّل"
+  }
+}
diff --git a/projects/sanad/product/messages/en/explore.json b/projects/sanad/product/messages/en/explore.json
new file mode 100644
index 0000000..0652903
--- /dev/null
+++ b/projects/sanad/product/messages/en/explore.json
@@ -0,0 +1,16 @@
+{
+  "eyebrow": "Explore",
+  "title": "Explore fields",
+  "description": "Every field of practical work, from car repairs to farming.",
+  "openField": "Open field",
+  "inYourInterests": "One of your interests",
+  "backToExplore": "Explore",
+  "startInField": "Start a project in this field",
+  "subcategoriesTitle": "Areas in this field",
+  "projectsTitle": "Your projects in this field",
+  "allProjectsInField": "See your projects here",
+  "projectsEmptyTitle": "No projects in this field yet",
+  "projectsEmptyText": "Start one and it will appear here with its photos and records.",
+  "coursesTitle": "Courses in this field",
+  "coursesDescription": "From the academy, from beginner to professional development."
+}
diff --git a/projects/sanad/product/messages/en/home.json b/projects/sanad/product/messages/en/home.json
new file mode 100644
index 0000000..99aad00
--- /dev/null
+++ b/projects/sanad/product/messages/en/home.json
@@ -0,0 +1,30 @@
+{
+  "eyebrow": "Workshop",
+  "greeting": "Welcome, {name}",
+  "subtitle": "What do you want to do today?",
+  "searchLabel": "Describe or ask",
+  "searchPlaceholder": "Describe what you want to do, or ask a question…",
+  "searchButton": "Start with this",
+  "uploadPhoto": "Upload a photo",
+  "startProject": "Start a project",
+  "firstTimeTitle": "How it works",
+  "firstTimeStep1": "Describe what you want to do, or take a photo of the problem.",
+  "firstTimeStep2": "Follow the guide, with safety checks and the right tools.",
+  "firstTimeStep3": "Keep a record, so the next time the same problem is faster.",
+  "continueTitle": "Continue where you left off",
+  "continueDescription": "Your latest projects that are ready, active or paused.",
+  "continueEmptyTitle": "Nothing in progress yet",
+  "continueEmptyText": "Start a project and it will appear here when you work on it.",
+  "allProjects": "All projects",
+  "fieldsTitle": "Popular fields",
+  "fieldsDescription": "Your interests come first. Choose an area to explore, learn and start projects.",
+  "allFields": "Explore all fields",
+  "recentTitle": "Recent projects",
+  "lessonsTitle": "Recommended lessons",
+  "lessonsDescription": "From the academy, picked for your interests.",
+  "lessonsAll": "Open the academy",
+  "lessonsLevel": "Level {level}",
+  "lessonsInInterests": "In your interests",
+  "lessonsCourse": "Course: {course}",
+  "lessonsMinutes": "{minutes} min"
+}
diff --git a/projects/sanad/product/messages/en/projects.json b/projects/sanad/product/messages/en/projects.json
new file mode 100644
index 0000000..1edf26e
--- /dev/null
+++ b/projects/sanad/product/messages/en/projects.json
@@ -0,0 +1,161 @@
+{
+  "status": {
+    "draft": "Draft",
+    "identifying": "Identifying",
+    "ready": "Ready",
+    "active": "Active",
+    "paused": "Paused",
+    "completed": "Completed",
+    "abandoned": "Abandoned"
+  },
+  "kind": {
+    "repair": "Repair",
+    "build": "Build",
+    "install": "Install",
+    "maintain": "Maintain",
+    "grow": "Grow",
+    "create": "Create"
+  },
+  "actions": {
+    "startProject": "Start a project",
+    "toIdentifying": "Start identifying",
+    "toReady": "Mark ready",
+    "toActive": "Start working",
+    "toPaused": "Pause",
+    "toCompleted": "Mark completed",
+    "toAbandoned": "Abandon",
+    "toDraft": "Back to draft",
+    "reopen": "Reopen project",
+    "edit": "Edit details",
+    "delete": "Delete project",
+    "deleteTitle": "Delete this project?",
+    "deleteDescription": "The project, its photos and its timeline are removed. This cannot be undone."
+  },
+  "list": {
+    "eyebrow": "Projects",
+    "title": "Your projects",
+    "description": "Every project you have started, newest change first.",
+    "searchLabel": "Search projects",
+    "searchPlaceholder": "Search by title or description…",
+    "statusFilter": "Status",
+    "statusAll": "All statuses",
+    "categoryFilter": "Field",
+    "categoryAll": "All fields",
+    "apply": "Apply filters",
+    "updated": "Updated {date}",
+    "nextPage": "Next page",
+    "noMatches": "No projects match these filters",
+    "noMatchesText": "Try a different search word, or clear the filters to see all your projects.",
+    "noMatchesAction": "Clear filters",
+    "emptyTitle": "No projects yet",
+    "emptyText": "Start your first project and it will appear here with its photos, guides and records.",
+    "emptyAction": "Start a project"
+  },
+  "new": {
+    "eyebrow": "New project",
+    "title": "Start a project",
+    "description": "Tell us what you want to do in your own words. Add photos or documents if you have them.",
+    "backToProjects": "Projects",
+    "questionLabel": "What do you want to do?",
+    "kindDescription": "Pick the closest match. You can change it later.",
+    "goalLabel": "Describe the work",
+    "goalHint": "Write what you see, what happens, and what you want to achieve.",
+    "goalPlaceholder": "For example: the kitchen tap drips and I want to fix it…",
+    "goalRequired": "Please describe what you want to do first.",
+    "photosLabel": "Photos or documents",
+    "photosHint": "A photo of the problem helps the AI expert understand faster.",
+    "photoNoticeTitle": "Start with a photo",
+    "photoHint": "Take or choose a photo of what you are working on, then describe it below.",
+    "fieldSectionTitle": "The field",
+    "fieldSectionDescription": "Where does this work belong?",
+    "fieldLabel": "Field",
+    "fieldPlaceholder": "Choose a field…",
+    "fieldHint": "Optional: leave this empty and we will suggest a field.",
+    "fieldChosen": "Field: {category}",
+    "changeField": "Change field",
+    "titleFallbackHint": "The project title will be the first 60 characters of your description.",
+    "suggestionTitle": "Suggested field",
+    "suggestionBody": "We think this work belongs to “{category}”.",
+    "suggestionTitleLabel": "Suggested title: {title}",
+    "suggestionKindLabel": "Suggested kind: {kind}",
+    "useSuggestion": "Use this field",
+    "chooseOwn": "Choose the field myself",
+    "suggesting": "Asking the assistant for a field…",
+    "aiUnavailable": "The AI assistant is not available right now, so please choose the field yourself.",
+    "budgetReached": "The daily AI budget is used up, so please choose the field yourself.",
+    "suggestFailed": "We could not suggest a field, so please choose it yourself.",
+    "suggestInvalid": "The suggested field was not recognised, so please choose the field yourself.",
+    "createButton": "Create project",
+    "creating": "Creating…",
+    "cancel": "Cancel",
+    "attachFailedTitle": "Files not attached",
+    "kinds": {
+      "repair": {
+        "label": "Repair something",
+        "description": "Fix something that is broken.",
+        "examples": "For example: fix a dripping tap, or find out why the washing machine will not spin."
+      },
+      "build": {
+        "label": "Build something",
+        "description": "Make something new from parts or materials.",
+        "examples": "For example: build a wooden bench, or put up a shelf wall."
+      },
+      "install": {
+        "label": "Install something",
+        "description": "Put a new item in place and connect it.",
+        "examples": "For example: install a ceiling fan, or connect a new kitchen sink."
+      },
+      "maintain": {
+        "label": "Maintain something",
+        "description": "Keep something in good condition.",
+        "examples": "For example: clean an air conditioner filter, or flush a water heater."
+      },
+      "grow": {
+        "label": "Grow something",
+        "description": "Plan and care for plants or land.",
+        "examples": "For example: start a vegetable bed, or set up drip irrigation for the garden."
+      },
+      "create": {
+        "label": "Create something",
+        "description": "Make, craft or produce something by hand.",
+        "examples": "For example: sew lined curtains, or bake your own bread."
+      }
+    }
+  },
+  "detail": {
+    "eyebrow": "Project",
+    "backToProjects": "Projects",
+    "fieldLabelValue": "Field: {field}",
+    "noField": "No field chosen",
+    "whatYouWrote": "What you wrote",
+    "noGoalText": "No description was written for this project.",
+    "photos": "Photos",
+    "noPhotos": "No photos attached yet.",
+    "documents": "Documents",
+    "timeline": "Timeline",
+    "timelineEmpty": "No activity recorded yet.",
+    "sectionsNoteTitle": "Project saved",
+    "sectionsNote": "Your project is saved. Ask the AI expert about it.",
+    "sectionsNoteLink": "Ask the AI expert",
+    "savedToastTitle": "Project updated",
+    "savedToastDescription": "Your changes have been saved.",
+    "deletedToastTitle": "Project deleted",
+    "editTitle": "Edit project details",
+    "editDescription": "Change the title, description, field or kind.",
+    "editFieldLabel": "Project title",
+    "editGoalLabel": "Description",
+    "editCategoryLabel": "Field",
+    "editCategoryPlaceholder": "Choose a field…",
+    "editKindLabel": "Kind",
+    "save": "Save changes",
+    "cancel": "Cancel",
+    "loadError": "We could not complete your request. Please try again."
+  },
+  "timeline": {
+    "created": "Project created",
+    "updated": "Details updated",
+    "status_changed": "Status changed from {from} to {to}",
+    "photos_added": "{count, plural, =1 {One photo or file added} other {# photos or files added}}",
+    "other": "Activity recorded"
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
new file mode 100644
index 0000000..3694df7
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
@@ -0,0 +1,135 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Wrench } from 'lucide-react';
+import {
+  EmptyState,
+  LinkButton,
+  PageHeader,
+  Section,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { CourseCard } from '@/modules/academy/components/CourseCard';
+import { listCourses } from '@/modules/academy/service';
+import { getCategoryDetail } from '@/modules/categories/service';
+import { ProjectCard } from '@/modules/projects/components/ProjectCard';
+import { listProjects } from '@/modules/projects/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ExploreCategoryPageProps = {
+  params: Promise<{ locale: string; slug: string }>;
+};
+
+export default async function ExploreCategoryPage({
+  params,
+}: ExploreCategoryPageProps) {
+  const { locale, slug } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('explore');
+  const tProjects = await getTranslations('projects');
+
+  const [detail, projectsResult, courses] = await Promise.all([
+    getCategoryDetail(slug),
+    listProjects(user.id, { category: slug }),
+    listCourses(slug, user.id),
+  ]);
+
+  if (!detail) {
+    notFound();
+  }
+
+  return (
+    <div className="flex flex-col gap-8">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={detail.category.name[pageLocale]}
+        description={detail.category.description[pageLocale]}
+        backHref="/explore"
+        backLabel={t('backToExplore')}
+      />
+
+      <div>
+        <LinkButton href={`/projects/new?category=${slug}`} variant="action" size="lg">
+          <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
+          <span>{t('startInField')}</span>
+        </LinkButton>
+      </div>
+
+      {detail.children.length > 0 ? (
+        <Section id="explore-subcategories" title={t('subcategoriesTitle')}>
+          <ul className="flex flex-wrap gap-2" data-testid="explore-subcategories">
+            {detail.children.map((child) => (
+              <li key={child.slug}>
+                <Link
+                  href={`/projects?category=${child.slug}`}
+                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
+                >
+                  <span className="break-words">{child.name[pageLocale]}</span>
+                </Link>
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
+      <Section
+        id="explore-projects"
+        title={t('projectsTitle')}
+        action={
+          <LinkButton href={`/projects?category=${slug}`} variant="secondary">
+            <span>{t('allProjectsInField')}</span>
+          </LinkButton>
+        }
+      >
+        {projectsResult.items.length > 0 ? (
+          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
+            {projectsResult.items.map((project) => (
+              <li key={project.id} className="min-w-0">
+                <ProjectCard project={project} locale={pageLocale} />
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <EmptyState
+            icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
+            title={t('projectsEmptyTitle')}
+            text={t('projectsEmptyText')}
+            action={
+              <LinkButton href={`/projects/new?category=${slug}`} variant="action">
+                <span>{tProjects('actions.startProject')}</span>
+              </LinkButton>
+            }
+          />
+        )}
+      </Section>
+
+      {courses.length > 0 ? (
+        <Section
+          id="explore-courses"
+          title={t('coursesTitle')}
+          description={t('coursesDescription')}
+        >
+          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
+            {courses.map((course) => (
+              <li key={course.id} className="min-w-0">
+                <CourseCard course={course} locale={pageLocale} />
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx
new file mode 100644
index 0000000..65047da
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx
@@ -0,0 +1,48 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { CategoryCard } from '@/modules/categories/components/CategoryCard';
+import { listTopCategories } from '@/modules/categories/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ExplorePageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function ExplorePage({ params }: ExplorePageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('explore');
+  const categories = await listTopCategories();
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={t('title')}
+        description={t('description')}
+      />
+
+      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
+        {categories.map((category) => (
+          <li key={category.slug} className="min-w-0">
+            <CategoryCard category={category} locale={pageLocale} />
+          </li>
+        ))}
+      </ul>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
index 09678a9..36ced27 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
@@ -1,21 +1,32 @@
+import { Wrench } from 'lucide-react';
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import {
   Card,
   CardContent,
-  CardFooter,
   CardHeader,
+  EmptyState,
   LinkButton,
   PageHeader,
+  Section,
   Tech,
 } from '@/components/ui';
 import { routing } from '@/i18n/routing';
+import { CategoryCard } from '@/modules/categories/components/CategoryCard';
 import {
-  getCountryByCode,
-  getCurrencyByCode,
-} from '@/modules/accounts/types';
+  listTopCategories,
+  orderCategoriesByInterests,
+} from '@/modules/categories/service';
+import { HomeSearchBar } from '@/modules/home/components/HomeSearchBar';
+import { CommunitySlot } from '@/modules/home/components/slots/CommunitySlot';
+import { LessonsSlot } from '@/modules/home/components/slots/LessonsSlot';
+import { SkillsSlot } from '@/modules/home/components/slots/SkillsSlot';
+import { ProjectCard } from '@/modules/projects/components/ProjectCard';
+import { listProjects } from '@/modules/projects/service';
+import type { ProjectView } from '@/modules/projects/types';
 import { requirePageUser } from '@/server/auth';
+import type { LocaleCode } from '@/db/schema';
 
 export const dynamic = 'force-dynamic';
 
@@ -31,113 +42,144 @@ export default async function HomePage({ params }: HomePageProps) {
   }
 
   setRequestLocale(locale);
-
-  const user = await requirePageUser({ locale });
-  const t = await getTranslations('accounts');
-
-  const countryOption = getCountryByCode(user.profile.country);
-  const currencyOption = getCurrencyByCode(user.profile.currency);
-
-  const experienceLabel =
-    user.profile.experience === 'advanced'
-      ? t('onboarding.experienceAdvanced')
-      : user.profile.experience === 'intermediate'
-        ? t('onboarding.experienceIntermediate')
-        : t('onboarding.experienceBeginner');
-
-  const unitsLabel =
-    user.profile.units === 'imperial'
-      ? t('onboarding.unitsImperial')
-      : t('onboarding.unitsMetric');
-
-  const languageLabel =
-    user.profile.locale === 'ar'
-      ? t('onboarding.localeAr')
-      : t('onboarding.localeEn');
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('home');
+
+  const [topCategories, recent, active, ready, paused] = await Promise.all([
+    listTopCategories(),
+    listProjects(user.id, {}),
+    listProjects(user.id, { status: 'active' }),
+    listProjects(user.id, { status: 'ready' }),
+    listProjects(user.id, { status: 'paused' }),
+  ]);
+
+  const continueProjects: ProjectView[] = [
+    ...active.items,
+    ...ready.items,
+    ...paused.items,
+  ]
+    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
+    .slice(0, 3);
+
+  const firstTime = recent.items.length === 0;
+  const popularFields = orderCategoriesByInterests(
+    topCategories,
+    user.profile.interests,
+  );
 
   return (
-    <div className="flex flex-col gap-6">
+    <div className="flex flex-col gap-8">
       <PageHeader
-        eyebrow={t('home.eyebrow')}
-        title={t('home.greeting', { name: user.name })}
-        description={t('home.subtitle')}
+        eyebrow={t('eyebrow')}
+        title={t('greeting', { name: user.name })}
+        description={t('subtitle')}
       />
 
-      <Card padding="lg" className="max-w-2xl">
-        <CardHeader>
-          <h2 className="text-lg font-semibold text-ink">
-            {t('home.summaryTitle')}
-          </h2>
-        </CardHeader>
-
-        <CardContent>
-          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.country')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                {countryOption ? countryOption.name[locale] : t('home.notSet')}
-              </dd>
-            </div>
-
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.city')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                {user.profile.city ?? t('home.notSet')}
-              </dd>
-            </div>
-
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.language')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                {languageLabel}
-              </dd>
-            </div>
-
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.units')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                {unitsLabel}
-              </dd>
-            </div>
-
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.currency')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                <Tech mono>
-                  {currencyOption
-                    ? `${currencyOption.code} (${currencyOption.symbol})`
-                    : user.profile.currency}
-                </Tech>
-              </dd>
-            </div>
-
-            <div>
-              <dt className="text-xs font-medium text-muted">
-                {t('home.experience')}
-              </dt>
-              <dd className="mt-0.5 text-base font-medium text-ink">
-                {experienceLabel}
-              </dd>
-            </div>
-          </dl>
-        </CardContent>
-
-        <CardFooter>
-          <LinkButton href="/profile" variant="primary">
-            {t('home.manageProfile')}
+      <HomeSearchBar />
+
+      {firstTime ? (
+        <Card padding="lg" data-testid="home-first-time">
+          <CardHeader>
+            <h2 className="text-lg font-semibold text-ink">{t('firstTimeTitle')}</h2>
+          </CardHeader>
+          <CardContent className="mt-2">
+            <ol className="flex flex-col gap-3">
+              {[1, 2, 3].map((step) => (
+                <li
+                  key={step}
+                  className="flex items-start gap-3 rounded-control border border-line bg-page p-3 text-start"
+                >
+                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-solid">
+                    <Tech>{step}</Tech>
+                  </span>
+                  <span className="text-sm text-ink">
+                    {t(`firstTimeStep${step}`)}
+                  </span>
+                </li>
+              ))}
+            </ol>
+          </CardContent>
+        </Card>
+      ) : (
+        <Section
+          id="home-continue"
+          title={t('continueTitle')}
+          description={t('continueDescription')}
+          action={
+            <LinkButton href="/projects" variant="secondary">
+              <span>{t('allProjects')}</span>
+            </LinkButton>
+          }
+        >
+          {continueProjects.length > 0 ? (
+            <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
+              {continueProjects.map((project) => (
+                <li key={project.id} className="min-w-0">
+                  <ProjectCard project={project} locale={pageLocale} />
+                </li>
+              ))}
+            </ul>
+          ) : (
+            <EmptyState
+              icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
+              title={t('continueEmptyTitle')}
+              text={t('continueEmptyText')}
+              action={
+                <LinkButton href="/projects/new" variant="action">
+                  <span>{t('startProject')}</span>
+                </LinkButton>
+              }
+            />
+          )}
+        </Section>
+      )}
+
+      <Section
+        id="home-fields"
+        title={t('fieldsTitle')}
+        description={t('fieldsDescription')}
+        action={
+          <LinkButton href="/explore" variant="secondary">
+            <span>{t('allFields')}</span>
           </LinkButton>
-        </CardFooter>
-      </Card>
+        }
+      >
+        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
+          {popularFields.slice(0, 6).map((category) => (
+            <li key={category.slug} className="min-w-0">
+              <CategoryCard
+                category={category}
+                locale={pageLocale}
+                highlighted={user.profile.interests.includes(category.slug)}
+              />
+            </li>
+          ))}
+        </ul>
+      </Section>
+
+      {!firstTime ? (
+        <Section id="home-recent" title={t('recentTitle')}>
+          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
+            {recent.items.slice(0, 4).map((project) => (
+              <li key={project.id} className="min-w-0">
+                <ProjectCard project={project} locale={pageLocale} />
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
+      <LessonsSlot
+        userId={user.id}
+        interests={user.profile.interests}
+        locale={pageLocale}
+      />
+
+      <SkillsSlot userId={user.id} locale={pageLocale} />
+
+      <CommunitySlot userId={user.id} locale={pageLocale} />
     </div>
   );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
new file mode 100644
index 0000000..5413c3f
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
@@ -0,0 +1,223 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { FileText } from 'lucide-react';
+import {
+  Badge,
+  Card,
+  CardContent,
+  CardHeader,
+  Section,
+  PageHeader,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { NAV_ITEMS } from '@/config/nav';
+import { listTopCategories } from '@/modules/categories/service';
+import { ProjectHeaderActions } from '@/modules/projects/components/ProjectHeaderActions';
+import { ProjectTimeline } from '@/modules/projects/components/ProjectTimeline';
+import { AssistantSection } from '@/modules/projects/components/sections/AssistantSection';
+import { DocumentsSection } from '@/modules/projects/components/sections/DocumentsSection';
+import { FarmSection } from '@/modules/projects/components/sections/FarmSection';
+import { GuideSection } from '@/modules/projects/components/sections/GuideSection';
+import { IdentificationSection } from '@/modules/projects/components/sections/IdentificationSection';
+import { RecordSection } from '@/modules/projects/components/sections/RecordSection';
+import { SafetySection } from '@/modules/projects/components/sections/SafetySection';
+import { getProject, listEvents } from '@/modules/projects/service';
+import { PROJECT_STATUS_TONES } from '@/modules/projects/components/status-tone';
+import {
+  getAllowedStatusTransitions,
+  type ProjectDetailView,
+} from '@/modules/projects/types';
+import { isAppError } from '@/lib/errors';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+// Which section slots are already filled in by their tasks. While every
+// entry is false the page shows the honest note below ("Your project is
+// saved..."); the task that fills a slot flips its entry to true.
+const FILLED_SECTIONS = {
+  identification: false, // task 10-identification
+  documents: false, // task 11-documents
+  safety: false, // task 13-safety-claims
+  guide: false, // task 15-workspace
+  assistant: false, // task 17-live-assistant
+  record: false, // task 18-records-memory
+  farm: false, // task 19-irrigation
+} as const;
+
+type ProjectPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+};
+
+export default async function ProjectPage({ params }: ProjectPageProps) {
+  const { locale, id } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+
+  let project: ProjectDetailView;
+  try {
+    project = await getProject(user.id, id);
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') {
+      notFound();
+    }
+    throw error;
+  }
+
+  const [t, tDetail, categories, events] = await Promise.all([
+    getTranslations('projects'),
+    getTranslations('projects.detail'),
+    listTopCategories(),
+    listEvents(user.id, id),
+  ]);
+
+  const allowedStatuses = getAllowedStatusTransitions(project.status);
+  const photos = project.uploads.filter((upload) => upload.kind === 'image');
+  const documents = project.uploads.filter((upload) => upload.kind !== 'image');
+  const isAgriculture = project.categorySlug === 'agriculture';
+
+  const expertEnabled =
+    NAV_ITEMS.find((item) => item.key === 'expert')?.enabled === true;
+
+  const anySectionFilled = Object.values(FILLED_SECTIONS).some(Boolean);
+  const statusTone = PROJECT_STATUS_TONES[project.status];
+
+  return (
+    <div className="flex flex-col gap-8">
+      <PageHeader
+        eyebrow={t('detail.eyebrow')}
+        title={project.title}
+        backHref="/projects"
+        backLabel={t('detail.backToProjects')}
+        action={
+          <ProjectHeaderActions
+            project={{
+              id: project.id,
+              title: project.title,
+              goal: project.goal,
+              kind: project.kind,
+              status: project.status,
+              categorySlug: project.categorySlug,
+            }}
+            categories={categories}
+            allowedStatuses={allowedStatuses}
+            locale={pageLocale}
+          />
+        }
+      />
+
+      <div className="flex flex-wrap items-center gap-2" data-testid="project-badges">
+        <Badge tone={statusTone}>{t(`status.${project.status}`)}</Badge>
+        <Badge tone="neutral">{t(`kind.${project.kind}`)}</Badge>
+        <span className="text-sm text-muted">
+          {project.category
+            ? t('detail.fieldLabelValue', {
+                field: project.category.name[pageLocale],
+              })
+            : t('detail.noField')}
+        </span>
+      </div>
+
+      <Section id="project-goal" title={tDetail('whatYouWrote')}>
+        <Card padding="lg">
+          <CardContent className="mt-0">
+            <p className="max-w-[68ch] whitespace-pre-line text-base text-ink">
+              {project.goal ?? tDetail('noGoalText')}
+            </p>
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Section id="project-photos" title={tDetail('photos')}>
+        {photos.length > 0 ? (
+          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
+            {photos.map((photo) => (
+              <li
+                key={photo.id}
+                className="overflow-hidden rounded-card border border-line bg-card"
+              >
+                {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
+                <img
+                  src={photo.thumbUrl ?? photo.url}
+                  alt={photo.originalName}
+                  className="aspect-square w-full object-cover"
+                  loading="lazy"
+                />
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="text-sm text-muted">{tDetail('noPhotos')}</p>
+        )}
+      </Section>
+
+      {documents.length > 0 ? (
+        <Section id="project-documents" title={tDetail('documents')}>
+          <ul className="flex flex-col gap-2">
+            {documents.map((document) => (
+              <li key={document.id}>
+                <Link
+                  href={document.url}
+                  className="flex min-h-11 items-center gap-2 rounded-control border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
+                >
+                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
+                  <span className="min-w-0 flex-1 truncate">
+                    <Tech>{document.originalName}</Tech>
+                  </span>
+                </Link>
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
+      {isAgriculture ? (
+        <FarmSection project={project} />
+      ) : null}
+      <IdentificationSection project={project} />
+      <DocumentsSection project={project} />
+      <SafetySection project={project} />
+      <GuideSection project={project} />
+      <AssistantSection project={project} />
+      <RecordSection project={project} />
+
+      {!anySectionFilled ? (
+        <Card padding="lg" data-testid="project-saved-note">
+          <CardHeader>
+            <h2 className="text-lg font-semibold text-ink">
+              {tDetail('sectionsNoteTitle')}
+            </h2>
+          </CardHeader>
+          <CardContent className="mt-2 flex flex-col items-start gap-3">
+            <p className="max-w-[68ch] text-base text-muted">
+              {tDetail('sectionsNote')}
+            </p>
+            {expertEnabled ? (
+              <Link
+                href="/expert"
+                className="inline-flex min-h-11 items-center rounded-control bg-primary px-4 text-sm font-medium text-on-solid transition-colors duration-150 hover:bg-primary-hover"
+              >
+                <span>{tDetail('sectionsNoteLink')}</span>
+              </Link>
+            ) : null}
+          </CardContent>
+        </Card>
+      ) : null}
+
+      <Section id="project-timeline" title={tDetail('timeline')}>
+        <ProjectTimeline events={events} locale={pageLocale} />
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx
new file mode 100644
index 0000000..d5508d0
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx
@@ -0,0 +1,68 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { listTopCategories } from '@/modules/categories/service';
+import { NewProjectForm } from '@/modules/projects/components/NewProjectForm';
+import { aiStatus } from '@/server/ai';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type NewProjectPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  if (Array.isArray(value)) {
+    return value[0];
+  }
+  return value;
+}
+
+export default async function NewProjectPage({
+  params,
+  searchParams,
+}: NewProjectPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('projects');
+
+  const [categories, status] = await Promise.all([
+    listTopCategories(),
+    Promise.resolve(aiStatus()),
+  ]);
+
+  return (
+    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
+      <PageHeader
+        eyebrow={t('new.eyebrow')}
+        title={t('new.title')}
+        description={t('new.description')}
+        backHref="/projects"
+        backLabel={t('new.backToProjects')}
+      />
+
+      <NewProjectForm
+        categories={categories}
+        aiAvailable={status.available}
+        initialText={firstParam(query.text) ?? ''}
+        initialCategory={firstParam(query.category) ?? ''}
+        focusPhoto={firstParam(query.photo) === '1'}
+        locale={pageLocale}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
new file mode 100644
index 0000000..1b61457
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
@@ -0,0 +1,167 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { ChevronRight, Wrench } from 'lucide-react';
+import {
+  EmptyState,
+  LinkButton,
+  PageHeader,
+} from '@/components/ui';
+import type { LocaleCode, ProjectStatus } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import {
+  getCategoryDetail,
+  listTopCategories,
+  type CategoryView,
+} from '@/modules/categories/service';
+import { ProjectCard } from '@/modules/projects/components/ProjectCard';
+import { ProjectFilters } from '@/modules/projects/components/ProjectFilters';
+import { listProjects } from '@/modules/projects/service';
+import { PROJECT_STATUSES } from '@/modules/projects/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ProjectsPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  if (Array.isArray(value)) {
+    return value[0];
+  }
+  return value;
+}
+
+export default async function ProjectsPage({
+  params,
+  searchParams,
+}: ProjectsPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('projects');
+
+  const rawStatus = firstParam(query.status);
+  const status =
+    rawStatus && (PROJECT_STATUSES as readonly string[]).includes(rawStatus)
+      ? (rawStatus as ProjectStatus)
+      : undefined;
+  const category = firstParam(query.category);
+  const q = firstParam(query.q);
+  const cursor = firstParam(query.cursor);
+
+  const [categories, result] = await Promise.all([
+    listTopCategories(),
+    listProjects(user.id, { status, category, q, cursor }),
+  ]);
+
+  // A subcategory can arrive through ?category= from a field page; keep it
+  // visible in the filter select even though it is not a top-level field.
+  let selectCategories: CategoryView[] = categories;
+  if (
+    category &&
+    !categories.some((entry) => entry.slug === category)
+  ) {
+    const detail = await getCategoryDetail(category);
+    if (detail) {
+      selectCategories = [...categories, detail.category];
+    }
+  }
+
+  const hasFilters = Boolean(status || category || q);
+
+  const nextParams = new URLSearchParams();
+  if (status) {
+    nextParams.set('status', status);
+  }
+  if (category) {
+    nextParams.set('category', category);
+  }
+  if (q) {
+    nextParams.set('q', q);
+  }
+  if (result.nextCursor) {
+    nextParams.set('cursor', result.nextCursor);
+  }
+  const nextHref = result.nextCursor
+    ? `/projects?${nextParams.toString()}`
+    : null;
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('list.eyebrow')}
+        title={t('list.title')}
+        description={t('list.description')}
+        action={
+          <LinkButton href="/projects/new" variant="action">
+            <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('actions.startProject')}</span>
+          </LinkButton>
+        }
+      />
+
+      <ProjectFilters
+        categories={selectCategories}
+        locale={pageLocale}
+        current={{ q, status, category }}
+      />
+
+      {result.items.length > 0 ? (
+        <>
+          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="projects-list">
+            {result.items.map((project) => (
+              <li key={project.id} className="min-w-0">
+                <ProjectCard project={project} locale={pageLocale} />
+              </li>
+            ))}
+          </ul>
+
+          {nextHref ? (
+            <div className="flex justify-center">
+              <LinkButton href={nextHref} variant="secondary" size="lg">
+                <span>{t('list.nextPage')}</span>
+                <ChevronRight
+                  aria-hidden="true"
+                  className="h-4 w-4 rtl:-scale-x-100"
+                />
+              </LinkButton>
+            </div>
+          ) : null}
+        </>
+      ) : hasFilters ? (
+        <EmptyState
+          icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
+          title={t('list.noMatches')}
+          text={t('list.noMatchesText')}
+          action={
+            <LinkButton href="/projects" variant="secondary">
+              <span>{t('list.noMatchesAction')}</span>
+            </LinkButton>
+          }
+        />
+      ) : (
+        <EmptyState
+          icon={<Wrench aria-hidden="true" className="h-6 w-6" />}
+          title={t('list.emptyTitle')}
+          text={t('list.emptyText')}
+          action={
+            <LinkButton href="/projects/new" variant="action">
+              <span>{t('list.emptyAction')}</span>
+            </LinkButton>
+          }
+        />
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/projects/[id]/events/route.ts b/projects/sanad/product/src/app/api/projects/[id]/events/route.ts
new file mode 100644
index 0000000..38ea65d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/events/route.ts
@@ -0,0 +1,3 @@
+import { createProjectEventsGetRoute } from '@/modules/projects/http';
+
+export const GET = createProjectEventsGetRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/route.ts b/projects/sanad/product/src/app/api/projects/[id]/route.ts
new file mode 100644
index 0000000..48244df
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/route.ts
@@ -0,0 +1,9 @@
+import {
+  createProjectByIdDeleteRoute,
+  createProjectByIdGetRoute,
+  createProjectByIdPatchRoute,
+} from '@/modules/projects/http';
+
+export const GET = createProjectByIdGetRoute();
+export const PATCH = createProjectByIdPatchRoute();
+export const DELETE = createProjectByIdDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts b/projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts
new file mode 100644
index 0000000..dacadec
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts
@@ -0,0 +1,3 @@
+import { createProjectUploadsPostRoute } from '@/modules/projects/http';
+
+export const POST = createProjectUploadsPostRoute();
diff --git a/projects/sanad/product/src/app/api/projects/route.ts b/projects/sanad/product/src/app/api/projects/route.ts
new file mode 100644
index 0000000..6e19a17
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/route.ts
@@ -0,0 +1,7 @@
+import {
+  createProjectsListGetRoute,
+  createProjectsPostRoute,
+} from '@/modules/projects/http';
+
+export const GET = createProjectsListGetRoute();
+export const POST = createProjectsPostRoute();
diff --git a/projects/sanad/product/src/app/api/projects/suggest-category/route.ts b/projects/sanad/product/src/app/api/projects/suggest-category/route.ts
new file mode 100644
index 0000000..c648148
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/suggest-category/route.ts
@@ -0,0 +1,3 @@
+import { createProjectSuggestPostRoute } from '@/modules/projects/http';
+
+export const POST = createProjectSuggestPostRoute();
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index 108b570..ae45e3f 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -33,7 +33,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'home',
     href: '/',
     icon: 'house',
-    enabled: false,
+    enabled: true,
     phonePrimary: true,
   },
 
@@ -41,7 +41,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'explore',
     href: '/explore',
     icon: 'compass',
-    enabled: false,
+    enabled: true,
     phonePrimary: false,
   },
 
@@ -57,7 +57,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'projects',
     href: '/projects',
     icon: 'wrench',
-    enabled: false,
+    enabled: true,
     phonePrimary: true,
   },
 
diff --git a/projects/sanad/product/src/modules/categories/components/CategoryCard.tsx b/projects/sanad/product/src/modules/categories/components/CategoryCard.tsx
new file mode 100644
index 0000000..afa0210
--- /dev/null
+++ b/projects/sanad/product/src/modules/categories/components/CategoryCard.tsx
@@ -0,0 +1,60 @@
+import { ChevronRight } from 'lucide-react';
+import { getTranslations } from 'next-intl/server';
+import { Card, CardContent, LinkButton } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import type { CategoryView } from '../service';
+
+export type CategoryCardProps = {
+  category: CategoryView;
+  locale: LocaleCode;
+  highlighted?: boolean;
+};
+
+export async function CategoryCard({
+  category,
+  locale,
+  highlighted = false,
+}: CategoryCardProps) {
+  const t = await getTranslations('explore');
+
+  return (
+    <Card
+      as="article"
+      padding="md"
+      className="flex h-full flex-col justify-between gap-4"
+      data-category-slug={category.slug}
+    >
+      <CardContent className="mt-0">
+        <h3 className="text-lg font-semibold text-ink">
+          <Link
+            href={`/explore/${category.slug}`}
+            className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
+          >
+            <span className="break-words">{category.name[locale]}</span>
+          </Link>
+        </h3>
+        <p className="mt-1.5 max-w-[46ch] text-sm text-muted">
+          {category.description[locale]}
+        </p>
+        {highlighted ? (
+          <p className="mt-2 text-xs font-medium text-primary">{t('inYourInterests')}</p>
+        ) : null}
+      </CardContent>
+
+      <div className="mt-0">
+        <LinkButton
+          href={`/explore/${category.slug}`}
+          variant="secondary"
+          size="md"
+        >
+          <span>{t('openField')}</span>
+          <ChevronRight
+            aria-hidden="true"
+            className="h-4 w-4 rtl:-scale-x-100"
+          />
+        </LinkButton>
+      </div>
+    </Card>
+  );
+}
diff --git a/projects/sanad/product/src/modules/categories/service.ts b/projects/sanad/product/src/modules/categories/service.ts
new file mode 100644
index 0000000..94399ef
--- /dev/null
+++ b/projects/sanad/product/src/modules/categories/service.ts
@@ -0,0 +1,88 @@
+import 'server-only';
+import { and, asc, eq, isNull } from 'drizzle-orm';
+import { getDb, type Db } from '@/db/client';
+import { categories, type LocalizedText } from '@/db/schema';
+
+export type CategoryView = {
+  slug: string;
+  icon: string;
+  name: LocalizedText;
+  description: LocalizedText;
+  sort: number;
+};
+
+export type CategoryDetailView = {
+  category: CategoryView;
+  children: CategoryView[];
+};
+
+const CATEGORY_COLUMNS = {
+  slug: categories.slug,
+  icon: categories.icon,
+  name: categories.name,
+  description: categories.description,
+  sort: categories.sort,
+} as const;
+
+export async function listTopCategories(
+  dbOverride?: Db,
+): Promise<CategoryView[]> {
+  const db = dbOverride ?? (await getDb());
+  return db
+    .select(CATEGORY_COLUMNS)
+    .from(categories)
+    .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
+    .orderBy(asc(categories.sort), asc(categories.slug));
+}
+
+/**
+ * Popular-fields ordering: the user's interests first, then the catalogue
+ * order. Used by the home screen.
+ */
+export function orderCategoriesByInterests(
+  list: readonly CategoryView[],
+  interests: readonly string[],
+): CategoryView[] {
+  const interestSet = new Set(interests);
+  return [...list].sort((a, b) => {
+    const aInterest = interestSet.has(a.slug) ? 0 : 1;
+    const bInterest = interestSet.has(b.slug) ? 0 : 1;
+    if (aInterest !== bInterest) {
+      return aInterest - bInterest;
+    }
+    if (a.sort !== b.sort) {
+      return a.sort - b.sort;
+    }
+    return a.slug.localeCompare(b.slug);
+  });
+}
+
+export async function getCategoryDetail(
+  slug: string,
+  dbOverride?: Db,
+): Promise<CategoryDetailView | null> {
+  const db = dbOverride ?? (await getDb());
+
+  const [category] = await db
+    .select(CATEGORY_COLUMNS)
+    .from(categories)
+    .where(and(eq(categories.slug, slug), eq(categories.active, true)))
+    .limit(1);
+
+  if (!category) {
+    return null;
+  }
+
+  const children = await db
+    .select(CATEGORY_COLUMNS)
+    .from(categories)
+    .where(
+      and(
+        eq(categories.parentSlug, slug),
+        eq(categories.active, true),
+      ),
+    )
+    .orderBy(asc(categories.sort), asc(categories.slug));
+
+  return { category, children };
+}
diff --git a/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx b/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
new file mode 100644
index 0000000..f3219ca
--- /dev/null
+++ b/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
@@ -0,0 +1,73 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Camera, Wrench } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Field,
+  Textarea,
+} from '@/components/ui';
+import { Link, useRouter } from '@/i18n/navigation';
+
+export function HomeSearchBar() {
+  const t = useTranslations('home');
+  const router = useRouter();
+  const [text, setText] = useState('');
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    const trimmed = text.trim();
+    router.push(
+      trimmed.length > 0
+        ? `/projects/new?text=${encodeURIComponent(trimmed)}`
+        : '/projects/new',
+    );
+  };
+
+  return (
+    <div className="flex flex-col gap-4" data-testid="home-search-bar">
+      <form
+        onSubmit={handleSubmit}
+        className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
+      >
+        <Field label={t('searchLabel')}>
+          <Textarea
+            name="home-question"
+            rows={2}
+            value={text}
+            onChange={(event) => setText(event.target.value)}
+            placeholder={t('searchPlaceholder')}
+            maxLength={5000}
+          />
+        </Field>
+        <div className="flex justify-end">
+          <Button type="submit" variant="primary" size="lg">
+            <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
+            <span>{t('searchButton')}</span>
+          </Button>
+        </div>
+      </form>
+
+      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+        <Link
+          href="/projects/new?photo=1"
+          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control border border-transparent bg-action px-5 text-base font-medium text-on-solid transition-colors duration-150 select-none hover:bg-action-hover"
+          data-testid="home-upload-photo"
+        >
+          <Camera aria-hidden="true" className="h-5 w-5 shrink-0" />
+          <span>{t('uploadPhoto')}</span>
+        </Link>
+
+        <Link
+          href="/projects/new"
+          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-5 text-base font-medium text-on-solid transition-colors duration-150 select-none hover:bg-primary-hover"
+          data-testid="home-start-project"
+        >
+          <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
+          <span>{t('startProject')}</span>
+        </Link>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx b/projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx
new file mode 100644
index 0000000..1571a99
--- /dev/null
+++ b/projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx
@@ -0,0 +1,10 @@
+export type CommunitySlotProps = {
+  userId: string;
+  locale: 'en' | 'ar';
+};
+
+// Slot for task 25-community: community highlights on the home screen.
+// Returns null until that task fills it.
+export async function CommunitySlot(_props: CommunitySlotProps): Promise<null> {
+  return null;
+}
diff --git a/projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx b/projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx
new file mode 100644
index 0000000..f7fa6cb
--- /dev/null
+++ b/projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx
@@ -0,0 +1,89 @@
+import { Clock } from 'lucide-react';
+import { getTranslations } from 'next-intl/server';
+import { Badge, Card, CardContent, LinkButton, Section, Tech } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { listRecommendedLessons } from '@/modules/academy/service';
+import type { RecommendedLessonItem } from '@/modules/academy/types';
+import { Link } from '@/i18n/navigation';
+
+export type LessonsSlotProps = {
+  userId: string;
+  interests: readonly string[];
+  locale: LocaleCode;
+};
+
+export async function LessonsSlot({
+  userId,
+  interests,
+  locale,
+}: LessonsSlotProps) {
+  const t = await getTranslations('home');
+  const lessons = await listRecommendedLessons(
+    { id: userId, profile: { interests: [...interests] } },
+    3,
+  );
+
+  if (lessons.length === 0) {
+    return null;
+  }
+
+  return (
+    <Section
+      id="home-lessons"
+      title={t('lessonsTitle')}
+      description={t('lessonsDescription')}
+      action={
+        <LinkButton href="/academy" variant="secondary">
+          <span>{t('lessonsAll')}</span>
+        </LinkButton>
+      }
+    >
+      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
+        {lessons.map((lesson) => (
+          <LessonItem key={lesson.slug} lesson={lesson} locale={locale} />
+        ))}
+      </ul>
+    </Section>
+  );
+}
+
+type LessonItemProps = {
+  lesson: RecommendedLessonItem;
+  locale: LocaleCode;
+};
+
+async function LessonItem({ lesson, locale }: LessonItemProps) {
+  const t = await getTranslations('home');
+
+  return (
+    <li className="min-w-0">
+      <Card as="article" padding="md" className="flex h-full flex-col justify-between gap-3">
+        <CardContent className="mt-0">
+          <div className="flex flex-wrap items-center gap-2">
+            <Badge tone="primary">{t('lessonsLevel', { level: lesson.level })}</Badge>
+            {lesson.inUserInterests ? (
+              <Badge tone="success">{t('lessonsInInterests')}</Badge>
+            ) : null}
+          </div>
+          <h3 className="mt-2 min-w-0 text-base font-semibold text-ink">
+            <Link
+              href={`/academy/lesson/${lesson.slug}`}
+              className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
+            >
+              <span className="break-words">{lesson.title[locale]}</span>
+            </Link>
+          </h3>
+          <p className="mt-1 text-sm text-muted">
+            {t('lessonsCourse', { course: lesson.courseTitle[locale] })}
+          </p>
+          {lesson.minutes !== null ? (
+            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
+              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
+              <Tech>{t('lessonsMinutes', { minutes: lesson.minutes })}</Tech>
+            </p>
+          ) : null}
+        </CardContent>
+      </Card>
+    </li>
+  );
+}
diff --git a/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx b/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
new file mode 100644
index 0000000..d904e51
--- /dev/null
+++ b/projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
@@ -0,0 +1,11 @@
+export type SkillsSlotProps = {
+  userId: string;
+  locale: 'en' | 'ar';
+};
+
+// Slot for task 22-skills: the skill profile, practical assessments and
+// certificates summary on the home screen. Returns null until that task
+// fills it.
+export async function SkillsSlot(_props: SkillsSlotProps): Promise<null> {
+  return null;
+}
diff --git a/projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx b/projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx
new file mode 100644
index 0000000..06abe24
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx
@@ -0,0 +1,514 @@
+'use client';
+
+import { useEffect, useRef, useState, type FormEvent } from 'react';
+import { Camera, Wrench } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  CardContent,
+  CardHeader,
+  Confidence,
+  Field,
+  Notice,
+  RadioCards,
+  Section,
+  Select,
+  Textarea,
+  useToast,
+} from '@/components/ui';
+import type { LocaleCode, LocalizedText, ProjectKind } from '@/db/schema';
+import { Link, useRouter } from '@/i18n/navigation';
+import {
+  PhotoViewer,
+  type PhotoViewerImage,
+} from '@/modules/uploads/components/PhotoViewer';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
+import type { Upload } from '@/modules/uploads/types';
+import {
+  PROJECT_KINDS,
+  type ProjectCategorySuggestion,
+  type SuggestCategoryReason,
+} from '../types';
+
+export type NewProjectFormProps = {
+  categories: readonly { slug: string; name: LocalizedText }[];
+  aiAvailable: boolean;
+  initialText?: string;
+  initialCategory?: string;
+  focusPhoto?: boolean;
+  locale: LocaleCode;
+};
+
+type SuggestionPhase =
+  | { kind: 'idle' }
+  | { kind: 'asking' }
+  | { kind: 'suggested'; suggestion: ProjectCategorySuggestion }
+  | { kind: 'manual'; notice: SuggestCategoryReason | null };
+
+function isProjectKind(value: string): value is ProjectKind {
+  return (PROJECT_KINDS as readonly string[]).includes(value);
+}
+
+export function NewProjectForm({
+  categories,
+  aiAvailable,
+  initialText = '',
+  initialCategory = '',
+  focusPhoto = false,
+  locale,
+}: NewProjectFormProps) {
+  const t = useTranslations('projects');
+  const { toast } = useToast();
+  const router = useRouter();
+
+  const [kind, setKind] = useState<ProjectKind>('repair');
+  const [goal, setGoal] = useState(initialText);
+  const [categorySlug, setCategorySlug] = useState(initialCategory);
+  const [uploads, setUploads] = useState<Upload[]>([]);
+  const [uploadError, setUploadError] = useState<string | null>(null);
+  const [suggestion, setSuggestion] = useState<SuggestionPhase>({ kind: 'idle' });
+  const [creating, setCreating] = useState(false);
+  const [formError, setFormError] = useState<string | null>(null);
+
+  const [viewerOpen, setViewerOpen] = useState(false);
+  const [viewerIndex, setViewerIndex] = useState(0);
+
+  const uploadAreaRef = useRef<HTMLDivElement | null>(null);
+
+  useEffect(() => {
+    if (focusPhoto) {
+      uploadAreaRef.current?.scrollIntoView({ block: 'center' });
+    }
+  }, [focusPhoto]);
+
+  const photoUploads = uploads.filter((upload) => upload.kind === 'image');
+  const viewerImages: PhotoViewerImage[] = photoUploads.map((upload) => ({
+    id: upload.id,
+    src: upload.url,
+    alt: upload.originalName,
+    width: upload.width,
+    height: upload.height,
+  }));
+
+  const manualNoticeMessage = (notice: SuggestCategoryReason): string | null => {
+    switch (notice) {
+      case 'ai_unavailable':
+        return t('new.aiUnavailable');
+      case 'budget_reached':
+        return t('new.budgetReached');
+      case 'ai_failed':
+        return t('new.suggestFailed');
+      case 'category_outside_list':
+        return t('new.suggestInvalid');
+      default:
+        return null;
+    }
+  };
+
+  const readErrorMessage = async (response: Response): Promise<string> => {
+    try {
+      const payload = (await response.json()) as {
+        error?: { message?: string };
+      };
+      if (payload.error?.message) {
+        return payload.error.message;
+      }
+    } catch {
+      // Use fallback message.
+    }
+    return t('detail.loadError');
+  };
+
+  const createProject = async (payload: {
+    categorySlug: string;
+    title?: string;
+    kind: ProjectKind;
+  }): Promise<void> => {
+    setFormError(null);
+    setCreating(true);
+
+    try {
+      const response = await fetch('/api/projects', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          goal: goal.trim(),
+          kind: payload.kind,
+          categorySlug:
+            payload.categorySlug.length > 0 ? payload.categorySlug : null,
+          title: payload.title ?? null,
+        }),
+      });
+
+      if (!response.ok) {
+        setFormError(await readErrorMessage(response));
+        setCreating(false);
+        return;
+      }
+
+      const { project } = (await response.json()) as {
+        project: { id: string };
+      };
+
+      if (uploads.length > 0) {
+        const attachResponse = await fetch(
+          `/api/projects/${project.id}/uploads`,
+          {
+            method: 'POST',
+            headers: {
+              'Content-Type': 'application/json',
+              'x-locale': locale,
+            },
+            body: JSON.stringify({ uploadIds: uploads.map((u) => u.id) }),
+          },
+        );
+        if (!attachResponse.ok) {
+          // The project exists; attaching files can be retried from the
+          // project page, so continue to it and surface what happened.
+          toast({
+            tone: 'info',
+            title: t('new.attachFailedTitle'),
+            description: await readErrorMessage(attachResponse),
+          });
+        }
+      }
+
+      router.push(`/projects/${project.id}`);
+    } catch {
+      setFormError(t('detail.loadError'));
+      setCreating(false);
+    }
+  };
+
+  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+
+    if (goal.trim().length === 0) {
+      setFormError(t('new.goalRequired'));
+      return;
+    }
+
+    if (categorySlug.length > 0) {
+      await createProject({ categorySlug, kind });
+      return;
+    }
+
+    if (!aiAvailable) {
+      setSuggestion({ kind: 'manual', notice: 'ai_unavailable' });
+      return;
+    }
+
+    setSuggestion({ kind: 'asking' });
+    try {
+      const response = await fetch('/api/projects/suggest-category', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          goal: goal.trim(),
+          uploadIds: uploads.map((u) => u.id),
+        }),
+      });
+
+      if (!response.ok) {
+        setFormError(await readErrorMessage(response));
+        setSuggestion({ kind: 'idle' });
+        return;
+      }
+
+      const result = (await response.json()) as {
+        suggestion: ProjectCategorySuggestion | null;
+        reason: SuggestCategoryReason;
+      };
+
+      if (result.suggestion) {
+        setSuggestion({ kind: 'suggested', suggestion: result.suggestion });
+      } else {
+        setSuggestion({ kind: 'manual', notice: result.reason });
+      }
+    } catch {
+      setSuggestion({ kind: 'manual', notice: 'ai_failed' });
+    }
+  };
+
+  const kindOptions = PROJECT_KINDS.map((value) => ({
+    value,
+    label: t(`new.kinds.${value}.label`),
+    description: t(`new.kinds.${value}.description`),
+  }));
+
+  const showCategorySelect =
+    categorySlug.length > 0 || suggestion.kind === 'manual';
+
+  const createDisabled =
+    creating ||
+    suggestion.kind === 'asking' ||
+    (showCategorySelect && categorySlug.length === 0);
+
+  return (
+    <form
+      onSubmit={handleSubmit}
+      className="flex flex-col gap-6"
+      noValidate
+      data-testid="new-project-form"
+    >
+      {focusPhoto ? (
+        <Notice tone="info" title={t('new.photoNoticeTitle')}>
+          {t('new.photoHint')}
+        </Notice>
+      ) : null}
+
+      <Section
+        id="new-project-kind"
+        title={t('new.questionLabel')}
+        description={t('new.kindDescription')}
+      >
+        <RadioCards
+          name="new-project-kind"
+          value={kind}
+          onValueChange={(value) => {
+            if (isProjectKind(value)) {
+              setKind(value);
+            }
+          }}
+          columns={2}
+          options={kindOptions}
+        />
+        <p className="rounded-control border border-line bg-page p-3 text-sm text-muted">
+          {t(`new.kinds.${kind}.examples`)}
+        </p>
+      </Section>
+
+      <Section
+        id="new-project-goal"
+        title={t('new.goalLabel')}
+        description={t('new.goalHint')}
+      >
+        <Field label={t('new.goalLabel')} error={formError ?? undefined} required>
+          {(control) => (
+            <Textarea
+              id={control.id}
+              name="goal"
+              rows={4}
+              value={goal}
+              onChange={(event) => setGoal(event.target.value)}
+              placeholder={t('new.goalPlaceholder')}
+              maxLength={5000}
+              required={control.required}
+              aria-describedby={control.describedBy}
+              aria-invalid={control.invalid || undefined}
+            />
+          )}
+        </Field>
+      </Section>
+
+      <div ref={uploadAreaRef}>
+        <Section
+          id="new-project-photos"
+          title={t('new.photosLabel')}
+          description={t('new.photosHint')}
+        >
+          {uploadError ? (
+            <p role="alert" className="mb-3 text-sm font-medium text-danger">
+              {uploadError}
+            </p>
+          ) : null}
+
+          <UploadButton
+            kinds={['image', 'document']}
+            onUploaded={(upload) => {
+              setUploads((current) => [...current, upload]);
+            }}
+            onError={(message) => {
+              setUploadError(message);
+            }}
+          />
+
+          {uploads.length > 0 ? (
+            <div className="mt-4">
+              <UploadGrid
+                uploads={uploads}
+                onRemove={(upload) => {
+                  setUploads((current) =>
+                    current.filter((entry) => entry.id !== upload.id),
+                  );
+                }}
+                onOpen={(upload) => {
+                  const index = photoUploads.findIndex(
+                    (entry) => entry.id === upload.id,
+                  );
+                  if (index >= 0) {
+                    setViewerIndex(index);
+                    setViewerOpen(true);
+                  }
+                }}
+              />
+            </div>
+          ) : null}
+        </Section>
+      </div>
+
+      <Section
+        id="new-project-field"
+        title={t('new.fieldSectionTitle')}
+        description={t('new.fieldSectionDescription')}
+      >
+        {suggestion.kind === 'suggested' ? (
+          <Card padding="lg" data-testid="category-suggestion">
+            <CardHeader>
+              <h3 className="text-lg font-semibold text-ink">
+                {t('new.suggestionTitle')}
+              </h3>
+            </CardHeader>
+            <CardContent className="mt-2 flex flex-col gap-3">
+              <p className="text-base text-ink">
+                {t('new.suggestionBody', {
+                  category: suggestion.suggestion.categoryName[locale],
+                })}
+              </p>
+              <Confidence value={suggestion.suggestion.confidence} />
+              <p className="text-sm text-muted">
+                {t('new.suggestionTitleLabel', {
+                  title: suggestion.suggestion.title,
+                })}
+              </p>
+              <p className="text-sm text-muted">
+                {t('new.suggestionKindLabel', {
+                  kind: t(`kind.${suggestion.suggestion.kind}`),
+                })}
+              </p>
+              <div className="flex flex-wrap items-center gap-3">
+                <Button
+                  type="button"
+                  variant="action"
+                  loading={creating}
+                  onClick={() =>
+                    void createProject({
+                      categorySlug: suggestion.suggestion.categorySlug,
+                      title: suggestion.suggestion.title,
+                      kind: suggestion.suggestion.kind,
+                    })
+                  }
+                >
+                  <span>{t('new.useSuggestion')}</span>
+                </Button>
+                <Button
+                  type="button"
+                  variant="secondary"
+                  onClick={() =>
+                    setSuggestion({ kind: 'manual', notice: null })
+                  }
+                >
+                  <span>{t('new.chooseOwn')}</span>
+                </Button>
+              </div>
+            </CardContent>
+          </Card>
+        ) : null}
+
+        {suggestion.kind === 'asking' ? (
+          <p className="text-sm text-muted" role="status">
+            {t('new.suggesting')}
+          </p>
+        ) : null}
+
+        {suggestion.kind === 'manual' && suggestion.notice ? (
+          <Notice tone="info">{manualNoticeMessage(suggestion.notice)}</Notice>
+        ) : null}
+
+        {suggestion.kind === 'idle' && categorySlug.length === 0 ? (
+          <p className="text-sm text-muted">{t('new.fieldHint')}</p>
+        ) : null}
+
+        {showCategorySelect ? (
+          <Field
+            label={t('new.fieldLabel')}
+            required={suggestion.kind === 'manual'}
+            hint={
+              categorySlug.length === 0
+                ? t('new.titleFallbackHint')
+                : undefined
+            }
+          >
+            {(control) => (
+              <Select
+                id={control.id}
+                name="category"
+                value={categorySlug}
+                onChange={(event) => setCategorySlug(event.target.value)}
+                placeholder={t('new.fieldPlaceholder')}
+                options={categories.map((entry) => ({
+                  value: entry.slug,
+                  label: entry.name[locale],
+                }))}
+                required={control.required}
+                aria-describedby={control.describedBy}
+                aria-invalid={control.invalid || undefined}
+              />
+            )}
+          </Field>
+        ) : null}
+
+        {categorySlug.length > 0 && suggestion.kind === 'idle' ? (
+          <div className="flex flex-wrap items-center gap-2">
+            <p className="text-sm text-muted">
+              {t('new.fieldChosen', {
+                category:
+                  categories.find((entry) => entry.slug === categorySlug)?.name[
+                    locale
+                  ] ?? categorySlug,
+              })}
+            </p>
+            <Button
+              type="button"
+              variant="quiet"
+              onClick={() => setCategorySlug('')}
+            >
+              <span>{t('new.changeField')}</span>
+            </Button>
+          </div>
+        ) : null}
+      </Section>
+
+      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
+        <Link
+          href="/projects"
+          className="inline-flex min-h-11 items-center rounded-control px-4 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
+        >
+          {t('new.cancel')}
+        </Link>
+        {suggestion.kind !== 'suggested' ? (
+          <Button
+            type="submit"
+            variant="action"
+            size="lg"
+            loading={creating}
+            disabled={createDisabled}
+          >
+            {suggestion.kind === 'asking' ? (
+              <Camera aria-hidden="true" className="h-5 w-5 shrink-0" />
+            ) : (
+              <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
+            )}
+            <span>{creating ? t('new.creating') : t('new.createButton')}</span>
+          </Button>
+        ) : null}
+      </div>
+
+      <PhotoViewer
+        open={viewerOpen}
+        onClose={() => setViewerOpen(false)}
+        images={viewerImages}
+        index={viewerIndex}
+        onIndexChange={setViewerIndex}
+      />
+    </form>
+  );
+}
diff --git a/projects/sanad/product/src/modules/projects/components/ProjectCard.tsx b/projects/sanad/product/src/modules/projects/components/ProjectCard.tsx
new file mode 100644
index 0000000..a5f19c0
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/ProjectCard.tsx
@@ -0,0 +1,67 @@
+import { getTranslations } from 'next-intl/server';
+import { Badge, Card, CardContent } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import type { ProjectView } from '../types';
+import { PROJECT_STATUS_TONES } from './status-tone';
+
+export type ProjectCardProps = {
+  project: ProjectView;
+  locale: LocaleCode;
+  showUpdated?: boolean;
+};
+
+function formatUpdatedDate(iso: string, locale: LocaleCode): string {
+  return new Intl.DateTimeFormat(locale, {
+    day: 'numeric',
+    month: 'short',
+    year: 'numeric',
+  }).format(new Date(iso));
+}
+
+export async function ProjectCard({
+  project,
+  locale,
+  showUpdated = true,
+}: ProjectCardProps) {
+  const t = await getTranslations('projects');
+
+  return (
+    <Card as="article" padding="md" className="flex h-full flex-col gap-3" data-project-id={project.id}>
+      <div className="flex min-w-0 flex-col gap-2">
+        <div className="flex flex-wrap items-center gap-2">
+          <Badge tone={PROJECT_STATUS_TONES[project.status]}>
+            {t(`status.${project.status}`)}
+          </Badge>
+          <Badge tone="neutral">{t(`kind.${project.kind}`)}</Badge>
+          {project.categoryName ? (
+            <span className="text-sm text-muted">
+              {project.categoryName[locale]}
+            </span>
+          ) : null}
+        </div>
+
+        <h3 className="min-w-0 text-lg font-semibold text-ink">
+          <Link
+            href={`/projects/${project.id}`}
+            className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
+          >
+            <span className="break-words">{project.title}</span>
+          </Link>
+        </h3>
+
+        {project.goal ? (
+          <p className="line-clamp-2 max-w-[68ch] text-sm text-muted">
+            {project.goal}
+          </p>
+        ) : null}
+      </div>
+
+      {showUpdated ? (
+        <CardContent className="mt-auto text-xs text-muted">
+          {t('list.updated', { date: formatUpdatedDate(project.updatedAt, locale) })}
+        </CardContent>
+      ) : null}
+    </Card>
+  );
+}
diff --git a/projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx b/projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx
new file mode 100644
index 0000000..04136e6
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx
@@ -0,0 +1,127 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Search } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Field,
+  Input,
+  Select,
+  type SelectOption,
+} from '@/components/ui';
+import type { LocaleCode, LocalizedText, ProjectStatus } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+
+export type ProjectFiltersProps = {
+  categories: readonly { slug: string; name: LocalizedText }[];
+  locale: LocaleCode;
+  current: {
+    q?: string;
+    status?: ProjectStatus;
+    category?: string;
+  };
+};
+
+const STATUS_OPTIONS: readonly ProjectStatus[] = [
+  'draft',
+  'identifying',
+  'ready',
+  'active',
+  'paused',
+  'completed',
+  'abandoned',
+];
+
+export function ProjectFilters({
+  categories,
+  locale,
+  current,
+}: ProjectFiltersProps) {
+  const t = useTranslations('projects.list');
+  const tStatus = useTranslations('projects.status');
+  const router = useRouter();
+
+  const [q, setQ] = useState(current.q ?? '');
+  const [status, setStatus] = useState<string>(current.status ?? '');
+  const [category, setCategory] = useState(current.category ?? '');
+
+  const categoryOptions: SelectOption[] = [
+    { value: '', label: t('categoryAll') },
+    ...categories.map((entry) => ({
+      value: entry.slug,
+      label: entry.name[locale],
+    })),
+  ];
+
+  const statusOptions: SelectOption[] = [
+    { value: '', label: t('statusAll') },
+    ...STATUS_OPTIONS.map((value) => ({
+      value,
+      label: tStatus(value),
+    })),
+  ];
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    const params = new URLSearchParams();
+    const trimmedQ = q.trim();
+    if (trimmedQ.length > 0) {
+      params.set('q', trimmedQ);
+    }
+    if (status.length > 0) {
+      params.set('status', status);
+    }
+    if (category.length > 0) {
+      params.set('category', category);
+    }
+    const query = params.toString();
+    router.push(query.length > 0 ? `/projects?${query}` : '/projects');
+  };
+
+  return (
+    <form
+      onSubmit={handleSubmit}
+      className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
+      data-testid="project-filters"
+    >
+      <Field label={t('searchLabel')}>
+        <Input
+          type="search"
+          name="q"
+          value={q}
+          onChange={(event) => setQ(event.target.value)}
+          placeholder={t('searchPlaceholder')}
+          maxLength={200}
+        />
+      </Field>
+
+      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+        <Field label={t('statusFilter')}>
+          <Select
+            name="status"
+            value={status}
+            onChange={(event) => setStatus(event.target.value)}
+            options={statusOptions}
+          />
+        </Field>
+
+        <Field label={t('categoryFilter')}>
+          <Select
+            name="category"
+            value={category}
+            onChange={(event) => setCategory(event.target.value)}
+            options={categoryOptions}
+          />
+        </Field>
+      </div>
+
+      <div className="flex justify-end">
+        <Button type="submit" variant="primary">
+          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('apply')}</span>
+        </Button>
+      </div>
+    </form>
+  );
+}
diff --git a/projects/sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx b/projects/sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx
new file mode 100644
index 0000000..5919e0c
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx
@@ -0,0 +1,352 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Pencil, Pause, Play, Trash2 } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  ConfirmDialog,
+  Dialog,
+  Field,
+  Input,
+  Select,
+  Textarea,
+  useToast,
+} from '@/components/ui';
+import type {
+  LocaleCode,
+  LocalizedText,
+  ProjectKind,
+  ProjectStatus,
+} from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import {
+  PROJECT_KINDS,
+  type ProjectDetailView,
+} from '../types';
+
+export type ProjectHeaderActionsProps = {
+  project: Pick<
+    ProjectDetailView,
+    'id' | 'title' | 'goal' | 'kind' | 'status' | 'categorySlug'
+  >;
+  categories: readonly { slug: string; name: LocalizedText }[];
+  allowedStatuses: readonly ProjectStatus[];
+  locale: LocaleCode;
+};
+
+function statusActionKey(
+  current: ProjectStatus,
+  target: ProjectStatus,
+): 'toActive' | 'reopen' | 'toIdentifying' | 'toReady' | 'toPaused' | 'toCompleted' | 'toAbandoned' | 'toDraft' {
+  if (target === 'active' && (current === 'completed' || current === 'abandoned')) {
+    return 'reopen';
+  }
+  switch (target) {
+    case 'identifying':
+      return 'toIdentifying';
+    case 'ready':
+      return 'toReady';
+    case 'active':
+      return 'toActive';
+    case 'paused':
+      return 'toPaused';
+    case 'completed':
+      return 'toCompleted';
+    case 'abandoned':
+      return 'toAbandoned';
+    case 'draft':
+      return 'toDraft';
+  }
+}
+
+export function ProjectHeaderActions({
+  project,
+  categories,
+  allowedStatuses,
+  locale,
+}: ProjectHeaderActionsProps) {
+  const t = useTranslations('projects');
+  const { toast } = useToast();
+  const router = useRouter();
+
+  const [editOpen, setEditOpen] = useState(false);
+  const [editTitle, setEditTitle] = useState(project.title);
+  const [editGoal, setEditGoal] = useState(project.goal ?? '');
+  const [editCategory, setEditCategory] = useState(project.categorySlug ?? '');
+  const [editKind, setEditKind] = useState<string>(project.kind);
+  const [savingEdit, setSavingEdit] = useState(false);
+  const [editError, setEditError] = useState<string | null>(null);
+
+  const [changingStatus, setChangingStatus] = useState<ProjectStatus | null>(null);
+  const [statusError, setStatusError] = useState<string | null>(null);
+
+  const [deleteOpen, setDeleteOpen] = useState(false);
+  const [deleting, setDeleting] = useState(false);
+  const [deleteError, setDeleteError] = useState<string | null>(null);
+
+  const readErrorMessage = async (response: Response): Promise<string> => {
+    try {
+      const payload = (await response.json()) as {
+        error?: { message?: string };
+      };
+      if (payload.error?.message) {
+        return payload.error.message;
+      }
+    } catch {
+      // Use fallback message.
+    }
+    return t('detail.loadError');
+  };
+
+  const openEdit = () => {
+    setEditTitle(project.title);
+    setEditGoal(project.goal ?? '');
+    setEditCategory(project.categorySlug ?? '');
+    setEditKind(project.kind);
+    setEditError(null);
+    setEditOpen(true);
+  };
+
+  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setEditError(null);
+    setSavingEdit(true);
+
+    try {
+      const response = await fetch(`/api/projects/${project.id}`, {
+        method: 'PATCH',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          title: editTitle.trim(),
+          goal: editGoal.trim(),
+          categorySlug: editCategory.length > 0 ? editCategory : null,
+          kind: editKind,
+        }),
+      });
+
+      if (!response.ok) {
+        setEditError(await readErrorMessage(response));
+        setSavingEdit(false);
+        return;
+      }
+
+      setSavingEdit(false);
+      setEditOpen(false);
+      toast({
+        tone: 'success',
+        title: t('detail.savedToastTitle'),
+        description: t('detail.savedToastDescription'),
+      });
+      router.refresh();
+    } catch {
+      setEditError(t('detail.loadError'));
+      setSavingEdit(false);
+    }
+  };
+
+  const handleChangeStatus = async (next: ProjectStatus) => {
+    setStatusError(null);
+    setChangingStatus(next);
+
+    try {
+      const response = await fetch(`/api/projects/${project.id}`, {
+        method: 'PATCH',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({ status: next }),
+      });
+
+      if (!response.ok) {
+        setStatusError(await readErrorMessage(response));
+        setChangingStatus(null);
+        return;
+      }
+
+      setChangingStatus(null);
+      router.refresh();
+    } catch {
+      setStatusError(t('detail.loadError'));
+      setChangingStatus(null);
+    }
+  };
+
+  const handleDelete = async () => {
+    setDeleteError(null);
+    setDeleting(true);
+
+    try {
+      const response = await fetch(`/api/projects/${project.id}`, {
+        method: 'DELETE',
+        headers: { 'x-locale': locale },
+      });
+
+      if (!response.ok) {
+        setDeleteError(await readErrorMessage(response));
+        setDeleting(false);
+        return;
+      }
+
+      toast({
+        tone: 'success',
+        title: t('detail.deletedToastTitle'),
+      });
+      router.push('/projects');
+    } catch {
+      setDeleteError(t('detail.loadError'));
+      setDeleting(false);
+    }
+  };
+
+  return (
+    <div className="flex flex-col items-stretch gap-3 sm:items-end">
+      <div className="flex flex-wrap items-center gap-2" data-testid="project-status-actions">
+        {allowedStatuses.map((target) => {
+          const key = statusActionKey(project.status, target);
+          return (
+            <Button
+              key={target}
+              variant="secondary"
+              loading={changingStatus === target}
+              disabled={changingStatus !== null && changingStatus !== target}
+              onClick={() => void handleChangeStatus(target)}
+              data-status-target={target}
+            >
+              {target === 'paused' ? (
+                <Pause aria-hidden="true" className="h-4 w-4 shrink-0" />
+              ) : target === 'active' ? (
+                <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
+              ) : null}
+              <span>{t(`actions.${key}`)}</span>
+            </Button>
+          );
+        })}
+
+        <Button variant="secondary" onClick={openEdit}>
+          <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('actions.edit')}</span>
+        </Button>
+
+        <Button variant="danger" onClick={() => setDeleteOpen(true)}>
+          <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('actions.delete')}</span>
+        </Button>
+      </div>
+
+      {statusError ? (
+        <p role="alert" className="text-sm font-medium text-danger">
+          {statusError}
+        </p>
+      ) : null}
+
+      <Dialog
+        open={editOpen}
+        onClose={() => {
+          if (!savingEdit) {
+            setEditOpen(false);
+          }
+        }}
+        title={t('detail.editTitle')}
+        description={t('detail.editDescription')}
+        closeOnBackdropClick={!savingEdit}
+      >
+        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4" noValidate>
+          {editError ? (
+            <p role="alert" className="text-sm font-medium text-danger">
+              {editError}
+            </p>
+          ) : null}
+
+          <Field label={t('detail.editFieldLabel')} required>
+            <Input
+              type="text"
+              name="title"
+              value={editTitle}
+              onChange={(event) => setEditTitle(event.target.value)}
+              maxLength={200}
+            />
+          </Field>
+
+          <Field label={t('detail.editGoalLabel')}>
+            <Textarea
+              name="goal"
+              rows={4}
+              value={editGoal}
+              onChange={(event) => setEditGoal(event.target.value)}
+              maxLength={5000}
+            />
+          </Field>
+
+          <Field label={t('detail.editCategoryLabel')}>
+            <Select
+              name="category"
+              value={editCategory}
+              onChange={(event) => setEditCategory(event.target.value)}
+              placeholder={t('detail.editCategoryPlaceholder')}
+              options={categories.map((entry) => ({
+                value: entry.slug,
+                label: entry.name[locale],
+              }))}
+            />
+          </Field>
+
+          <Field label={t('detail.editKindLabel')}>
+            <Select
+              name="kind"
+              value={editKind}
+              onChange={(event) => setEditKind(event.target.value)}
+              options={PROJECT_KINDS.map((value) => ({
+                value,
+                label: t(`kind.${value}`),
+              }))}
+            />
+          </Field>
+
+          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
+            <Button
+              type="button"
+              variant="secondary"
+              disabled={savingEdit}
+              onClick={() => setEditOpen(false)}
+            >
+              {t('detail.cancel')}
+            </Button>
+            <Button
+              type="submit"
+              variant="primary"
+              loading={savingEdit}
+              disabled={editTitle.trim().length === 0}
+            >
+              {t('detail.save')}
+            </Button>
+          </div>
+        </form>
+      </Dialog>
+
+      <ConfirmDialog
+        open={deleteOpen}
+        onClose={() => {
+          if (!deleting) {
+            setDeleteOpen(false);
+          }
+        }}
+        onConfirm={handleDelete}
+        title={t('actions.deleteTitle')}
+        description={t('actions.deleteDescription')}
+        confirmLabel={t('actions.delete')}
+        loading={deleting}
+      />
+
+      {deleteError ? (
+        <p role="alert" className="text-sm font-medium text-danger">
+          {deleteError}
+        </p>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx b/projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx
new file mode 100644
index 0000000..de76ee1
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx
@@ -0,0 +1,93 @@
+import { getTranslations } from 'next-intl/server';
+import { Card } from '@/components/ui';
+import type { LocaleCode, ProjectStatus } from '@/db/schema';
+import type { ProjectEventView } from '../types';
+
+export type ProjectTimelineProps = {
+  events: readonly ProjectEventView[];
+  locale: LocaleCode;
+};
+
+function formatEventDate(iso: string, locale: LocaleCode): string {
+  return new Intl.DateTimeFormat(locale, {
+    day: 'numeric',
+    month: 'short',
+    year: 'numeric',
+    hour: '2-digit',
+    minute: '2-digit',
+  }).format(new Date(iso));
+}
+
+function isProjectStatus(value: unknown): value is ProjectStatus {
+  return (
+    value === 'draft' ||
+    value === 'identifying' ||
+    value === 'ready' ||
+    value === 'active' ||
+    value === 'paused' ||
+    value === 'completed' ||
+    value === 'abandoned'
+  );
+}
+
+export async function ProjectTimeline({ events, locale }: ProjectTimelineProps) {
+  const t = await getTranslations('projects');
+  const tStatus = await getTranslations('projects.status');
+
+  if (events.length === 0) {
+    return (
+      <Card padding="md">
+        <p className="text-sm text-muted">{t('detail.timelineEmpty')}</p>
+      </Card>
+    );
+  }
+
+  return (
+    <ol className="flex flex-col gap-3" data-testid="project-timeline">
+      {events.map((event) => {
+        const date = formatEventDate(event.createdAt, locale);
+
````

Cut off after 3000 of 5617 lines. See the rest with: git show be46a81
