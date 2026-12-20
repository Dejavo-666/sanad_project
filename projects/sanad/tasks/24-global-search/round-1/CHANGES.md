# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `67a3af8`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0024_search.sql                        |  69 ++++++
 projects/sanad/product/messages/ar/search.json                              |  88 ++++++++
 projects/sanad/product/messages/en/search.json                              |  88 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx               |  12 +-
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx                    |   1 +
 projects/sanad/product/src/app/[locale]/(app)/search/page.tsx               |  98 +++++++++
 projects/sanad/product/src/app/api/search/photo/route.ts                    |  15 ++
 projects/sanad/product/src/app/api/search/route.ts                          |  49 +++++
 projects/sanad/product/src/components/shell/AppShell.tsx                    |   6 +-
 projects/sanad/product/src/components/shell/SideNav.tsx                     |  16 +-
 projects/sanad/product/src/components/shell/TopBar.tsx                      |  49 +++--
 projects/sanad/product/src/db/schema/index.ts                               |   2 +
 projects/sanad/product/src/db/schema/projects.ts                            |   2 +
 projects/sanad/product/src/db/schema/search.ts                              |  60 ++++++
 projects/sanad/product/src/db/text.ts                                       |  20 +-
 projects/sanad/product/src/lib/search-normalize.ts                          |  19 ++
 projects/sanad/product/src/modules/academy/loader.ts                        |  15 ++
 projects/sanad/product/src/modules/accounts/export-registry.ts              |   2 +
 projects/sanad/product/src/modules/community/search-provider.ts             |  11 +
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx    |   4 +-
 projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx        |  49 +----
 projects/sanad/product/src/modules/projects/service.ts                      |  16 +-
 projects/sanad/product/src/modules/search/components/PhotoChips.tsx         | 169 +++++++++++++++
 projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx   | 294 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchBox.tsx          | 285 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx  |   2 +
 projects/sanad/product/src/modules/search/components/SearchFilters.tsx      | 186 ++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchResults.tsx      | 176 ++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchText.tsx         |  61 ++++++
 projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx    | 282 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/display.ts                        |  37 ++++
 projects/sanad/product/src/modules/search/embedding-cache.ts                |  51 +++++
 projects/sanad/product/src/modules/search/history.ts                        |  88 ++++++++
 projects/sanad/product/src/modules/search/job-deps.ts                       |  28 +++
 projects/sanad/product/src/modules/search/jobs.ts                           |  58 ++++-
 projects/sanad/product/src/modules/search/lesson-index.ts                   | 273 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/photo-cleanup.ts                  |  63 ++++++
 projects/sanad/product/src/modules/search/photo-job.ts                      | 173 +++++++++++++++
 projects/sanad/product/src/modules/search/photo-prompts.ts                  |  54 +++++
 projects/sanad/product/src/modules/search/photo-query.ts                    |  13 ++
 projects/sanad/product/src/modules/search/photo.ts                          |  53 +++++
 projects/sanad/product/src/modules/search/product-context.ts                |  47 +++++
 projects/sanad/product/src/modules/search/providers.ts                      |  30 +++
 projects/sanad/product/src/modules/search/providers/categories.ts           |  92 ++++++++
 projects/sanad/product/src/modules/search/providers/documents.ts            | 335 +++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/facts.ts                | 131 ++++++++++++
 projects/sanad/product/src/modules/search/providers/fixes.ts                | 268 +++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/guides.ts               | 280 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/lesson-rows.ts          |  54 +++++
 projects/sanad/product/src/modules/search/providers/lessons.ts              | 370 ++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/projects.ts             | 157 ++++++++++++++
 projects/sanad/product/src/modules/search/providers/records.ts              | 226 ++++++++++++++++++++
 projects/sanad/product/src/modules/search/query-context.ts                  |  50 +++++
 projects/sanad/product/src/modules/search/query-syntax.ts                   | 355 +++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/query-terms.ts                    | 116 ++++++++++
 projects/sanad/product/src/modules/search/query.ts                          | 211 +++++++++++++++++++
 projects/sanad/product/src/modules/search/ranking.ts                        | 267 +++++++++++++++++++++++
 projects/sanad/product/src/modules/search/rate-limit.ts                     |   5 +
 projects/sanad/product/src/modules/search/service.ts                        | 384 +++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/suggestions.ts                    | 205 ++++++++++++++++++
 projects/sanad/product/src/modules/search/types.ts                          | 257 ++++++++++++++++++++++
 projects/sanad/product/src/modules/search/user-data.ts                      |  42 ++++
 projects/sanad/product/src/modules/search/word-query.ts                     |  33 +++
 projects/sanad/product/src/modules/search/word-variants.ts                  | 166 +++++++++++++++
 projects/sanad/product/src/server/jobs.ts                                   |  14 +-
 projects/sanad/product/tests/e2e/search.spec.ts                             | 213 +++++++++++++++++++
 projects/sanad/product/tests/fixtures/ai/search.photo.json                  |  11 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   9 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/search/helpers.ts                         | 410 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/lesson-index.test.ts               | 245 +++++++++++++++++++++
 projects/sanad/product/tests/unit/search/performance.test.ts                | 194 +++++++++++++++++
 projects/sanad/product/tests/unit/search/photo.test.ts                      | 357 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/query.test.ts                      | 167 +++++++++++++++
 projects/sanad/product/tests/unit/search/service-privacy.test.ts            | 377 +++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/service-ranking.test.ts            | 370 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                | 143 +++++++++++++
 projects/sanad/product/tests/unit/senior/24-global-search/fix-a2.test.ts    | 178 ++++++++++++++++
 .../product/tests/unit/senior/24-global-search/meaning-and-cache.test.ts    | 192 +++++++++++++++++
 .../sanad/product/tests/unit/senior/24-global-search/photo-edge.test.ts     | 224 ++++++++++++++++++++
 .../sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts     | 169 +++++++++++++++
 .../product/tests/unit/senior/24-global-search/service-boundaries.test.ts   | 359 +++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/24-global-search/service-exact-code.test.ts   | 169 +++++++++++++++
 .../product/tests/unit/senior/24-global-search/ui-and-messages.test.ts      | 197 +++++++++++++++++
 85 files changed, 11028 insertions(+), 91 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0024_search.sql b/projects/sanad/product/db/migrations/0024_search.sql
