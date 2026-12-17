# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5fb9ec6`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0012_manual_search.sql                 |   6 +
 projects/sanad/product/messages/ar/documents.json                           |   1 +
 projects/sanad/product/messages/ar/manualsearch.json                        |  79 ++++
 projects/sanad/product/messages/en/documents.json                           |   1 +
 projects/sanad/product/messages/en/manualsearch.json                        |  79 ++++
 projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts     |   7 +
 projects/sanad/product/src/components/ui/checkbox.tsx                       |   1 +
 projects/sanad/product/src/db/schema/documents.ts                           |   1 +
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |   6 +
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  32 ++
 projects/sanad/product/src/modules/documents/jobs.ts                        |   1 +
 projects/sanad/product/src/modules/documents/service.ts                     | 100 ++++-
 projects/sanad/product/src/modules/documents/types.ts                       |   1 +
 .../product/src/modules/manual-search/components/ManualSearchPanel.tsx      | 345 ++++++++++++++
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 537 ++++++++++++++++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |  34 ++
 projects/sanad/product/src/modules/manual-search/http.ts                    |  70 +++
 projects/sanad/product/src/modules/manual-search/jobs.ts                    |  50 +++
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |  69 +++
 projects/sanad/product/src/modules/manual-search/service.ts                 | 863 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/manual-search/types.ts                   | 740 +++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 307 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 ++++++++++++++++
 projects/sanad/product/tests/unit/manual-search/service.test.ts             | 809 +++++++++++++++++++++++++++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-service.test.ts     | 189 ++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-types.test.ts       | 161 +++++++
 .../product/tests/unit/senior/12-manual-search/hardening-service.test.ts    | 208 +++++++++
 .../product/tests/unit/senior/12-manual-search/hardening-types.test.ts      | 136 ++++++
 .../sanad/product/tests/unit/senior/12-manual-search/http-and-ui.test.ts    | 608 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   | 860 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/types.test.ts     | 480 ++++++++++++++++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |   5 +
 projects/sanad/product/tests/unit/stubs/next-intl.tsx                       |  65 +++
 projects/sanad/product/vitest.config.ts                                     |  55 ++-
 37 files changed, 7336 insertions(+), 16 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0012_manual_search.sql b/projects/sanad/product/db/migrations/0012_manual_search.sql
new file mode 100644
index 0000000..b2cdd45
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0012_manual_search.sql
@@ -0,0 +1,6 @@
+-- Task 12: Track whether a project document fits the confirmed product and index search expiry.
+
+ALTER TABLE project_documents
+  ADD COLUMN fits boolean NOT NULL DEFAULT true;
+
+CREATE INDEX manual_searches_expires_at_idx ON manual_searches (expires_at);
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
index 68d5864..dbfffa8 100644
--- a/projects/sanad/product/messages/ar/documents.json
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -51,6 +51,7 @@
     "openPageRange": "الصفحات {from}–{to}",
     "openOriginal": "فتح المصدر الأصلي",
     "unreadableWarning": "تعذّرت قراءة بعض الصفحات تلقائيًا: {pages}.",
+    "fitWarning": "يبدو أن هذا الدليل لطراز مختلف. تم وضعه كغير مناسب، لذلك لن تستخدم الأدلة منه حقائق.",
     "suggestedTitle": "بيانات مقترحة",
     "suggestedHint": "اقتُرحت تلقائيًا من الصفحات الأولى. راجعها قبل الاعتماد.",
     "suggestedTitleField": "العنوان: {value}",
diff --git a/projects/sanad/product/messages/ar/manualsearch.json b/projects/sanad/product/messages/ar/manualsearch.json
new file mode 100644
index 0000000..7378050
--- /dev/null
+++ b/projects/sanad/product/messages/ar/manualsearch.json
@@ -0,0 +1,79 @@
+{
+  "section": {
+    "title": "ابحث عن الأدلة الرسمية عبر الإنترنت",
+    "description": "ابحث في الويب عن الدليل الرسمي للمنتج الذي أكدته. يبدأ البحث فقط عند الضغط على الزر ويستخدم عملية بحث واحدة مدفوعة."
+  },
+  "product": {
+    "label": "المنتج المؤكد",
+    "model": "الطراز: {model}",
+    "manufacturer": "الشركة المصنعة: {manufacturer}",
+    "noProduct": "أكّد المنتج في هذه الصفحة قبل البحث عن الأدلة."
+  },
+  "ownDocuments": {
+    "title": "وثائقك المناسبة لهذا المنتج",
+    "description": "هذه الوثائق في مكتبتك تطابق المنتج حسب الطراز أو الشركة المصنعة.",
+    "empty": "لا توجد حتى الآن أدلة محفوظة لديك تطابق هذا المنتج.",
+    "saved": "محفوظ"
+  },
+  "start": {
+    "button": "ابحث في الويب عن الأدلة الرسمية",
+    "searching": "جارٍ البحث في الويب عن الأدلة الرسمية…",
+    "costNote": "البحث يكلّف مالًا ويرسل فقط اسم الشركة المصنعة والطراز ونوع الدليل. لا تُرسل أرقام التسلسل ولا الأسماء ولا العناوين ولا كلماتك.",
+    "cachedNote": "يُعرض نتيجة محفوظة في هذا المشروع خلال آخر 7 أيام."
+  },
+  "stages": {
+    "searching": "جارٍ البحث في الويب عن الأدلة الرسمية…",
+    "saving": "جارٍ حفظ النتيجة…",
+    "done": "انتهى البحث",
+    "failed": "تعذّر إكمال البحث."
+  },
+  "result": {
+    "title": "نتيجة البحث في الويب",
+    "answerLabel": "إجابة البحث",
+    "linksTitle": "الروابط التي وُجدت",
+    "ourNote": "ملاحظتنا",
+    "openLink": "افتح الرابط",
+    "pdfNote": "ملف PDF",
+    "official_site": "الموقع الرسمي",
+    "not_confirmed_official": "غير مؤكد أنه رسمي",
+    "source_known_after_opening": "المصدر يُعرف بعد الفتح",
+    "expiresNote": "تُحفظ فقط لحسابك في هذا المشروع حتى {date}."
+  },
+  "add": {
+    "button": "فتحته وهو الصحيح. أضِفه",
+    "confirmForModel": "هو لطرازي",
+    "confirmMayUse": "يجوز لي استخدامه",
+    "submit": "أضِفه",
+    "adding": "جارٍ إضافة الدليل…",
+    "done": "أُضيف الدليل ورُبط بهذا المشروع.",
+    "duplicate": "هذا الدليل موجود في مكتبتك بالفعل ورُبط الآن بهذا المشروع.",
+    "fitExact": "الدليل يطابق هذا الطراز تمامًا.",
+    "fitSameFamily": "الدليل يغطي العائلة نفسها من الطرازات.",
+    "fitDifferentWarning": "تحذير: يبدو أن هذا الدليل لطراز مختلف. تم وضعه كغير مناسب، لذلك لن تستخدم الأدلة منه حقائق.",
+    "refusedTitle": "هذا الموقع لا يسمح بالقراءة التلقائية",
+    "refusedText": "نزّل الدليل من الموقع بنفسك ثم ارفع ملف PDF هنا.",
+    "uploadInstead": "ارفع الدليل بدلًا من ذلك",
+    "errorGeneric": "تعذّرت إضافة هذا الدليل الآن. حاول مرة أخرى.",
+    "errorRateLimited": "استخدمت جميع عمليات البحث عن الأدلة الخمس لليوم. حاول غدًا."
+  },
+  "suggestions": {
+    "title": "اقتراحات البحث من Google"
+  },
+  "nothingFound": {
+    "title": "لم يُعثر على دليل رسمي",
+    "text": "لم نعثر على دليل رسمي من الشركة المصنعة لهذا المنتج.",
+    "uploadHint": "ارفع دليلًا لديك بالفعل، أو ابحث مرة أخرى لاحقًا.",
+    "generalGuidance": "بدون دليل من الشركة المصنعة، سيحتوي الدليل الإرشادي على إرشاد عام بدون قيم من الشركة المصنعة.",
+    "upload": "ارفع دليلًا"
+  },
+  "errors": {
+    "no_confirmed_product": "أكّد المنتج قبل البحث عن الأدلة.",
+    "no_product_details": "لا توجد معلومات كافية عن المنتج للبحث. أضف اسم الشركة المصنعة والطراز أولًا.",
+    "rate_limited": "استخدمت جميع عمليات البحث عن الأدلة الخمس لليوم. حاول غدًا.",
+    "ai_unavailable": "البحث في الويب غير متاح الآن.",
+    "budget_reached": "تم بلوغ ميزانية الذكاء الاصطناعي اليومية. حاول غدًا.",
+    "ai_failed": "فشل البحث في الويب. حاول مرة أخرى.",
+    "not_found": "لم يُعثر على المشروع.",
+    "generic": "تعذّر البحث عن الأدلة الآن. حاول مرة أخرى."
+  }
+}
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
index 03c8271..6f19227 100644
--- a/projects/sanad/product/messages/en/documents.json
+++ b/projects/sanad/product/messages/en/documents.json
@@ -51,6 +51,7 @@
     "openPageRange": "Pages {from}–{to}",
     "openOriginal": "Open the original",
     "unreadableWarning": "Some pages could not be read automatically: {pages}.",
+    "fitWarning": "This manual looks like it is for a different model. It is marked as not fitting, so guides will not use it for facts.",
     "suggestedTitle": "Suggested details",
     "suggestedHint": "Proposed automatically from the opening pages. Review before accepting.",
     "suggestedTitleField": "Title: {value}",
diff --git a/projects/sanad/product/messages/en/manualsearch.json b/projects/sanad/product/messages/en/manualsearch.json
new file mode 100644
index 0000000..9425e0f
--- /dev/null
+++ b/projects/sanad/product/messages/en/manualsearch.json
@@ -0,0 +1,79 @@
+{
+  "section": {
+    "title": "Find official manuals online",
+    "description": "Search the web for the official manual for your confirmed product. The search starts only when you press the button and uses one paid web search."
+  },
+  "product": {
+    "label": "Confirmed product",
+    "model": "Model: {model}",
+    "manufacturer": "Manufacturer: {manufacturer}",
+    "noProduct": "Confirm the product on this page before searching for manuals."
+  },
+  "ownDocuments": {
+    "title": "Your documents for this product",
+    "description": "These documents in your library match the product by model or manufacturer.",
+    "empty": "None of your saved manuals match this product yet.",
+    "saved": "Saved"
+  },
+  "start": {
+    "button": "Search the web for official manuals",
+    "searching": "Searching the web for official manuals…",
+    "costNote": "Searching costs money and sends only the manufacturer, model and kind of manual. Serial numbers, names, addresses and your own text are never sent.",
+    "cachedNote": "Showing a result saved in this project within the last 7 days."
+  },
+  "stages": {
+    "searching": "Searching the web for official manuals…",
+    "saving": "Saving the result…",
+    "done": "Search finished",
+    "failed": "The search could not be completed."
+  },
+  "result": {
+    "title": "Web search result",
+    "answerLabel": "Search answer",
+    "linksTitle": "Links found",
+    "ourNote": "Our note",
+    "openLink": "Open link",
+    "pdfNote": "PDF file",
+    "official_site": "Official site",
+    "not_confirmed_official": "Not confirmed as official",
+    "source_known_after_opening": "source known after opening",
+    "expiresNote": "Kept only for your account in this project until {date}."
+  },
+  "add": {
+    "button": "I opened it and it is the right one. Add it",
+    "confirmForModel": "It is for my model",
+    "confirmMayUse": "I may use it",
+    "submit": "Add it",
+    "adding": "Adding the manual…",
+    "done": "Manual added and linked to this project.",
+    "duplicate": "This manual was already in your library and is now linked to this project.",
+    "fitExact": "The manual matches this model exactly.",
+    "fitSameFamily": "The manual covers the same model family.",
+    "fitDifferentWarning": "Warning: this manual looks like it is for a different model. It is marked as not fitting, so guides will not use it for facts.",
+    "refusedTitle": "This site did not allow automatic reading",
+    "refusedText": "Download the manual from the site yourself, then upload the PDF here.",
+    "uploadInstead": "Upload the manual instead",
+    "errorGeneric": "Could not add this manual right now. Please try again.",
+    "errorRateLimited": "You have used all 5 manual searches for today. Try again tomorrow."
+  },
+  "suggestions": {
+    "title": "Search suggestions from Google"
+  },
+  "nothingFound": {
+    "title": "No official manual was found",
+    "text": "We did not find an official manufacturer manual for this product.",
+    "uploadHint": "Upload a manual you already have, or search again later.",
+    "generalGuidance": "Without a manufacturer manual, the guide will contain general guidance without manufacturer values.",
+    "upload": "Upload a manual"
+  },
+  "errors": {
+    "no_confirmed_product": "Confirm the product before searching for manuals.",
+    "no_product_details": "There is not enough product information to search. Add the manufacturer and model first.",
+    "rate_limited": "You have used all 5 manual searches for today. Try again tomorrow.",
+    "ai_unavailable": "Web search is not available right now.",
+    "budget_reached": "The daily AI budget has been reached. Try again tomorrow.",
+    "ai_failed": "The web search failed. Please try again.",
+    "not_found": "Project not found.",
+    "generic": "Could not search for manuals right now. Please try again."
+  }
+}
diff --git a/projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts b/projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts
new file mode 100644
index 0000000..ea1f17e
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts
@@ -0,0 +1,7 @@
+import {
+  createManualSearchGetRoute,
+  createManualSearchPostRoute,
+} from '@/modules/manual-search/http';
+
+export const GET = createManualSearchGetRoute();
+export const POST = createManualSearchPostRoute();
diff --git a/projects/sanad/product/src/components/ui/checkbox.tsx b/projects/sanad/product/src/components/ui/checkbox.tsx
index 3449733..43cecd0 100644
--- a/projects/sanad/product/src/components/ui/checkbox.tsx
+++ b/projects/sanad/product/src/components/ui/checkbox.tsx
@@ -12,6 +12,7 @@ export type CheckboxProps = Omit<
   description?: string;
   error?: string;
   ref?: Ref<HTMLInputElement>;