new file mode 100644
index 0000000..579f131
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0024_search.sql
@@ -0,0 +1,69 @@
+-- Task 24: global search indexes, projects search vector and photo search tracking.
+
+CREATE TABLE lesson_search (
+  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
+  locale text NOT NULL CHECK (locale IN ('en', 'ar')),
+  content_version integer NOT NULL,
+  text text NOT NULL,
+  search tsvector,
+  embedding vector(768),
+  updated_at timestamptz NOT NULL DEFAULT now(),
+  PRIMARY KEY (lesson_id, locale)
+);
+
+CREATE INDEX lesson_search_search_gin_idx ON lesson_search USING gin (search);
+CREATE INDEX lesson_search_embedding_hnsw_idx ON lesson_search USING hnsw (embedding vector_cosine_ops);
+
+CREATE OR REPLACE FUNCTION sanad_search_normalize(input text)
+RETURNS text
+LANGUAGE sql
+IMMUTABLE
+AS $$
+  SELECT lower(
+    translate(
+      coalesce(input, ''),
+      E'\u0622\u0623\u0625\u0671\u0649\u0629\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'
+        || E'\u0610\u0611\u0612\u0613\u0614\u0615\u0616\u0617\u0618\u0619\u061A\u0640\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0659\u065A\u065B\u065C\u065D\u065E\u065F\u0670\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC\u06DF\u06E0\u06E1\u06E2\u06E3\u06E4\u06E7\u06E8\u06EA\u06EB\u06EC\u06ED',
+      E'\u0627\u0627\u0627\u0627\u064A\u0647'
+        || '01234567890123456789'
+    )
+  )
+$$;
+
+ALTER TABLE projects
+  ADD COLUMN search tsvector;
+
+UPDATE projects
+SET search = to_tsvector(
+  'simple',
+  sanad_search_normalize(coalesce(title, '') || ' ' || coalesce(goal, ''))
+);
+
+CREATE INDEX projects_search_gin_idx ON projects USING gin (search);
+
+CREATE OR REPLACE FUNCTION projects_search_vector_update()
+RETURNS trigger
+LANGUAGE plpgsql
+AS $$
+BEGIN
+  NEW.search := to_tsvector(
+    'simple',
+    sanad_search_normalize(coalesce(NEW.title, '') || ' ' || coalesce(NEW.goal, ''))
+  );
+  RETURN NEW;
+END;
+$$;
+
+CREATE TRIGGER projects_search_vector_trigger
+  BEFORE INSERT OR UPDATE OF title, goal ON projects
+  FOR EACH ROW EXECUTE FUNCTION projects_search_vector_update();
+
+CREATE TABLE search_photos (
+  upload_id text PRIMARY KEY REFERENCES uploads(id) ON DELETE CASCADE,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  understood jsonb NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX search_photos_user_id_idx ON search_photos(user_id);
+CREATE INDEX search_photos_created_at_idx ON search_photos(created_at);
diff --git a/projects/sanad/product/messages/ar/search.json b/projects/sanad/product/messages/ar/search.json
new file mode 100644
index 0000000..fbbfe11
--- /dev/null
+++ b/projects/sanad/product/messages/ar/search.json
@@ -0,0 +1,88 @@
+{
+  "eyebrow": "البحث",
+  "title": "بحث واحد لكل شيء",
+  "description": "ابحث في مشاريعك وسجلاتك ومستنداتك وأدلتك وحلول المستخدمين والدروس والمجالات بالسؤال أو رقم الطراز أو العَرَض أو الصورة.",
+  "inputLabel": "ابحث في كل شيء",
+  "placeholder": "اسأل سؤالاً أو اكتب رقم طراز أو عَرَضاً…",
+  "submit": "ابحث",
+  "suggestionsLabel": "اقتراحات البحث",
+  "suggestionCount": "{count, plural, =0 {لا توجد اقتراحات} one {اقتراح واحد} two {اقتراحان} few {# اقتراحات} many {# اقتراحاً} other {# اقتراح}}",
+  "suggestionTypes": {
+    "project": "مشروع",
+    "document": "مستند",
+    "model": "طراز",
+    "lesson": "درس",
+    "category": "مجال"
+  },
+  "resultCount": "{count, plural, =0 {لا توجد نتائج} one {نتيجة واحدة} two {نتيجتان} few {# نتائج} many {# نتيجة} other {# نتيجة}}",
+  "aiOffNote": "البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط.",
+  "groups": {
+    "projects": "مشاريعك",
+    "documents": "مستنداتك",
+    "guides": "أدلّتك",
+    "fixes": "حلول مشتركة",
+    "lessons": "الدروس",
+    "categories": "الفئات",
+    "community": "المجتمع"
+  },
+  "showAll": "عرض الكل",
+  "loadAllFailed": "لم نتمكن من عرض كل النتائج. حاول مرة أخرى.",
+  "trust": {
+    "own": "خاص بك",
+    "shared": "مشاركة من المستخدمين",
+    "catalog": "من الفهرس"
+  },
+  "pageLabel": "صفحة {page}",
+  "languageTag": {
+    "en": "الإنجليزية",
+    "ar": "العربية"
+  },
+  "filters": {
+    "heading": "تصفية النتائج",
+    "type": "النوع",
+    "allTypes": "كل الأنواع",
+    "category": "المجال",
+    "allCategories": "كل المجالات",
+    "manufacturer": "الشركة المصنّعة",
+    "manufacturerPlaceholder": "مثل Bosch",
+    "onlyMine": "خاصتي فقط",
+    "sort": "الترتيب",
+    "sortBest": "الأفضل تطابقاً",
+    "sortNewest": "الأحدث",
+    "apply": "تطبيق التصفية",
+    "clear": "مسح التصفية"
+  },
+  "noResults": {
+    "title": "لم نجد نتائج لـ «{text}».",
+    "askExpert": "اسأل الخبير الذكي",
+    "startProject": "ابدأ مشروعاً"
+  },
+  "history": {
+    "title": "عمليات البحث الأخيرة",
+    "clear": "مسح السجل",
+    "itemLabel": "ابحث مرة أخرى عن {term}"
+  },
+  "photo": {
+    "title": "البحث بالصورة",
+    "description": "ارفع صورة لملصق أو لوحة بيانات أو قطعة. نقرؤها ونبحث بالأكواد والكلمات التي نجدها، ثم نحذف الصورة بعد 24 ساعة إلا إذا استُخدمت في مشروع.",
+    "uploadError": "لم نتمكن من قراءة الصورة الآن. حاول مرة أخرى.",
+    "jobFailed": "لم يكتمل البحث بالصورة. حاول مرة أخرى.",
+    "reading": "نقرأ الصورة…",
+    "searching": "نبحث بما فهمناه…",
+    "understood": "فهمنا: {what}",
+    "codesPrefix": "، الأكواد: ",
+    "understoodLine": "فهمنا: {what}، الأكواد: {codes}",
+    "codesLabel": "الأكواد",
+    "wordsLabel": "كلمات البحث",
+    "codeChipLabel": "الكود {index}",
+    "wordChipLabel": "كلمة البحث {index}",
+    "removeCode": "إزالة الكود {value}",
+    "removeWord": "إزالة كلمة البحث {value}",
+    "addWord": "أضف كلمة",
+    "addCode": "أضف كوداً",
+    "editHint": "عدّل أي كلمة أو احذفها لتبحث مرة أخرى بكلماتك. هذا لا يستخدم الذكاء الاصطناعي مرة أخرى.",
+    "rerunning": "نحدّث النتائج…",
+    "rerunFailed": "لم نتمكن من تحديث البحث بالكلمات. حاول مرة أخرى."
+  },
+  "checkValue": "راجع هذه القيمة في الدليل"
+}
diff --git a/projects/sanad/product/messages/en/search.json b/projects/sanad/product/messages/en/search.json
new file mode 100644
index 0000000..461d645
--- /dev/null
+++ b/projects/sanad/product/messages/en/search.json
@@ -0,0 +1,88 @@
+{
+  "eyebrow": "Search",
+  "title": "One search for everything",
+  "description": "Find your projects, records, documents, guides, shared fixes, lessons and fields by question, model number, symptom or photo.",
+  "inputLabel": "Search everything",
+  "placeholder": "Ask a question, a model number or a symptom…",
+  "submit": "Search",
+  "suggestionsLabel": "Search suggestions",
+  "suggestionCount": "{count, plural, =0 {No suggestions} one {1 suggestion} other {# suggestions}}",
+  "suggestionTypes": {
+    "project": "Project",
+    "document": "Document",
+    "model": "Model",
+    "lesson": "Lesson",
+    "category": "Field"
+  },
+  "resultCount": "{count, plural, =0 {No results} one {1 result} other {# results}}",
+  "aiOffNote": "Search by meaning is off right now; results match your words only.",
+  "groups": {
+    "projects": "Your projects",
+    "documents": "Your documents",
+    "guides": "Your guides",
+    "fixes": "Shared fixes",
+    "lessons": "Lessons",
+    "categories": "Categories",
+    "community": "Community"
+  },
+  "showAll": "Show all",
+  "loadAllFailed": "Could not load all results. Please try again.",
+  "trust": {
+    "own": "Your own",
+    "shared": "Shared by users",
+    "catalog": "Catalogue"
+  },
+  "pageLabel": "Page {page}",
+  "languageTag": {
+    "en": "English",
+    "ar": "Arabic"
+  },
+  "filters": {
+    "heading": "Filter results",
+    "type": "Type",
+    "allTypes": "All types",
+    "category": "Field",
+    "allCategories": "All fields",
+    "manufacturer": "Manufacturer",
+    "manufacturerPlaceholder": "For example Bosch",
+    "onlyMine": "Only mine",
+    "sort": "Sort",
+    "sortBest": "Best match",
+    "sortNewest": "Newest",
+    "apply": "Apply filters",
+    "clear": "Clear filters"
+  },
+  "noResults": {
+    "title": "Nothing matched “{text}”.",
+    "askExpert": "Ask the AI expert",
+    "startProject": "Start a project"
+  },
+  "history": {
+    "title": "Recent searches",
+    "clear": "Clear history",
+    "itemLabel": "Search again for {term}"
+  },
+  "photo": {
+    "title": "Search by photo",
+    "description": "Upload a photo of a label, rating plate or part. We read it, search with the codes and words we find, and delete the photo after 24 hours unless it is used in a project.",
+    "uploadError": "We could not read that photo right now. Please try again.",
+    "jobFailed": "The photo search could not be completed. Please try again.",
+    "reading": "Reading the photo…",
+    "searching": "Searching with what we read…",
+    "understood": "We understood: {what}",
+    "codesPrefix": ", codes: ",
+    "understoodLine": "We understood: {what}, codes: {codes}",
+    "codesLabel": "Codes",
+    "wordsLabel": "Search words",
+    "codeChipLabel": "Code {index}",
+    "wordChipLabel": "Search word {index}",
+    "removeCode": "Remove code {value}",
+    "removeWord": "Remove search word {value}",
+    "addWord": "Add a word",
+    "addCode": "Add a code",
+    "editHint": "Edit or remove any chip to search again with your words. This does not use AI again.",
+    "rerunning": "Updating results…",
+    "rerunFailed": "Could not update the word search. Please try again."
+  },
+  "checkValue": "check this value in the manual"
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
index 1c38d02..137981c 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
@@ -13,9 +13,17 @@ export const dynamic = 'force-dynamic';
 
 type ExpertPageProps = {
   params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
 };
 
-export default async function ExpertPage({ params }: ExpertPageProps) {
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+export default async function ExpertPage({
+  params,
+  searchParams,
+}: ExpertPageProps) {
   const { locale } = await params;
 
   if (!hasLocale(routing.locales, locale)) {
@@ -24,6 +32,7 @@ export default async function ExpertPage({ params }: ExpertPageProps) {
 
   setRequestLocale(locale);
   const pageLocale = locale as LocaleCode;
+  const query = await searchParams;
 
   const user = await requirePageUser({ locale: pageLocale });
   const [t, conversations] = await Promise.all([
@@ -46,6 +55,7 @@ export default async function ExpertPage({ params }: ExpertPageProps) {
         aiStatus={status}
         initialConversations={conversations}
         initialConversation={null}
+        initialText={firstParam(query.text) ?? ''}
       />
     </div>
   );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
index 8b81439..f121115 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
@@ -20,6 +20,7 @@ export default async function AppLayout({ children }: AppLayoutProps) {
         role: user.role,
       }}
       items={user.profile.onboardedAt ? undefined : []}
+      showSearch={user.profile.onboardedAt !== null}
     >
       {children}
     </AppShell>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
new file mode 100644
index 0000000..b25240a
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
@@ -0,0 +1,98 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { listTopCategories } from '@/modules/categories/service';
+import type { SearchFilterValues } from '@/modules/search/components/SearchFilters';
+import { SearchWorkspace } from '@/modules/search/components/SearchWorkspace';
+import { search } from '@/modules/search/service';
+import { SEARCH_DEFAULT_LIMIT, SEARCH_SHOW_ALL_LIMIT } from '@/modules/search/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type SearchPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+export default async function SearchPage({
+  params,
+  searchParams,
+}: SearchPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('search');
+
+  const q = (firstParam(query.q) ?? '').trim();
+  const type = firstParam(query.type) ?? '';
+  const category = firstParam(query.category) ?? '';
+  const manufacturer = firstParam(query.manufacturer) ?? '';
+  const onlyMineRaw = firstParam(query.onlyMine);
+  const onlyMine = onlyMineRaw === '1' || onlyMineRaw === 'true';
+  const sortRaw = firstParam(query.sort);
+  const sort: 'best' | 'newest' = sortRaw === 'newest' ? 'newest' : 'best';
+  const limitRaw = firstParam(query.limit);
+  const parsedLimit = limitRaw ? Number.parseInt(limitRaw, 10) : NaN;
+  const limit = Number.isFinite(parsedLimit)
+    ? Math.max(1, Math.min(SEARCH_SHOW_ALL_LIMIT, parsedLimit))
+    : SEARCH_DEFAULT_LIMIT;
+
+  const initialFilters: SearchFilterValues = {
+    type,
+    category,
+    manufacturer,
+    onlyMine,
+    sort,
+  };
+
+  const [categories, initialResult] = await Promise.all([
+    listTopCategories(),
+    q
+      ? search(
+          user,
+          q,
+          {
+            type: type || undefined,
+            category: category || undefined,
+            manufacturer: manufacturer || undefined,
+            onlyMine,
+            sort,
+          },
+          { limit },
+        )
+      : Promise.resolve(null),
+  ]);
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="search-page">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={t('title')}
+        description={t('description')}
+      />
+      <SearchWorkspace
+        locale={pageLocale}
+        initialQuery={q}
+        initialResult={initialResult}
+        initialFilters={initialFilters}
+        categories={categories.map((item) => ({
+          slug: item.slug,
+          name: item.name,
+        }))}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/search/photo/route.ts b/projects/sanad/product/src/app/api/search/photo/route.ts
new file mode 100644
index 0000000..c547562
--- /dev/null
+++ b/projects/sanad/product/src/app/api/search/photo/route.ts
@@ -0,0 +1,15 @@
+import 'server-only';
+import { NextResponse } from 'next/server';
+import { apiRoute } from '@/server/http';
+import { startPhotoSearch } from '@/modules/search/photo';
+import { photoSearchBodySchema } from '@/modules/search/types';
+
+export const dynamic = 'force-dynamic';
+
+export const POST = apiRoute(
+  { auth: 'user', body: photoSearchBodySchema },
+  async ({ user, body }) => {
+    const result = await startPhotoSearch(user.id, body.uploadId);
+    return NextResponse.json(result, { status: 202 });
+  },
+);
diff --git a/projects/sanad/product/src/app/api/search/route.ts b/projects/sanad/product/src/app/api/search/route.ts
new file mode 100644
index 0000000..57776fd
--- /dev/null
+++ b/projects/sanad/product/src/app/api/search/route.ts
@@ -0,0 +1,49 @@
+import 'server-only';
+import { z } from 'zod';
+import { apiRoute } from '@/server/http';
+import { search, suggestSearchForUser } from '@/modules/search/service';
+import { SEARCH_DEFAULT_LIMIT, SEARCH_SHOW_ALL_LIMIT } from '@/modules/search/types';
+
+export const dynamic = 'force-dynamic';
+
+const searchQuerySchema = z.object({
+  q: z.string().max(4000).optional(),
+  mode: z.enum(['search', 'suggest']).optional(),
+  type: z.string().max(80).optional(),
+  category: z.string().max(140).optional(),
+  manufacturer: z.string().max(180).optional(),
+  onlyMine: z.enum(['1', 'true', '0', 'false']).optional(),
+  sort: z.enum(['best', 'newest']).optional(),
+  limit: z.string().regex(/^\d+$/).optional(),
+  wordsOnly: z.enum(['1', 'true', '0', 'false']).optional(),
+});
+
+export const GET = apiRoute(
+  { auth: 'user', query: searchQuerySchema },
+  async ({ user, query }) => {
+    const text = query.q ?? '';
+    if (query.mode === 'suggest') {
+      const suggestions = await suggestSearchForUser(user, text);
+      return { suggestions };
+    }
+    const parsedLimit = query.limit ? Number.parseInt(query.limit, 10) : null;
+    const limit =
+      parsedLimit !== null && Number.isFinite(parsedLimit)
+        ? Math.max(1, Math.min(SEARCH_SHOW_ALL_LIMIT, parsedLimit))
+        : SEARCH_DEFAULT_LIMIT;
+    const onlyMine = query.onlyMine === '1' || query.onlyMine === 'true';
+    const wordsOnly = query.wordsOnly === '1' || query.wordsOnly === 'true';
+    return search(
+      user,
+      text,
+      {
+        type: query.type,
+        category: query.category,
+        manufacturer: query.manufacturer,
+        onlyMine,
+        sort: query.sort,
+      },
+      { limit, disableMeaning: wordsOnly },
+    );
+  },
+);
diff --git a/projects/sanad/product/src/components/shell/AppShell.tsx b/projects/sanad/product/src/components/shell/AppShell.tsx
index d90670e..233af50 100644
--- a/projects/sanad/product/src/components/shell/AppShell.tsx
+++ b/projects/sanad/product/src/components/shell/AppShell.tsx
@@ -18,6 +18,7 @@ export type AppShellProps = {
   items?: readonly NavItem[];
   activeKey?: NavItemKey;
   showTestBanner?: boolean;
+  showSearch?: boolean;
 };
 
 export async function AppShell({
@@ -26,6 +27,7 @@ export async function AppShell({
   items,
   activeKey,
   showTestBanner = false,
+  showSearch,
 }: AppShellProps) {
   const rawLocale = await getLocale();
   const locale: AppLocale = hasLocale(routing.locales, rawLocale)
@@ -34,6 +36,7 @@ export async function AppShell({
   const t = await getTranslations('nav');
   const brandName = getBrandName(locale);
   const navItems = items ?? getNavItems();
+  const searchVisible = showSearch ?? navItems.length > 0;
 
   return (
     <div className="flex min-h-dvh flex-col bg-page text-ink">
@@ -47,12 +50,13 @@ export async function AppShell({
       <TestModeBanner forceShow={showTestBanner} />
 
       <div className="flex flex-1 flex-col lg:flex-row">
-        <TopBar brandName={brandName} user={user} />
+        <TopBar brandName={brandName} user={user} showSearch={searchVisible} />
         <SideNav
           brandName={brandName}
           items={navItems}
           activeKey={activeKey}
           user={user}
+          showSearch={searchVisible}
         />
 
         <main
diff --git a/projects/sanad/product/src/components/shell/SideNav.tsx b/projects/sanad/product/src/components/shell/SideNav.tsx
index f09f17b..76ab9d2 100644
--- a/projects/sanad/product/src/components/shell/SideNav.tsx
+++ b/projects/sanad/product/src/components/shell/SideNav.tsx
@@ -16,6 +16,7 @@ import { useTranslations } from 'next-intl';
 import type { NavIconName, NavItem, NavItemKey } from '@/config/nav';
 import { Link, usePathname } from '@/i18n/navigation';
 import { cn } from '@/lib/cn';
+import { SearchBox } from '@/modules/search/components/SearchBox';
 import { LanguageSwitch } from './LanguageSwitch';
 
 export type ShellUser = {
@@ -79,9 +80,16 @@ export type SideNavProps = {
   items: readonly NavItem[];
   activeKey?: NavItemKey;
   user?: ShellUser | null;
+  showSearch?: boolean;
 };
 
-export function SideNav({ brandName, items, activeKey, user }: SideNavProps) {
+export function SideNav({
+  brandName,
+  items,
+  activeKey,
+  user,
+  showSearch = false,
+}: SideNavProps) {
   const pathname = usePathname();
   const t = useTranslations('nav');
   const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
@@ -104,6 +112,12 @@ export function SideNav({ brandName, items, activeKey, user }: SideNavProps) {
           </Link>
         </div>
 
+        {showSearch ? (
+          <div className="flex shrink-0 border-b border-line p-3">
+            <SearchBox variant="compact" testId="sidenav-search-input" />
+          </div>
+        ) : null}
+
         {items.length > 0 ? (
           <nav
             aria-label={t('primaryNavigation')}
diff --git a/projects/sanad/product/src/components/shell/TopBar.tsx b/projects/sanad/product/src/components/shell/TopBar.tsx
index e6011d5..d6ee14a 100644
--- a/projects/sanad/product/src/components/shell/TopBar.tsx
+++ b/projects/sanad/product/src/components/shell/TopBar.tsx
@@ -1,40 +1,47 @@
 import { Link } from '@/i18n/navigation';
+import { SearchBox } from '@/modules/search/components/SearchBox';
 import { LanguageSwitch } from './LanguageSwitch';
 import type { ShellUser } from './SideNav';
 
 export type TopBarProps = {
   brandName: string;
   user?: ShellUser | null;
+  showSearch?: boolean;
 };
 
-export function TopBar({ brandName, user }: TopBarProps) {
+export function TopBar({ brandName, user, showSearch = false }: TopBarProps) {
   return (
     <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm print:hidden lg:hidden">
-      <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-1.5">
-        <Link
-          href="/"
-          className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
-        >
-          <span
-            aria-hidden="true"
-            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
+      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-4 py-2">
+        <div className="flex min-h-12 items-center justify-between gap-3">
+          <Link
+            href="/"
+            className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
           >
-            {brandName.slice(0, 1)}
-          </span>
-          <span>{brandName}</span>
-        </Link>
-
-        <div className="flex items-center gap-2">
-          {user ? (
             <span
-              title={user.name}
-              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+              aria-hidden="true"
+              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
             >
-              {user.name.slice(0, 1).toUpperCase()}
+              {brandName.slice(0, 1)}
             </span>
-          ) : null}
-          <LanguageSwitch />
+            <span>{brandName}</span>
+          </Link>
+
+          <div className="flex items-center gap-2">
+            {user ? (
+              <span
+                title={user.name}
+                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+              >
+                {user.name.slice(0, 1).toUpperCase()}
+              </span>
+            ) : null}
+            <LanguageSwitch />
+          </div>
         </div>
+        {showSearch ? (
+          <SearchBox variant="compact" testId="topbar-search-input" />
+        ) : null}
       </div>
     </header>
   );
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index d434680..e702193 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -87,6 +87,8 @@ export {
 } from './fixes';
 export type { FixStatus, FixUseOutcome } from './fixes';
 
+export { lessonSearch, searchPhotos } from './search';
+
 export type {
   AchievementKind,
   CourseTestRow,
diff --git a/projects/sanad/product/src/db/schema/projects.ts b/projects/sanad/product/src/db/schema/projects.ts
index 1c01032..a6643e0 100644
--- a/projects/sanad/product/src/db/schema/projects.ts
+++ b/projects/sanad/product/src/db/schema/projects.ts
@@ -61,6 +61,7 @@ export const projects = pgTable(
       { onDelete: 'set null' },
     ),
     completedAt: timestamp('completed_at', { withTimezone: true }),
+    search: tsvector('search'),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -75,6 +76,7 @@ export const projects = pgTable(
       t.confirmedIdentificationId,
     ),
     index('projects_active_guide_id_idx').on(t.activeGuideId),
+    index('projects_search_gin_idx').using('gin', t.search),
   ],
 );
 
diff --git a/projects/sanad/product/src/db/schema/search.ts b/projects/sanad/product/src/db/schema/search.ts
new file mode 100644
index 0000000..20ea1f7
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/search.ts
@@ -0,0 +1,60 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import {
+  index,
+  integer,
+  jsonb,
+  pgTable,
+  primaryKey,
+  text,
+  timestamp,
+  vector,
+} from 'drizzle-orm/pg-core';
+import { user } from './accounts';
+import { lessons } from './learning';
+import { uploads } from './shared';
+import { tsvector } from './types';
+
+export const lessonSearch = pgTable(
+  'lesson_search',
+  {
+    lessonId: text('lesson_id')
+      .notNull()
+      .references(() => lessons.id, { onDelete: 'cascade' }),
+    locale: text('locale').notNull(),
+    contentVersion: integer('content_version').notNull(),
+    text: text('text').notNull(),
+    search: tsvector('search'),
+    embedding: vector('embedding', { dimensions: 768 }),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    primaryKey({ columns: [t.lessonId, t.locale] }),
+    index('lesson_search_search_gin_idx').using('gin', t.search),
+    index('lesson_search_embedding_hnsw_idx').using(
+      'hnsw',
+      t.embedding.op('vector_cosine_ops'),
+    ),
+  ],
+);
+
+export const searchPhotos = pgTable(
+  'search_photos',
+  {
+    uploadId: text('upload_id')
+      .primaryKey()
+      .references(() => uploads.id, { onDelete: 'cascade' }),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    understood: jsonb('understood').$type<Record<string, unknown>>().notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('search_photos_user_id_idx').on(t.userId),
+    index('search_photos_created_at_idx').on(t.createdAt),
+  ],
+);
diff --git a/projects/sanad/product/src/db/text.ts b/projects/sanad/product/src/db/text.ts
index a333966..548a41f 100644
--- a/projects/sanad/product/src/db/text.ts
+++ b/projects/sanad/product/src/db/text.ts
@@ -1,24 +1,8 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
 import { sql, type SQL } from 'drizzle-orm';
+import { normalizeSearch } from '@/lib/search-normalize';
 
-const ARABIC_ALEF_VARIANTS = /[\u0622\u0623\u0625\u0671]/g;
-const ARABIC_DIACRITICS_AND_TATWEEL =
-  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
-const ARABIC_INDIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
-
-export function normalizeSearch(text: string): string {
-  return text
-    .toLowerCase()
-    .replace(ARABIC_ALEF_VARIANTS, '\u0627')
-    .replace(/\u0649/g, '\u064A')
-    .replace(/\u0629/g, '\u0647')
-    .replace(ARABIC_DIACRITICS_AND_TATWEEL, '')
-    .replace(ARABIC_INDIC_DIGITS, (digit) => {
-      const code = digit.charCodeAt(0);
-      const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
-      return String(code - base);
-    });
-}
+export { normalizeSearch };
 
 export function toSearchVector(text: string): SQL {
   return sql`to_tsvector('simple', ${normalizeSearch(text)})`;
diff --git a/projects/sanad/product/src/lib/search-normalize.ts b/projects/sanad/product/src/lib/search-normalize.ts
new file mode 100644
index 0000000..c2ac7d5
--- /dev/null
+++ b/projects/sanad/product/src/lib/search-normalize.ts
@@ -0,0 +1,19 @@
+// Pure Arabic/Latin search text normalisation usable in browser and server.
+const ARABIC_ALEF_VARIANTS = /[\u0622\u0623\u0625\u0671]/g;
+const ARABIC_DIACRITICS_AND_TATWEEL =
+  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
+const ARABIC_INDIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
+
+export function normalizeSearch(text: string): string {
+  return text
+    .toLowerCase()
+    .replace(ARABIC_ALEF_VARIANTS, '\u0627')
+    .replace(/\u0649/g, '\u064A')
+    .replace(/\u0629/g, '\u0647')
+    .replace(ARABIC_DIACRITICS_AND_TATWEEL, '')
+    .replace(ARABIC_INDIC_DIGITS, (digit) => {
+      const code = digit.charCodeAt(0);
+      const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
+      return String(code - base);
+    });
+}
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index f579f78..c6ce15c 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -12,6 +12,7 @@ import {
   lessons,
   type LocaleCode,
 } from '../../db/schema';
+import { logEvent } from '../../server/log';
 import {
   coursesFileSchema,
   lessonContentSchema,
@@ -656,6 +657,20 @@ export async function loadAcademyContent(
     }
   });
 
+  try {
+    const jobs = await import('../../server/jobs');
+    if (jobs.isJobRegistered('search.index-lessons')) {
+      await jobs.enqueueJob('search.index-lessons', null, {}, {
+        dedupeKey: 'search.index-lessons',
+        db,
+      });
+    }
+  } catch (error) {
+    logEvent('warn', 'academy.search_index_enqueue_failed', {
+      reason: error instanceof Error ? error.message : 'unknown',
+    });
+  }
+
   return {
     version: outline.version,
     coursesLoaded,
diff --git a/projects/sanad/product/src/modules/accounts/export-registry.ts b/projects/sanad/product/src/modules/accounts/export-registry.ts
index c1a73f2..7170112 100644
--- a/projects/sanad/product/src/modules/accounts/export-registry.ts
+++ b/projects/sanad/product/src/modules/accounts/export-registry.ts
@@ -27,6 +27,7 @@ export const USER_DATA_AREAS = [
   'regions',
   'community',
   'fixes',
+  'search',
 ] as const;
 
 const USER_DATA_LOADERS: readonly (() => Promise<unknown>)[] = [
@@ -43,6 +44,7 @@ const USER_DATA_LOADERS: readonly (() => Promise<unknown>)[] = [
   () => import('@/modules/regions/user-data'),
   () => import('@/modules/community/user-data'),
   () => import('@/modules/fixes/user-data'),
+  () => import('@/modules/search/user-data'),
 ];
 
 const handlers = new Map<string, UserDataHandler>();
diff --git a/projects/sanad/product/src/modules/community/search-provider.ts b/projects/sanad/product/src/modules/community/search-provider.ts
new file mode 100644
index 0000000..ebcad96
--- /dev/null
+++ b/projects/sanad/product/src/modules/community/search-provider.ts
@@ -0,0 +1,11 @@
+// Stub search provider for task 26-community to replace with community results.
+import type { Hit, SearchProvider } from '@/modules/search/types';
+
+export const communitySearchProvider: SearchProvider = {
+  key: 'community',
+  weight: 0.9,
+  group: 'community',
+  async search(): Promise<Hit[]> {
+    return [];
+  },
+};
diff --git a/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx b/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
index b85211e..58df2c9 100644
--- a/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
+++ b/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
@@ -35,6 +35,7 @@ export type ExpertWorkspaceProps = {
   aiStatus: AiStatus;
   initialConversations: readonly ConversationListItemView[];
   initialConversation: ConversationDetailView | null;
+  initialText?: string;
 };
 
 const KNOWN_STAGES = new Set([
@@ -50,6 +51,7 @@ export function ExpertWorkspace({
   aiStatus,
   initialConversations,
   initialConversation,
+  initialText = '',
 }: ExpertWorkspaceProps) {
   const t = useTranslations('expert');
   const router = useRouter();
@@ -92,7 +94,7 @@ export function ExpertWorkspace({
   const [sending, setSending] = useState(false);
   const [retrying, setRetrying] = useState(false);
   const [makingProject, setMakingProject] = useState(false);
-  const [draftText, setDraftText] = useState('');
+  const [draftText, setDraftText] = useState(initialText);
   const [measurementPrompt, setMeasurementPrompt] =
     useState<ExpertAskFor | null>(null);
   const [photoPrompt, setPhotoPrompt] = useState<ExpertAskFor | null>(null);
diff --git a/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx b/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
index f3219ca..34684dc 100644
--- a/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
+++ b/projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
@@ -1,53 +1,22 @@
 'use client';
 
-import { useState, type FormEvent } from 'react';
 import { Camera, Wrench } from 'lucide-react';
 import { useTranslations } from 'next-intl';
-import {
-  Button,
-  Field,
-  Textarea,
-} from '@/components/ui';
-import { Link, useRouter } from '@/i18n/navigation';
+import { Link } from '@/i18n/navigation';
+import { SearchBox } from '@/modules/search/components/SearchBox';
 
 export function HomeSearchBar() {
   const t = useTranslations('home');
-  const router = useRouter();
-  const [text, setText] = useState('');
-
-  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
-    event.preventDefault();
-    const trimmed = text.trim();
-    router.push(
-      trimmed.length > 0
-        ? `/projects/new?text=${encodeURIComponent(trimmed)}`
-        : '/projects/new',
-    );
-  };
 
   return (
     <div className="flex flex-col gap-4" data-testid="home-search-bar">
-      <form
-        onSubmit={handleSubmit}
-        className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
-      >
-        <Field label={t('searchLabel')}>
-          <Textarea
-            name="home-question"
-            rows={2}
-            value={text}
-            onChange={(event) => setText(event.target.value)}
-            placeholder={t('searchPlaceholder')}
-            maxLength={5000}
-          />
-        </Field>
-        <div className="flex justify-end">
-          <Button type="submit" variant="primary" size="lg">
-            <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
-            <span>{t('searchButton')}</span>
-          </Button>
-        </div>
-      </form>
+      <div className="rounded-card border border-line bg-card p-4">
+        <SearchBox
+          variant="home"
+          testId="home-search-input"
+          className="w-full"
+        />
+      </div>
 
       <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
         <Link
diff --git a/projects/sanad/product/src/modules/projects/service.ts b/projects/sanad/product/src/modules/projects/service.ts
index 94fe68d..4375f23 100644
--- a/projects/sanad/product/src/modules/projects/service.ts
+++ b/projects/sanad/product/src/modules/projects/service.ts
@@ -13,7 +13,7 @@ import {
   type LocalizedText,
   type ProjectStatus,
 } from '@/db/schema';
-import { normalizeSearch } from '@/db/text';
+import { normalizeSearch, toSearchVector } from '@/db/text';
 import { AppError, isAppError } from '@/lib/errors';
 import {
   deleteUpload,
@@ -272,6 +272,7 @@ export async function createProject(
     goal,
     kind: input.kind,
     status: 'draft',
+    search: toSearchVector(`${title} ${goal}`),
     createdAt: now,
     updatedAt: now,
   });
@@ -435,10 +436,21 @@ export async function updateProject(
     statusChanged = true;
   }
 
+  const textChanged =
+    changedFields.includes('title') || changedFields.includes('goal');
+  const nextTitle = changed.title ?? row.title;
+  const nextGoal = changed.goal ?? row.goal ?? '';
+
   if (changedFields.length > 0 || statusChanged) {
     await db
       .update(projects)
-      .set({ ...changed, updatedAt: now })
+      .set({
+        ...changed,
+        ...(textChanged
+          ? { search: toSearchVector(`${nextTitle} ${nextGoal}`) }
+          : {}),
+        updatedAt: now,
+      })
       .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
 
     if (changedFields.length > 0) {
diff --git a/projects/sanad/product/src/modules/search/components/PhotoChips.tsx b/projects/sanad/product/src/modules/search/components/PhotoChips.tsx
new file mode 100644
index 0000000..65822aa
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/PhotoChips.tsx
@@ -0,0 +1,169 @@
+'use client';
+
+import { Plus, X } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, IconButton, Input } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import type { PhotoUnderstanding } from '../types';
+
+export type PhotoChipsProps = {
+  locale: LocaleCode;
+  understanding: PhotoUnderstanding;
+  onChange: (
+    updater: (current: PhotoUnderstanding) => PhotoUnderstanding,
+  ) => void;
+};
+
+export function PhotoChips({
+  locale,
+  understanding,
+  onChange,
+}: PhotoChipsProps) {
+  const t = useTranslations('search');
+  return (
+    <>
+      <div className="flex flex-col gap-2">
+        <span className="text-sm font-medium text-ink">
+          {t('photo.codesLabel')}
+        </span>
+        <div className="flex flex-wrap gap-2">
+          {understanding.codes.map((code, index) => (
+            <span
+              key={`code-${index}`}
+              className="inline-flex items-center gap-1 rounded-full border border-line bg-page ps-2"
+            >
+              <Input
+                type="text"
+                dir="ltr"
+                value={code}
+                data-testid={`photo-code-chip-${index}`}
+                aria-label={t('photo.codeChipLabel', { index: index + 1 })}
+                onChange={(event) => {
+                  const value = event.target.value;
+                  onChange((current) => ({
+                    ...current,
+                    codes: current.codes.map((item, idx) =>
+                      idx === index ? value : item,
+                    ),
+                  }));
+                }}
+                className="min-h-9 w-40 rounded-full border-transparent bg-transparent px-1 py-1 font-mono text-sm"
+              />
+              <IconButton
+                type="button"
+                variant="quiet"
+                label={t('photo.removeCode', { value: code })}
+                data-testid={`photo-remove-code-${index}`}
+                onClick={() =>
+                  onChange((current) => ({
+                    ...current,
+                    codes: current.codes.filter((_, idx) => idx !== index),
+                  }))
+                }
+              >
+                <X aria-hidden="true" className="h-4 w-4" />
+              </IconButton>
+            </span>
+          ))}
+          <Button
+            type="button"
+            variant="quiet"
+            size="md"
+            data-testid="photo-add-code"
+            onClick={() =>
+              onChange((current) => ({
+                ...current,
+                codes: [...current.codes, ''],
+              }))
+            }
+          >
+            <Plus aria-hidden="true" className="h-4 w-4" />
+            <span>{t('photo.addCode')}</span>
+          </Button>
+        </div>
+      </div>
+
+      <div className="flex flex-col gap-2">
+        <span className="text-sm font-medium text-ink">
+          {t('photo.wordsLabel')}
+        </span>
+        <div className="flex flex-wrap gap-2">
+          {(['en', 'ar'] as const).flatMap((language) =>
+            understanding.words[language].map((word, index) => {
+              const visibleIndex =
+                language === 'en'
+                  ? index
+                  : understanding.words.en.length + index;
+              return (
+                <span
+                  key={`${language}-${index}`}
+                  className="inline-flex items-center gap-1 rounded-full border border-line bg-page ps-2"
+                >
+                  <Input
+                    type="text"
+                    dir="auto"
+                    value={word}
+                    data-testid={`photo-word-chip-${visibleIndex}`}
+                    aria-label={t('photo.wordChipLabel', {
+                      index: visibleIndex + 1,
+                    })}
+                    onChange={(event) => {
+                      const value = event.target.value;
+                      onChange((current) => ({
+                        ...current,
+                        words: {
+                          ...current.words,
+                          [language]: current.words[language].map((item, idx) =>
+                            idx === index ? value : item,
+                          ),
+                        },
+                      }));
+                    }}
+                    className="min-h-9 w-44 rounded-full border-transparent bg-transparent px-1 py-1 text-sm"
+                  />
+                  <IconButton
+                    type="button"
+                    variant="quiet"
+                    label={t('photo.removeWord', { value: word })}
+                    data-testid={`photo-remove-word-${visibleIndex}`}
+                    onClick={() =>
+                      onChange((current) => ({
+                        ...current,
+                        words: {
+                          ...current.words,
+                          [language]: current.words[language].filter(
+                            (_, idx) => idx !== index,
+                          ),
+                        },
+                      }))
+                    }
+                  >
+                    <X aria-hidden="true" className="h-4 w-4" />
+                  </IconButton>
+                </span>
+              );
+            }),
+          )}
+          <Button
+            type="button"
+            variant="quiet"
+            size="md"
+            data-testid="photo-add-word"
+            onClick={() =>
+              onChange((current) => ({
+                ...current,
+                words: {
+                  ...current.words,
+                  [locale]: [...current.words[locale], ''],
+                },
+              }))
+            }
+          >
+            <Plus aria-hidden="true" className="h-4 w-4" />
+            <span>{t('photo.addWord')}</span>
+          </Button>
+        </div>
+      </div>
+    </>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx b/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
new file mode 100644
index 0000000..1b23e33
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
@@ -0,0 +1,294 @@
+'use client';
+
+import { useCallback, useEffect, useRef, useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { Notice, Section } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useJob } from '@/lib/use-job';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import type { Upload } from '@/modules/uploads/types';
+import { buildPhotoQueryText } from '../photo-query';
+import {
+  photoUnderstandingSchema,
+  type PhotoUnderstanding,
+  type SearchPhotoJobResult,
+  type SearchResult,
+} from '../types';
+import { PhotoChips } from './PhotoChips';
+import { SearchResults } from './SearchResults';
+
+function cloneUnderstanding(value: PhotoUnderstanding): PhotoUnderstanding {
+  return {
+    what: { ...value.what },
+    codes: [...value.codes],
+    words: { en: [...value.words.en], ar: [...value.words.ar] },
+  };
+}
+
+function parsePhotoJobResult(raw: unknown): SearchPhotoJobResult | null {
+  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
+    return null;
+  }
+  const record = raw as Record<string, unknown>;
+  const understood = photoUnderstandingSchema.safeParse(record.understood);
+  const search = record.search;
+  if (
+    !understood.success ||
+    typeof search !== 'object' ||
+    search === null ||
+    Array.isArray(search) ||
+    !Array.isArray((search as { groups?: unknown }).groups)
+  ) {
+    return null;
+  }
+  return {
+    uploadId: typeof record.uploadId === 'string' ? record.uploadId : '',
+    understood: understood.data,
+    query: typeof record.query === 'string' ? record.query : '',
+    search: search as SearchResult,
+  };
+}
+
+export type PhotoSearchPanelProps = {
+  locale: LocaleCode;
+};
+
+export function PhotoSearchPanel({ locale }: PhotoSearchPanelProps) {
+  const t = useTranslations('search');
+  const [uploadError, setUploadError] = useState<string | null>(null);
+  const [jobId, setJobId] = useState<string | null>(null);
+  const [understood, setUnderstood] = useState<PhotoUnderstanding | null>(null);
+  const [photoResult, setPhotoResult] = useState<SearchResult | null>(null);
+  const [editVersion, setEditVersion] = useState(0);
+  const [rerunning, setRerunning] = useState(false);
+  const [rerunError, setRerunError] = useState<string | null>(null);
+  const requestIdRef = useRef(0);
+  const jobState = useJob<SearchPhotoJobResult>(jobId);
+
+  const setUploadedResult = useCallback((parsed: SearchPhotoJobResult) => {
+    setUnderstood(cloneUnderstanding(parsed.understood));
+    setPhotoResult(parsed.search);
+    setEditVersion(0);
+    setRerunError(null);
+  }, []);
+
+  useEffect(() => {
+    if (!jobId) return undefined;
+    if (jobState.status !== 'done' && jobState.status !== 'failed') {
+      return undefined;
+    }
+    let cancelled = false;
+    const timer = window.setTimeout(() => {
+      if (cancelled) return;
+      if (jobState.status === 'failed') {
+        setUploadError(t('photo.jobFailed'));
+        return;
+      }
+      const parsed = parsePhotoJobResult(jobState.result);
+      if (!parsed) {
+        console.warn('[search] invalid photo search job result');
+        setUploadError(t('photo.jobFailed'));
+        return;
+      }
+      setUploadedResult(parsed);
+    }, 0);
+    return () => {
+      cancelled = true;
+      window.clearTimeout(timer);
+    };
+  }, [jobId, jobState.result, jobState.status, setUploadedResult, t]);
+
+  const handleUploaded = async (upload: Upload) => {
+    setUploadError(null);
+    setRerunError(null);
+    setUnderstood(null);
+    setPhotoResult(null);
+    setJobId(null);
+    try {
+      const response = await fetch('/api/search/photo', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({ uploadId: upload.id }),
+      });
+      if (!response.ok) {
+        let message: string | null = null;
+        try {
+          const payload = (await response.json()) as {
+            error?: { message?: string };
+          };
+          message =
+            typeof payload.error?.message === 'string'
+              ? payload.error.message
+              : null;
+        } catch (error) {
+          console.warn('[search] could not parse photo error', error);
+        }
+        setUploadError(message ?? t('photo.uploadError'));
+        return;
+      }
+      const payload = (await response.json()) as { jobId?: string };
+      if (typeof payload.jobId === 'string' && payload.jobId.length > 0) {
+        setJobId(payload.jobId);
+      } else {
+        setUploadError(t('photo.uploadError'));
+      }
+    } catch (error) {
+      console.warn('[search] photo upload search failed', error);
+      setUploadError(t('photo.uploadError'));
+    }
+  };
+
+  const updateUnderstanding = (
+    updater: (current: PhotoUnderstanding) => PhotoUnderstanding,
+  ) => {
+    setUnderstood((current) => (current ? updater(current) : current));
+    setEditVersion((value) => value + 1);
+  };
+
+  useEffect(() => {
+    if (editVersion === 0 || !understood) return undefined;
+    const queryText = buildPhotoQueryText(understood);
+    const requestId = requestIdRef.current + 1;
+    requestIdRef.current = requestId;
+    const controller = new AbortController();
+    const timer = window.setTimeout(() => {
+      void (async () => {
+        setRerunning(true);
+        setRerunError(null);
+        try {
+          const response = await fetch(
+            `/api/search?q=${encodeURIComponent(queryText)}&wordsOnly=1&limit=10`,
+            {
+              signal: controller.signal,
+              cache: 'no-store',
+              headers: { 'x-locale': locale },
+            },
+          );
+          if (!response.ok) {
+            throw new Error(`status_${response.status}`);
+          }
+          const payload = (await response.json()) as SearchResult;
+          if (controller.signal.aborted || requestId !== requestIdRef.current) {
+            return;
+          }
+          if (Array.isArray(payload.groups) && Array.isArray(payload.hits)) {
+            setPhotoResult(payload);
+          }
+        } catch (error) {
+          if (
+            controller.signal.aborted ||
+            (error instanceof DOMException && error.name === 'AbortError')
+          ) {
+            return;
+          }
+          console.warn('[search] photo word search update failed', error);
+          if (requestId === requestIdRef.current) {
+            setRerunError(t('photo.rerunFailed'));
+          }
+        } finally {
+          if (!controller.signal.aborted && requestId === requestIdRef.current) {
+            setRerunning(false);
+          }
+        }
+      })();
+    }, 250);
+    return () => {
+      window.clearTimeout(timer);
+      controller.abort();
+    };
+  }, [editVersion, understood, locale, t]);
+
+  const waiting =
+    jobId !== null &&
+    jobState.status !== 'done' &&
+    jobState.status !== 'failed';
+  const waitingKey =
+    jobState.stage === 'searching' || jobState.stage === 'understanding'
+      ? 'searching'
+      : 'reading';
+
+  return (
+    <Section
+      id="search-photo"
+      title={t('photo.title')}
+      description={t('photo.description')}
+    >
+      <div
+        className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
+        data-testid="photo-search-panel"
+      >
+        <UploadButton
+          kinds={['image']}
+          multiple={false}
+          onUploaded={(upload) => {
+            void handleUploaded(upload);
+          }}
+          onError={(message) => setUploadError(message)}
+        />
+        {waiting ? (
+          <p
+            role="status"
+            data-testid="photo-search-waiting"
+            className="text-sm text-muted"
+          >
+            {t(`photo.${waitingKey}`)}
+          </p>
+        ) : null}
+        {uploadError ? (
+          <Notice tone="danger" live>
+            {uploadError}
+          </Notice>
+        ) : null}
+
+        {understood ? (
+          <div className="flex flex-col gap-4" data-testid="photo-understood">
+            <p className="text-base font-medium text-ink" dir="auto">
+              <span>
+                {t('photo.understood', {
+                  what:
+                    understood.what[locale] ||
+                    understood.what.en ||
+                    understood.what.ar,
+                })}
+              </span>
+              <span>{t('photo.codesPrefix')}</span>
+              <bdi dir="ltr">
+                {understood.codes.filter((code) => code.trim()).join(', ') ||
+                  '—'}
+              </bdi>
+            </p>
+            <p className="text-xs text-muted">{t('photo.editHint')}</p>
+            <PhotoChips
+              locale={locale}
+              understanding={understood}
+              onChange={updateUnderstanding}
+            />
+            {rerunning ? (
+              <p role="status" className="text-xs text-muted">
+                {t('photo.rerunning')}
+              </p>
+            ) : null}
+            {rerunError ? (
+              <Notice tone="danger" live>
+                {rerunError}
+              </Notice>
+            ) : null}
+          </div>
+        ) : null}
+
+        {photoResult ? (
+          <div data-testid="photo-search-results">
+            <SearchResults
+              result={photoResult}
+              locale={locale}
+              testId="photo-search-results-inner"
+            />
+          </div>
+        ) : null}
+      </div>
+    </Section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/SearchBox.tsx b/projects/sanad/product/src/modules/search/components/SearchBox.tsx
new file mode 100644
index 0000000..dc90bea
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchBox.tsx
@@ -0,0 +1,285 @@
+'use client';
+
+import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
+import { Search } from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import { Button, Input } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+import { cn } from '@/lib/cn';
+import { addSearchHistory } from '../history';
+import type { Suggestion } from '../types';
+
+export type SearchBoxProps = {
+  variant?: 'compact' | 'home' | 'page';
+  testId?: string;
+  initialQuery?: string;
+  autoFocus?: boolean;
+  className?: string;
+};
+
+const DEBOUNCE_MS = 250;
+
+export function SearchBox({
+  variant = 'compact',
+  testId = 'search-input',
+  initialQuery = '',
+  autoFocus = false,
+  className,
+}: SearchBoxProps) {
+  const t = useTranslations('search');
+  const router = useRouter();
+  const rawLocale = useLocale();
+  const locale = rawLocale === 'ar' ? 'ar' : 'en';
+  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
+  const listboxId = `${baseId}-listbox`;
+
+  const [editedText, setEditedText] = useState<{
+    base: string;
+    text: string;
+  } | null>(null);
+  const [editedBase, setEditedBase] = useState<string | null>(null);
+  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
+  const [open, setOpen] = useState(false);
+  const [activeIndex, setActiveIndex] = useState(-1);
+  const requestIdRef = useRef(0);
+  const containerRef = useRef<HTMLDivElement | null>(null);
+
+  const text =
+    editedText && editedText.base === initialQuery
+      ? editedText.text
+      : initialQuery;
+  const edited = editedBase === initialQuery;
+  const updateText = (next: string) => {
+    setEditedBase(initialQuery);
+    setEditedText({ base: initialQuery, text: next });
+  };
+
+  useEffect(() => {
+    if (!edited) return undefined;
+    const trimmed = text.trim();
+    if (trimmed.length < 2) return undefined;
+    const requestId = requestIdRef.current + 1;
+    requestIdRef.current = requestId;
+
+    const controller = new AbortController();
+    const timer = window.setTimeout(() => {
+      void (async () => {
+        try {
+          const response = await fetch(
+            `/api/search?q=${encodeURIComponent(trimmed)}&mode=suggest`,
+            {
+              signal: controller.signal,
+              cache: 'no-store',
+              headers: { 'x-locale': locale },
+            },
+          );
+          if (!response.ok) {
+            console.warn('[search] suggestion request failed', response.status);
+            if (!controller.signal.aborted && requestId === requestIdRef.current) {
+              setSuggestions([]);
+              setOpen(false);
+            }
+            return;
+          }
+          const payload = (await response.json()) as {
+            suggestions?: Suggestion[];
+          };
+          if (controller.signal.aborted || requestId !== requestIdRef.current) {
+            return;
+          }
+          const next = Array.isArray(payload.suggestions)
+            ? payload.suggestions
+            : [];
+          setSuggestions(next);
+          setOpen(next.length > 0);
+          setActiveIndex(-1);
+        } catch (error) {
+          if (
+            controller.signal.aborted ||
+            (error instanceof DOMException && error.name === 'AbortError')
+          ) {
+            return;
+          }
+          console.warn('[search] suggestion request error', error);
+          if (requestId === requestIdRef.current) {
+            setSuggestions([]);
+            setOpen(false);
+          }
+        }
+      })();
+    }, DEBOUNCE_MS);
+
+    return () => {
+      window.clearTimeout(timer);
+      controller.abort();
+    };
+  }, [text, edited, locale]);
+
+  useEffect(() => {
+    const handlePointerDown = (event: MouseEvent) => {
+      if (
+        containerRef.current &&
+        event.target instanceof Node &&
+        !containerRef.current.contains(event.target)
+      ) {
+        setOpen(false);
+        setActiveIndex(-1);
+      }
+    };
+    document.addEventListener('mousedown', handlePointerDown);
+    return () => document.removeEventListener('mousedown', handlePointerDown);
+  }, []);
+
+  const chooseValue = (value: string) => {
+    const trimmed = value.trim();
+    if (!trimmed) return;
+    addSearchHistory(trimmed);
+    setOpen(false);
+    setActiveIndex(-1);
+    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
+  };
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    const chosen =
+      open && activeIndex >= 0 ? suggestions[activeIndex] : undefined;
+    chooseValue(chosen?.title ?? text);
+  };
+
+  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
+    if (event.key === 'ArrowDown') {
+      if (suggestions.length === 0) return;
+      event.preventDefault();
+      if (!open) setOpen(true);
+      setActiveIndex((current) =>
+        current < suggestions.length - 1 ? current + 1 : current,
+      );
+    } else if (event.key === 'ArrowUp') {
+      if (!open || suggestions.length === 0) return;
+      event.preventDefault();
+      setActiveIndex((current) => (current <= 0 ? -1 : current - 1));
+    } else if (event.key === 'Escape') {
+      if (!open) return;
+      event.preventDefault();
+      setOpen(false);
+      setActiveIndex(-1);
+    } else if (event.key === 'Enter') {
+      if (open && activeIndex >= 0) {
+        const chosen = suggestions[activeIndex];
+        if (chosen) {
+          event.preventDefault();
+          chooseValue(chosen.title);
+        }
+      }
+    }
+  };
+
+  const isExpanded = open && suggestions.length > 0;
+  const activeId =
+    isExpanded && activeIndex >= 0
+      ? `${baseId}-option-${activeIndex}`
+      : undefined;
+  const size = variant === 'compact' ? 'md' : 'lg';
+
+  return (
+    <div
+      ref={containerRef}
+      className={cn('relative w-full min-w-0', className)}
+      data-testid={`${testId}-container`}
+    >
+      <form onSubmit={handleSubmit} className="flex min-w-0 items-center gap-2">
+        <div className="relative min-w-0 flex-1">
+          <Search
+            aria-hidden="true"
+            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted"
+          />
+          <Input
+            type="text"
+            role="combobox"
+            aria-label={t('inputLabel')}
+            aria-expanded={isExpanded}
+            aria-controls={listboxId}
+            aria-autocomplete="list"
+            aria-activedescendant={activeId}
+            aria-haspopup="listbox"
+            autoComplete="off"
+            spellCheck={false}
+            dir="auto"
+            autoFocus={autoFocus}
+            controlSize={size}
+            data-testid={testId}
+            value={text}
+            placeholder={t('placeholder')}
+            onChange={(event) => {
+              const next = event.target.value;
+              updateText(next);
+              setActiveIndex(-1);
+              if (next.trim().length < 2) {
+                requestIdRef.current += 1;
+                setSuggestions([]);
+                setOpen(false);
+              }
+            }}
+            onKeyDown={handleKeyDown}
+            onFocus={() => {
+              if (suggestions.length > 0 && edited) setOpen(true);
+            }}
+            className="ps-9"
+          />
+        </div>
+        <Button type="submit" variant="primary" size={size}>
+          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('submit')}</span>
+        </Button>
+      </form>
+
+      <span
+        role="status"
+        aria-live="polite"
+        aria-atomic="true"
+        data-testid={`${testId}-suggestions-status`}
+        className="sr-only"
+      >
+        {t('suggestionCount', { count: suggestions.length })}
+      </span>
+
+      <ul
+        id={listboxId}
+        role="listbox"
+        aria-label={t('suggestionsLabel')}
+        data-testid={`${testId}-listbox`}
+        className={cn(
+          'absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-control border border-line bg-card py-1 shadow-lg',
+          !isExpanded && 'hidden',
+        )}
+      >
+        {suggestions.map((suggestion, index) => (
+          <li
+            key={`${suggestion.type}-${suggestion.title}-${index}`}
+            id={`${baseId}-option-${index}`}
+            role="option"
+            aria-selected={index === activeIndex}
+            data-testid={`${testId}-option-${index}`}
+            dir="auto"
+            onMouseDown={(event) => {
+              event.preventDefault();
+              chooseValue(suggestion.title);
+            }}
+            onMouseEnter={() => setActiveIndex(index)}
+            className={cn(
+              'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-start text-sm',
+              index === activeIndex
+                ? 'bg-primary-soft text-primary'
+                : 'text-ink hover:bg-page',
+            )}
+          >
+            <span className="min-w-0 break-words">{suggestion.title}</span>
+            <span className="shrink-0 text-xs text-muted">
+              {t(`suggestionTypes.${suggestion.type}`)}
+            </span>
+          </li>
+        ))}
+      </ul>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx b/projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx
new file mode 100644
index 0000000..24f2a4e
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx
@@ -0,0 +1,2 @@
+// Placeholder intentionally unused; SearchBox is a client component rendered by shell slots.
+export {};
diff --git a/projects/sanad/product/src/modules/search/components/SearchFilters.tsx b/projects/sanad/product/src/modules/search/components/SearchFilters.tsx
new file mode 100644
index 0000000..d29a628
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchFilters.tsx
@@ -0,0 +1,186 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Checkbox,
+  Field,
+  Input,
+  Select,
+} from '@/components/ui';
+import type { LocaleCode, LocalizedText } from '@/db/schema';
+import { SEARCH_GROUP_KEYS } from '../types';
+
+export type SearchFilterValues = {
+  type: string;
+  category: string;
+  manufacturer: string;
+  onlyMine: boolean;
+  sort: 'best' | 'newest';
+};
+
+export type SearchFiltersProps = {
+  initial: SearchFilterValues;
+  categories: readonly { slug: string; name: LocalizedText }[];
+  locale: LocaleCode;
+  onSubmit: (values: SearchFilterValues) => void;
+  onClear: () => void;
+};
+
+export function SearchFilters({
+  initial,
+  categories,
+  locale,
+  onSubmit,
+  onClear,
+}: SearchFiltersProps) {
+  const t = useTranslations('search');
+  const filterKey = [
+    initial.type,
+    initial.category,
+    initial.manufacturer,
+    initial.onlyMine ? '1' : '0',
+    initial.sort,
+  ].join('|');
+  const [edited, setEdited] = useState<{
+    key: string;
+    values: SearchFilterValues;
+  } | null>(null);
+  const values = edited && edited.key === filterKey ? edited.values : initial;
+  const updateValues = (updater: (current: SearchFilterValues) => SearchFilterValues) => {
+    setEdited({ key: filterKey, values: updater(values) });
+  };
+
+  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    onSubmit(values);
+  };
+
+  const typeOptions = [
+    { value: '', label: t('filters.allTypes') },
+    ...SEARCH_GROUP_KEYS.map((key) => ({
+      value: key,
+      label: t(`groups.${key}`),
+    })),
+  ];
+  const categoryOptions = [
+    { value: '', label: t('filters.allCategories') },
+    ...categories.map((category) => ({
+      value: category.slug,
+      label: category.name[locale] || category.name.en || category.slug,
+    })),
+  ];
+
+  return (
+    <form
+      onSubmit={handleSubmit}
+      data-testid="search-filters"
+      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
+    >
+      <h2 className="text-base font-semibold text-ink">{t('filters.heading')}</h2>
+      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
+        <Field label={t('filters.type')}>
+          {(control) => (
+            <Select
+              id={control.id}
+              name="type"
+              value={values.type}
+              onChange={(event) =>
+                updateValues((current) => ({
+                  ...current,
+                  type: event.target.value,
+                }))
+              }
+              options={typeOptions}
+            />
+          )}
+        </Field>
+        <Field label={t('filters.category')}>
+          {(control) => (
+            <Select
+              id={control.id}
+              name="category"
+              value={values.category}
+              onChange={(event) =>
+                updateValues((current) => ({
+                  ...current,
+                  category: event.target.value,
+                }))
+              }
+              options={categoryOptions}
+            />
+          )}
+        </Field>
+        <Field label={t('filters.manufacturer')}>
+          {(control) => (
+            <Input
+              id={control.id}
+              name="manufacturer"
+              value={values.manufacturer}
+              placeholder={t('filters.manufacturerPlaceholder')}
+              onChange={(event) =>
+                updateValues((current) => ({
+                  ...current,
+                  manufacturer: event.target.value,
+                }))
+              }
+            />
+          )}
+        </Field>
+        <Field label={t('filters.sort')}>
+          {(control) => (
+            <Select
+              id={control.id}
+              name="sort"
+              value={values.sort}
+              onChange={(event) =>
+                updateValues((current) => ({
+                  ...current,
+                  sort: event.target.value === 'newest' ? 'newest' : 'best',
+                }))
+              }
+              options={[
+                { value: 'best', label: t('filters.sortBest') },
+                { value: 'newest', label: t('filters.sortNewest') },
+              ]}
+            />
+          )}
+        </Field>
+      </div>
+      <Checkbox
+        name="onlyMine"
+        label={t('filters.onlyMine')}
+        checked={values.onlyMine}
+        onChange={(event) =>
+          updateValues((current) => ({
+            ...current,
+            onlyMine: event.target.checked,
+          }))
+        }
+      />
+      <div className="flex flex-wrap items-center gap-2">
+        <Button type="submit" variant="primary">
+          <span>{t('filters.apply')}</span>
+        </Button>
+        <Button
+          type="button"
+          variant="secondary"
+          onClick={() => {
+            const cleared: SearchFilterValues = {
+              type: '',
+              category: '',
+              manufacturer: '',
+              onlyMine: false,
+              sort: 'best',
+            };
+            setEdited({ key: filterKey, values: cleared });
+            onClear();
+          }}
+        >
+          <span>{t('filters.clear')}</span>
+        </Button>
+      </div>
+    </form>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/SearchResults.tsx b/projects/sanad/product/src/modules/search/components/SearchResults.tsx
new file mode 100644
index 0000000..94efda8
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchResults.tsx
@@ -0,0 +1,176 @@
+'use client';
+
+import { BookOpen, FileText, ShieldCheck, User, Users } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Badge, Button, TrustBadge } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { TRUST_LEVELS } from '@/lib/trust';
+import type {
+  Hit,
+  SearchGroupKey,
+  SearchResult,
+  SearchTrust,
+} from '../types';
+import { SearchText } from './SearchText';
+
+function isTrustLevel(value: SearchTrust): boolean {
+  return (TRUST_LEVELS as readonly string[]).includes(value);
+}
+
+function TrustLabel({ trust }: { trust: SearchTrust }) {
+  const t = useTranslations('search');
+  if (isTrustLevel(trust)) {
+    return <TrustBadge level={trust as (typeof TRUST_LEVELS)[number]} />;
+  }
+  if (trust === 'own') {
+    return (
+      <Badge tone="primary" icon={<User className="h-3.5 w-3.5" />}>
+        {t('trust.own')}
+      </Badge>
+    );
+  }
+  if (trust === 'shared') {
+    return (
+      <Badge tone="info" icon={<Users className="h-3.5 w-3.5" />}>
+        {t('trust.shared')}
+      </Badge>
+    );
+  }
+  return (
+    <Badge tone="neutral" icon={<BookOpen className="h-3.5 w-3.5" />}>
+      {t('trust.catalog')}
+    </Badge>
+  );
+}
+
+function pageNumber(hit: Hit): number | null {
+  const value = hit.meta.page ?? hit.meta.pageFrom;
+  return typeof value === 'number' && Number.isFinite(value) && value > 0
+    ? Math.floor(value)
+    : null;
+}
+
+function languageTag(hit: Hit): string | null {
+  const value = hit.meta.languageTag;
+  if (value === 'en' || value === 'ar') return value;
+  return null;
+}
+
+export type SearchResultsProps = {
+  result: SearchResult;
+  locale: LocaleCode;
+  testId?: string;
+  expandedGroups?: ReadonlySet<SearchGroupKey>;
+  onShowAll?: (group: SearchGroupKey) => void;
+  loadingAll?: boolean;
+};
+
+export function SearchResults({
+  result,
+  locale,
+  testId = 'search-results',
+  expandedGroups,
+  onShowAll,
+  loadingAll = false,
+}: SearchResultsProps) {
+  const t = useTranslations('search');
+  void locale;
+  const expanded = expandedGroups ?? new Set<SearchGroupKey>();
+
+  return (
+    <div className="flex flex-col gap-5" data-testid={testId}>
+      <div className="flex flex-wrap items-center justify-between gap-2">
+        <p
+          role="status"
+          aria-live="polite"
+          data-testid="search-result-count"
+          className="text-sm font-medium text-muted"
+        >
+          {t('resultCount', { count: result.total })}
+        </p>
+      </div>
+
+      {result.meaningUnavailable && !result.meaningDisabled ? (
+        <p className="text-xs text-muted" data-testid="search-ai-off-note">
+          {t('aiOffNote')}
+        </p>
+      ) : null}
+
+      {result.groups.map((group) => {
+        const showAll = expanded.has(group.key);
+        const visible = showAll ? group.hits : group.hits.slice(0, 3);
+        const hasMore = group.hits.length > 3;
+        return (
+          <section
+            key={group.key}
+            data-testid={`search-group-${group.key}`}
+            className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 text-start"
+          >
+            <h2 className="text-lg font-semibold text-ink">
+              {t(`groups.${group.key}`)}
+            </h2>
+            <ul className="flex flex-col gap-3">
+              {visible.map((hit) => {
+                const page = pageNumber(hit);
+                const tag = languageTag(hit);
+                return (
+                  <li
+                    key={`${hit.type}:${hit.href}:${hit.title}`}
+                    data-testid="search-result"
+                    data-hit-type={hit.type}
+                    className="flex min-w-0 flex-col gap-1.5 rounded-control border border-line bg-page p-3"
+                  >
+                    <div className="flex flex-wrap items-center gap-2">
+                      <TrustLabel trust={hit.trust} />
+                      {page !== null ? (
+                        <Badge tone="neutral" icon={<FileText className="h-3.5 w-3.5" />}>
+                          <span dir="auto">{t('pageLabel', { page })}</span>
+                        </Badge>
+                      ) : null}
+                      {tag ? (
+                        <Badge tone="info" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
+                          {t(`languageTag.${tag}`)}
+                        </Badge>
+                      ) : null}
+                    </div>
+                    <a
+                      href={hit.href}
+                      data-testid="search-result-link"
+                      className="min-w-0 break-words text-base font-semibold text-primary underline-offset-2 hover:underline"
+                    >
+                      <span dir="auto">
+                        <SearchText text={hit.title} />
+                      </span>
+                    </a>
+                    {hit.snippet ? (
+                      <p
+                        dir="auto"
+                        data-testid="search-result-snippet"
+                        className="break-words text-sm text-muted"
+                      >
+                        <SearchText text={hit.snippet} />
+                      </p>
+                    ) : null}
+                  </li>
+                );
+              })}
+            </ul>
+            {hasMore && !showAll && onShowAll ? (
+              <div>
+                <Button
+                  type="button"
+                  variant="secondary"
+                  loading={loadingAll}
+                  data-testid={`search-show-all-${group.key}`}
+                  onClick={() => onShowAll(group.key)}
+                >
+                  <span>{t('showAll')}</span>
+                </Button>
+              </div>
+            ) : null}
+          </section>
+        );
+      })}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/SearchText.tsx b/projects/sanad/product/src/modules/search/components/SearchText.tsx
new file mode 100644
index 0000000..2859d66
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchText.tsx
@@ -0,0 +1,61 @@
+'use client';
+
+import { Fragment } from 'react';
+import { Tech } from '@/components/ui';
+import { extractModelCodes } from '../query';
+
+type TextSegment = { text: string; code: boolean };
+
+function escapeRegExp(value: string): string {
+  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+}
+
+export function splitModelCodeSegments(text: string): TextSegment[] {
+  if (!text) return [];
+  const codes = Array.from(new Set(extractModelCodes(text))).sort(
+    (left, right) => right.length - left.length,
+  );
+  if (codes.length === 0) {
+    return [{ text, code: false }];
+  }
+  const patterns = codes.map((code) =>
+    Array.from(code)
+      .map((character) => escapeRegExp(character))
+      .join('[\\s._/-]{0,2}'),
+  );
+  const codePattern = new RegExp(
+    String.raw`(?<![\p{L}\p{N}])(?:${patterns.join('|')})(?![\p{L}\p{N}])`,
+    'giu',
+  );
+  const segments: TextSegment[] = [];
+  let lastIndex = 0;
+  for (const match of text.matchAll(codePattern)) {
+    const index = match.index ?? 0;
+    if (index > lastIndex) {
+      segments.push({ text: text.slice(lastIndex, index), code: false });
+    }
+    segments.push({ text: match[0], code: true });
+    lastIndex = index + match[0].length;
+  }
+  if (lastIndex < text.length) {
+    segments.push({ text: text.slice(lastIndex), code: false });
+  }
+  return segments.length > 0 ? segments : [{ text, code: false }];
+}
+
+export function SearchText({ text }: { text: string }) {
+  const segments = splitModelCodeSegments(text);
+  return (
+    <>
+      {segments.map((segment, index) =>
+        segment.code ? (
+          <Tech key={`code-${index}`} mono>
+            {segment.text}
+          </Tech>
+        ) : (
+          <Fragment key={`text-${index}`}>{segment.text}</Fragment>
+        ),
+      )}
+    </>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx b/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
new file mode 100644
index 0000000..ecc6748
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
@@ -0,0 +1,282 @@
+'use client';
+
+import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
+import { useTranslations } from 'next-intl';
+import { Button, LinkButton, Notice } from '@/components/ui';
+import type { LocaleCode, LocalizedText } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import {
+  addSearchHistory,
+  clearSearchHistory,
+  getSearchHistoryRaw,
+  parseSearchHistoryRaw,
+  subscribeSearchHistory,
+} from '../history';
+import type {
+  SearchGroupKey,
+  SearchResult,
+} from '../types';
+import { PhotoSearchPanel } from './PhotoSearchPanel';
+import { SearchBox } from './SearchBox';
+import {
+  SearchFilters,
+  type SearchFilterValues,
+} from './SearchFilters';
+import { SearchResults } from './SearchResults';
+
+export type SearchWorkspaceProps = {
+  locale: LocaleCode;
+  initialQuery: string;
+  initialResult: SearchResult | null;
+  initialFilters: SearchFilterValues;
+  categories: readonly { slug: string; name: LocalizedText }[];
+};
+
+function buildSearchUrl(
+  query: string,
+  filters: SearchFilterValues,
+  extra: Record<string, string> = {},
+  path = '/search',
+): string {
+  const params = new URLSearchParams();
+  if (query.trim()) params.set('q', query.trim());
+  if (filters.type) params.set('type', filters.type);
+  if (filters.category) params.set('category', filters.category);
+  if (filters.manufacturer.trim()) {
+    params.set('manufacturer', filters.manufacturer.trim());
+  }
+  if (filters.onlyMine) params.set('onlyMine', '1');
+  if (filters.sort === 'newest') params.set('sort', 'newest');
+  for (const [key, value] of Object.entries(extra)) {
+    params.set(key, value);
+  }
+  const text = params.toString();
+  return text ? `${path}?${text}` : path;
+}
+
+export function SearchWorkspace({
+  locale,
+  initialQuery,
+  initialResult,
+  initialFilters,
+  categories,
+}: SearchWorkspaceProps) {
+  const t = useTranslations('search');
+  const router = useRouter();
+  const propKey = [
+    initialQuery,
+    initialFilters.type,
+    initialFilters.category,
+    initialFilters.manufacturer,
+    initialFilters.onlyMine ? '1' : '0',
+    initialFilters.sort,
+  ].join('|');
+  const [resultEdit, setResultEdit] = useState<{
+    key: string;
+    result: SearchResult;
+  } | null>(null);
+  const [expandedEdit, setExpandedEdit] = useState<{
+    key: string;
+    groups: SearchGroupKey[];
+  } | null>(null);
+  const [loadingAll, setLoadingAll] = useState(false);
+  const [loadAllErrorEdit, setLoadAllErrorEdit] = useState<{
+    key: string;
+    message: string;
+  } | null>(null);
+  const result =
+    resultEdit && resultEdit.key === propKey
+      ? resultEdit.result
+      : initialResult;
+  const expandedGroups = new Set<SearchGroupKey>(
+    expandedEdit && expandedEdit.key === propKey ? expandedEdit.groups : [],
+  );
+  const loadAllError =
+    loadAllErrorEdit && loadAllErrorEdit.key === propKey
+      ? loadAllErrorEdit.message
+      : null;
+  const historyRaw = useSyncExternalStore(
+    subscribeSearchHistory,
+    getSearchHistoryRaw,
+    () => '[]',
+  );
+  const history = useMemo(
+    () => parseSearchHistoryRaw(historyRaw),
+    [historyRaw],
+  );
+
+  useEffect(() => {
+    if (initialQuery.trim()) {
+      addSearchHistory(initialQuery);
+    }
+  }, [initialQuery]);
+
+  const handleFilterSubmit = (values: SearchFilterValues) => {
+    router.push(buildSearchUrl(initialQuery, values));
+  };
+
+  const handleFilterClear = () => {
+    router.push(
+      buildSearchUrl(initialQuery, {
+        type: '',
+        category: '',
+        manufacturer: '',
+        onlyMine: false,
+        sort: 'best',
+      }),
+    );
+  };
+
+  const handleShowAll = async (group: SearchGroupKey) => {
+    setExpandedEdit((current) => {
+      const groups =
+        current && current.key === propKey ? current.groups : [];
+      return {
+        key: propKey,
+        groups: groups.includes(group) ? groups : [...groups, group],
+      };
+    });
+    if (!result || result.limit >= 50 || loadingAll) return;
+    setLoadingAll(true);
+    setLoadAllErrorEdit(null);
+    try {
+      const response = await fetch(
+        buildSearchUrl(
+          initialQuery,
+          initialFilters,
+          { limit: '50' },
+          '/api/search',
+        ),
+        {
+          cache: 'no-store',
+          headers: { 'x-locale': locale },
+        },
+      );
+      if (!response.ok) {
+        throw new Error(`status_${response.status}`);
+      }
+      const payload = (await response.json()) as SearchResult;
+      if (Array.isArray(payload.groups) && Array.isArray(payload.hits)) {
+        setResultEdit({ key: propKey, result: payload });
+      } else {
+        throw new Error('invalid_search_payload');
+      }
+    } catch (error) {
+      console.warn('[search] show all failed', error);
+      setLoadAllErrorEdit({ key: propKey, message: t('loadAllFailed') });
+    } finally {
+      setLoadingAll(false);
+    }
+  };
+
+  const showNoResults =
+    Boolean(initialQuery.trim()) && result !== null && result.total === 0;
+  const queryForLinks = result?.query || initialQuery.trim();
+
+  return (
+    <div className="flex flex-col gap-6">
+      <div className="flex flex-col gap-3">
+        <SearchBox
+          variant="page"
+          testId="search-page-input"
+          initialQuery={initialQuery}
+          autoFocus
+        />
+        {history.length > 0 ? (
+          <div
+            className="flex flex-col gap-2 rounded-card border border-line bg-card p-4 text-start"
+            data-testid="search-history"
+          >
+            <div className="flex flex-wrap items-center justify-between gap-2">
+              <h2 className="text-sm font-semibold text-ink">
+                {t('history.title')}
+              </h2>
+              <Button
+                type="button"
+                variant="quiet"
+                data-testid="search-history-clear"
+                onClick={() => {
+                  clearSearchHistory();
+                }}
+              >
+                <span>{t('history.clear')}</span>
+              </Button>
+            </div>
+            <div className="flex flex-wrap gap-2">
+              {history.map((term) => (
+                <Button
+                  key={term}
+                  type="button"
+                  variant="secondary"
+                  aria-label={t('history.itemLabel', { term })}
+                  data-testid="search-history-item"
+                  onClick={() =>
+                    router.push(`/search?q=${encodeURIComponent(term)}`)
+                  }
+                >
+                  <span dir="auto">{term}</span>
+                </Button>
+              ))}
+            </div>
+          </div>
+        ) : null}
+      </div>
+
+      <SearchFilters
+        initial={initialFilters}
+        categories={categories}
+        locale={locale}
+        onSubmit={handleFilterSubmit}
+        onClear={handleFilterClear}
+      />
+
+      {loadAllError ? (
+        <Notice tone="danger" live>
+          {loadAllError}
+        </Notice>
+      ) : null}
+
+      {showNoResults ? (
+        <div
+          data-testid="search-no-results"
+          className="flex flex-col items-start gap-4 rounded-card border border-dashed border-line bg-card p-6 text-start"
+        >
+          <h2 className="text-lg font-semibold text-ink" dir="auto">
+            {t('noResults.title', { text: queryForLinks })}
+          </h2>
+          <div className="flex flex-wrap gap-2">
+            <LinkButton
+              href={`/expert?text=${encodeURIComponent(queryForLinks)}`}
+              variant="action"
+              data-testid="search-no-results-expert"
+            >
+              <span>{t('noResults.askExpert')}</span>
+            </LinkButton>
+            <LinkButton
+              href={`/projects/new?text=${encodeURIComponent(queryForLinks)}`}
+              variant="secondary"
+              data-testid="search-no-results-project"
+            >
+              <span>{t('noResults.startProject')}</span>
+            </LinkButton>
+          </div>
+        </div>
+      ) : null}
+
+      {result && result.total > 0 ? (
+        <SearchResults
+          result={result}
+          locale={locale}
+          testId="search-results"
+          expandedGroups={expandedGroups}
+          onShowAll={(group) => {
+            void handleShowAll(group);
+          }}
+          loadingAll={loadingAll}
+        />
+      ) : null}
+
+      <PhotoSearchPanel locale={locale} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/search/display.ts b/projects/sanad/product/src/modules/search/display.ts
new file mode 100644
index 0000000..207aec6
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/display.ts
@@ -0,0 +1,37 @@
+// Pure display helpers usable in browser and server; intentionally omits 'server-only'.
+import type { LocaleCode } from '@/db/schema';
+import {
+  flattenTokens,
+  type GuideFactLookup,
+} from '@/modules/guides/tokens';
+import arSearch from '../../../messages/ar/search.json';
+import enSearch from '../../../messages/en/search.json';
+
+const FIX_TOKEN_RE = /\{\{\s*(?:fact\s*:[^{}]+?|need\s*:[^{}]+?|check)\s*\}\}/gi;
+
+export function getSearchMessages(locale: LocaleCode): typeof enSearch {
+  return (locale === 'ar' ? arSearch : enSearch) as typeof enSearch;
+}
+
+export function getCheckValueLabel(locale: LocaleCode): string {
+  return String(getSearchMessages(locale).checkValue);
+}
+
+export function resolveDisplayText(
+  text: string,
+  locale: LocaleCode,
+  facts: GuideFactLookup = [],
+): string {
+  if (!text) return '';
+  return flattenTokens(text, facts, getCheckValueLabel(locale));
+}
+
+export function sanitizeFixDisplayText(
+  text: string,
+  locale: LocaleCode,
+): string {
+  if (!text) return '';
+  const label = getCheckValueLabel(locale);
+  const withoutNeed = text.replace(FIX_TOKEN_RE, label);
+  return flattenTokens(withoutNeed, [], label);
+}
diff --git a/projects/sanad/product/src/modules/search/embedding-cache.ts b/projects/sanad/product/src/modules/search/embedding-cache.ts
new file mode 100644
index 0000000..3835324
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/embedding-cache.ts
@@ -0,0 +1,51 @@
+import 'server-only';
+
+type EmbeddingCacheEntry = {
+  vector: number[];
+  expiresAt: number;
+};
+
+const EMBEDDING_CACHE_TTL_MS = 60 * 60 * 1000;
+const EMBEDDING_CACHE_MAX = 500;
+const embeddingCache = new Map<string, EmbeddingCacheEntry>();
+
+export function readCachedEmbedding(
+  key: string,
+  nowMs: number,
+): number[] | null {
+  const entry = embeddingCache.get(key);
+  if (!entry) return null;
+  if (entry.expiresAt <= nowMs) {
+    embeddingCache.delete(key);
+    return null;
+  }
+  return entry.vector;
+}
+
+export function writeCachedEmbedding(
+  key: string,
+  vector: number[],
+  nowMs: number,
+): void {
+  if (!key) return;
+  if (embeddingCache.has(key)) {
+    embeddingCache.delete(key);
+  }
+  while (embeddingCache.size >= EMBEDDING_CACHE_MAX) {
+    const oldest = embeddingCache.keys().next().value;
+    if (typeof oldest !== 'string') break;
+    embeddingCache.delete(oldest);
+  }
+  embeddingCache.set(key, {
+    vector,
+    expiresAt: nowMs + EMBEDDING_CACHE_TTL_MS,
+  });
+}
+
+export function clearSearchEmbeddingCacheForTests(): void {
+  embeddingCache.clear();
+}
+
+export function searchEmbeddingCacheSizeForTests(): number {
+  return embeddingCache.size;
+}
diff --git a/projects/sanad/product/src/modules/search/history.ts b/projects/sanad/product/src/modules/search/history.ts
new file mode 100644
index 0000000..77db96a
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/history.ts
@@ -0,0 +1,88 @@
+// Browser-only search history helpers; omits 'server-only' so client components may import it.
+export const SEARCH_HISTORY_KEY = 'sanad.search.history';
+export const SEARCH_HISTORY_EVENT = 'sanad.search.history.changed';
+export const SEARCH_HISTORY_LIMIT = 10;
+
+function canUseStorage(): boolean {
+  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
+}
+
+export function parseSearchHistoryRaw(raw: string | null): string[] {
+  if (!raw) return [];
+  try {
+    const parsed: unknown = JSON.parse(raw);
+    if (!Array.isArray(parsed)) return [];
+    const result: string[] = [];
+    for (const item of parsed) {
+      if (typeof item !== 'string') continue;
+      const trimmed = item.trim();
+      if (trimmed && !result.includes(trimmed)) result.push(trimmed);
+      if (result.length >= SEARCH_HISTORY_LIMIT) break;
+    }
+    return result;
+  } catch (error) {
+    console.warn('[search] could not read search history', error);
+    return [];
+  }
+}
+
+export function getSearchHistoryRaw(): string {
+  if (!canUseStorage()) return '[]';
+  try {
+    return window.localStorage.getItem(SEARCH_HISTORY_KEY) ?? '[]';
+  } catch (error) {
+    console.warn('[search] could not read search history', error);
+    return '[]';
+  }
+}
+
+export function subscribeSearchHistory(listener: () => void): () => void {
+  if (typeof window === 'undefined') {
+    return () => {};
+  }
+  window.addEventListener(SEARCH_HISTORY_EVENT, listener);
+  window.addEventListener('storage', listener);
+  return () => {
+    window.removeEventListener(SEARCH_HISTORY_EVENT, listener);
+    window.removeEventListener('storage', listener);
+  };
+}
+
+export function readSearchHistory(): string[] {
+  return parseSearchHistoryRaw(getSearchHistoryRaw());
+}
+
+function emitHistoryChange(): void {
+  if (typeof window === 'undefined') return;
+  window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
+}
+
+export function addSearchHistory(rawTerm: string): string[] {
+  const term = rawTerm.trim().slice(0, 200);
+  if (!term) return readSearchHistory();
+  const existing = readSearchHistory();
+  const next = [term, ...existing.filter((item) => item !== term)].slice(
+    0,
+    SEARCH_HISTORY_LIMIT,
+  );
+  if (canUseStorage()) {
+    try {
+      window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
+    } catch (error) {
+      console.warn('[search] could not save search history', error);
+    }
+  }
+  emitHistoryChange();
+  return next;
+}
+
+export function clearSearchHistory(): void {
+  if (canUseStorage()) {
+    try {
+      window.localStorage.removeItem(SEARCH_HISTORY_KEY);
+    } catch (error) {
+      console.warn('[search] could not clear search history', error);
+    }
+  }
+  emitHistoryChange();
+}
diff --git a/projects/sanad/product/src/modules/search/job-deps.ts b/projects/sanad/product/src/modules/search/job-deps.ts
new file mode 100644
index 0000000..d02bd83
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/job-deps.ts
@@ -0,0 +1,28 @@
+import 'server-only';
+import type { Db } from '@/db/client';
+import type { Ai, AiStatus } from '@/server/ai';
+import type { Storage } from '@/server/storage';
+
+export type SearchJobDeps = {
+  db?: Db;
+  ai?: Ai;
+  aiStatusOverride?: AiStatus;
+  storage?: Storage;
+  now?: Date;
+};
+
+const SEARCH_JOB_DEPS_KEY = '__sanadSearchJobDeps__' as const;
+
+type GlobalWithSearchDeps = typeof globalThis & {
+  [SEARCH_JOB_DEPS_KEY]?: SearchJobDeps | null;
+};
+
+export function setSearchJobDepsForTests(deps: SearchJobDeps | null): void {
+  const store = globalThis as GlobalWithSearchDeps;
+  store[SEARCH_JOB_DEPS_KEY] = deps;
+}
+
+export function getSearchJobDeps(): SearchJobDeps {
+  const store = globalThis as GlobalWithSearchDeps;
+  return store[SEARCH_JOB_DEPS_KEY] ?? {};
+}
diff --git a/projects/sanad/product/src/modules/search/jobs.ts b/projects/sanad/product/src/modules/search/jobs.ts
index cb0ff5c..e20cfd4 100644
--- a/projects/sanad/product/src/modules/search/jobs.ts
+++ b/projects/sanad/product/src/modules/search/jobs.ts
@@ -1 +1,57 @@
-export {};
+import 'server-only';
+import { z } from 'zod';
+import { registerJob } from '@/server/jobs';
+import { getSearchJobDeps, setSearchJobDepsForTests } from './job-deps';
+import { runLessonIndexJob } from './lesson-index';
+import { runSearchPhotoCleanupJob } from './photo-cleanup';
+import { runSearchPhotoJob } from './photo-job';
+import {
+  photoCleanupJobPayloadSchema,
+  SEARCH_INDEX_LESSONS_JOB_TYPE,
+  SEARCH_PHOTO_CLEANUP_JOB_TYPE,
+  SEARCH_PHOTO_JOB_TYPE,
+  searchPhotoJobPayloadSchema,
+} from './types';
+
+const lessonIndexPayloadSchema = z.object({}).strict();
+
+export function ensureSearchJobsRegistered(): void {
+  registerJob(
+    SEARCH_INDEX_LESSONS_JOB_TYPE,
+    lessonIndexPayloadSchema,
+    async (payload, handle) => {
+      const deps = getSearchJobDeps();
+      void payload;
+      return runLessonIndexJob({}, handle, deps);
+    },
+  );
+  registerJob(
+    SEARCH_PHOTO_JOB_TYPE,
+    searchPhotoJobPayloadSchema,
+    async (payload, handle) => {
+      const deps = getSearchJobDeps();
+      return runSearchPhotoJob(payload, handle, deps);
+    },
+  );
+  registerJob(
+    SEARCH_PHOTO_CLEANUP_JOB_TYPE,
+    photoCleanupJobPayloadSchema,
+    async () => {
+      const deps = getSearchJobDeps();
+      return runSearchPhotoCleanupJob(deps);
+    },
+  );
+}
+
+export function registerSearchJobs(): void {
+  ensureSearchJobsRegistered();
+}
+
+ensureSearchJobsRegistered();
+
+export {
+  runLessonIndexJob,
+  runSearchPhotoCleanupJob,
+  runSearchPhotoJob,
+  setSearchJobDepsForTests,
+};
diff --git a/projects/sanad/product/src/modules/search/lesson-index.ts b/projects/sanad/product/src/modules/search/lesson-index.ts
new file mode 100644
index 0000000..0b20109
--- /dev/null
+++ b/projects/sanad/product/src/modules/search/lesson-index.ts
@@ -0,0 +1,273 @@
+import 'server-only';
+import { and, asc, desc, eq, isNull } from 'drizzle-orm';
+import { getDb, type Db } from '@/db/client';
+import {
+  lessonContents,
+  lessons,
+  lessonSearch,
+  type LocalizedText,
+  type LocaleCode,
+} from '@/db/schema';
+import { toSearchVector } from '@/db/text';
+import { AppError, isAppError } from '@/lib/errors';
+import {
+  aiStatus,
+  createAi,
+  getAi,
+  type Ai,
+} from '@/server/ai';
+import type { JobHandle } from '@/server/jobs';
+import { logEvent } from '@/server/log';
+import { getSearchJobDeps, type SearchJobDeps } from './job-deps';
+import { SEARCH_INDEX_LESSONS_PURPOSE } from './types';
+
+function asRecord(value: unknown): Record<string, unknown> | null {
+  return typeof value === 'object' && value !== null && !Array.isArray(value)
+    ? (value as Record<string, unknown>)
+    : null;
+}
+
+function pickLocalized(value: unknown, locale: LocaleCode): string {
+  if (typeof value === 'string') return value.trim();
+  const record = asRecord(value);
+  if (!record) return '';
+  const other: LocaleCode = locale === 'ar' ? 'en' : 'ar';
+  const first = record[locale];
+  if (typeof first === 'string' && first.trim().length > 0) {
+    return first.trim();
+  }
+  const second = record[other];
+  return typeof second === 'string' ? second.trim() : '';
+}
+
+function pickObjectives(value: unknown, locale: LocaleCode): string[] {
+  if (!Array.isArray(value)) return [];
+  const out: string[] = [];
+  for (const item of value) {
+    const text = pickLocalized(item, locale);
+    if (text) out.push(text);
+  }
+  return out;
+}
+
+function buildIndexText(input: {
+  locale: LocaleCode;
+  lessonTitle: unknown;
+  objectives: unknown;
+  content: Record<string, unknown>;
+}): string {
+  const title = pickLocalized(input.lessonTitle, input.locale);
+  const objectives = pickObjectives(input.objectives, input.locale);
+  const keyPoints = Array.isArray(input.content.keyPoints)
+    ? input.content.keyPoints
+        .filter((item): item is string => typeof item === 'string')
+        .map((item) => item.trim())
+        .filter(Boolean)
+    : [];
+  return [title, ...objectives, ...keyPoints]
+    .filter((part) => part.length > 0)
+    .join('\n');
+}
+
+function validVector(value: unknown): value is number[] {
+  return (
+    Array.isArray(value) &&
+    value.length === 768 &&
+    value.every((item) => typeof item === 'number' && Number.isFinite(item))
+  );
+}
+
+type LessonIndexRow = {
+  lessonId: string;
+  locale: LocaleCode;
+  version: number;
+  content: Record<string, unknown>;
+  lessonTitle: LocalizedText;
+  lessonObjectives: unknown;
+};
+
+export async function runLessonIndexJob(
+  _payload: unknown,
+  handle?: Pick<JobHandle, 'jobId' | 'userId' | 'setProgress'>,
+  options: SearchJobDeps = {},
+): Promise<{
+  indexed: number;
+  embedded: number;
+  aiAvailable: boolean;
+}> {
+  const deps = { ...getSearchJobDeps(), ...options };
+  const db: Db = deps.db ?? (await getDb());
+  const now = deps.now ?? new Date();
+
+  await handle?.setProgress(5, 'indexing');
+
+  const publishedRows: LessonIndexRow[] = await db
+    .select({
+      lessonId: lessonContents.lessonId,
+      locale: lessonContents.locale,
+      version: lessonContents.version,
+      content: lessonContents.content,
+      lessonTitle: lessons.title,
+      lessonObjectives: lessons.objectives,
+    })
+    .from(lessonContents)
+    .innerJoin(lessons, eq(lessons.id, lessonContents.lessonId))
+    .where(eq(lessonContents.status, 'published'))
+    .orderBy(
+      asc(lessonContents.lessonId),
+      asc(lessonContents.locale),
+      desc(lessonContents.version),
+    );
+
+  const latestByKey = new Map<string, LessonIndexRow>();
+  for (const row of publishedRows) {
+    const key = `${row.lessonId}:${row.locale}`;
+    if (!latestByKey.has(key)) {
+      latestByKey.set(key, row);
+    }
+  }
+
+  const existingRows = await db
+    .select({
+      lessonId: lessonSearch.lessonId,
+      locale: lessonSearch.locale,
+      contentVersion: lessonSearch.contentVersion,
+    })
+    .from(lessonSearch);
+  const existingVersion = new Map<string, number>(
+    existingRows.map(
+      (row) =>
+        [`${row.lessonId}:${row.locale}`, row.contentVersion] as const,
+    ),
+  );
+
+  let indexed = 0;
+  for (const [key, row] of latestByKey) {
+    if (existingVersion.get(key) === row.version) continue;
+    const text = buildIndexText({
+      locale: row.locale,
+      lessonTitle: row.lessonTitle,
+      objectives: row.lessonObjectives,
+      content: asRecord(row.content) ?? {},
+    });
+    const search = toSearchVector(text);
+    await db
+      .insert(lessonSearch)
+      .values({
+        lessonId: row.lessonId,
+        locale: row.locale,
+        contentVersion: row.version,
+        text,
+        search,
+        embedding: null,
+        updatedAt: now,
+      })
+      .onConflictDoUpdate({
+        target: [lessonSearch.lessonId, lessonSearch.locale],
+        set: {
+          contentVersion: row.version,
+          text,
+          search,
+          embedding: null,
+          updatedAt: now,
+        },
+      });
+    indexed += 1;
+  }
+
+  const status = deps.aiStatusOverride ?? aiStatus();
+  const explicitAi = deps.ai;
+  const aiAvailable = explicitAi
+    ? (deps.aiStatusOverride?.available ?? true)
+    : status.available;
````

Cut off after 3000 of 11898 lines. See the rest with: git show 67a3af8