+  'data-testid'?: string;
 };
 
 export function Checkbox({
diff --git a/projects/sanad/product/src/db/schema/documents.ts b/projects/sanad/product/src/db/schema/documents.ts
index cf9bdbf..f96c4e1 100644
--- a/projects/sanad/product/src/db/schema/documents.ts
+++ b/projects/sanad/product/src/db/schema/documents.ts
@@ -152,6 +152,7 @@ export const projectDocuments = pgTable(
     documentId: text('document_id')
       .notNull()
       .references(() => documents.id, { onDelete: 'cascade' }),
+    fits: boolean('fits').notNull().default(true),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx b/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx
index 7989575..1c9d872 100644
--- a/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx
+++ b/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx
@@ -205,6 +205,12 @@ export function DocumentCard({
         </Notice>
       ) : null}
 
+      {document.fits === false ? (
+        <div data-testid="document-fit-warning">
+          <Notice tone="warning">{t('card.fitWarning')}</Notice>
+        </div>
+      ) : null}
+
       {document.suggestedMeta ? (
         <CardContent className="mt-1 rounded-control border border-line bg-page p-3">
           <p className="text-xs font-semibold text-ink">
diff --git a/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx b/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx
index 4cf89a3..8418385 100644
--- a/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx
+++ b/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx
@@ -11,6 +11,11 @@ import {
   Select,
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
+import { ManualSearchPanel } from '@/modules/manual-search/components/ManualSearchPanel';
+import type {
+  ManualSearchProductSummary,
+  ManualSearchView,
+} from '@/modules/manual-search/types';
 import type { DocumentView } from '../types';
 import { AddManualDialog } from './AddManualDialog';
 import { DocumentCard } from './DocumentCard';
@@ -22,6 +27,9 @@ export type ProjectDocumentsClientProps = {
   locale: LocaleCode;
   initialDocuments: DocumentView[];
   availableLibraryDocuments: DocumentView[];
+  confirmedProduct?: ManualSearchProductSummary | null;
+  initialManualSearch?: ManualSearchView | null;
+  matchingDocuments?: DocumentView[];
 };
 
 export function ProjectDocumentsClient({
@@ -29,6 +37,9 @@ export function ProjectDocumentsClient({
   locale,
   initialDocuments,
   availableLibraryDocuments,
+  confirmedProduct = null,
+  initialManualSearch = null,
+  matchingDocuments = [],
 }: ProjectDocumentsClientProps) {
   const t = useTranslations('documents');
 
@@ -55,6 +66,17 @@ export function ProjectDocumentsClient({
     setViewerState({ open: true, documentId, page });
   };
 
+  const handleDocumentsChanged = (nextDocuments: DocumentView[]) => {
+    setDocs(nextDocuments);
+    setLibraryDocs((prev) => {
+      const byId = new Map(prev.map((doc) => [doc.id, doc]));
+      for (const doc of nextDocuments) {
+        byId.set(doc.id, doc);
+      }
+      return Array.from(byId.values());
+    });
+  };
+
   const handleDocumentAddedOrUpdated = (updated: DocumentView) => {
     setDocs((prev) => {
       const exists = prev.some((d) => d.id === updated.id);
@@ -207,6 +229,16 @@ export function ProjectDocumentsClient({
             onOpenPassage={handleOpenViewer}
           />
         ) : null}
+
+        <ManualSearchPanel
+          projectId={projectId}
+          locale={locale}
+          product={confirmedProduct}
+          matchingDocuments={matchingDocuments}
+          initialSearch={initialManualSearch}
+          onDocumentsChanged={handleDocumentsChanged}
+          onOpenAddManual={() => setAddOpen(true)}
+        />
       </div>
 
       <AddManualDialog
diff --git a/projects/sanad/product/src/modules/documents/jobs.ts b/projects/sanad/product/src/modules/documents/jobs.ts
index 03ea060..f26fb37 100644
--- a/projects/sanad/product/src/modules/documents/jobs.ts
+++ b/projects/sanad/product/src/modules/documents/jobs.ts
@@ -1,4 +1,5 @@
 import 'server-only';
 import { ensureDocumentsJobsRegistered } from './service';
+import '../manual-search/jobs';
 
 ensureDocumentsJobsRegistered();
diff --git a/projects/sanad/product/src/modules/documents/service.ts b/projects/sanad/product/src/modules/documents/service.ts
index 3771e74..62a8d44 100644
--- a/projects/sanad/product/src/modules/documents/service.ts
+++ b/projects/sanad/product/src/modules/documents/service.ts
@@ -21,6 +21,11 @@ import {
 } from '@/db/schema';
 import { toSearchVector } from '@/db/text';
 import { AppError, isAppError, type ErrorCode } from '@/lib/errors';
+import { getConfirmedProduct } from '@/modules/identification/service';
+import {
+  assessManualFit,
+  documentModelList,
+} from '@/modules/manual-search/types';
 import { deleteUpload } from '@/modules/uploads/service';
 import { aiStatus, getAi, type Ai } from '@/server/ai';
 import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
@@ -217,11 +222,55 @@ export function toDocumentView(
       : [],
     hasFile,
     fileUrl: hasFile ? getDocumentFileUrl(row.id) : null,
+    fits: true,
     createdAt: row.createdAt.toISOString(),
     updatedAt: row.updatedAt.toISOString(),
   };
 }
 
+async function refreshDocumentFitsForLinkedProjects(
+  db: Db,
+  documentId: string,
+): Promise<void> {
+  const links = await db
+    .select({ projectId: projectDocuments.projectId })
+    .from(projectDocuments)
+    .where(eq(projectDocuments.documentId, documentId));
+  if (links.length === 0) {
+    return;
+  }
+  const [doc] = await db
+    .select()
+    .from(documents)
+    .where(eq(documents.id, documentId))
+    .limit(1);
+  if (!doc) {
+    return;
+  }
+  const models = documentModelList(doc);
+  for (const link of links) {
+    try {
+      const product = await getConfirmedProduct(link.projectId, { db });
+      if (!product) {
+        continue;
+      }
+      const assessment = assessManualFit(product, models);
+      const fits = assessment !== 'different';
+      await db
+        .update(projectDocuments)
+        .set({ fits })
+        .where(
+          and(
+            eq(projectDocuments.projectId, link.projectId),
+            eq(projectDocuments.documentId, documentId),
+          ),
+        );
+    } catch {
+      // Fit comparison is advisory metadata; never fail ingestion because of it.
+    }
+  }
+}
+
 function resolveInitialSourceType(meta?: DocumentIngestMeta): {
   sourceType: DocumentSourceType;
   adminVerified: boolean;
@@ -424,6 +473,9 @@ export async function ingestUpload(
   if (existingByHash) {
     if (projectId) {
       await linkDocumentRow(db, projectId, existingByHash.id);
+      if (existingByHash.status === 'ready') {
+        await refreshDocumentFitsForLinkedProjects(db, existingByHash.id);
+      }
     }
 
     if (existingByHash.status === 'failed') {
@@ -574,6 +626,9 @@ export async function ingestFromUrl(
   if (existingByUrl) {
     if (projectId) {
       await linkDocumentRow(db, projectId, existingByUrl.id);
+      if (existingByUrl.status === 'ready') {
+        await refreshDocumentFitsForLinkedProjects(db, existingByUrl.id);
+      }
     }
 
     if (existingByUrl.status === 'failed') {
@@ -1005,6 +1060,8 @@ export async function processDocumentIngest(
       })
       .where(eq(documents.id, doc.id));
 
+    await refreshDocumentFitsForLinkedProjects(db, doc.id);
+
     await setProgress(100, 'indexing');
 
     logEvent('info', 'document.ingested', {
@@ -1123,6 +1180,7 @@ export async function linkDocument(
   }
 
   await linkDocumentRow(db, projectId, documentId);
+  await refreshDocumentFitsForLinkedProjects(db, documentId);
   return { linked: true };
 }
 
@@ -1147,6 +1205,39 @@ export async function unlinkDocument(
   return { unlinked: true };
 }
 
+async function refreshProjectDocumentFitsForProject(
+  db: Db,
+  projectId: string,
+): Promise<void> {
+  const product = await getConfirmedProduct(projectId, { db });
+  if (!product) {
+    return;
+  }
+  const links = await db
+    .select({
+      documentId: projectDocuments.documentId,
+      fits: projectDocuments.fits,
+      doc: documents,
+    })
+    .from(projectDocuments)
+    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
+    .where(eq(projectDocuments.projectId, projectId));
+  for (const link of links) {
+    const assessment = assessManualFit(product, documentModelList(link.doc));
+    if (assessment === 'different' && link.fits) {
+      await db
+        .update(projectDocuments)
+        .set({ fits: false })
+        .where(
+          and(
+            eq(projectDocuments.projectId, projectId),
+            eq(projectDocuments.documentId, link.documentId),
+          ),
+        );
+    }
+  }
+}
+
 export async function listProjectDocuments(
   projectId: string,
   opts: { userId?: string; db?: Db } = {},
@@ -1156,6 +1247,7 @@ export async function listProjectDocuments(
   if (opts.userId) {
     await requireOwnedProjectId(db, opts.userId, projectId);
   }
+  await refreshProjectDocumentFitsForProject(db, projectId);
 
   const conditions = [eq(projectDocuments.projectId, projectId)];
   if (opts.userId) {
@@ -1163,13 +1255,16 @@ export async function listProjectDocuments(
   }
 
   const rows = await db
-    .select({ doc: documents })
+    .select({ doc: documents, fits: projectDocuments.fits })
     .from(projectDocuments)
     .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
     .where(and(...conditions))
     .orderBy(desc(projectDocuments.createdAt));
 
-  return rows.map((row) => toDocumentView(row.doc));
+  return rows.map((row) => ({
+    ...toDocumentView(row.doc),
+    fits: row.fits,
+  }));
 }
 
 export async function listUserDocuments(
@@ -1294,6 +1389,7 @@ export async function updateDocumentMetadata(
     throw new AppError('not_found', 404);
   }
 
+  await refreshDocumentFitsForLinkedProjects(db, updated.id);
   return toDocumentView(updated);
 }
 
diff --git a/projects/sanad/product/src/modules/documents/types.ts b/projects/sanad/product/src/modules/documents/types.ts
index 97754f4..876088f 100644
--- a/projects/sanad/product/src/modules/documents/types.ts
+++ b/projects/sanad/product/src/modules/documents/types.ts
@@ -87,6 +87,7 @@ export type DocumentView = {
   unreadablePages: number[];
   hasFile: boolean;
   fileUrl: string | null;
+  fits: boolean;
   createdAt: string;
   updatedAt: string;
 };
diff --git a/projects/sanad/product/src/modules/manual-search/components/ManualSearchPanel.tsx b/projects/sanad/product/src/modules/manual-search/components/ManualSearchPanel.tsx
new file mode 100644
index 0000000..e00fddc
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/components/ManualSearchPanel.tsx
@@ -0,0 +1,345 @@
+'use client';
+
+import { useEffect, useRef, useState } from 'react';
+import { BookOpen, Search } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Notice,
+  StageProgress,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useJob } from '@/lib/use-job';
+import type { DocumentView } from '@/modules/documents/types';
+import ManualSearchResult from './ManualSearchResult';
+import type {
+  ManualSearchOwnDocument,
+  ManualSearchProductSummary,
+  ManualSearchView,
+} from '../types';
+
+export type ManualSearchPanelProps = {
+  projectId: string;
+  locale: LocaleCode;
+  product: ManualSearchProductSummary | null;
+  matchingDocuments: ManualSearchOwnDocument[];
+  initialSearch: ManualSearchView | null;
+  onDocumentsChanged?: (documents: DocumentView[]) => void;
+  onOpenAddManual: () => void;
+};
+
+const SEARCH_ERROR_CODES = new Set([
+  'no_confirmed_product',
+  'no_product_details',
+  'rate_limited',
+  'ai_unavailable',
+  'budget_reached',
+  'ai_failed',
+  'not_found',
+  'generic',
+]);
+
+export function ManualSearchPanel({
+  projectId,
+  locale,
+  product,
+  matchingDocuments,
+  initialSearch,
+  onDocumentsChanged,
+  onOpenAddManual,
+}: ManualSearchPanelProps) {
+  const t = useTranslations('manualsearch');
+  const [search, setSearch] = useState<ManualSearchView | null>(initialSearch);
+  const [cachedNotice, setCachedNotice] = useState(false);
+  const [starting, setStarting] = useState(false);
+  const [jobId, setJobId] = useState<string | null>(null);
+  const [error, setError] = useState<string | null>(null);
+  const handledJobRef = useRef<string | null>(null);
+  const job = useJob<{ searchId?: string }>(jobId);
+
+  const resolveErrorMessage = (code: string | null | undefined): string => {
+    if (code && SEARCH_ERROR_CODES.has(code)) {
+      return t(`errors.${code as 'generic'}`);
+    }
+    return t('errors.generic');
+  };
+
+  useEffect(() => {
+    if (!jobId) {
+      return;
+    }
+    if (job.status !== 'done' && job.status !== 'failed') {
+      return;
+    }
+    const key = `${jobId}:${job.status}`;
+    if (handledJobRef.current === key) {
+      return;
+    }
+    handledJobRef.current = key;
+
+    let cancelled = false;
+    async function completeJob() {
+      if (job.status === 'failed') {
+        await Promise.resolve();
+        if (!cancelled) {
+          setError(resolveErrorMessage(job.error));
+          setJobId(null);
+          setStarting(false);
+        }
+        return;
+      }
+      try {
+        const response = await fetch(
+          `/api/projects/${encodeURIComponent(projectId)}/manual-search`,
+          { cache: 'no-store' },
+        );
+        if (!response.ok) {
+          if (!cancelled) {
+            setError(t('errors.generic'));
+          }
+        } else {
+          const payload = (await response.json()) as {
+            search?: ManualSearchView | null;
+          };
+          if (!cancelled) {
+            setSearch(payload.search ?? null);
+            setCachedNotice(false);
+          }
+        }
+      } catch {
+        if (!cancelled) {
+          setError(t('errors.generic'));
+        }
+      } finally {
+        if (!cancelled) {
+          setJobId(null);
+          setStarting(false);
+        }
+      }
+    }
+
+    void completeJob();
+    return () => {
+      cancelled = true;
+    };
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [jobId, job.status, job.error, projectId]);
+
+  const handleStart = async () => {
+    if (!product || starting || jobId !== null) {
+      return;
+    }
+    setStarting(true);
+    setError(null);
+    setCachedNotice(false);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/manual-search`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({}),
+        },
+      );
+      if (!response.ok) {
+        let message = t('errors.generic');
+        try {
+          const payload = (await response.json()) as {
+            error?: { code?: string; message?: string };
+          };
+          if (payload.error?.message) {
+            message = payload.error.message;
+          } else {
+            message = resolveErrorMessage(payload.error?.code);
+          }
+        } catch {
+          // Keep the generic message.
+        }
+        setError(message);
+        setStarting(false);
+        return;
+      }
+      const payload = (await response.json()) as {
+        jobId?: string | null;
+        cached?: boolean;
+        search?: ManualSearchView;
+      };
+      if (payload.cached && payload.search) {
+        setSearch(payload.search);
+        setCachedNotice(true);
+        setStarting(false);
+        return;
+      }
+      if (payload.jobId) {
+        handledJobRef.current = null;
+        setJobId(payload.jobId);
+        return;
+      }
+      setStarting(false);
+    } catch {
+      setError(t('errors.generic'));
+      setStarting(false);
+    }
+  };
+
+  const isSearching =
+    starting ||
+    (jobId !== null &&
+      (job.status === null ||
+        job.status === 'queued' ||
+        job.status === 'running'));
+
+  const stageLabel = (() => {
+    if (job.status === 'done') {
+      return t('stages.done');
+    }
+    if (job.stage === 'saving') {
+      return t('stages.saving');
+    }
+    return t('stages.searching');
+  })();
+
+  if (!product) {
+    return (
+      <div
+        className="flex flex-col gap-3 rounded-card border border-line bg-page p-4"
+        data-testid="manual-search-panel"
+      >
+        <p className="text-sm text-muted">{t('product.noProduct')}</p>
+      </div>
+    );
+  }
+
+  return (
+    <div
+      className="flex flex-col gap-4 rounded-card border border-line bg-page p-4"
+      data-testid="manual-search-panel"
+    >
+      <div className="flex flex-col gap-1">
+        <h3 className="text-base font-semibold text-ink">
+          {t('section.title')}
+        </h3>
+        <p className="max-w-[68ch] text-sm text-muted">
+          {t('section.description')}
+        </p>
+        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
+          <span className="font-semibold text-ink">{t('product.label')}:</span>
+          {product.manufacturer ? (
+            <span>
+              {t('product.manufacturer', {
+                manufacturer: product.manufacturer,
+              })}
+            </span>
+          ) : null}
+          {product.model ? (
+            <span>
+              <Tech mono>{product.model}</Tech>
+            </span>
+          ) : null}
+        </div>
+      </div>
+
+      <div
+        className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
+        data-testid="manual-search-own-documents"
+      >
+        <p className="text-sm font-semibold text-ink">
+          {t('ownDocuments.title')}
+        </p>
+        <p className="text-xs text-muted">
+          {t('ownDocuments.description')}
+        </p>
+        {matchingDocuments.length > 0 ? (
+          <ul className="flex flex-col gap-2">
+            {matchingDocuments.map((document) => (
+              <li
+                key={document.id}
+                className="flex flex-wrap items-center gap-2 text-sm text-ink"
+                data-testid="manual-search-own-doc"
+              >
+                <BookOpen
+                  aria-hidden="true"
+                  className="h-4 w-4 shrink-0 text-primary"
+                />
+                <span className="min-w-0 flex-1 break-words font-medium">
+                  {document.title}
+                </span>
+                {document.models.length > 0 ? (
+                  <span className="flex flex-wrap items-center gap-1 text-xs text-muted">
+                    {document.models.slice(0, 3).map((model) => (
+                      <Badge key={model} tone="neutral">
+                        <Tech mono>{model}</Tech>
+                      </Badge>
+                    ))}
+                  </span>
+                ) : null}
+                <Badge tone="info">{t('ownDocuments.saved')}</Badge>
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="text-xs text-muted">{t('ownDocuments.empty')}</p>
+        )}
+      </div>
+
+      <div className="flex flex-col gap-2">
+        <div className="flex flex-wrap items-center gap-3">
+          <Button
+            variant="action"
+            loading={isSearching}
+            disabled={isSearching}
+            onClick={() => void handleStart()}
+            data-testid="manual-search-start"
+          >
+            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>
+              {isSearching ? t('start.searching') : t('start.button')}
+            </span>
+          </Button>
+        </div>
+        <p className="max-w-[68ch] text-xs text-muted">
+          {t('start.costNote')}
+        </p>
+        {cachedNotice ? (
+          <p className="text-xs font-medium text-info" data-testid="manual-search-cached">
+            {t('start.cachedNote')}
+          </p>
+        ) : null}
+      </div>
+
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+
+      {isSearching ? (
+        <div data-testid="manual-search-progress">
+          <StageProgress
+            stage={stageLabel}
+            value={Math.max(5, job.progress)}
+          />
+        </div>
+      ) : null}
+
+      {search ? (
+        <ManualSearchResult
+          key={search.id}
+          search={search}
+          product={product}
+          projectId={projectId}
+          locale={locale}
+          onDocumentsChanged={onDocumentsChanged}
+          onOpenAddManual={onOpenAddManual}
+        />
+      ) : null}
+    </div>
+  );
+}
+
+export default ManualSearchPanel;
diff --git a/projects/sanad/product/src/modules/manual-search/components/ManualSearchResult.tsx b/projects/sanad/product/src/modules/manual-search/components/ManualSearchResult.tsx
new file mode 100644
index 0000000..64caf43
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/components/ManualSearchResult.tsx
@@ -0,0 +1,537 @@
+'use client';
+
+import { useEffect, useRef, useState } from 'react';
+import { ExternalLink } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  Checkbox,
+  Notice,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useJob } from '@/lib/use-job';
+import type { DocumentView, IngestDocumentResult } from '@/modules/documents/types';
+import {
+  assessManualFit,
+  documentModelList,
+  type ManualFitAssessment,
+  type ManualSearchLinkView,
+  type ManualSearchProductSummary,
+  type ManualSearchView,
+} from '../types';
+import SuggestionFrames from './SuggestionFrames';
+
+export type ManualSearchResultProps = {
+  search: ManualSearchView;
+  product: ManualSearchProductSummary;
+  projectId: string;
+  locale: LocaleCode;
+  onDocumentsChanged?: (documents: DocumentView[]) => void;
+  onOpenAddManual: () => void;
+};
+
+type AddOutcome =
+  | {
+      kind: 'success';
+      message: string;
+      detail?: string;
+      document?: DocumentView;
+    }
+  | {
+      kind: 'warning';
+      message: string;
+      document?: DocumentView;
+    }
+  | {
+      kind: 'refused';
+      document?: DocumentView;
+    }
+  | {
+      kind: 'error';
+      message: string;
+    };
+
+type ActiveAddJob = {
+  index: number;
+  documentId: string;
+  jobId: string;
+  deduplicated: boolean;
+};
+
+const REFUSED_OR_UPLOAD_ERROR_CODES = new Set([
+  'invalid_url',
+  'ssrf_blocked',
+  'robots_disallowed',
+  'source_access_denied',
+  'too_many_redirects',
+  'fetch_timeout',
+  'fetch_failed',
+  'document_too_large',
+  'unsupported_type',
+  'too_many_pages',
+  'pdf_password_protected',
+  'pdf_corrupt',
+  'empty_document',
+]);
+
+function assessmentMessageKey(
+  assessment: ManualFitAssessment,
+): 'add.fitExact' | 'add.fitSameFamily' | null {
+  if (assessment === 'exact') {
+    return 'add.fitExact';
+  }
+  if (assessment === 'same_family') {
+    return 'add.fitSameFamily';
+  }
+  return null;
+}
+
+function noteTone(
+  link: ManualSearchLinkView,
+): 'success' | 'neutral' | 'info' {
+  if (link.note === 'official_site') {
+    return 'success';
+  }
+  if (link.note === 'source_known_after_opening') {
+    return 'info';
+  }
+  return 'neutral';
+}
+
+export function ManualSearchResult({
+  search,
+  product,
+  projectId,
+  locale,
+  onDocumentsChanged,
+  onOpenAddManual,
+}: ManualSearchResultProps) {
+  const t = useTranslations('manualsearch');
+  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
+  const [forModel, setForModel] = useState(false);
+  const [mayUse, setMayUse] = useState(false);
+  const [submitting, setSubmitting] = useState(false);
+  const [activeJob, setActiveJob] = useState<ActiveAddJob | null>(null);
+  const [outcome, setOutcome] = useState<AddOutcome | null>(null);
+  const handledJobRef = useRef<string | null>(null);
+  const addJob = useJob<{ documentId?: string }>(activeJob?.jobId ?? null);
+
+  const resolveErrorMessage = (code: string | null | undefined): string => {
+    if (
+      code &&
+      [
+        'no_confirmed_product',
+        'no_product_details',
+        'rate_limited',
+        'ai_unavailable',
+        'budget_reached',
+        'ai_failed',
+        'not_found',
+        'generic',
+      ].includes(code)
+    ) {
+      return t(`errors.${code as 'generic'}`);
+    }
+    return t('errors.generic');
+  };
+
+  const refreshProjectDocuments = async (): Promise<DocumentView[]> => {
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/documents`,
+        { cache: 'no-store' },
+      );
+      if (!response.ok) {
+        return [];
+      }
+      const payload = (await response.json()) as {
+        documents?: DocumentView[];
+      };
+      return payload.documents ?? [];
+    } catch {
+      return [];
+    }
+  };
+
+  useEffect(() => {
+    if (!activeJob) {
+      return;
+    }
+    if (addJob.status !== 'done' && addJob.status !== 'failed') {
+      return;
+    }
+    const key = `${activeJob.jobId}:${addJob.status}`;
+    if (handledJobRef.current === key) {
+      return;
+    }
+    handledJobRef.current = key;
+
+    let cancelled = false;
+    async function completeAdd() {
+      const documents = await refreshProjectDocuments();
+      if (cancelled) {
+        return;
+      }
+      if (documents.length > 0) {
+        onDocumentsChanged?.(documents);
+      }
+      const document =
+        documents.find((item) => item.id === activeJob?.documentId) ?? null;
+      if (document) {
+        if (document.status === 'failed') {
+          setOutcome({
+            kind: 'refused',
+            document,
+          });
+        } else {
+          const assessment = assessManualFit(
+            product,
+            documentModelList(document),
+          );
+          const messageKey = assessmentMessageKey(assessment);
+          if (document.fits === false || assessment === 'different') {
+            setOutcome({
+              kind: 'warning',
+              message: t('add.fitDifferentWarning'),
+              document,
+            });
+          } else {
+            setOutcome({
+              kind: 'success',
+              message: t('add.done'),
+              detail: messageKey ? t(messageKey) : undefined,
+              document,
+            });
+          }
+        }
+      } else if (addJob.status === 'failed') {
+        const code = addJob.error;
+        if (code && REFUSED_OR_UPLOAD_ERROR_CODES.has(code)) {
+          setOutcome({ kind: 'refused' });
+        } else {
+          setOutcome({
+            kind: 'error',
+            message: resolveErrorMessage(code),
+          });
+        }
+      } else {
+        setOutcome({
+          kind: 'error',
+          message: t('add.errorGeneric'),
+        });
+      }
+      setActiveJob(null);
+      setSubmitting(false);
+    }
+
+    void completeAdd();
+    return () => {
+      cancelled = true;
+    };
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [activeJob, addJob.status]);
+
+  const handleSubmitAdd = async (link: ManualSearchLinkView) => {
+    if (submitting || !link.isSafeHttp) {
+      return;
+    }
+    setSubmitting(true);
+    setOutcome(null);
+    try {
+      const body: Record<string, unknown> = {
+        url: link.url,
+        projectId,
+      };
+      if (link.title.trim().length > 0) {
+        body.title = link.title.trim();
+      }
+      const response = await fetch('/api/documents', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify(body),
+      });
+      if (!response.ok) {
+        let message = t('add.errorGeneric');
+        try {
+          const payload = (await response.json()) as {
+            error?: { code?: string; message?: string };
+          };
+          if (payload.error?.message) {
+            message = payload.error.message;
+          } else {
+            message = resolveErrorMessage(payload.error?.code);
+          }
+        } catch {
+          // Keep the generic message.
+        }
+        setOutcome({ kind: 'error', message });
+        setSubmitting(false);
+        return;
+      }
+      const result = (await response.json()) as IngestDocumentResult;
+      if (result.jobId) {
+        handledJobRef.current = null;
+        setActiveJob({
+          index: link.index,
+          documentId: result.document.id,
+          jobId: result.jobId,
+          deduplicated: result.deduplicated,
+        });
+        return;
+      }
+      if (result.document.status === 'failed') {
+        setOutcome({ kind: 'refused', document: result.document });
+        setSubmitting(false);
+        return;
+      }
+      const documents = await refreshProjectDocuments();
+      if (documents.length > 0) {
+        onDocumentsChanged?.(documents);
+      }
+      const document =
+        documents.find((item) => item.id === result.document.id) ??
+        result.document;
+      const assessment = assessManualFit(product, documentModelList(document));
+      const messageKey = assessmentMessageKey(assessment);
+      if (document.fits === false || assessment === 'different') {
+        setOutcome({
+          kind: 'warning',
+          message: t('add.fitDifferentWarning'),
+          document,
+        });
+      } else {
+        setOutcome({
+          kind: 'success',
+          message: result.deduplicated ? t('add.duplicate') : t('add.done'),
+          detail: messageKey ? t(messageKey) : undefined,
+          document,
+        });
+      }
+      setSubmitting(false);
+    } catch {
+      setOutcome({ kind: 'error', message: t('add.errorGeneric') });
+      setSubmitting(false);
+    }
+  };
+
+  const selectedLink =
+    selectedIndex !== null ? search.links[selectedIndex] ?? null : null;
+
+  return (
+    <div
+      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4"
+      data-testid="manual-search-result"
+    >
+      <div className="flex flex-wrap items-baseline justify-between gap-2">
+        <h3 className="text-base font-semibold text-ink">
+          {t('result.title')}
+        </h3>
+        <span className="text-xs text-muted">
+          {t('result.expiresNote', { date: search.expiresAt.slice(0, 10) })}
+        </span>
+      </div>
+
+      <div className="flex flex-col gap-2" data-testid="manual-search-answer">
+        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+          {t('result.answerLabel')}
+        </p>
+        <p
+          dir="auto"
+          className="max-w-[68ch] whitespace-pre-wrap rounded-control border border-line bg-page p-3 text-sm text-ink"
+          data-testid="manual-search-answer-text"
+        >
+          {search.answer.text}
+        </p>
+      </div>
+
+      {search.nothingOfficial ? (
+        <div data-testid="manual-search-nothing-found">
+          <Notice
+            tone="info"
+            title={t('nothingFound.title')}
+            action={
+              <Button
+                variant="secondary"
+                onClick={onOpenAddManual}
+                data-testid="manual-search-nothing-upload"
+              >
+                {t('nothingFound.upload')}
+              </Button>
+            }
+          >
+            <div className="flex flex-col gap-1">
+              <p>{t('nothingFound.text')}</p>
+              <p>{t('nothingFound.uploadHint')}</p>
+              <p>{t('nothingFound.generalGuidance')}</p>
+            </div>
+          </Notice>
+        </div>
+      ) : null}
+
+      {search.links.length > 0 ? (
+        <div className="flex flex-col gap-3" data-testid="manual-search-links">
+          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+            {t('result.linksTitle')}
+          </p>
+          <ul className="flex flex-col gap-3">
+            {search.links.map((link) => (
+              <li key={`${link.url}-${link.index}`}>
+                <Card
+                  padding="sm"
+                  className="flex flex-col gap-2 bg-page"
+                  data-testid="manual-search-link-item"
+                >
+                  <div className="flex flex-wrap items-start justify-between gap-2">
+                    {link.isSafeHttp ? (
+                      <a
+                        href={link.url}
+                        target="_blank"
+                        rel="noopener noreferrer"
+                        data-testid="manual-search-link"
+                        dir="ltr"
+                        className="inline-flex min-h-11 min-w-0 items-center gap-2 break-all rounded-control px-1 text-sm font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
+                      >
+                        <ExternalLink
+                          aria-hidden="true"
+                          className="h-4 w-4 shrink-0"
+                        />
+                        <span>{link.title || link.url}</span>
+                      </a>
+                    ) : (
+                      <span
+                        className="break-all text-sm text-muted"
+                        data-testid="manual-search-link"
+                        dir="ltr"
+                      >
+                        {link.title || link.url}
+                      </span>
+                    )}
+                  </div>
+
+                  <div
+                    className="flex flex-wrap items-center gap-2 border-t border-line pt-2 text-xs text-muted"
+                    data-testid="manual-search-link-note"
+                  >
+                    <span className="font-semibold text-ink">
+                      {t('result.ourNote')}:
+                    </span>
+                    <Badge tone={noteTone(link)}>
+                      {t(`result.${link.note}`)}
+                    </Badge>
+                    {link.isPdf ? (
+                      <Badge tone="neutral">{t('result.pdfNote')}</Badge>
+                    ) : null}
+                  </div>
+
+                  {link.isSafeHttp ? (
+                    <div className="flex flex-wrap items-center gap-2">
+                      <Button
+                        variant="secondary"
+                        onClick={() => {
+                          setSelectedIndex(link.index);
+                          setForModel(false);
+                          setMayUse(false);
+                          setOutcome(null);
+                        }}
+                        data-testid="manual-search-add-button"
+                      >
+                        {t('add.button')}
+                      </Button>
+                    </div>
+                  ) : null}
+                </Card>
+              </li>
+            ))}
+          </ul>
+        </div>
+      ) : null}
+
+      {selectedLink ? (
+        <div
+          className="flex flex-col gap-3 rounded-card border border-primary/30 bg-primary-soft p-4"
+          data-testid="manual-search-add-confirm"
+        >
+          <p className="text-sm font-semibold text-ink">
+            {t('add.button')}
+          </p>
+          <Checkbox
+            checked={forModel}
+            onChange={(event) => setForModel(event.target.checked)}
+            label={t('add.confirmForModel')}
+            data-testid="manual-search-add-for-model"
+          />
+          <Checkbox
+            checked={mayUse}
+            onChange={(event) => setMayUse(event.target.checked)}
+            label={t('add.confirmMayUse')}
+            data-testid="manual-search-add-may-use"
+          />
+          <div className="flex flex-wrap items-center gap-2">
+            <Button
+              variant="action"
+              loading={submitting}
+              disabled={!forModel || !mayUse || submitting}
+              onClick={() => void handleSubmitAdd(selectedLink)}
+              data-testid="manual-search-add-submit"
+            >
+              {t('add.submit')}
+            </Button>
+          </div>
+        </div>
+      ) : null}
+
+      {outcome ? (
+        <div data-testid="manual-search-add-outcome">
+          {outcome.kind === 'success' ? (
+            <Notice tone="success" live>
+              <p>{outcome.message}</p>
+              {outcome.detail ? <p>{outcome.detail}</p> : null}
+            </Notice>
+          ) : null}
+          {outcome.kind === 'warning' ? (
+            <div data-testid="manual-search-fit-warning">
+              <Notice tone="warning" live>
+                {outcome.message}
+              </Notice>
+            </div>
+          ) : null}
+          {outcome.kind === 'error' ? (
+            <Notice tone="danger" live>
+              {outcome.message}
+            </Notice>
+          ) : null}
+          {outcome.kind === 'refused' ? (
+            <Notice
+              tone="warning"
+              live
+              title={t('add.refusedTitle')}
+              action={
+                <Button
+                  variant="secondary"
+                  onClick={onOpenAddManual}
+                  data-testid="manual-search-upload-instead"
+                >
+                  {t('add.uploadInstead')}
+                </Button>
+              }
+            >
+              {t('add.refusedText')}
+            </Notice>
+          ) : null}
+        </div>
+      ) : null}
+
+      <SuggestionFrames
+        blocks={search.answer.suggestionsHtml}
+        titlePrefix={t('suggestions.title')}
+      />
+    </div>
+  );
+}
+
+export default ManualSearchResult;
diff --git a/projects/sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx b/projects/sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx
new file mode 100644
index 0000000..622e9d8
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx
@@ -0,0 +1,34 @@
+'use client';
+
+export type SuggestionFramesProps = {
+  blocks: readonly string[];
+  titlePrefix: string;
+};
+
+export function SuggestionFrames({
+  blocks,
+  titlePrefix,
+}: SuggestionFramesProps) {
+  if (blocks.length === 0) {
+    return null;
+  }
+  return (
+    <div
+      className="flex flex-col gap-2"
+      data-testid="manual-search-suggestions-list"
+    >
+      {blocks.map((html, index) => (
+        <iframe
+          key={index}
+          sandbox="allow-popups allow-popups-to-escape-sandbox"
+          srcDoc={html}
+          title={`${titlePrefix} ${index + 1}`}
+          data-testid="manual-search-suggestions"
+          className="h-48 w-full rounded-control border border-line bg-card"
+        />
+      ))}
+    </div>
+  );
+}
+
+export default SuggestionFrames;
diff --git a/projects/sanad/product/src/modules/manual-search/http.ts b/projects/sanad/product/src/modules/manual-search/http.ts
new file mode 100644
index 0000000..0821862
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/http.ts
@@ -0,0 +1,70 @@
+import 'server-only';
+import { NextResponse } from 'next/server';
+import type { Db } from '@/db/client';
+import { AppError } from '@/lib/errors';
+import type { Ai } from '@/server/ai';
+import type { SessionUser } from '@/server/auth';
+import { apiRoute } from '@/server/http';
+import './jobs';
+import {
+  getLatestManualSearch,
+  startManualSearch,
+} from './service';
+import { manualSearchStartBodySchema } from './types';
+
+export type ManualSearchRouteDeps = {
+  db?: Db;
+  ai?: Ai;
+  now?: Date;
+  getSession?: (req: Request) => Promise<SessionUser | null>;
+};
+
+function requireProjectId(params: Record<string, string>): string {
+  const id = params.id?.trim();
+  if (!id) {
+    throw new AppError('not_found', 404);
+  }
+  return id;
+}
+
+export function createManualSearchGetRoute(
+  deps: ManualSearchRouteDeps = {},
+) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params }) => {
+      const search = await getLatestManualSearch(
+        user.id,
+        requireProjectId(params),
+        { db: deps.db, now: deps.now },
+      );
+      return { search };
+    },
+  );
+}
+
+export function createManualSearchPostRoute(
+  deps: ManualSearchRouteDeps = {},
+) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: manualSearchStartBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params }) => {
+      const result = await startManualSearch(
+        user.id,
+        requireProjectId(params),
+        { db: deps.db, ai: deps.ai, now: deps.now },
+      );
+      return NextResponse.json(result, {
+        status: result.cached ? 200 : 202,
+      });
+    },
+  );
+}
+
+export const createProjectManualSearchGetRoute = createManualSearchGetRoute;
+export const createProjectManualSearchPostRoute = createManualSearchPostRoute;
+export const createProjectManualSearchRoute = createManualSearchPostRoute;
diff --git a/projects/sanad/product/src/modules/manual-search/jobs.ts b/projects/sanad/product/src/modules/manual-search/jobs.ts
new file mode 100644
index 0000000..f186596
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/jobs.ts
@@ -0,0 +1,50 @@
+import 'server-only';
+import {
+  deleteExpiredManualSearches,
+  ensureManualSearchJobsRegistered,
+  runManualSearchCleanupJob,
+  runManualSearchJob,
+  setManualSearchJobDepsForTests,
+} from './service';
+
+export const MANUAL_SEARCH_DAILY_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
+
+const GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY =
+  '__sanadManualSearchDailyTimer__' as const;
+
+type GlobalWithManualSearchDailyTimer = typeof globalThis & {
+  [GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY]?: ReturnType<typeof setInterval> | null;
+};
+
+export function registerManualSearchJobs(): void {
+  ensureManualSearchJobsRegistered();
+
+  const store = globalThis as GlobalWithManualSearchDailyTimer;
+  if (!store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY]) {
+    const timer = setInterval(() => {
+      void deleteExpiredManualSearches().catch(() => {});
+    }, MANUAL_SEARCH_DAILY_CLEANUP_INTERVAL_MS);
+    timer.unref?.();
+    store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY] = timer;
+  }
+}
+
+export function stopManualSearchDailyTimerForTests(): void {
+  const store = globalThis as GlobalWithManualSearchDailyTimer;
+  const timer = store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY];
+  if (timer) {
+    clearInterval(timer);
+    store[GLOBAL_MANUAL_SEARCH_DAILY_TIMER_KEY] = null;
+  }
+}
+
+export {
+  deleteExpiredManualSearches,
+  ensureManualSearchJobsRegistered,
+  runManualSearchCleanupJob,
+  runManualSearchJob,
+  setManualSearchJobDepsForTests,
+};
+export { runManualSearchJob as executeManualSearchJob } from './service';
+
+registerManualSearchJobs();
diff --git a/projects/sanad/product/src/modules/manual-search/prompts.ts b/projects/sanad/product/src/modules/manual-search/prompts.ts
new file mode 100644
index 0000000..76a4119
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/prompts.ts
@@ -0,0 +1,69 @@
+import 'server-only';
+import { buildSharedSystemPrompt } from '@/server/ai/prompts';
+import {
+  MANUAL_SEARCH_MAX_QUERIES,
+  buildManualSearchQueries,
+  type ManualSearchProductSummary,
+} from './types';
+
+const MANUAL_SEARCH_INSTRUCTIONS: readonly string[] = [
+  'You search the web for official manuals for exactly one confirmed product.',
+  'Find pages that hold the original service manual, installation manual, parts catalogue or service bulletin for exactly this model.',
+  'List official manufacturer sites first and prefer them. Use trustworthy documentation sources when an official site is not available.',
+  'Only report pages that exist in the search results. Never invent a link, manual, model or specification.',
+  'When only related models were found and not the exact model, state clearly and plainly that only related models were found. Never present a related model as the exact model.',
+  'Give each useful page as a citation link with a clear title. Keep the answer short, factual and in plain language.',
+  `Use at most ${MANUAL_SEARCH_MAX_QUERIES} search queries built only from the manufacturer, model and kind of manual supplied. Never add serial numbers, VINs, personal names, addresses or the user's own words to a query.`,
+];
+
+export function buildManualSearchSystemPrompt(): string {
+  return buildSharedSystemPrompt({
+    extra: MANUAL_SEARCH_INSTRUCTIONS,
+  });
+}
+
+export function buildManualSearchUserPrompt(queries: readonly string[]): string {
+  const list = queries
+    .slice(0, MANUAL_SEARCH_MAX_QUERIES)
+    .map((query, index) => `${index + 1}. ${query}`)
+    .join('\n');
+  return [
+    'Search the web with these prepared queries only:',
+    list,
+    '',
+    'Find pages that hold the original service manual, installation manual, parts catalogue or service bulletin for exactly this model.',
+    'Prefer official manufacturer sites first. If you find only related models, say so plainly in the answer.',
+  ].join('\n');
+}
+
+export const buildManualSearchPrompt = buildManualSearchUserPrompt;
+export const buildManualSearchUserMessage = buildManualSearchUserPrompt;
+
+export function buildManualSearchPrompts(queries: readonly string[]): {
+  system: string;
+  prompt: string;
+} {
+  return {
+    system: buildManualSearchSystemPrompt(),
+    prompt: buildManualSearchUserPrompt(queries),
+  };
+}
+
+export function buildManualSearchPromptsForProduct(
+  product: ManualSearchProductSummary,
+): { system: string; prompt: string; queries: string[] } {
+  const queries = buildManualSearchQueries({
+    itemType: product.itemType,
+    manufacturer: product.manufacturer,
+    model: product.model,
+    engineCode: null,
+    attributes: [],
+    searchTerms: [],
+  });
+  return {
+    ...buildManualSearchPrompts(queries),
+    queries,
+  };
+}
+
+export { buildManualSearchQueries };
diff --git a/projects/sanad/product/src/modules/manual-search/service.ts b/projects/sanad/product/src/modules/manual-search/service.ts
new file mode 100644
index 0000000..d87424e
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/service.ts
@@ -0,0 +1,863 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
+import { getDb, type Db } from '@/db/client';
+import {
+  documents,
+  jobs,
+  manufacturerDomains,
+  manualSearches,
+  projectDocuments,
+  projects,
+} from '@/db/schema';
+import { getAuthSecret } from '@/lib/env';
+import { AppError } from '@/lib/errors';
+import {
+  ingestFromUrl,
+  listProjectDocuments,
+  listUserDocuments,
+  toDocumentView,
+  type DocumentsServiceOptions,
+} from '@/modules/documents/service';
+import type {
+  DocumentIngestMeta,
+  DocumentView,
+  IngestDocumentResult,
+} from '@/modules/documents/types';
+import { getConfirmedProduct } from '@/modules/identification/service';
+import type { ConfirmedProduct } from '@/modules/identification/types';
+import { aiStatus, getAi, type Ai } from '@/server/ai';
+import type { JobHandle } from '@/server/jobs';
+import { enqueueJob, registerJob } from '@/server/jobs';
+import { logEvent } from '@/server/log';
+import { enforceRateLimit } from '@/server/rate-limit';
+import {
+  MANUAL_SEARCH_CLEANUP_JOB_TYPE,
+  MANUAL_SEARCH_JOB_TYPE,
+  manualSearchCleanupJobPayloadSchema,
+  MANUAL_SEARCH_MAX_QUERIES,
+  MANUAL_SEARCH_PURPOSE,
+  MANUAL_SEARCH_RATE_LIMIT,
+  MANUAL_SEARCH_RATE_WINDOW_SECONDS,
+  MANUAL_SEARCH_REUSE_DAYS,
+  MANUAL_SEARCH_TTL_DAYS,
+  annotateManualSearchAnswer,
+  assessManualFit,
+  buildManualSearchProductKey,
+  buildManualSearchQueries,
+  documentMatchesConfirmedProduct,
+  documentModelList,
+  formatManualSearchQuery,
+  manualSearchJobPayloadSchema,
+  sanitizeStoredAnswer,
+  type ManualFitAssessment,
+  type ManualSearchAnswer,
+  type ManualSearchJobPayload,
+  type ManualSearchJobResult,
+  type ManualSearchLinkView,
+  type ManualSearchProductSummary,
+  type ManualSearchStartResult,
+  type ManualSearchView,
+  type ManufacturerDomainEntry,
+} from './types';
+import {
+  buildManualSearchPrompt,
+  buildManualSearchSystemPrompt,
+} from './prompts';
+
+export type ManualSearchServiceOptions = {
+  db?: Db;
+  ai?: Ai;
+  now?: Date;
+};
+
+export type { ManualSearchStartResult, ManualSearchView };
+
+export type ManualSearchJobDeps = {
+  db?: Db;
+  ai?: Ai;
+  now?: Date;
+};
+
+const GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY =
+  '__sanadManualSearchJobTestDeps__' as const;
+
+type GlobalWithManualSearchJobState = typeof globalThis & {
+  [GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY]?: ManualSearchJobDeps | null;
+};
+
+export function setManualSearchJobDepsForTests(
+  deps: ManualSearchJobDeps | null,
+): void {
+  const store = globalThis as GlobalWithManualSearchJobState;
+  store[GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY] = deps;
+}
+
+function getTestJobDeps(): ManualSearchJobDeps | undefined {
+  const store = globalThis as GlobalWithManualSearchJobState;
+  return store[GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY] ?? undefined;
+}
+
+function toProductSummary(product: ConfirmedProduct): ManualSearchProductSummary {
+  return {
+    itemType: product.itemType,
+    manufacturer: product.manufacturer,
+    model: product.model,
+    doubt: product.doubt,
+  };
+}
+
+function isDbLike(value: unknown): value is Db {
+  return (
+    typeof value === 'object' &&
+    value !== null &&
+    typeof (value as { select?: unknown }).select === 'function' &&
+    typeof (value as { insert?: unknown }).insert === 'function'
+  );
+}
+
+export function ensureManualSearchJobsRegistered(): void {
+  registerJob(
+    MANUAL_SEARCH_JOB_TYPE,
+    manualSearchJobPayloadSchema,
+    async (payload, handle) => {
+      const testDeps = getTestJobDeps();
+      return runManualSearchJob(
+        payload,
+        handle,
+        testDeps ? { ...testDeps } : undefined,
+      );
+    },
+  );
+  registerJob(
+    MANUAL_SEARCH_CLEANUP_JOB_TYPE,
+    manualSearchCleanupJobPayloadSchema,
+    async (payload, handle) => {
+      const testDeps = getTestJobDeps();
+      return runManualSearchCleanupJob(
+        payload,
+        handle,
+        testDeps ? { db: testDeps.db, now: testDeps.now } : {},
+      );
+    },
+  );
+}
+
+export function getManualSearchRateLimitKey(userId: string): string {
+  const digest = crypto
+    .createHmac('sha256', getAuthSecret())
+    .update(`manual-search:${userId}`, 'utf8')
+    .digest('hex');
+  return `manual-search:${digest}`;
+}
+
+const manualSearchStartLocks = new Map<string, Promise<void>>();
+
+async function withManualSearchStartLock<T>(
+  key: string,
+  run: () => Promise<T>,
+): Promise<T> {
+  const previous = manualSearchStartLocks.get(key) ?? Promise.resolve();
+  let releaseCurrent!: () => void;
+  const current = new Promise<void>((resolve) => {
+    releaseCurrent = resolve;
+  });
+  const tail = previous.then(() => current);
+  manualSearchStartLocks.set(key, tail);
+  await previous.catch(() => undefined);
+  try {
+    return await run();
+  } finally {
+    releaseCurrent();
+    if (manualSearchStartLocks.get(key) === tail) {
+      manualSearchStartLocks.delete(key);
+    }
+  }
+}
+
+async function requireOwnedProjectRow(
+  db: Db,
+  userId: string,
+  projectId: string,
+): Promise<typeof projects.$inferSelect> {
+  const [row] = await db
+    .select()
+    .from(projects)
+    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
+    .limit(1);
+  if (!row) {
+    throw new AppError('not_found', 404);
+  }
+  return row;
+}
+
+export function resolveManualSearchDbAndNow(
+  optsOrDb?: Db | { db?: Db; now?: Date },
+  maybeNow?: Date,
+): { db?: Db; now: Date } {
+  if (isDbLike(optsOrDb)) {
+    return { db: optsOrDb, now: maybeNow ?? new Date() };
+  }
+  const opts = optsOrDb ?? {};
+  return { db: opts.db, now: opts.now ?? new Date() };
+}
+
+export async function deleteExpiredManualSearches(
+  optsOrDb?:
+    | Db
+    | {
+        db?: Db;
+        now?: Date;
+      },
+  maybeNow?: Date,
+): Promise<number> {
+  const { db: dbOverride, now } = resolveManualSearchDbAndNow(
+    optsOrDb,
+    maybeNow,
+  );
+  const db = dbOverride ?? (await getDb());
+  const deleted = await db
+    .delete(manualSearches)
+    .where(lte(manualSearches.expiresAt, now))
+    .returning({ id: manualSearches.id });
+  return deleted.length;
+}
+
+export const cleanupExpiredManualSearches = deleteExpiredManualSearches;
+export const purgeExpiredManualSearches = deleteExpiredManualSearches;
+export const deleteExpiredManualSearchRows = deleteExpiredManualSearches;
+
+export async function runManualSearchCleanupJob(
+  _payload: Record<string, never> = {},
+  _handle?: Pick<JobHandle, 'userId' | 'jobId' | 'setProgress'>,
+  opts: { db?: Db; now?: Date } = {},
+): Promise<{ deleted: number }> {
+  void _payload;
+  void _handle;
+  const deleted = await deleteExpiredManualSearches(opts);
+  return { deleted };
+}
+
+async function loadManufacturerDomains(
+  db: Db,
+): Promise<ManufacturerDomainEntry[]> {
+  const rows = await db
+    .select({
+      domain: manufacturerDomains.domain,
+      manufacturer: manufacturerDomains.manufacturer,
+    })
+    .from(manufacturerDomains);
+  return rows;
+}
+
+function buildViewFromRow(
+  row: typeof manualSearches.$inferSelect,
+  domains: readonly ManufacturerDomainEntry[],
+): ManualSearchView {
+  const answer = sanitizeStoredAnswer(row.answer);
+  const annotations = annotateManualSearchAnswer(answer, domains);
+  return {
+    id: row.id,
+    projectId: row.projectId,
+    query: row.query,
+    answer,
+    links: annotations.links,
+    expiresAt: row.expiresAt.toISOString(),
+    createdAt: row.createdAt.toISOString(),
+    hasOfficialLink: annotations.hasOfficialLink,
+    hasRedirectLink: annotations.hasRedirectLink,
+    nothingOfficial: annotations.nothingOfficial,
+  };
+}
+
+export async function getManualSearchById(
+  userId: string,
+  projectId: string,
+  searchId: string,
+  opts: { db?: Db } = {},
+): Promise<ManualSearchView | null> {
+  const db = opts.db ?? (await getDb());
+  await requireOwnedProjectRow(db, userId, projectId);
+  const now = new Date();
+  const [row] = await db
+    .select()
+    .from(manualSearches)
+    .where(
+      and(
+        eq(manualSearches.id, searchId),
+        eq(manualSearches.projectId, projectId),
+        eq(manualSearches.userId, userId),
+        gte(manualSearches.expiresAt, now),
+      ),
+    )
+    .limit(1);
+  if (!row) {
+    return null;
+  }
+  const domains = await loadManufacturerDomains(db);
+  return buildViewFromRow(row, domains);
+}
+
+export async function getLatestManualSearch(
+  userId: string,
+  projectId: string,
+  opts: { db?: Db; now?: Date } = {},
+): Promise<ManualSearchView | null> {
+  const db = opts.db ?? (await getDb());
+  const now = opts.now ?? new Date();
+  await requireOwnedProjectRow(db, userId, projectId);
+  await deleteExpiredManualSearches({ db, now });
+
+  const product = await getConfirmedProduct(userId, projectId, { db });
+  const queries = product ? buildManualSearchQueries(product) : [];
+  const storedQuery = queries.length > 0 ? formatManualSearchQuery(queries) : null;
+
+  const rows = await db
+    .select()
+    .from(manualSearches)
+    .where(
+      and(
+        eq(manualSearches.projectId, projectId),
+        eq(manualSearches.userId, userId),
+        gte(manualSearches.expiresAt, now),
+      ),
+    )
+    .orderBy(desc(manualSearches.createdAt), desc(manualSearches.id))
+    .limit(20);
+
+  if (rows.length === 0) {
+    return null;
+  }
+  const row = storedQuery
+    ? rows.find((candidate) => candidate.query === storedQuery) ?? null
+    : rows[0] ?? null;
+  if (!row) {
+    return null;
+  }
+  const domains = await loadManufacturerDomains(db);
+  return buildViewFromRow(row, domains);
+}
+
+export const getManualSearchResult = getLatestManualSearch;
+export const getProjectManualSearch = getLatestManualSearch;
+
+async function findReusableManualSearch(
+  db: Db,
+  userId: string,
+  projectId: string,
+  storedQuery: string,
+  now: Date,
+): Promise<typeof manualSearches.$inferSelect | null> {
+  const reusableSince = new Date(
+    now.getTime() - MANUAL_SEARCH_REUSE_DAYS * 24 * 60 * 60 * 1000,
+  );
+  const rows = await db
+    .select()
+    .from(manualSearches)
+    .where(
+      and(
+        eq(manualSearches.userId, userId),
+        eq(manualSearches.projectId, projectId),
+        eq(manualSearches.query, storedQuery),
+        gte(manualSearches.expiresAt, now),
+        gte(manualSearches.createdAt, reusableSince),
+      ),
+    )
+    .orderBy(desc(manualSearches.createdAt), desc(manualSearches.id))
+    .limit(1);
+  return rows[0] ?? null;
+}
+
+export async function startManualSearch(
+  userId: string,
+  projectId: string,
+  opts: ManualSearchServiceOptions = {},
+): Promise<ManualSearchStartResult> {
+  const db = opts.db ?? (await getDb());
+  const now = opts.now ?? new Date();
+  await deleteExpiredManualSearches({ db, now });
+  await requireOwnedProjectRow(db, userId, projectId);
+
+  const product = await getConfirmedProduct(userId, projectId, { db });
+  if (!product) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_confirmed_product',
+    });
+  }
+
+  const queries = buildManualSearchQueries(product);
+  if (queries.length === 0) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_product_details',
+    });
+  }
+  const storedQuery = formatManualSearchQuery(queries);
+
+  const reusable = await findReusableManualSearch(
+    db,
+    userId,
+    projectId,
+    storedQuery,
+    now,
+  );
+  if (reusable) {
+    const domains = await loadManufacturerDomains(db);
+    const search = buildViewFromRow(reusable, domains);
+    return {
+      jobId: null,
+      cached: true,
+      search,
+      result: search,
+      answer: search.answer,
+    };
+  }
+
+  const productKey = buildManualSearchProductKey(product, queries);
+  const dedupeDigest = crypto
+    .createHash('sha256')
+    .update(`${userId}:${projectId}:${productKey}`)
+    .digest('hex')
+    .slice(0, 32);
+  const dedupeKey = `manual-search:${dedupeDigest}`;
+
+  return withManualSearchStartLock<ManualSearchStartResult>(
+    `${userId}:${dedupeKey}`,
+    async (): Promise<ManualSearchStartResult> => {
+      const [activeJob] = await db
+        .select({ id: jobs.id })
+        .from(jobs)
+        .where(
+          and(
+            eq(jobs.userId, userId),
+            eq(jobs.dedupeKey, dedupeKey),
+            inArray(jobs.status, ['queued', 'running']),
+          ),
+        )
+        .limit(1);
+      if (activeJob) {
+        return { jobId: activeJob.id, cached: false };
+      }
+
+      if (!opts.ai) {
+        const status = aiStatus();
+        if (!status.available) {
+          if (status.reason === 'budget_reached') {
+            throw new AppError('budget_reached', 429);
+          }
+          throw new AppError('ai_unavailable', 503);
+        }
+      }
+
+      await enforceRateLimit(
+        getManualSearchRateLimitKey(userId),
+        MANUAL_SEARCH_RATE_LIMIT,
+        MANUAL_SEARCH_RATE_WINDOW_SECONDS,
+        { db, now },
+      );
+
+      ensureManualSearchJobsRegistered();
+      const jobId = await enqueueJob(
+        MANUAL_SEARCH_JOB_TYPE,
+        userId,
+        { projectId } satisfies ManualSearchJobPayload,
+        {
+          dedupeKey,
+          projectId,
+          db,
+        },
+      );
+      return { jobId, cached: false };
+    },
+  );
+}
+
+function resolveAiForManualSearch(
+  opts: ManualSearchServiceOptions,
+  db: Db,
+): Ai {
+  if (opts.ai) {
+    return opts.ai;
+  }
+  const status = aiStatus();
+  if (!status.available) {
+    if (status.reason === 'budget_reached') {
+      throw new AppError('budget_reached', 429);
+    }
+    throw new AppError('ai_unavailable', 503);
+  }
+  void db;
+  return getAi();
+}
+
+export async function executeManualSearch(
+  userId: string,
+  projectId: string,
+  opts: ManualSearchServiceOptions = {},
+): Promise<ManualSearchView> {
+  const db = opts.db ?? (await getDb());
+  const now = opts.now ?? new Date();
+  await requireOwnedProjectRow(db, userId, projectId);
+
+  const product = await getConfirmedProduct(userId, projectId, { db });
+  if (!product) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_confirmed_product',
+    });
+  }
+  const queries = buildManualSearchQueries(product);
+  if (queries.length === 0) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_product_details',
+    });
+  }
+
+  const ai = resolveAiForManualSearch(opts, db);
+  const answer = await ai.search(
+    {
+      userId,
+      purpose: MANUAL_SEARCH_PURPOSE,
+      projectId,
+    },
+    {
+      system: buildManualSearchSystemPrompt(),
+      prompt: buildManualSearchPrompt(queries),
+    },
+  );
+  const storedAnswer: ManualSearchAnswer = sanitizeStoredAnswer(answer);
+  const storedQuery = formatManualSearchQuery(queries);
+  const expiresAt = new Date(
+    now.getTime() + MANUAL_SEARCH_TTL_DAYS * 24 * 60 * 60 * 1000,
+  );
+  const id = crypto.randomUUID();
+
+  await db.insert(manualSearches).values({
+    id,
+    userId,
+    projectId,
+    query: storedQuery,
+    answer: storedAnswer as unknown as Record<string, unknown>,
+    expiresAt,
+    createdAt: now,
+  });
+
+  const domains = await loadManufacturerDomains(db);
+  const annotations = annotateManualSearchAnswer(storedAnswer, domains);
+  return {
+    id,
+    projectId,
+    query: storedQuery,
+    answer: storedAnswer,
+    links: annotations.links,
+    expiresAt: expiresAt.toISOString(),
+    createdAt: now.toISOString(),
+    hasOfficialLink: annotations.hasOfficialLink,
+    hasRedirectLink: annotations.hasRedirectLink,
+    nothingOfficial: annotations.nothingOfficial,
+  };
+}
+
+export async function runManualSearchJob(
+  payload: ManualSearchJobPayload,
+  handle: JobHandle,
+  opts: ManualSearchServiceOptions = {},
+): Promise<ManualSearchJobResult> {
+  const parsedPayload = manualSearchJobPayloadSchema.parse(payload);
+  const db = opts.db ?? (await getDb());
+  const now = opts.now ?? new Date();
+  await handle.setProgress(10, 'searching');
+
+  const product = await getConfirmedProduct(
+    handle.userId,
+    parsedPayload.projectId,
+    { db },
+  );
+  if (!product) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_confirmed_product',
+    });
+  }
+  const queries = buildManualSearchQueries(product);
+  if (queries.length === 0) {
+    throw new AppError('bad_request', 400, {
+      detail: 'no_product_details',
+    });
+  }
+
+  const ai = resolveAiForManualSearch(opts, db);
+  const answer = await ai.search(
+    {
+      userId: handle.userId,
+      purpose: MANUAL_SEARCH_PURPOSE,
+      projectId: parsedPayload.projectId,
+    },
+    {
+      system: buildManualSearchSystemPrompt(),
+      prompt: buildManualSearchPrompt(queries),
+    },
+  );
+  const storedAnswer = sanitizeStoredAnswer(answer);
+  const storedQuery = formatManualSearchQuery(queries);
+  const expiresAt = new Date(
+    now.getTime() + MANUAL_SEARCH_TTL_DAYS * 24 * 60 * 60 * 1000,
+  );
+  const searchId = crypto.randomUUID();
+
+  await handle.setProgress(85, 'saving');
+  await db.insert(manualSearches).values({
+    id: searchId,
+    userId: handle.userId,
+    projectId: parsedPayload.projectId,
+    query: storedQuery,
+    answer: storedAnswer as unknown as Record<string, unknown>,
+    expiresAt,
+    createdAt: now,
+  });
+  await handle.setProgress(100, 'saving');
+
+  logEvent('info', 'manual_search.saved', {
+    searchId,
+    projectId: parsedPayload.projectId,
+    citationCount: storedAnswer.citations.length,
+  });
+
+  return {
+    searchId,
+    projectId: parsedPayload.projectId,
+    expiresAt: expiresAt.toISOString(),
+  };
+}
+
+export const executeManualSearchJob = runManualSearchJob;
+
+export async function runManualSearch(
+  payload: ManualSearchJobPayload,
+  handle: JobHandle,
+  opts?: ManualSearchServiceOptions,
+): Promise<ManualSearchJobResult>;
+export async function runManualSearch(
+  userId: string,
+  projectId: string,
+  opts?: ManualSearchServiceOptions,
+): Promise<ManualSearchView>;
+export async function runManualSearch(
+  first: string | ManualSearchJobPayload,
+  second: string | JobHandle,
+  opts: ManualSearchServiceOptions = {},
+): Promise<ManualSearchJobResult | ManualSearchView> {
+  if (typeof first !== 'string') {
+    return runManualSearchJob(first, second as JobHandle, opts);
+  }
+  return executeManualSearch(first, second as string, opts);
+}
+
+async function refreshProjectDocumentFits(
+  db: Db,
+  projectId: string,
+): Promise<void> {
+  const product = await getConfirmedProduct(projectId, { db });
+  if (!product) {
+    return;
+  }
+  const links = await db
+    .select({
+      documentId: projectDocuments.documentId,
+      fits: projectDocuments.fits,
+      doc: documents,
+    })
+    .from(projectDocuments)
+    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
+    .where(eq(projectDocuments.projectId, projectId));
+  for (const link of links) {
+    const assessment = assessManualFit(product, documentModelList(link.doc));
+    if (assessment === 'different' && link.fits) {
+      await db
+        .update(projectDocuments)
+        .set({ fits: false })
+        .where(
+          and(
+            eq(projectDocuments.projectId, projectId),
+            eq(projectDocuments.documentId, link.documentId),
+          ),
+        );
+    }
+  }
+}
+
+export async function getUsableDocuments(
+  projectId: string,
+  opts?: { db?: Db } | Db,
+): Promise<DocumentView[]>;
+export async function getUsableDocuments(
+  db: Db,
+  projectId: string,
+): Promise<DocumentView[]>;
+export async function getUsableDocuments(
+  first: string | Db,
+  second?: string | { db?: Db } | Db,
+): Promise<DocumentView[]> {
+  const projectId = typeof first === 'string' ? first : (second as string);
+  const opts =
+    typeof first === 'string'
+      ? isDbLike(second)
+        ? { db: second }
+        : ((second as { db?: Db } | undefined) ?? {})
+      : { db: first };
+  const db = opts.db ?? (await getDb());
+  await refreshProjectDocumentFits(db, projectId);
+
+  const rows = await db
+    .select({
+      doc: documents,
+      fits: projectDocuments.fits,
+    })
+    .from(projectDocuments)
+    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
+    .where(
+      and(
+        eq(projectDocuments.projectId, projectId),
+        eq(projectDocuments.fits, true),
+        eq(documents.status, 'ready'),
+      ),
+    );
+
+  const rank: Record<string, number> = {
+    manufacturer: 0,
+    standard: 1,
+    professional: 2,
+    user: 3,
+  };
+  const usable = rows.map((row) => ({
+    ...toDocumentView(row.doc),
+    fits: row.fits,
+  }));
+  usable.sort((a, b) => {
+    const rankDiff = (rank[a.sourceType] ?? 9) - (rank[b.sourceType] ?? 9);
+    if (rankDiff !== 0) {
+      return rankDiff;
+    }
+    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
+  });
+  return usable;
+}
+
+export async function listMatchingOwnDocuments(
+  userId: string,
+  projectId: string,
+  opts: { db?: Db } = {},
+): Promise<DocumentView[]> {
+  const db = opts.db ?? (await getDb());
+  await requireOwnedProjectRow(db, userId, projectId);
+  const product = await getConfirmedProduct(userId, projectId, { db });
+  if (!product) {
+    return [];
+  }
+  const all = await listUserDocuments(userId, { db });
+  return all.filter((document) =>
+    documentMatchesConfirmedProduct(product, document),
+  );
+}
+
+export const listMatchingDocumentsForProduct = listMatchingOwnDocuments;
+
+export async function evaluateProjectDocumentFit(
+  projectId: string,
+  documentId: string,
+  opts: { db?: Db } = {},
+): Promise<{ assessment: ManualFitAssessment; fits: boolean }> {
+  const db = opts.db ?? (await getDb());
+  const [document] = await db
+    .select()
+    .from(documents)
+    .where(eq(documents.id, documentId))
+    .limit(1);
+  if (!document) {
+    throw new AppError('not_found', 404);
+  }
+  const product = await getConfirmedProduct(projectId, { db });
+  const assessment = assessManualFit(product, documentModelList(document));
+  const fits = assessment !== 'different';
+  await db
+    .update(projectDocuments)
+    .set({ fits })
+    .where(
+      and(
+        eq(projectDocuments.projectId, projectId),
+        eq(projectDocuments.documentId, documentId),
+      ),
+    );
+  return { assessment, fits };
+}
+
+export async function addFoundManual(
+  userId: string,
+  projectId: string,
+  url: string,
+  meta: DocumentIngestMeta = {},
+  opts: DocumentsServiceOptions = {},
+): Promise<IngestDocumentResult> {
+  const db = opts.db ?? (await getDb());
+  await requireOwnedProjectRow(db, userId, projectId);
+  const result = await ingestFromUrl(
+    userId,
+    url,
+    {
+      ...meta,
+      projectId,
+    },
+    {
+      db,
+      storage: opts.storage,
+      ai: opts.ai,
+      fetchOptions: opts.fetchOptions,
+    },
+  );
+  if (result.document.status === 'ready') {
+    await evaluateProjectDocumentFit(projectId, result.document.id, { db });
+  }
+  return result;
+}
+
+export const addManualFromSearch = addFoundManual;
+export const addFoundManualToProject = addFoundManual;
+
+export async function getMatchingDocumentsBeforeSearch(
+  userId: string,
+  projectId: string,
+  opts: { db?: Db } = {},
+): Promise<DocumentView[]> {
+  return listMatchingOwnDocuments(userId, projectId, opts);
+}
+
+export async function listProjectDocumentsForManualSearch(
+  userId: string,
+  projectId: string,
+  opts: { db?: Db } = {},
+): Promise<DocumentView[]> {
+  return listProjectDocuments(projectId, { userId, db: opts.db });
+}
+
+export async function getManualSearchProduct(
+  userId: string,
+  projectId: string,
+  opts: { db?: Db } = {},
+): Promise<ManualSearchProductSummary | null> {
+  const db = opts.db ?? (await getDb());
+  await requireOwnedProjectRow(db, userId, projectId);
+  const product = await getConfirmedProduct(userId, projectId, { db });
+  return product ? toProductSummary(product) : null;
+}
+
+export const MANUAL_SEARCH_MAX_QUERIES_EXPORT = MANUAL_SEARCH_MAX_QUERIES;
+export const MANUAL_SEARCH_CLEANUP_JOB = MANUAL_SEARCH_CLEANUP_JOB_TYPE;
+
+export type { ManualSearchLinkView };
+export { assessManualFit, buildManualSearchQueries };
+export {
+  MANUAL_SEARCH_CLEANUP_JOB_TYPE,
+  MANUAL_SEARCH_JOB_TYPE,
+  MANUAL_SEARCH_PURPOSE,
+  MANUAL_SEARCH_RATE_LIMIT,
+  MANUAL_SEARCH_RATE_WINDOW_SECONDS,
+  MANUAL_SEARCH_REUSE_DAYS,
+  MANUAL_SEARCH_TTL_DAYS,
+};
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
new file mode 100644
index 0000000..c60e7e1
--- /dev/null
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -0,0 +1,740 @@
+// Pure types, schemas and helpers for manual search; usable in browser and server.
+import { z } from 'zod';
+import type { SearchAnswer, SearchCitation } from '@/server/ai/types';
+import { normalizeDigits } from '@/modules/claims/units';
+import type { DocumentView } from '@/modules/documents/types';
+import { isHostUnderDomain } from '@/modules/documents/types';
+import type { ConfirmedProduct } from '@/modules/identification/types';
+
+export const MANUAL_SEARCH_JOB_TYPE = 'documents.manual-search';
+export const MANUAL_SEARCH_CLEANUP_JOB_TYPE =
+  'documents.manual-search-cleanup';
+export const MANUAL_SEARCH_PURPOSE = 'manual.search';
+
+export const MANUAL_SEARCH_MAX_QUERIES = 3;
+export const MANUAL_SEARCH_RATE_LIMIT = 5;
+export const MANUAL_SEARCH_RATE_WINDOW_SECONDS = 24 * 60 * 60;
+export const MANUAL_SEARCH_TTL_DAYS = 90;
+export const MANUAL_SEARCH_REUSE_DAYS = 7;
+export const MANUAL_SEARCH_MAX_QUERY_CHARS = 300;
+export const MANUAL_SEARCH_MAX_RESULTS = 50;
+export const MANUAL_SEARCH_MAX_SUGGESTIONS = 10;
+
+export const MANUAL_SEARCH_STAGE_KEYS = ['searching', 'saving'] as const;
+export type ManualSearchStageKey = (typeof MANUAL_SEARCH_STAGE_KEYS)[number];
+
+export const manualSearchJobPayloadSchema = z
+  .object({
+    projectId: z.string().trim().min(1).max(200),
+  })
+  .strict();
+
+export type ManualSearchJobPayload = z.infer<
+  typeof manualSearchJobPayloadSchema
+>;
+
+export const manualSearchJobResultSchema = z.object({
+  searchId: z.string().min(1),
+  projectId: z.string().min(1),
+  expiresAt: z.string().min(1),
+});
+
+export type ManualSearchJobResult = z.infer<
+  typeof manualSearchJobResultSchema
+>;
+
+export const manualSearchStartBodySchema = z
+  .object({})
+  .strict()
+  .optional();
+
+export type ManualSearchStartBody = z.infer<typeof manualSearchStartBodySchema>;
+
+export const manualSearchCleanupJobPayloadSchema = z.object({}).strict();
+
+export type ManualSearchCleanupJobPayload = z.infer<
+  typeof manualSearchCleanupJobPayloadSchema
+>;
+
+export type ManualSearchAnswer = SearchAnswer;
+
+export type ManualSearchLinkNote =
+  | 'official_site'
+  | 'not_confirmed_official'
+  | 'source_known_after_opening';
+
+export type ManualSearchLinkView = {
+  index: number;
+  url: string;
+  title: string;
+  start: number;
+  end: number;
+  host: string | null;
+  note: ManualSearchLinkNote;
+  isOfficial: boolean;
+  isPdf: boolean;
+  isGoogleRedirect: boolean;
+  isSafeHttp: boolean;
+};
+
+export type ManualSearchView = {
+  id: string;
+  projectId: string;
+  query: string;
+  answer: ManualSearchAnswer;
+  links: ManualSearchLinkView[];
+  expiresAt: string;
+  createdAt: string;
+  hasOfficialLink: boolean;
+  hasRedirectLink: boolean;
+  nothingOfficial: boolean;
+};
+
+export type ManualSearchProductSummary = {
+  itemType: string;
+  manufacturer: string | null;
+  model: string | null;
+  doubt: boolean;
+};
+
+export type ManualSearchOwnDocument = Pick<
+  DocumentView,
+  | 'id'
+  | 'title'
+  | 'publisher'
+  | 'sourceType'
+  | 'models'
+  | 'status'
+  | 'pages'
+  | 'fits'
+>;
+
+export type ManufacturerDomainEntry = {
+  domain: string;
+  manufacturer: string;
+};
+
+export type ManualFitAssessment =
+  | 'exact'
+  | 'same_family'
+  | 'different'
+  | 'unknown';
+
+export type ManualSearchStartResult =
+  | {
+      jobId: string;
+      cached: false;
+      search?: undefined;
+      result?: undefined;
+      answer?: undefined;
+    }
+  | {
+      jobId: null;
+      cached: true;
+      search: ManualSearchView;
+      result: ManualSearchView;
+      answer: ManualSearchAnswer;
+    };
+
+const ARABIC_MARKS =
+  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
+
+function stripArabicMarks(value: string): string {
+  return value.replace(ARABIC_MARKS, '');
+}
+
+export function normalizeModelCode(value: string): string {
+  return normalizeDigits(value.normalize('NFKC'))
+    .normalize('NFKC')
+    .toUpperCase()
+    .replace(/[^A-Z0-9\u0600-\u06FF]+/g, '');
+}
+
+function baseModelBeforeSuffix(value: string): string {
+  const normalized = normalizeDigits(value.normalize('NFKC'))
+    .normalize('NFKC')
+    .toUpperCase()
+    .trim();
+  const base = normalized.split(/[\/\\]/)[0] ?? normalized;
+  return base.replace(/[^A-Z0-9\u0600-\u06FF]+/g, '');
+}
+
+function commonPrefixLength(a: string, b: string): number {
+  const limit = Math.min(a.length, b.length);
+  let i = 0;
+  while (i < limit && a[i] === b[i]) {
+    i += 1;
+  }
+  return i;
+}
+
+/**
+ * Compares the models covered by a document with the confirmed product model.
+ * Exact match, same model family (for example a suffix after "/" or a close
+ * prefix), different model, or unknown when either side has no model code.
+ */
+export function assessManualFit(
+  product: Pick<ConfirmedProduct, 'model'> | { model?: string | null } | null,
+  documentModels: readonly string[],
+): ManualFitAssessment {
+  const productModel = product?.model?.trim() ?? '';
+  const targetExact = normalizeModelCode(productModel);
+  const targetFamily = baseModelBeforeSuffix(productModel);
+  const candidates = documentModels
+    .map((model) => model.trim())
+    .filter((model) => model.length > 0);
+
+  if (targetExact.length === 0 || candidates.length === 0) {
+    return 'unknown';
+  }
+
+  let sameFamily = false;
+  for (const candidate of candidates) {
+    const candidateExact = normalizeModelCode(candidate);
+    if (candidateExact.length === 0) {
+      continue;
+    }
+    if (candidateExact === targetExact) {
+      return 'exact';
+    }
+    const candidateFamily = baseModelBeforeSuffix(candidate);
+    if (candidateFamily.length < 4 || targetFamily.length < 4) {
+      continue;
+    }
+    if (candidateFamily === targetFamily) {
+      sameFamily = true;
+      continue;
+    }
+    const prefix = commonPrefixLength(candidateFamily, targetFamily);
+    const minLength = Math.min(candidateFamily.length, targetFamily.length);
+    if (prefix >= Math.min(6, minLength)) {
+      sameFamily = true;
+    }
+  }
+
+  return sameFamily ? 'same_family' : 'different';
+}
+
+export function documentModelList(document: {
+  models?: readonly string[] | null;
+  suggestedMeta?: { models?: readonly string[] | null } | null;
+}): string[] {
+  const seen = new Set<string>();
+  const models: string[] = [];
+  for (const raw of [
+    ...(document.models ?? []),
+    ...(document.suggestedMeta?.models ?? []),
+  ]) {
+    const value = raw.trim();
+    if (value.length === 0) {
+      continue;
+    }
+    const key = value.toLowerCase();
+    if (!seen.has(key)) {
+      seen.add(key);
+      models.push(value);
+    }
+  }
+  return models;
+}
+
+function normalizeMatchText(value: string): string {
+  return stripArabicMarks(
+    normalizeDigits(value.normalize('NFKC')).normalize('NFKC'),
+  )
+    .toLowerCase()
+    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
+    .replace(/\s+/g, ' ')
+    .trim();
+}
+
+function textMentionsManufacturer(text: string, manufacturer: string): boolean {
+  const haystack = normalizeMatchText(text);
+  const needle = normalizeMatchText(manufacturer);
+  if (haystack.length === 0 || needle.length === 0) {
+    return false;
+  }
+  if (haystack === needle) {
+    return true;
+  }
+  return ` ${haystack} `.includes(` ${needle} `);
+}
+
+export function documentMatchesConfirmedProduct(
+  product: Pick<ConfirmedProduct, 'manufacturer' | 'model'> | null,
+  document: {
+    models?: readonly string[] | null;
+    publisher?: string | null;
+    title?: string | null;
+    suggestedMeta?: { models?: readonly string[] | null } | null;
+  },
+): boolean {
+  if (!product) {
+    return false;
+  }
+  const models = documentModelList(document);
+  if (product.model && models.length > 0) {
+    const fit = assessManualFit(product, models);
+    if (fit === 'exact' || fit === 'same_family') {
+      return true;
+    }
+    if (fit === 'different') {
+      return false;
+    }
+  }
+  if (product.manufacturer) {
+    if (
+      document.publisher &&
+      textMentionsManufacturer(document.publisher, product.manufacturer)
+    ) {
+      return true;
+    }
+    if (
+      document.title &&
+      textMentionsManufacturer(document.title, product.manufacturer)
+    ) {
+      return true;
+    }
+  }
+  return false;
+}
+
+export function buildManualSearchQueries(
+  product: Pick<
+    ConfirmedProduct,
+    | 'itemType'
+    | 'manufacturer'
+    | 'model'
+    | 'engineCode'
+    | 'attributes'
+    | 'searchTerms'
+  >,
+): string[] {
+  const serialValues = new Set<string>();
+  const maskedSerialTails = new Set<string>();
+  for (const attribute of product.attributes ?? []) {
+    const key = attribute.key;
+    const label = `${attribute.label ?? ''} ${attribute.value ?? ''}`;
+    const looksSerial =
+      key === 'serial' ||
+      /\b(?:vin|chassis|serial(?:\s*(?:number|no\.?))?|s\/n)\b/i.test(label) ||
+      /رقم\s*التسلسل|الرقم\s*التسلسلي|رقم\s*الهيكل|الشاسيه/i.test(
+        attribute.label ?? '',
+      );
+    if (looksSerial) {
+      const rawValue = attribute.value ?? '';
+      if (rawValue.includes('*')) {
+        const tail = normalizeModelCode(rawValue.replace(/\*/g, ''));
+        if (tail.length >= 4) {
+          maskedSerialTails.add(tail);
+        }
+      } else {
+        const normalized = normalizeModelCode(rawValue);
+        if (normalized.length >= 3) {
+          serialValues.add(normalized);
+        }
+      }
+    }
+  }
+
+  const normalizeSafetyText = (term: string): string =>
+    stripArabicMarks(
+      normalizeDigits(term.normalize('NFKC')).normalize('NFKC'),
+    ).replace(/[\u200b-\u200f]/g, '');
+
+  const sensitivePatterns: readonly RegExp[] = [
+    /@/,
+    /\b(?:vin|serial|chassis|s\/n|sn)\s*[:#-]?\s*[a-z0-9-]{4,}/i,
+    /(?:^|[^a-z0-9])(?:street|st\.|road|rd\.|avenue|ave\.|boulevard|blvd\.|lane|ln\.|building|apartment|flat|postcode|zip)(?![a-z0-9])/i,
+    /شارع|(?:^|[^\u0600-\u06FF])حي(?![\u0600-\u06FF])|مدينة|بناية|شقة|رمز\s*بريدي/i,
+  ];
+
+  const containsVin = (term: string): boolean => {
+    const compact = normalizeSafetyText(term)
+      .toUpperCase()
+      .replace(/[^A-Z0-9]/g, '');
+    return /[A-HJ-NPR-Z0-9]{17}/i.test(compact);
+  };
+
+  const containsSerial = (term: string): boolean => {
+    const normalized = normalizeModelCode(term);
+    if (normalized.length === 0) {
+      return false;
+    }
+    for (const serial of serialValues) {
+      if (normalized.includes(serial) || serial.includes(normalized)) {
+        return true;
+      }
+    }
+    for (const tail of maskedSerialTails) {
+      if (normalized === tail) {
+        return true;
+      }
+      if (term.includes('*') && normalized.endsWith(tail)) {
+        return true;
+      }
+    }
+    if (containsVin(term)) {
+      return true;
+    }
+    return false;
+  };
+
+  const cleanTerm = (raw: string | null | undefined): string | null => {
+    if (typeof raw !== 'string') {
+      return null;
+    }
+    const cleaned = raw
+      .replace(/[\u0000-\u001f\u007f]/g, ' ')
+      .replace(/\s+/g, ' ')
+      .trim()
+      .slice(0, 80);
+    if (cleaned.length === 0) {
+      return null;
+    }
+    if (containsSerial(cleaned)) {
+      return null;
+    }
+    const safetyText = normalizeSafetyText(cleaned);
+    if (sensitivePatterns.some((pattern) => pattern.test(safetyText))) {
+      return null;
+    }
+    return cleaned;
+  };
+
+  const extractFallbackProductTerm = (term: string): string | null => {
+    const tokens = term.split(/\s+/).filter((token) => token.length > 0);
+    if (tokens.length <= 1) {
+      return term;
+    }
+    if (/\b(?:manufacturer|brand)\b/i.test(term)) {
+      return term;
+    }
+    const productTokens = tokens.filter((token) =>
+      /\d/.test(normalizeDigits(token)),
+    );
+    return productTokens.length > 0 ? productTokens.join(' ') : null;
+  };
+
+  const manufacturer = cleanTerm(product.manufacturer);
+  const model = cleanTerm(product.model);
+  const itemType = cleanTerm(product.itemType);
+
+  const safeSearchTerms: string[] = [];
+  for (const raw of product.searchTerms ?? []) {
+    let term = cleanTerm(raw);
+    if (!term) {
+      continue;
+    }
+    const extracted = extractFallbackProductTerm(term);
+    if (!extracted) {
+      continue;
+    }
+    if (extracted !== term) {
+      term = cleanTerm(extracted);
+      if (!term) {
+        continue;
+      }
+    }
+    if (term.length > 80 || term.split(' ').length > 6) {
+      continue;
+    }
+    // Fallback search terms must look like product details, never a person's
+    // name or free text. Model-like terms contain digits; explicitly labelled
+    // manufacturer/brand terms are also allowed.
+    if (
+      !/\d/.test(normalizeDigits(term)) &&
+      !/\b(?:manufacturer|brand)\b/i.test(term)
````

Cut off after 3000 of 7748 lines. See the rest with: git show 5fb9ec6
