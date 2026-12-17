# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `69702e7`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0011_documents.sql                     |   11 +
 projects/sanad/product/messages/ar/documents.json                           |  131 ++++
 projects/sanad/product/messages/en/documents.json                           |  131 ++++
 projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx                |   30 +
 projects/sanad/product/src/app/api/documents/[id]/file/route.ts             |    3 +
 projects/sanad/product/src/app/api/documents/[id]/route.ts                  |    9 +
 projects/sanad/product/src/app/api/documents/route.ts                       |    7 +
 projects/sanad/product/src/app/api/documents/search/route.ts                |    7 +
 projects/sanad/product/src/app/api/projects/[id]/documents/route.ts         |    9 +
 projects/sanad/product/src/config/nav.ts                                    |    2 +-
 projects/sanad/product/src/db/schema/documents.ts                           |   17 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/modules/documents/chunk.ts                       |  438 +++++++++++
 projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx |  457 +++++++++++
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |  260 +++++++
 projects/sanad/product/src/modules/documents/components/DocumentLink.tsx    |   84 +++
 .../sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx  |  173 +++++
 .../sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx |  357 +++++++++
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  232 ++++++
 .../sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx |  205 +++++
 projects/sanad/product/src/modules/documents/extract.ts                     |  423 +++++++++++
 projects/sanad/product/src/modules/documents/fetcher.ts                     |  995 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/http.ts                        |  345 +++++++++
 projects/sanad/product/src/modules/documents/jobs.ts                        |    5 +-
 projects/sanad/product/src/modules/documents/prompts.ts                     |   47 ++
 projects/sanad/product/src/modules/documents/robots.ts                      |  246 ++++++
 projects/sanad/product/src/modules/documents/search.ts                      |  718 ++++++++++++++++++
 projects/sanad/product/src/modules/documents/service.ts                     | 1427 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/types.ts                       |  332 ++++++++
 projects/sanad/product/src/modules/documents/user-data.ts                   |    9 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   41 +-
 projects/sanad/product/tests/e2e/documents.spec.ts                          |  186 +++++
 projects/sanad/product/tests/fixtures/ai/documents.describe.json            |    6 +
 projects/sanad/product/tests/fixtures/pdf.ts                                |  262 +++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   29 +-
 projects/sanad/product/tests/unit/documents/extract-chunk.test.ts           |  244 ++++++
 projects/sanad/product/tests/unit/documents/fetcher.test.ts                 |  399 ++++++++++
 projects/sanad/product/tests/unit/documents/service-search.test.ts          |  693 +++++++++++++++++
 38 files changed, 8959 insertions(+), 12 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0011_documents.sql b/projects/sanad/product/db/migrations/0011_documents.sql
new file mode 100644
index 0000000..707abdc
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0011_documents.sql
@@ -0,0 +1,11 @@
+-- Task 11: Add document file storage key, MIME type, content hash, suggested metadata, and unreadable page tracking.
+
+ALTER TABLE documents
+  ADD COLUMN storage_key text,
+  ADD COLUMN mime text,
+  ADD COLUMN content_sha256 text,
+  ADD COLUMN suggested_meta jsonb,
+  ADD COLUMN unreadable_pages jsonb NOT NULL DEFAULT '[]'::jsonb;
+
+CREATE INDEX documents_owner_sha256_idx ON documents (owner_id, content_sha256);
+CREATE INDEX documents_owner_source_url_idx ON documents (owner_id, source_url);
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
new file mode 100644
index 0000000..f57e63f
--- /dev/null
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -0,0 +1,131 @@
+{
+  "section": {
+    "title": "الأدلة والوثائق",
+    "description": "أضف أدلة الشركة المصنّعة أو النشرات الفنية لهذا المشروع. كل مقطع يُعرض يذكر اسم الوثيقة ورقم الصفحة بدقة.",
+    "emptyTitle": "لا توجد أدلة مرتبطة بعد",
+    "emptyText": "ارفع دليلًا بصيغة PDF أو أضف رابطًا لصفحة فنية للبحث في المواصفات والإجراءات.",
+    "addManual": "إضافة دليل",
+    "linkExisting": "ربط من الأدلة المحفوظة",
+    "linkExistingLabel": "اختر دليلًا محفوظًا",
+    "linkExistingPlaceholder": "اختر دليلًا…",
+    "linkButton": "ربط الدليل",
+    "unlinkButton": "إزالة من المشروع",
+    "unlinking": "جارٍ الإزالة…"
+  },
+  "saved": {
+    "eyebrow": "المحفوظات",
+    "title": "الأدلة والوثائق المحفوظة",
+    "description": "مكتبتك الخاصة من الأدلة والوثائق الفنية، جاهزة للبحث والربط بأي مشروع.",
+    "tabsLabel": "أقسام المحفوظات",
+    "manualsTab": "الأدلة والوثائق",
+    "guidesTab": "أدلة العمل المحفوظة",
+    "guidesEmptyTitle": "لا توجد أدلة عمل محفوظة بعد",
+    "guidesEmptyText": "ستظهر هنا أدلة العمل التي تحفظها من المشاريع والمجتمع.",
+    "emptyTitle": "لا توجد أدلة محفوظة بعد",
+    "emptyText": "ارفع دليلًا بصيغة PDF أو احفظ صفحة فنية عبر رابط. تبقى نسخك خاصة بحسابك فقط.",
+    "deleteButton": "حذف الدليل",
+    "deleteTitle": "حذف هذا الدليل؟",
+    "deleteDescription": "سيُزال الملف المحفوظ والصفحات المستخرجة وفهرس البحث نهائيًا. أي حقائق موثّقة من هذا الدليل ستصبح غير موثّقة.",
+    "deletedToast": "تم حذف الدليل"
+  },
+  "status": {
+    "pending": "في الانتظار",
+    "processing": "قيد القراءة",
+    "ready": "جاهز",
+    "failed": "فشل"
+  },
+  "stages": {
+    "queued": "في انتظار البدء…",
+    "downloading": "جارٍ تنزيل الوثيقة…",
+    "reading": "جارٍ قراءة الصفحات…",
+    "indexing": "جارٍ فهرسة الوثيقة للبحث…",
+    "done": "جاهز للبحث",
+    "detail": "يمكنك إبقاء هذه النافذة مفتوحة أثناء قراءة الصفحات وفهرستها."
+  },
+  "card": {
+    "pages": "{count, plural, =1 {صفحة واحدة} =2 {صفحتان} few {# صفحات} other {# صفحة}}",
+    "publisherLabel": "الناشر: {publisher}",
+    "modelsLabel": "الموديلات:",
+    "openDocument": "فتح الدليل",
+    "openAtPage": "صفحة {page}",
+    "openPageRange": "الصفحات {from}–{to}",
+    "openOriginal": "فتح المصدر الأصلي",
+    "unreadableWarning": "تعذّرت قراءة بعض الصفحات تلقائيًا: {pages}.",
+    "suggestedTitle": "بيانات مقترحة",
+    "suggestedHint": "اقتُرحت تلقائيًا من الصفحات الأولى. راجعها قبل الاعتماد.",
+    "suggestedTitleField": "العنوان: {value}",
+    "suggestedPublisherField": "الناشر: {value}",
+    "suggestedLanguageField": "اللغة: {value}",
+    "suggestedModelsField": "الموديلات:",
+    "acceptSuggestion": "اعتماد الاقتراح",
+    "dismissSuggestion": "تجاهل",
+    "acceptedToast": "تم اعتماد البيانات المقترحة"
+  },
+  "add": {
+    "dialogTitle": "إضافة دليل",
+    "dialogDescription": "ارفع ملف PDF من جهازك أو الصق رابطًا مباشرًا لدليل أو صفحة فنية.",
+    "privacyTitle": "نسخك تبقى خاصة بك",
+    "privacyText": "تُحفظ الأدلة التي ترفعها أو تضيفها عبر رابط كنسخ عمل خاصة لا يراها إلا حسابك.",
+    "tabsLabel": "طريقة إضافة الدليل",
+    "uploadTab": "رفع ملف PDF",
+    "linkTab": "إضافة عبر رابط",
+    "urlLabel": "رابط الدليل على الويب",
+    "urlPlaceholder": "https://www.bosch-home.com/manual.pdf",
+    "urlHint": "يدعم روابط ملفات PDF المباشرة وصفحات HTML والنصوص العادية حتى 50 ميجابايت.",
+    "publisherLabel": "الناشر أو العلامة التجارية (اختياري)",
+    "publisherPlaceholder": "مثال: Bosch Home Appliances",
+    "modelsLabel": "رموز الموديلات (اختياري)",
+    "modelsPlaceholder": "مثال: WAE24460GC/08, WAU28T",
+    "modelsHint": "افصل بين رموز الموديلات بفاصلة. كتابة اسم الناشر لا تحوّل ملف المستخدم إلى وثيقة من الشركة المصنّعة.",
+    "submitLink": "إضافة من الرابط",
+    "submitUpload": "بدء قراءة ملف PDF",
+    "uploadedReady": "تم الرفع: {name}",
+    "duplicateNotice": "هذا الدليل موجود بالفعل في مكتبتك وقد تم ربطه.",
+    "doneNotice": "تمت إضافة الدليل وفهرسته للبحث.",
+    "viewManual": "فتح الدليل",
+    "close": "تم"
+  },
+  "search": {
+    "title": "البحث داخل الأدلة",
+    "placeholder": "اكتب سؤالًا أو رمز موديل أو رمز عطل…",
+    "label": "البحث في مقاطع الأدلة",
+    "button": "بحث",
+    "searching": "جارٍ البحث…",
+    "resultsCount": "{count, plural, =1 {مقطع مطابق واحد} =2 {مقطعان مطابقان} few {# مقاطع مطابقة} other {# مقطع مطابق}}",
+    "emptyPrompt": "أدخل سؤالًا أو اسم قطعة أو رمزًا دقيقًا للوصول إلى الصفحة المناسبة.",
+    "noResults": "لم يُعثر على مقاطع مطابقة في هذه الأدلة.",
+    "sectionLabel": "القسم: {section}",
+    "openPage": "فتح الصفحة {page}",
+    "openPageRange": "فتح الصفحات {from}–{to}",
+    "error": "تعذّر البحث في الأدلة الآن. يرجى المحاولة مرة أخرى."
+  },
+  "viewer": {
+    "dialogTitle": "عارض الدليل",
+    "pageIndicator": "صفحة {page} من {total}",
+    "previousPage": "الصفحة السابقة",
+    "nextPage": "الصفحة التالية",
+    "openInNewTab": "فتح PDF في تبويب جديد",
+    "openOriginal": "فتح المصدر الأصلي",
+    "iframeTitle": "عارض ملف PDF لدليل {title}",
+    "webCopyHeading": "النص المستخرج من صفحة الويب",
+    "loadingText": "جارٍ تحميل النص المستخرج…",
+    "noText": "لا يتوفر نص مستخرج لهذه الوثيقة."
+  },
+  "errors": {
+    "invalid_url": "أدخل رابط http أو https صالحًا دون اسم مستخدم أو كلمة مرور.",
+    "ssrf_blocked": "يشير هذا الرابط إلى عنوان شبكة خاص أو محظور ولا يمكن تنزيله.",
+    "robots_disallowed": "لا يسمح هذا الموقع بالتنزيل الآلي وفق قواعد robots.txt. يرجى تنزيل الملف من متصفحك ثم رفعه هنا.",
+    "source_access_denied": "رفض هذا الموقع الوصول أو يتطلب تسجيل دخول أو دفعًا. إذا كان لديك حق الوصول إلى الملف، نزّله بنفسك ثم ارفعه هنا.",
+    "too_many_redirects": "أعاد هذا الرابط التوجيه مرات كثيرة جدًا وتعذّر تنزيله.",
+    "fetch_timeout": "استغرق تنزيل هذا الرابط وقتًا طويلًا وانتهت المهلة. يرجى تنزيل الملف ورفعه مباشرة.",
+    "fetch_failed": "تعذّر تنزيل الوثيقة من هذا الرابط. تحقّق من العنوان أو ارفع الملف مباشرة.",
+    "document_too_large": "حجم هذه الوثيقة أكبر من الحد الأقصى البالغ 50 ميجابايت.",
+    "unsupported_type": "الصيغ المدعومة فقط هي ملفات PDF وصفحات الويب (HTML) والملفات النصية العادية.",
+    "too_many_pages": "يتجاوز ملف PDF هذا الحد الأقصى البالغ {maxPages} صفحة.",
+    "pdf_password_protected": "ملف PDF هذا محمي بكلمة مرور. أزل الحماية وارفع نسخة غير مقفلة.",
+    "pdf_corrupt": "يبدو ملف PDF هذا تالفًا أو غير قابل للقراءة وتعذّرت معالجته.",
+    "empty_document": "لم يُعثر على محتوى قابل للقراءة في هذه الوثيقة.",
+    "document_limit_reached": "لقد وصلت إلى الحد الأقصى البالغ {maxDocuments} وثيقة محفوظة في الخطة المجانية. احذف دليلًا قديمًا لإضافة دليل جديد.",
+    "internal": "تعذّرت معالجة هذه الوثيقة الآن. يرجى المحاولة مرة أخرى."
+  }
+}
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
new file mode 100644
index 0000000..bfe1f2e
--- /dev/null
+++ b/projects/sanad/product/messages/en/documents.json
@@ -0,0 +1,131 @@
+{
+  "section": {
+    "title": "Manuals and documents",
+    "description": "Add official manuals or technical sheets for this project. Every passage found cites the exact document and page.",
+    "emptyTitle": "No manuals linked yet",
+    "emptyText": "Upload a PDF manual or add a link to a technical page to search specifications and procedures.",
+    "addManual": "Add a manual",
+    "linkExisting": "Link from saved manuals",
+    "linkExistingLabel": "Choose a saved manual",
+    "linkExistingPlaceholder": "Select a manual…",
+    "linkButton": "Link manual",
+    "unlinkButton": "Remove from project",
+    "unlinking": "Removing…"
+  },
+  "saved": {
+    "eyebrow": "Saved",
+    "title": "Saved manuals and guides",
+    "description": "Your private library of manuals and technical documents, ready to search and link to any project.",
+    "tabsLabel": "Saved sections",
+    "manualsTab": "Manuals and documents",
+    "guidesTab": "Saved guides",
+    "guidesEmptyTitle": "No saved guides yet",
+    "guidesEmptyText": "Guides you save from projects and the community will appear here.",
+    "emptyTitle": "No manuals saved yet",
+    "emptyText": "Upload a PDF manual or save a technical page by link. Your copies stay private to your account.",
+    "deleteButton": "Delete manual",
+    "deleteTitle": "Delete this manual?",
+    "deleteDescription": "The stored file, extracted pages, and search index are permanently removed. Any facts verified from this manual become unverified.",
+    "deletedToast": "Manual deleted"
+  },
+  "status": {
+    "pending": "Queued",
+    "processing": "Reading",
+    "ready": "Ready",
+    "failed": "Failed"
+  },
+  "stages": {
+    "queued": "Waiting to start…",
+    "downloading": "Downloading document…",
+    "reading": "Reading pages…",
+    "indexing": "Indexing for search…",
+    "done": "Ready to search",
+    "detail": "You can keep this dialog open while pages are read and indexed."
+  },
+  "card": {
+    "pages": "{count, plural, =1 {1 page} other {# pages}}",
+    "publisherLabel": "Publisher: {publisher}",
+    "modelsLabel": "Models:",
+    "openDocument": "Open manual",
+    "openAtPage": "Page {page}",
+    "openPageRange": "Pages {from}–{to}",
+    "openOriginal": "Open the original",
+    "unreadableWarning": "Some pages could not be read automatically: {pages}.",
+    "suggestedTitle": "Suggested details",
+    "suggestedHint": "Proposed automatically from the opening pages. Review before accepting.",
+    "suggestedTitleField": "Title: {value}",
+    "suggestedPublisherField": "Publisher: {value}",
+    "suggestedLanguageField": "Language: {value}",
+    "suggestedModelsField": "Models:",
+    "acceptSuggestion": "Accept suggestion",
+    "dismissSuggestion": "Dismiss",
+    "acceptedToast": "Suggested details applied"
+  },
+  "add": {
+    "dialogTitle": "Add a manual",
+    "dialogDescription": "Upload a PDF from your device or paste a direct link to a manual or technical page.",
+    "privacyTitle": "Your copies stay private",
+    "privacyText": "Manuals you upload or add by link are stored as private working copies visible only to your account.",
+    "tabsLabel": "Method to add a manual",
+    "uploadTab": "Upload a PDF",
+    "linkTab": "Add by link",
+    "urlLabel": "Manual web address",
+    "urlPlaceholder": "https://www.bosch-home.com/manual.pdf",
+    "urlHint": "Supports direct PDF links, HTML pages, and plain text up to 50 MB.",
+    "publisherLabel": "Publisher or brand (optional)",
+    "publisherPlaceholder": "e.g. Bosch Home Appliances",
+    "modelsLabel": "Model codes (optional)",
+    "modelsPlaceholder": "e.g. WAE24460GC/08, WAU28T",
+    "modelsHint": "Separate multiple model codes with commas. Typing a publisher does not mark a user file as a manufacturer document.",
+    "submitLink": "Add from link",
+    "submitUpload": "Start reading PDF",
+    "uploadedReady": "Uploaded: {name}",
+    "duplicateNotice": "This manual is already in your library and has been linked.",
+    "doneNotice": "Manual added and indexed for search.",
+    "viewManual": "Open manual",
+    "close": "Done"
+  },
+  "search": {
+    "title": "Search inside manuals",
+    "placeholder": "Ask a question or enter a model or error code…",
+    "label": "Search manual passages",
+    "button": "Search",
+    "searching": "Searching…",
+    "resultsCount": "{count, plural, =1 {1 matching passage} other {# matching passages}}",
+    "emptyPrompt": "Enter a question, part name, or exact code to find the right page.",
+    "noResults": "No matching passages found in these manuals.",
+    "sectionLabel": "Section: {section}",
+    "openPage": "Open page {page}",
+    "openPageRange": "Open pages {from}–{to}",
+    "error": "Could not search manuals right now. Please try again."
+  },
+  "viewer": {
+    "dialogTitle": "Manual viewer",
+    "pageIndicator": "Page {page} of {total}",
+    "previousPage": "Previous page",
+    "nextPage": "Next page",
+    "openInNewTab": "Open PDF in new tab",
+    "openOriginal": "Open the original",
+    "iframeTitle": "PDF viewer for {title}",
+    "webCopyHeading": "Extracted text from web page",
+    "loadingText": "Loading extracted text…",
+    "noText": "No extracted text is available for this document."
+  },
+  "errors": {
+    "invalid_url": "Enter a valid http or https web address without a username or password.",
+    "ssrf_blocked": "That web address points to a private or blocked network address and cannot be fetched.",
+    "robots_disallowed": "This site does not allow automated downloading in its robots.txt rules. Please download the file in your browser and upload it here.",
+    "source_access_denied": "This site denied access or requires sign-in or payment. If you have access to the file, download it yourself and upload it here.",
+    "too_many_redirects": "This link redirected too many times and could not be downloaded.",
+    "fetch_timeout": "Downloading this link took too long and timed out. Please download the file and upload it instead.",
+    "fetch_failed": "Could not download the document from that link. Check the address or upload the file directly.",
+    "document_too_large": "This document is larger than the 50 MB limit.",
+    "unsupported_type": "Only PDF files, web pages (HTML), and plain text documents are supported.",
+    "too_many_pages": "This PDF exceeds the maximum limit of {maxPages} pages.",
+    "pdf_password_protected": "This PDF is password-protected. Remove the password and upload an unlocked copy.",
+    "pdf_corrupt": "This PDF appears broken or unreadable and could not be processed.",
+    "empty_document": "No readable content was found in this document.",
+    "document_limit_reached": "You have reached the limit of {maxDocuments} saved documents on the free plan. Delete an older manual to add a new one.",
+    "internal": "Could not process this document right now. Please try again."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
new file mode 100644
index 0000000..d7396d9
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
@@ -0,0 +1,30 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { SavedDocumentsClient } from '@/modules/documents/components/SavedDocumentsClient';
+import { listUserDocuments } from '@/modules/documents/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type SavedPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function SavedPage({ params }: SavedPageProps) {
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
+  const docs = await listUserDocuments(user.id);
+
+  return <SavedDocumentsClient locale={pageLocale} initialDocuments={docs} />;
+}
diff --git a/projects/sanad/product/src/app/api/documents/[id]/file/route.ts b/projects/sanad/product/src/app/api/documents/[id]/file/route.ts
new file mode 100644
index 0000000..e3a1697
--- /dev/null
+++ b/projects/sanad/product/src/app/api/documents/[id]/file/route.ts
@@ -0,0 +1,3 @@
+import { createDocumentFileGetRoute } from '@/modules/documents/http';
+
+export const GET = createDocumentFileGetRoute();
diff --git a/projects/sanad/product/src/app/api/documents/[id]/route.ts b/projects/sanad/product/src/app/api/documents/[id]/route.ts
new file mode 100644
index 0000000..4e40c6c
--- /dev/null
+++ b/projects/sanad/product/src/app/api/documents/[id]/route.ts
@@ -0,0 +1,9 @@
+import {
+  createDocumentByIdDeleteRoute,
+  createDocumentByIdGetRoute,
+  createDocumentByIdPatchRoute,
+} from '@/modules/documents/http';
+
+export const GET = createDocumentByIdGetRoute();
+export const PATCH = createDocumentByIdPatchRoute();
+export const DELETE = createDocumentByIdDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/documents/route.ts b/projects/sanad/product/src/app/api/documents/route.ts
new file mode 100644
index 0000000..88d93b9
--- /dev/null
+++ b/projects/sanad/product/src/app/api/documents/route.ts
@@ -0,0 +1,7 @@
+import {
+  createDocumentsListGetRoute,
+  createDocumentsPostRoute,
+} from '@/modules/documents/http';
+
+export const GET = createDocumentsListGetRoute();
+export const POST = createDocumentsPostRoute();
diff --git a/projects/sanad/product/src/app/api/documents/search/route.ts b/projects/sanad/product/src/app/api/documents/search/route.ts
new file mode 100644
index 0000000..0a76833
--- /dev/null
+++ b/projects/sanad/product/src/app/api/documents/search/route.ts
@@ -0,0 +1,7 @@
+import {
+  createDocumentsSearchGetRoute,
+  createDocumentsSearchPostRoute,
+} from '@/modules/documents/http';
+
+export const GET = createDocumentsSearchGetRoute();
+export const POST = createDocumentsSearchPostRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/documents/route.ts b/projects/sanad/product/src/app/api/projects/[id]/documents/route.ts
new file mode 100644
index 0000000..624596d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/documents/route.ts
@@ -0,0 +1,9 @@
+import {
+  createProjectDocumentsDeleteRoute,
+  createProjectDocumentsGetRoute,
+  createProjectDocumentsPostRoute,
+} from '@/modules/documents/http';
+
+export const GET = createProjectDocumentsGetRoute();
+export const POST = createProjectDocumentsPostRoute();
+export const DELETE = createProjectDocumentsDeleteRoute();
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index ae45e3f..8d9578d 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -89,7 +89,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'saved',
     href: '/saved',
     icon: 'bookmark',
-    enabled: false,
+    enabled: true,
     phonePrimary: false,
   },
 
diff --git a/projects/sanad/product/src/db/schema/documents.ts b/projects/sanad/product/src/db/schema/documents.ts
index 176d095..cf9bdbf 100644
--- a/projects/sanad/product/src/db/schema/documents.ts
+++ b/projects/sanad/product/src/db/schema/documents.ts
@@ -37,6 +37,13 @@ export type DocumentSourceType =
 
 export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed';
 
+export type DocumentSuggestedMeta = {
+  title: string | null;
+  publisher: string | null;
+  language: string | null;
+  models: string[];
+};
+
 export const documents = pgTable(
   'documents',
   {
@@ -54,6 +61,14 @@ export const documents = pgTable(
     uploadId: text('upload_id').references(() => uploads.id, {
       onDelete: 'set null',
     }),
+    storageKey: text('storage_key'),
+    mime: text('mime'),
+    contentSha256: text('content_sha256'),
+    suggestedMeta: jsonb('suggested_meta').$type<DocumentSuggestedMeta | null>(),
+    unreadablePages: jsonb('unreadable_pages')
+      .$type<number[]>()
+      .notNull()
+      .default([]),
     models: jsonb('models').$type<string[]>().notNull().default([]),
     language: text('language'),
     pages: integer('pages').notNull().default(0),
@@ -76,6 +91,8 @@ export const documents = pgTable(
     index('documents_owner_id_idx').on(t.ownerId),
     index('documents_upload_id_idx').on(t.uploadId),
     index('documents_verified_by_idx').on(t.verifiedBy),
+    index('documents_owner_sha256_idx').on(t.ownerId, t.contentSha256),
+    index('documents_owner_source_url_idx').on(t.ownerId, t.sourceUrl),
   ],
 );
 
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 9d24657..16ed7e9 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -55,6 +55,7 @@ export type {
   ChecklistItemKind,
   DocumentSourceType,
   DocumentStatus,
+  DocumentSuggestedMeta,
   GuideProgressStatus,
   GuideStatus,
   VisualKind,
diff --git a/projects/sanad/product/src/modules/documents/chunk.ts b/projects/sanad/product/src/modules/documents/chunk.ts
new file mode 100644
index 0000000..876311b
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/chunk.ts
@@ -0,0 +1,438 @@
+import type { ExtractedPage } from './extract';
+
+export const TARGET_CHUNK_CHARS = 1_200;
+export const CHUNK_OVERLAP_CHARS = 150;
+export const MAX_PAGES_PER_CHUNK = 2;
+
+export type DocumentChunkDraft = {
+  pageFrom: number;
+  pageTo: number;
+  section: string | null;
+  text: string;
+};
+
+export type ChunkOptions = {
+  targetChars?: number;
+  overlapChars?: number;
+  maxPagesPerChunk?: number;
+};
+
+type AtomicBlock = {
+  page: number;
+  text: string;
+  heading: string | null;
+  isTableRow: boolean;
+};
+
+const MARKDOWN_HEADING_REGEX = /^#{1,6}\s+(.+)$/;
+const NUMBERED_HEADING_REGEX =
+  /^(?:(?:chapter|section|part)\s+\d+|\d+(?:\.\d+){0,3})[\s.:–-]+(.+)$/i;
+const ALL_CAPS_HEADING_REGEX = /^[A-Z0-9][A-Z0-9\s/&-]{2,78}$/;
+
+function detectHeading(
+  line: string,
+  hasFollowingBody: boolean,
+  isStandaloneParagraph = false,
+): string | null {
+  const trimmed = line.trim();
+  if (trimmed.length === 0 || trimmed.length > 100) {
+    return null;
+  }
+
+  const mdMatch = MARKDOWN_HEADING_REGEX.exec(trimmed);
+  if (mdMatch?.[1]) {
+    return mdMatch[1].trim();
+  }
+
+  if (trimmed.includes(' | ')) {
+    return null;
+  }
+
+  if (
+    NUMBERED_HEADING_REGEX.test(trimmed) &&
+    !/[.?!؟،,;:]$/.test(trimmed) &&
+    trimmed.length <= 90
+  ) {
+    return trimmed;
+  }
+
+  if (
+    hasFollowingBody &&
+    ALL_CAPS_HEADING_REGEX.test(trimmed) &&
+    /[A-Z]{3}/.test(trimmed)
+  ) {
+    return trimmed;
+  }
+
+  if (
+    isStandaloneParagraph &&
+    hasFollowingBody &&
+    trimmed.length >= 3 &&
+    trimmed.length <= 80 &&
+    !/[.?!؟،,;:]$/.test(trimmed) &&
+    !/^[-•*]\s/.test(trimmed)
+  ) {
+    return trimmed;
+  }
+
+  return null;
+}
+
+function isTableRowLine(line: string): boolean {
+  return line.includes(' | ');
+}
+
+function splitLongParagraph(text: string, maxChars: number): string[] {
+  if (text.length <= maxChars) {
+    return [text];
+  }
+
+  const parts: string[] = [];
+  let remaining = text.trim();
+
+  while (remaining.length > maxChars) {
+    const window = remaining.slice(0, maxChars);
+
+    // Prefer sentence boundary in the second half of the window.
+    let splitAt = -1;
+    const minBreak = Math.floor(maxChars * 0.45);
+    for (let i = window.length - 1; i >= minBreak; i -= 1) {
+      const ch = window[i];
+      const next = window[i + 1];
+      if (
+        (ch === '.' || ch === '!' || ch === '?' || ch === '؟' || ch === '؛') &&
+        (next === undefined || /\s/.test(next))
+      ) {
+        splitAt = i + 1;
+        break;
+      }
+    }
+
+    // Fall back to word boundary.
+    if (splitAt === -1) {
+      const lastSpace = window.lastIndexOf(' ');
+      if (lastSpace >= minBreak) {
+        splitAt = lastSpace;
+      } else {
+        splitAt = maxChars;
+      }
+    }
+
+    const head = remaining.slice(0, splitAt).trim();
+    if (head.length > 0) {
+      parts.push(head);
+    }
+    remaining = remaining.slice(splitAt).trim();
+  }
+
+  if (remaining.length > 0) {
+    parts.push(remaining);
+  }
+  return parts;
+}
+
+function pageToBlocks(page: ExtractedPage, targetChars: number): AtomicBlock[] {
+  const rawParagraphs = page.text
+    .split(/\n\s*\n+/)
+    .map((p) => p.trim())
+    .filter((p) => p.length > 0);
+
+  const blocks: AtomicBlock[] = [];
+
+  for (let pIdx = 0; pIdx < rawParagraphs.length; pIdx += 1) {
+    const para = rawParagraphs[pIdx]!;
+    const lines = para
+      .split('\n')
+      .map((line) => line.trim())
+      .filter((line) => line.length > 0);
+
+    if (lines.length === 0) {
+      continue;
+    }
+
+    // Separate headings and table rows from prose lines so headings update
+    // section tracking accurately and table rows are never split mid-row.
+    let proseBuffer: string[] = [];
+
+    const flushProse = () => {
+      if (proseBuffer.length === 0) {
+        return;
+      }
+      const joined = proseBuffer.join('\n');
+      proseBuffer = [];
+      for (const piece of splitLongParagraph(joined, targetChars)) {
+        blocks.push({
+          page: page.page,
+          text: piece,
+          heading: null,
+          isTableRow: false,
+        });
+      }
+    };
+
+    for (let lIdx = 0; lIdx < lines.length; lIdx += 1) {
+      const line = lines[lIdx]!;
+      const hasFollowingBody =
+        lIdx < lines.length - 1 || pIdx < rawParagraphs.length - 1;
+
+      if (isTableRowLine(line)) {
+        flushProse();
+        blocks.push({
+          page: page.page,
+          text: line,
+          heading: null,
+          isTableRow: true,
+        });
+        continue;
+      }
+
+      const heading = detectHeading(
+        line,
+        hasFollowingBody,
+        lines.length === 1,
+      );
+      if (heading !== null) {
+        flushProse();
+        blocks.push({
+          page: page.page,
+          text: heading,
+          heading,
+          isTableRow: false,
+        });
+        continue;
+      }
+
+      proseBuffer.push(line);
+    }
+
+    flushProse();
+  }
+
+  return blocks;
+}
+
+type OverlapSeed = {
+  text: string;
+  page: number;
+  isTableRow: boolean;
+};
+
+function computeOverlapSeed(
+  entries: readonly { text: string; page: number; isTableRow: boolean }[],
+  overlapChars: number,
+): OverlapSeed | null {
+  if (overlapChars <= 0 || entries.length === 0) {
+    return null;
+  }
+
+  const lastEntry = entries[entries.length - 1]!;
+  // Keep table rows whole in overlap: include the full last row only if it fits cleanly.
+  if (lastEntry.isTableRow) {
+    if (lastEntry.text.length <= overlapChars * 2) {
+      return {
+        text: lastEntry.text,
+        page: lastEntry.page,
+        isTableRow: true,
+      };
+    }
+    return null;
+  }
+
+  const samePageTail = entries
+    .filter((entry) => entry.page === lastEntry.page && !entry.isTableRow)
+    .map((entry) => entry.text)
+    .join('\n\n');
+
+  if (samePageTail.length === 0) {
+    return null;
+  }
+  if (samePageTail.length <= overlapChars) {
+    return {
+      text: samePageTail,
+      page: lastEntry.page,
+      isTableRow: false,
+    };
+  }
+
+  const sliceStart = samePageTail.length - overlapChars;
+  const nextSpace = samePageTail.indexOf(' ', sliceStart);
+  const start =
+    nextSpace >= 0 && nextSpace - sliceStart < Math.floor(overlapChars * 0.4)
+      ? nextSpace + 1
+      : sliceStart;
+  const tail = samePageTail.slice(start).trim();
+  if (tail.length === 0) {
+    return null;
+  }
+
+  return {
+    text: tail,
+    page: lastEntry.page,
+    isTableRow: false,
+  };
+}
+
+export function chunkPages(
+  pages: readonly ExtractedPage[],
+  options: ChunkOptions = {},
+): DocumentChunkDraft[] {
+  const targetChars = Math.max(200, options.targetChars ?? TARGET_CHUNK_CHARS);
+  const overlapChars = Math.max(0, options.overlapChars ?? CHUNK_OVERLAP_CHARS);
+  const maxPagesPerChunk = Math.max(
+    1,
+    options.maxPagesPerChunk ?? MAX_PAGES_PER_CHUNK,
+  );
+
+  const allBlocks: AtomicBlock[] = [];
+  for (const page of pages) {
+    if (page.text.trim().length === 0) {
+      continue;
+    }
+    allBlocks.push(...pageToBlocks(page, targetChars));
+  }
+
+  if (allBlocks.length === 0) {
+    return [];
+  }
+
+  const chunks: DocumentChunkDraft[] = [];
+  let currentSection: string | null = null;
+  let currentChunkSection: string | null = null;
+  let currentEntries: { text: string; page: number; isTableRow: boolean }[] = [];
+  let currentLength = 0;
+
+  const currentPageRange = (): { pageFrom: number; pageTo: number } | null => {
+    if (currentEntries.length === 0) {
+      return null;
+    }
+    let minPage = currentEntries[0]!.page;
+    let maxPage = currentEntries[0]!.page;
+    for (const entry of currentEntries) {
+      if (entry.page < minPage) minPage = entry.page;
+      if (entry.page > maxPage) maxPage = entry.page;
+    }
+    return { pageFrom: minPage, pageTo: maxPage };
+  };
+
+  const joinEntries = (
+    entries: readonly { text: string; isTableRow: boolean }[],
+  ): string => {
+    let out = '';
+    for (let i = 0; i < entries.length; i += 1) {
+      const entry = entries[i]!;
+      if (i > 0) {
+        const prev = entries[i - 1]!;
+        out += prev.isTableRow && entry.isTableRow ? '\n' : '\n\n';
+      }
+      out += entry.text;
+    }
+    return out.trim();
+  };
+
+  const flushChunk = (
+    nextBlockPage: number | null,
+    carryOverlap: boolean,
+  ): void => {
+    if (currentEntries.length === 0) {
+      return;
+    }
+    const range = currentPageRange();
+    if (!range) {
+      return;
+    }
+
+    const text = joinEntries(currentEntries);
+    if (text.length > 0) {
+      chunks.push({
+        pageFrom: range.pageFrom,
+        pageTo: range.pageTo,
+        section: currentChunkSection,
+        text,
+      });
+    }
+
+    const overlap =
+      carryOverlap && nextBlockPage !== null
+        ? computeOverlapSeed(currentEntries, overlapChars)
+        : null;
+
+    currentEntries = [];
+    currentLength = 0;
+    currentChunkSection = currentSection;
+
+    if (
+      overlap &&
+      nextBlockPage !== null &&
+      nextBlockPage - overlap.page < maxPagesPerChunk
+    ) {
+      currentEntries.push(overlap);
+      currentLength = overlap.text.length;
+    }
+  };
+
+  for (const block of allBlocks) {
+    const range = currentPageRange();
+
+    // Start a fresh chunk when a new heading arrives on a later page or after substantial text.
+    if (block.heading !== null) {
+      if (
+        currentEntries.length > 0 &&
+        (range === null ||
+          block.page > range.pageTo ||
+          currentLength >= Math.floor(targetChars * 0.4))
+      ) {
+        flushChunk(block.page, false);
+      }
+      currentSection = block.heading;
+      if (currentEntries.length === 0) {
+        currentChunkSection = currentSection;
+      }
+    }
+
+    // Never allow a single chunk to span more than maxPagesPerChunk (2) pages.
+    const updatedRange = currentPageRange();
+    if (
+      updatedRange !== null &&
+      block.page - updatedRange.pageFrom >= maxPagesPerChunk
+    ) {
+      flushChunk(block.page, true);
+    }
+
+    // Cut at paragraph / table-row boundaries once adding this block exceeds targetChars.
+    const separatorLen =
+      currentEntries.length === 0
+        ? 0
+        : currentEntries[currentEntries.length - 1]!.isTableRow &&
+            block.isTableRow
+          ? 1
+          : 2;
+
+    if (
+      currentEntries.length > 0 &&
+      currentLength + separatorLen + block.text.length > targetChars
+    ) {
+      flushChunk(block.page, true);
+    }
+
+    if (currentEntries.length === 0) {
+      currentChunkSection = currentSection;
+    }
+
+    const sep =
+      currentEntries.length === 0
+        ? 0
+        : currentEntries[currentEntries.length - 1]!.isTableRow &&
+            block.isTableRow
+          ? 1
+          : 2;
+    currentEntries.push({
+      text: block.text,
+      page: block.page,
+      isTableRow: block.isTableRow,
+    });
+    currentLength += sep + block.text.length;
+  }
+
+  flushChunk(null, false);
+  return chunks;
+}
diff --git a/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx b/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx
new file mode 100644
index 0000000..64a47b2
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx
@@ -0,0 +1,457 @@
+'use client';
+
+import { useEffect, useRef, useState, type FormEvent } from 'react';
+import { Globe, Upload as UploadIcon } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Dialog,
+  Field,
+  Input,
+  Notice,
+  StageProgress,
+  Tabs,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useJob } from '@/lib/use-job';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import type { Upload } from '@/modules/uploads/types';
+import {
+  parseModelsCsv,
+  type DocumentView,
+  type IngestDocumentResult,
+} from '../types';
+
+export type AddManualDialogProps = {
+  open: boolean;
+  onClose: () => void;
+  locale: LocaleCode;
+  projectId?: string;
+  onCompleted: (document: DocumentView) => void;
+};
+
+type ActiveIngest = {
+  document: DocumentView;
+  jobId: string | null;
+  deduplicated: boolean;
+};
+
+const KNOWN_ERROR_CODES = new Set([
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
+  'document_limit_reached',
+  'internal',
+]);
+
+export function AddManualDialog({
+  open,
+  onClose,
+  locale,
+  projectId,
+  onCompleted,
+}: AddManualDialogProps) {
+  const t = useTranslations('documents');
+
+  const [tab, setTab] = useState<'upload' | 'link'>('upload');
+  const [url, setUrl] = useState('');
+  const [publisher, setPublisher] = useState('');
+  const [modelsText, setModelsText] = useState('');
+  const [uploadedFile, setUploadedFile] = useState<Upload | null>(null);
+  const [submitting, setSubmitting] = useState(false);
+  const [errorMessage, setErrorMessage] = useState<string | null>(null);
+  const [activeIngest, setActiveIngest] = useState<ActiveIngest | null>(null);
+  const [finishedDoc, setFinishedDoc] = useState<DocumentView | null>(null);
+  const [failedDocError, setFailedDocError] = useState<string | null>(null);
+
+  const notifiedDocIdRef = useRef<string | null>(null);
+
+  const jobState = useJob<{ documentId?: string }>(activeIngest?.jobId ?? null);
+
+  const resolveErrorCodeText = (code: string | null | undefined): string => {
+    if (code && KNOWN_ERROR_CODES.has(code)) {
+      if (code === 'too_many_pages') {
+        return t('errors.too_many_pages', { maxPages: 1500 });
+      }
+      if (code === 'document_limit_reached') {
+        return t('errors.document_limit_reached', { maxDocuments: 50 });
+      }
+      return t(`errors.${code as 'internal'}`);
+    }
+    return t('errors.internal');
+  };
+
+  useEffect(() => {
+    const docId = activeIngest?.document.id;
+    if (!docId || !activeIngest?.jobId) {
+      return;
+    }
+    if (jobState.status !== 'done' && jobState.status !== 'failed') {
+      return;
+    }
+    if (notifiedDocIdRef.current === `${docId}:${jobState.status}`) {
+      return;
+    }
+    notifiedDocIdRef.current = `${docId}:${jobState.status}`;
+
+    let cancelled = false;
+
+    async function refreshAfterJob() {
+      try {
+        const res = await fetch(`/api/documents/${encodeURIComponent(docId!)}`, {
+          cache: 'no-store',
+        });
+        if (!res.ok || cancelled) {
+          if (!cancelled && jobState.status === 'failed') {
+            setFailedDocError(t('errors.internal'));
+          }
+          return;
+        }
+        const payload = (await res.json()) as { document?: DocumentView };
+        if (cancelled || !payload.document) {
+          return;
+        }
+
+        if (payload.document.status === 'failed') {
+          setFailedDocError(resolveErrorCodeText(payload.document.errorCode));
+        } else {
+          setFinishedDoc(payload.document);
+          onCompleted(payload.document);
+        }
+      } catch {
+        if (!cancelled && jobState.status === 'failed') {
+          setFailedDocError(t('errors.internal'));
+        }
+      }
+    }
+
+    void refreshAfterJob();
+
+    return () => {
+      cancelled = true;
+    };
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [activeIngest, jobState.status]);
+
+  const resetState = () => {
+    setUrl('');
+    setPublisher('');
+    setModelsText('');
+    setUploadedFile(null);
+    setSubmitting(false);
+    setErrorMessage(null);
+    setActiveIngest(null);
+    setFinishedDoc(null);
+    setFailedDocError(null);
+    notifiedDocIdRef.current = null;
+  };
+
+  const handleClose = () => {
+    resetState();
+    onClose();
+  };
+
+  const readApiError = async (response: Response): Promise<string> => {
+    try {
+      const payload = (await response.json()) as {
+        error?: { message?: string };
+      };
+      if (payload.error?.message) {
+        return payload.error.message;
+      }
+    } catch {
+      // Fall back to generic message.
+    }
+    return t('errors.internal');
+  };
+
+  const startIngest = async (body: Record<string, unknown>) => {
+    setErrorMessage(null);
+    setFailedDocError(null);
+    setFinishedDoc(null);
+    setSubmitting(true);
+
+    try {
+      const response = await fetch('/api/documents', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify(body),
+      });
+
+      if (!response.ok) {
+        setErrorMessage(await readApiError(response));
+        setSubmitting(false);
+        return;
+      }
+
+      const result = (await response.json()) as IngestDocumentResult;
+      setSubmitting(false);
+      setActiveIngest(result);
+
+      if (!result.jobId) {
+        setFinishedDoc(result.document);
+        onCompleted(result.document);
+      }
+    } catch {
+      setErrorMessage(t('errors.internal'));
+      setSubmitting(false);
+    }
+  };
+
+  const handleSubmitUpload = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    if (!uploadedFile) {
+      return;
+    }
+    await startIngest({
+      uploadId: uploadedFile.id,
+      publisher: publisher.trim() || null,
+      models: parseModelsCsv(modelsText),
+      projectId: projectId ?? null,
+    });
+  };
+
+  const handleSubmitLink = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    if (url.trim().length === 0) {
+      setErrorMessage(t('errors.invalid_url'));
+      return;
+    }
+    await startIngest({
+      url: url.trim(),
+      publisher: publisher.trim() || null,
+      models: parseModelsCsv(modelsText),
+      projectId: projectId ?? null,
+    });
+  };
+
+  const stageLabel = (() => {
+    if (jobState.status === 'done') {
+      return t('stages.done');
+    }
+    switch (jobState.stage) {
+      case 'downloading':
+        return t('stages.downloading');
+      case 'reading':
+        return t('stages.reading');
+      case 'indexing':
+        return t('stages.indexing');
+      default:
+        return t('stages.queued');
+    }
+  })();
+
+  const isRunningJob =
+    activeIngest !== null &&
+    activeIngest.jobId !== null &&
+    finishedDoc === null &&
+    failedDocError === null;
+
+  const sharedMetaFields = (
+    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
+      <Field label={t('add.publisherLabel')}>
+        <Input
+          type="text"
+          name="publisher"
+          value={publisher}
+          onChange={(event) => setPublisher(event.target.value)}
+          placeholder={t('add.publisherPlaceholder')}
+          maxLength={160}
+        />
+      </Field>
+
+      <Field label={t('add.modelsLabel')} hint={t('add.modelsHint')}>
+        <Input
+          type="text"
+          name="models"
+          value={modelsText}
+          onChange={(event) => setModelsText(event.target.value)}
+          placeholder={t('add.modelsPlaceholder')}
+          maxLength={300}
+        />
+      </Field>
+    </div>
+  );
+
+  return (
+    <Dialog
+      open={open}
+      onClose={handleClose}
+      title={t('add.dialogTitle')}
+      description={t('add.dialogDescription')}
+      size="lg"
+    >
+      <div className="flex flex-col gap-4" data-testid="add-manual-dialog">
+        <Notice tone="info" title={t('add.privacyTitle')}>
+          {t('add.privacyText')}
+        </Notice>
+
+        {errorMessage ? (
+          <Notice tone="danger" live>
+            {errorMessage}
+          </Notice>
+        ) : null}
+
+        {failedDocError ? (
+          <Notice tone="danger" live>
+            {failedDocError}
+          </Notice>
+        ) : null}
+
+        {isRunningJob || (finishedDoc !== null && activeIngest?.jobId !== null) ? (
+          <div data-testid="document-ingest-progress">
+            <StageProgress
+              stage={finishedDoc ? t('stages.done') : stageLabel}
+              value={finishedDoc ? 100 : jobState.progress}
+              detail={finishedDoc ? undefined : t('stages.detail')}
+            />
+          </div>
+        ) : null}
+
+        {finishedDoc ? (
+          <div className="flex flex-col gap-3" data-testid="document-ingest-done">
+            <Notice tone="success" live>
+              {activeIngest?.deduplicated
+                ? t('add.duplicateNotice')
+                : t('add.doneNotice')}
+            </Notice>
+            <div className="flex justify-end">
+              <Button variant="primary" onClick={handleClose}>
+                {t('add.close')}
+              </Button>
+            </div>
+          </div>
+        ) : null}
+
+        {!isRunningJob && !finishedDoc ? (
+          <Tabs
+            label={t('add.tabsLabel')}
+            value={tab}
+            onValueChange={(next) => {
+              if (next === 'upload' || next === 'link') {
+                setTab(next);
+                setErrorMessage(null);
+                setFailedDocError(null);
+              }
+            }}
+            items={[
+              {
+                id: 'upload',
+                label: t('add.uploadTab'),
+                content: (
+                  <form
+                    onSubmit={handleSubmitUpload}
+                    className="flex flex-col gap-4"
+                    noValidate
+                  >
+                    <UploadButton
+                      kinds={['document']}
+                      multiple={false}
+                      disabled={submitting}
+                      onUploaded={(upload) => {
+                        setUploadedFile(upload);
+                        setErrorMessage(null);
+                      }}
+                      onError={(message) => {
+                        setErrorMessage(message);
+                      }}
+                    />
+
+                    {uploadedFile ? (
+                      <p
+                        className="text-sm font-medium text-success"
+                        data-testid="manual-upload-ready"
+                      >
+                        {t('add.uploadedReady', {
+                          name: uploadedFile.originalName,
+                        })}{' '}
+                        (<Tech>{uploadedFile.originalName}</Tech>)
+                      </p>
+                    ) : null}
+
+                    {sharedMetaFields}
+
+                    <div className="flex justify-end">
+                      <Button
+                        type="submit"
+                        variant="action"
+                        loading={submitting}
+                        disabled={!uploadedFile || submitting}
+                        data-testid="submit-upload-manual"
+                      >
+                        <UploadIcon
+                          aria-hidden="true"
+                          className="h-4 w-4 shrink-0"
+                        />
+                        <span>{t('add.submitUpload')}</span>
+                      </Button>
+                    </div>
+                  </form>
+                ),
+              },
+              {
+                id: 'link',
+                label: t('add.linkTab'),
+                content: (
+                  <form
+                    onSubmit={handleSubmitLink}
+                    className="flex flex-col gap-4"
+                    noValidate
+                  >
+                    <Field
+                      label={t('add.urlLabel')}
+                      hint={t('add.urlHint')}
+                      required
+                    >
+                      <Input
+                        type="url"
+                        name="url"
+                        dir="ltr"
+                        value={url}
+                        onChange={(event) => setUrl(event.target.value)}
+                        placeholder={t('add.urlPlaceholder')}
+                        maxLength={2048}
+                      />
+                    </Field>
+
+                    {sharedMetaFields}
+
+                    <div className="flex justify-end">
+                      <Button
+                        type="submit"
+                        variant="action"
+                        loading={submitting}
+                        disabled={url.trim().length === 0 || submitting}
+                        data-testid="submit-link-manual"
+                      >
+                        <Globe
+                          aria-hidden="true"
+                          className="h-4 w-4 shrink-0"
+                        />
+                        <span>{t('add.submitLink')}</span>
+                      </Button>
+                    </div>
+                  </form>
+                ),
+              },
+            ]}
+          />
+        ) : null}
+      </div>
+    </Dialog>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx b/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx
new file mode 100644
index 0000000..7989575
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/DocumentCard.tsx
@@ -0,0 +1,260 @@
+'use client';
+
+import { useState } from 'react';
+import { ExternalLink, Trash2, Unlink } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  CardContent,
+  Notice,
+  Tech,
+  TrustBadge,
+  type BadgeTone,
+} from '@/components/ui';
+import {
+  documentSourceToTrustLevel,
+  MAX_DOCUMENT_PAGES,
+  MAX_DOCUMENTS_FREE_PLAN,
+  type DocumentStatus,
+  type DocumentView,
+} from '../types';
+import { DocumentLink } from './DocumentLink';
+
+const STATUS_TONES: Record<DocumentStatus, BadgeTone> = {
+  pending: 'neutral',
+  processing: 'info',
+  ready: 'success',
+  failed: 'danger',
+};
+
+export type DocumentCardProps = {
+  document: DocumentView;
+  onOpen: (documentId: string, page: number) => void;
+  onUpdated?: (doc: DocumentView) => void;
+  onUnlink?: (documentId: string) => Promise<void> | void;
+  onDeleteRequest?: (doc: DocumentView) => void;
+};
+
+export function DocumentCard({
+  document,
+  onOpen,
+  onUpdated,
+  onUnlink,
+  onDeleteRequest,
+}: DocumentCardProps) {
+  const t = useTranslations('documents');
+  const [busySuggestion, setBusySuggestion] = useState(false);
+  const [unlinking, setUnlinking] = useState(false);
+
+  const handleSuggestion = async (
+    action: 'acceptSuggestion' | 'dismissSuggestion',
+  ) => {
+    setBusySuggestion(true);
+    try {
+      const response = await fetch(
+        `/api/documents/${encodeURIComponent(document.id)}`,
+        {
+          method: 'PATCH',
+          headers: { 'Content-Type': 'application/json' },
+          body: JSON.stringify({ [action]: true }),
+        },
+      );
+      if (response.ok) {
+        const payload = (await response.json()) as { document?: DocumentView };
+        if (payload.document) {
+          onUpdated?.(payload.document);
+        }
+      }
+    } finally {
+      setBusySuggestion(false);
+    }
+  };
+
+  const handleUnlink = async () => {
+    if (!onUnlink) {
+      return;
+    }
+    setUnlinking(true);
+    try {
+      await onUnlink(document.id);
+    } finally {
+      setUnlinking(false);
+    }
+  };
+
+  return (
+    <Card
+      as="article"
+      padding="md"
+      className="flex flex-col gap-3"
+      data-testid="document-card"
+      data-document-id={document.id}
+    >
+      <div className="flex flex-wrap items-start justify-between gap-3">
+        <div className="min-w-0 flex-1">
+          <div className="flex flex-wrap items-center gap-2">
+            <Badge tone={STATUS_TONES[document.status]}>
+              {t(`status.${document.status}`)}
+            </Badge>
+            <TrustBadge
+              level={documentSourceToTrustLevel(document.sourceType)}
+            />
+            {document.pages > 0 ? (
+              <span className="text-xs text-muted">
+                <Tech>{t('card.pages', { count: document.pages })}</Tech>
+              </span>
+            ) : null}
+          </div>
+
+          <h3 className="mt-2 break-words text-base font-semibold text-ink">
+            {document.title}
+          </h3>
+
+          {document.publisher ? (
+            <p className="mt-0.5 text-sm text-muted">
+              {t('card.publisherLabel', { publisher: document.publisher })}
+            </p>
+          ) : null}
+
+          {document.models.length > 0 ? (
+            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted">
+              <span>{t('card.modelsLabel')}</span>
+              {document.models.map((model) => (
+                <span
+                  key={model}
+                  className="rounded-control border border-line bg-page px-2 py-0.5 text-ink"
+                >
+                  <Tech mono>{model}</Tech>
+                </span>
+              ))}
+            </div>
+          ) : null}
+        </div>
+
+        <div className="flex flex-wrap items-center gap-2">
+          {document.status === 'ready' ? (
+            <DocumentLink
+              documentId={document.id}
+              title={t('card.openDocument')}
+              page={1}
+              document={document}
+              onOpen={onOpen}
+              data-testid="document-card-open"
+            />
+          ) : null}
+
+          {document.sourceUrl ? (
+            <a
+              href={document.sourceUrl}
+              target="_blank"
+              rel="noopener noreferrer"
+              className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
+            >
+              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>{t('card.openOriginal')}</span>
+            </a>
+          ) : null}
+
+          {onUnlink ? (
+            <Button
+              variant="quiet"
+              loading={unlinking}
+              onClick={() => void handleUnlink()}
+            >
+              <Unlink aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>
+                {unlinking ? t('section.unlinking') : t('section.unlinkButton')}
+              </span>
+            </Button>
+          ) : null}
+
+          {onDeleteRequest ? (
+            <Button
+              variant="danger"
+              onClick={() => onDeleteRequest(document)}
+              data-testid="document-card-delete"
+            >
+              <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>{t('saved.deleteButton')}</span>
+            </Button>
+          ) : null}
+        </div>
+      </div>
+
+      {document.status === 'failed' && document.errorCode ? (
+        <Notice tone="danger">
+          {document.errorCode === 'too_many_pages'
+            ? t('errors.too_many_pages', { maxPages: MAX_DOCUMENT_PAGES })
+            : document.errorCode === 'document_limit_reached'
+              ? t('errors.document_limit_reached', {
+                  maxDocuments: MAX_DOCUMENTS_FREE_PLAN,
+                })
+              : t.has(`errors.${document.errorCode}`)
+                ? t(`errors.${document.errorCode as 'internal'}`)
+                : t('errors.internal')}
+        </Notice>
+      ) : null}
+
+      {document.unreadablePages.length > 0 ? (
+        <Notice tone="warning">
+          {t('card.unreadableWarning', {
+            pages: document.unreadablePages.join(', '),
+          })}
+        </Notice>
+      ) : null}
+
+      {document.suggestedMeta ? (
+        <CardContent className="mt-1 rounded-control border border-line bg-page p-3">
+          <p className="text-xs font-semibold text-ink">
+            {t('card.suggestedTitle')}
+          </p>
+          <p className="mt-0.5 text-xs text-muted">{t('card.suggestedHint')}</p>
+          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink">
+            {document.suggestedMeta.title ? (
+              <span>
+                {t('card.suggestedTitleField', {
+                  value: document.suggestedMeta.title,
+                })}
+              </span>
+            ) : null}
+            {document.suggestedMeta.publisher ? (
+              <span>
+                {t('card.suggestedPublisherField', {
+                  value: document.suggestedMeta.publisher,
+                })}
+              </span>
+            ) : null}
+            {document.suggestedMeta.models.length > 0 ? (
+              <span className="inline-flex flex-wrap items-center gap-1">
+                <span>{t('card.suggestedModelsField')}</span>
+                {document.suggestedMeta.models.map((m) => (
+                  <Tech key={m} mono>
+                    {m}
+                  </Tech>
+                ))}
+              </span>
+            ) : null}
+          </div>
+          <div className="mt-2.5 flex flex-wrap gap-2">
+            <Button
+              variant="secondary"
+              loading={busySuggestion}
+              onClick={() => void handleSuggestion('acceptSuggestion')}
+            >
+              {t('card.acceptSuggestion')}
+            </Button>
+            <Button
+              variant="quiet"
+              disabled={busySuggestion}
+              onClick={() => void handleSuggestion('dismissSuggestion')}
+            >
+              {t('card.dismissSuggestion')}
+            </Button>
+          </div>
+        </CardContent>
+      ) : null}
+    </Card>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx b/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx
new file mode 100644
index 0000000..d2d244d
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx
@@ -0,0 +1,84 @@
+'use client';
+
+import { useState } from 'react';
+import { FileText } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Tech } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import type { DocumentView } from '../types';
+import { DocumentViewerDialog } from './DocumentViewerDialog';
+
+export type DocumentLinkProps = {
+  documentId: string;
+  title: string;
+  page?: number;
+  pageTo?: number;
+  document?: DocumentView | null;
+  onOpen?: (documentId: string, page: number) => void;
+  className?: string;
+  'data-testid'?: string;
+};
+
+export function DocumentLink({
+  documentId,
+  title,
+  page = 1,
+  pageTo,
+  document = null,
+  onOpen,
+  className,
+  'data-testid': dataTestId,
+}: DocumentLinkProps) {
+  const t = useTranslations('documents');
+  const [viewerOpen, setViewerOpen] = useState(false);
+
+  const normalizedPage = Math.max(1, Math.floor(page));
+  const showRange =
+    typeof pageTo === 'number' &&
+    Number.isInteger(pageTo) &&
+    pageTo > normalizedPage;
+
+  const pageLabel = showRange
+    ? t('card.openPageRange', { from: normalizedPage, to: pageTo })
+    : t('card.openAtPage', { page: normalizedPage });
+
+  const handleClick = () => {
+    if (onOpen) {
+      onOpen(documentId, normalizedPage);
+    } else {
+      setViewerOpen(true);
+    }
+  };
+
+  return (
+    <>
+      <button
+        type="button"
+        onClick={handleClick}
+        data-testid={dataTestId ?? 'document-link'}
+        data-document-id={documentId}
+        data-page={String(normalizedPage)}
+        className={cn(
+          'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-start text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft',
+          className,
+        )}
+      >
+        <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
+        <span className="min-w-0 truncate">{title}</span>
+        <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
+          <Tech>{pageLabel}</Tech>
+        </span>
+      </button>
+
+      {!onOpen ? (
+        <DocumentViewerDialog
+          open={viewerOpen}
+          onClose={() => setViewerOpen(false)}
+          documentId={documentId}
+          initialPage={normalizedPage}
+          initialDocument={document}
+        />
+      ) : null}
+    </>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx b/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx
new file mode 100644
index 0000000..0784f4b
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx
@@ -0,0 +1,173 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Search } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  CardContent,
+  Input,
+  Notice,
+  TrustBadge,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import {
+  documentSourceToTrustLevel,
+  quote,
+  type Passage,
+} from '../types';
+import { DocumentLink } from './DocumentLink';
+
+export type DocumentSearchPanelProps = {
+  locale: LocaleCode;
+  projectId?: string;
+  onOpenPassage?: (documentId: string, page: number) => void;
+};
+
+export function DocumentSearchPanel({
+  locale,
+  projectId,
+  onOpenPassage,
+}: DocumentSearchPanelProps) {
+  const t = useTranslations('documents');
+
+  const [query, setQuery] = useState('');
+  const [searching, setSearching] = useState(false);
+  const [searchedQuery, setSearchedQuery] = useState<string | null>(null);
+  const [passages, setPassages] = useState<Passage[]>([]);
+  const [error, setError] = useState<string | null>(null);
+
+  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    const trimmed = query.trim();
+    if (trimmed.length === 0) {
+      return;
+    }
+
+    setSearching(true);
+    setError(null);
+
+    try {
+      const response = await fetch('/api/documents/search', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          query: trimmed,
+          projectId: projectId ?? undefined,
+          limit: 12,
+        }),
+      });
+
+      if (!response.ok) {
+        setError(t('search.error'));
+        setSearching(false);
+        return;
+      }
+
+      const payload = (await response.json()) as { passages?: Passage[] };
+      setPassages(payload.passages ?? []);
+      setSearchedQuery(trimmed);
+      setSearching(false);
+    } catch {
+      setError(t('search.error'));
+      setSearching(false);
+    }
+  };
+
+  return (
+    <div
+      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4"
+      data-testid="document-search-panel"
+    >
+      <form
+        onSubmit={handleSubmit}
+        className="flex flex-col gap-3 sm:flex-row sm:items-center"
+        role="search"
+      >
+        <div className="min-w-0 flex-1">
+          <Input
+            type="search"
+            name="manualQuery"
+            value={query}
+            onChange={(event) => setQuery(event.target.value)}
+            placeholder={t('search.placeholder')}
+            aria-label={t('search.label')}
+            maxLength={500}
+            data-testid="document-search-input"
+          />
+        </div>
+        <Button
+          type="submit"
+          variant="primary"
+          loading={searching}
+          disabled={query.trim().length === 0 || searching}
+          data-testid="document-search-submit"
+        >
+          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{searching ? t('search.searching') : t('search.button')}</span>
+        </Button>
+      </form>
+
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+
+      {searchedQuery === null ? (
+        <p className="text-sm text-muted">{t('search.emptyPrompt')}</p>
+      ) : passages.length === 0 ? (
+        <p className="text-sm text-muted" data-testid="document-search-empty">
+          {t('search.noResults')}
+        </p>
+      ) : (
+        <div className="flex flex-col gap-3" data-testid="document-search-results">
+          <p className="text-xs font-medium text-muted">
+            {t('search.resultsCount', { count: passages.length })}
+          </p>
+
+          <ul className="flex flex-col gap-3">
+            {passages.map((passage, idx) => (
+              <li
+                key={`${passage.documentId}-${passage.pageFrom}-${idx}`}
+                data-testid="document-search-passage"
+              >
+                <Card padding="sm" className="bg-page">
+                  <div className="flex flex-wrap items-center justify-between gap-2">
+                    <TrustBadge
+                      level={documentSourceToTrustLevel(passage.sourceType)}
+                    />
+                    <DocumentLink
+                      documentId={passage.documentId}
+                      title={passage.title}
+                      page={passage.pageFrom}
+                      pageTo={passage.pageTo}
+                      onOpen={onOpenPassage}
+                      data-testid="passage-page-link"
+                    />
+                  </div>
+
+                  {passage.section ? (
+                    <p className="mt-2 text-xs font-semibold text-primary">
+                      {t('search.sectionLabel', { section: passage.section })}
+                    </p>
+                  ) : null}
+
+                  <CardContent className="mt-2">
+                    <p className="max-w-[68ch] text-sm text-ink">
+                      {quote(passage.text)}
+                    </p>
+                  </CardContent>
+                </Card>
+              </li>
+            ))}
+          </ul>
+        </div>
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx b/projects/sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx
new file mode 100644
index 0000000..d7592d1
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx
@@ -0,0 +1,357 @@
+'use client';
+
+import { useEffect, useState } from 'react';
+import {
+  ChevronLeft,
+  ChevronRight,
+  ExternalLink,
+  FileText,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Dialog,
+  Notice,
+  Tech,
+  TrustBadge,
+} from '@/components/ui';
+import {
+  documentSourceToTrustLevel,
+  getDocumentFileUrl,
+  type DocumentDetailView,
+  type DocumentView,
+} from '../types';
+
+export type DocumentViewerDialogProps = {
+  open: boolean;
+  onClose: () => void;
+  documentId: string | null;
+  initialPage?: number;
+  initialDocument?: DocumentView | null;
+  onDocumentUpdated?: (doc: DocumentView) => void;
+};
+
+export function DocumentViewerDialog({
+  open,
+  onClose,
+  documentId,
+  initialPage = 1,
+  initialDocument = null,
+  onDocumentUpdated,
+}: DocumentViewerDialogProps) {
+  const t = useTranslations('documents');
+
+  const [detail, setDetail] = useState<DocumentDetailView | null>(null);
+  const [loadedKey, setLoadedKey] = useState<string | null>(null);
+  const [page, setPage] = useState<number>(Math.max(1, initialPage));
+  const [applyingSuggestion, setApplyingSuggestion] = useState(false);
+
+  const activeDoc: DocumentView | null =
+    detail && detail.id === documentId
+      ? detail
+      : initialDocument && initialDocument.id === documentId
+        ? initialDocument
+        : null;
+
+  const isPdf =
+    activeDoc?.mime === 'application/pdf' ||
+    (activeDoc?.mime === null && Boolean(activeDoc?.uploadId));
+
+  const requestKey = open && documentId ? `${documentId}:${initialPage}` : null;
+  const loadingDetail = requestKey !== null && loadedKey !== requestKey;
+
+  useEffect(() => {
+    if (!open || !documentId) {
+      return;
+    }
+
+    let cancelled = false;
+    const targetPage = Math.max(1, initialPage);
+
+    async function load() {
+      try {
+        const res = await fetch(
+          `/api/documents/${encodeURIComponent(documentId!)}`,
+          { cache: 'no-store' },
+        );
+        if (!res.ok || cancelled) {
+          if (!cancelled) {
+            setLoadedKey(`${documentId}:${initialPage}`);
+          }
+          return;
+        }
+        const payload = (await res.json()) as {
+          document?: DocumentDetailView;
+        };
+        if (!cancelled) {
+          if (payload.document) {
+            setDetail(payload.document);
+            setPage(
+              payload.document.pages > 0
+                ? Math.min(targetPage, payload.document.pages)
+                : targetPage,
+            );
+          }
+          setLoadedKey(`${documentId}:${initialPage}`);
+        }
+      } catch {
+        if (!cancelled) {
+          setLoadedKey(`${documentId}:${initialPage}`);
+        }
+      }
+    }
+
+    void load();
+
+    return () => {
+      cancelled = true;
+    };
+  }, [open, documentId, initialPage]);
+
+  const totalPages = activeDoc?.pages ?? 0;
+  const displayedPage =
+    loadedKey === requestKey ? page : Math.max(1, initialPage);
+  const effectivePage =
+    totalPages > 0
+      ? Math.max(1, Math.min(displayedPage, totalPages))
+      : Math.max(1, displayedPage);
+  const pdfSrc =
+    documentId && isPdf
+      ? getDocumentFileUrl(documentId, effectivePage)
+      : null;
+
+  const handleSuggestionAction = async (
+    action: 'acceptSuggestion' | 'dismissSuggestion',
+  ) => {
+    if (!documentId) {
+      return;
+    }
+    setApplyingSuggestion(true);
+    try {
+      const res = await fetch(
+        `/api/documents/${encodeURIComponent(documentId)}`,
+        {
+          method: 'PATCH',
+          headers: { 'Content-Type': 'application/json' },
+          body: JSON.stringify({ [action]: true }),
+        },
+      );
+      if (res.ok) {
+        const payload = (await res.json()) as { document?: DocumentView };
+        if (payload.document) {
+          setDetail((prev) =>
+            prev
+              ? { ...prev, ...payload.document }
+              : { ...payload.document!, extractedText: null },
+          );
+          onDocumentUpdated?.(payload.document);
+        }
+      }
+    } finally {
+      setApplyingSuggestion(false);
+    }
+  };
+
+  return (
+    <Dialog
+      open={open}
+      onClose={onClose}
+      title={activeDoc?.title ?? t('viewer.dialogTitle')}
+      size="lg"
+      className="max-w-4xl"
+    >
+      <div
+        className="flex flex-col gap-4"
+        data-testid="document-viewer"
+        data-document-id={documentId ?? ''}
+        data-viewer-page={String(effectivePage)}
+      >
+        {activeDoc ? (
+          <div className="flex flex-wrap items-center justify-between gap-2">
+            <div className="flex flex-wrap items-center gap-2">
+              <TrustBadge
+                level={documentSourceToTrustLevel(activeDoc.sourceType)}
+              />
+              {activeDoc.publisher ? (
+                <span className="text-sm text-muted">
+                  {t('card.publisherLabel', { publisher: activeDoc.publisher })}
+                </span>
+              ) : null}
+            </div>
+
+            <div className="flex flex-wrap items-center gap-2">
+              {pdfSrc ? (
+                <a
+                  href={pdfSrc}
+                  target="_blank"
+                  rel="noopener noreferrer"
+                  className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
+                >
+                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
+                  <span>{t('viewer.openInNewTab')}</span>
+                </a>
+              ) : null}
+
+              {activeDoc.sourceUrl ? (
+                <a
+                  href={activeDoc.sourceUrl}
+                  target="_blank"
+                  rel="noopener noreferrer"
+                  data-testid="viewer-open-original"
+                  className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
+                >
+                  <ExternalLink
+                    aria-hidden="true"
+                    className="h-4 w-4 shrink-0"
+                  />
+                  <span>{t('viewer.openOriginal')}</span>
+                </a>
+              ) : null}
+            </div>
+          </div>
+        ) : null}
+
+        {activeDoc && activeDoc.unreadablePages.length > 0 ? (
+          <Notice tone="warning">
+            {t('card.unreadableWarning', {
+              pages: activeDoc.unreadablePages.join(', '),
+            })}
+          </Notice>
+        ) : null}
+
+        {activeDoc?.suggestedMeta ? (
+          <div className="rounded-card border border-line bg-page p-4">
+            <p className="text-sm font-semibold text-ink">
+              {t('card.suggestedTitle')}
+            </p>
+            <p className="mt-1 text-xs text-muted">{t('card.suggestedHint')}</p>
+            <div className="mt-2 flex flex-col gap-1 text-sm text-ink">
+              {activeDoc.suggestedMeta.title ? (
+                <p>
+                  {t('card.suggestedTitleField', {
+                    value: activeDoc.suggestedMeta.title,
+                  })}
+                </p>
+              ) : null}
+              {activeDoc.suggestedMeta.publisher ? (
+                <p>
+                  {t('card.suggestedPublisherField', {
+                    value: activeDoc.suggestedMeta.publisher,
+                  })}
+                </p>
+              ) : null}
+              {activeDoc.suggestedMeta.language ? (
+                <p>
+                  {t('card.suggestedLanguageField', {
+                    value: activeDoc.suggestedMeta.language,
+                  })}
+                </p>
+              ) : null}
+              {activeDoc.suggestedMeta.models.length > 0 ? (
+                <p className="flex flex-wrap items-center gap-1.5">
+                  <span>{t('card.suggestedModelsField')}</span>
+                  {activeDoc.suggestedMeta.models.map((model) => (
+                    <span
+                      key={model}
+                      className="rounded-control border border-line bg-card px-2 py-0.5 text-xs"
+                    >
+                      <Tech mono>{model}</Tech>
+                    </span>
+                  ))}
+                </p>
+              ) : null}
+            </div>
+            <div className="mt-3 flex flex-wrap gap-2">
+              <Button
+                variant="primary"
+                loading={applyingSuggestion}
+                onClick={() => void handleSuggestionAction('acceptSuggestion')}
+              >
+                {t('card.acceptSuggestion')}
+              </Button>
+              <Button
+                variant="secondary"
+                disabled={applyingSuggestion}
+                onClick={() => void handleSuggestionAction('dismissSuggestion')}
+              >
+                {t('card.dismissSuggestion')}
+              </Button>
+            </div>
+          </div>
+        ) : null}
+
+        {isPdf && pdfSrc ? (
+          <div className="flex flex-col gap-3">
+            {totalPages > 1 ? (
+              <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page px-3 py-2">
+                <Button
+                  variant="secondary"
+                  disabled={effectivePage <= 1}
+                  onClick={() => setPage((p) => Math.max(1, p - 1))}
+                >
+                  <ChevronLeft
+                    aria-hidden="true"
+                    className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+                  />
+                  <span>{t('viewer.previousPage')}</span>
+                </Button>
+
+                <span
+                  className="text-sm font-medium text-ink"
+                  data-testid="viewer-page-indicator"
+                >
+                  {t('viewer.pageIndicator', {
+                    page: effectivePage,
+                    total: totalPages,
+                  })}
+                </span>
+
+                <Button
+                  variant="secondary"
+                  disabled={effectivePage >= totalPages}
+                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
+                >
+                  <span>{t('viewer.nextPage')}</span>
+                  <ChevronRight
+                    aria-hidden="true"
+                    className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+                  />
+                </Button>
+              </div>
+            ) : null}
+
+            <iframe
+              key={pdfSrc}
+              src={pdfSrc}
+              title={t('viewer.iframeTitle', {
+                title: activeDoc?.title ?? t('viewer.dialogTitle'),
+              })}
+              data-testid="document-pdf-frame"
+              className="h-[60dvh] min-h-[360px] w-full rounded-control border border-line bg-page"
+            />
+          </div>
+        ) : (
+          <div className="flex flex-col gap-2">
+            <h3 className="text-sm font-semibold text-ink">
+              {t('viewer.webCopyHeading')}
+            </h3>
+            {loadingDetail ? (
+              <p className="text-sm text-muted">{t('viewer.loadingText')}</p>
+            ) : detail?.extractedText ? (
+              <div
+                data-testid="document-extracted-text"
+                className="max-h-[55dvh] overflow-y-auto rounded-control border border-line bg-page p-4"
+              >
+                <p className="max-w-[68ch] whitespace-pre-line text-sm text-ink">
+                  {detail.extractedText}
+                </p>
+              </div>
+            ) : (
+              <p className="text-sm text-muted">{t('viewer.noText')}</p>
+            )}
+          </div>
+        )}
+      </div>
+    </Dialog>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx b/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx
new file mode 100644
index 0000000..4cf89a3
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/ProjectDocumentsClient.tsx
@@ -0,0 +1,232 @@
+'use client';
+
+import { useState } from 'react';
+import { BookOpen, Link2, Plus } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  EmptyState,
+  Field,
+  Section,
+  Select,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import type { DocumentView } from '../types';
+import { AddManualDialog } from './AddManualDialog';
+import { DocumentCard } from './DocumentCard';
+import { DocumentSearchPanel } from './DocumentSearchPanel';
+import { DocumentViewerDialog } from './DocumentViewerDialog';
+
+export type ProjectDocumentsClientProps = {
+  projectId: string;
+  locale: LocaleCode;
+  initialDocuments: DocumentView[];
+  availableLibraryDocuments: DocumentView[];
+};
+
+export function ProjectDocumentsClient({
+  projectId,
+  locale,
+  initialDocuments,
+  availableLibraryDocuments,
+}: ProjectDocumentsClientProps) {
+  const t = useTranslations('documents');
+
+  const [docs, setDocs] = useState<DocumentView[]>(initialDocuments);
+  const [libraryDocs, setLibraryDocs] = useState<DocumentView[]>(
+    availableLibraryDocuments,
+  );
+  const [selectedLinkId, setSelectedLinkId] = useState('');
+  const [linking, setLinking] = useState(false);
+
+  const [addOpen, setAddOpen] = useState(false);
+  const [viewerState, setViewerState] = useState<{
+    open: boolean;
+    documentId: string | null;
+    page: number;
+  }>({ open: false, documentId: null, page: 1 });
+
+  const linkedIds = new Set(docs.map((d) => d.id));
+  const linkableDocs = libraryDocs.filter(
+    (d) => !linkedIds.has(d.id) && d.status === 'ready',
+  );
+
+  const handleOpenViewer = (documentId: string, page: number) => {
+    setViewerState({ open: true, documentId, page });
+  };
+
+  const handleDocumentAddedOrUpdated = (updated: DocumentView) => {
+    setDocs((prev) => {
+      const exists = prev.some((d) => d.id === updated.id);
+      if (exists) {
+        return prev.map((d) => (d.id === updated.id ? updated : d));
+      }
+      return [updated, ...prev];
+    });
+    setLibraryDocs((prev) => {
+      const exists = prev.some((d) => d.id === updated.id);
+      if (exists) {
+        return prev.map((d) => (d.id === updated.id ? updated : d));
+      }
+      return [updated, ...prev];
+    });
+  };
+
+  const handleLinkExisting = async () => {
+    if (!selectedLinkId) {
+      return;
+    }
+    setLinking(true);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/documents`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({ documentId: selectedLinkId }),
+        },
+      );
+      if (response.ok) {
+        const payload = (await response.json()) as {
+          documents?: DocumentView[];
+        };
+        if (payload.documents) {
+          setDocs(payload.documents);
+        }
+        setSelectedLinkId('');
+      }
+    } finally {
+      setLinking(false);
+    }
+  };
+
+  const handleUnlink = async (documentId: string) => {
+    const response = await fetch(
+      `/api/projects/${encodeURIComponent(projectId)}/documents?documentId=${encodeURIComponent(documentId)}`,
+      {
+        method: 'DELETE',
+        headers: { 'x-locale': locale },
+      },
+    );
+    if (response.ok) {
+      const payload = (await response.json()) as {
+        documents?: DocumentView[];
+      };
+      if (payload.documents) {
+        setDocs(payload.documents);
+      } else {
+        setDocs((prev) => prev.filter((d) => d.id !== documentId));
+      }
+    }
+  };
+
+  const activeViewerDoc =
+    docs.find((d) => d.id === viewerState.documentId) ?? null;
+
+  const hasReadyDocs = docs.some((d) => d.status === 'ready');
+
+  return (
+    <Section
+      id="project-manuals"
+      title={t('section.title')}
+      description={t('section.description')}
+      action={
+        <Button
+          variant="primary"
+          onClick={() => setAddOpen(true)}
+          data-testid="project-add-manual"
+        >
+          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('section.addManual')}</span>
+        </Button>
+      }
+    >
+      <div className="flex flex-col gap-5" data-testid="project-manuals-section">
+        {docs.length > 0 ? (
+          <ul className="flex flex-col gap-3" data-testid="project-manuals-list">
+            {docs.map((doc) => (
+              <li key={doc.id}>
+                <DocumentCard
+                  document={doc}
+                  onOpen={handleOpenViewer}
+                  onUpdated={handleDocumentAddedOrUpdated}
+                  onUnlink={handleUnlink}
+                />
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <EmptyState
+            icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
+            title={t('section.emptyTitle')}
+            text={t('section.emptyText')}
+            action={
+              <Button variant="primary" onClick={() => setAddOpen(true)}>
+                <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{t('section.addManual')}</span>
+              </Button>
+            }
+          />
+        )}
+
+        {linkableDocs.length > 0 ? (
+          <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 sm:flex-row sm:items-end">
+            <div className="min-w-0 flex-1">
+              <Field label={t('section.linkExistingLabel')}>
+                <Select
+                  name="linkDocumentId"
+                  value={selectedLinkId}
+                  onChange={(event) => setSelectedLinkId(event.target.value)}
+                  placeholder={t('section.linkExistingPlaceholder')}
+                  options={linkableDocs.map((doc) => ({
+                    value: doc.id,
+                    label: doc.title,
+                  }))}
+                />
+              </Field>
+            </div>
+            <Button
+              variant="secondary"
+              loading={linking}
+              disabled={!selectedLinkId || linking}
+              onClick={() => void handleLinkExisting()}
+            >
+              <Link2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>{t('section.linkButton')}</span>
+            </Button>
+          </div>
+        ) : null}
+
+        {hasReadyDocs ? (
+          <DocumentSearchPanel
+            locale={locale}
+            projectId={projectId}
+            onOpenPassage={handleOpenViewer}
+          />
+        ) : null}
+      </div>
+
+      <AddManualDialog
+        open={addOpen}
+        onClose={() => setAddOpen(false)}
+        locale={locale}
+        projectId={projectId}
+        onCompleted={handleDocumentAddedOrUpdated}
+      />
+
+      <DocumentViewerDialog
+        open={viewerState.open}
+        onClose={() =>
+          setViewerState((prev) => ({ ...prev, open: false }))
+        }
+        documentId={viewerState.documentId}
+        initialPage={viewerState.page}
+        initialDocument={activeViewerDoc}
+        onDocumentUpdated={handleDocumentAddedOrUpdated}
+      />
+    </Section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx b/projects/sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx
new file mode 100644
index 0000000..2317138
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx
@@ -0,0 +1,205 @@
+'use client';
+
+import { useState } from 'react';
+import { Bookmark, BookOpen, Plus } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  ConfirmDialog,
+  EmptyState,
+  PageHeader,
+  Tabs,
+  useToast,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import type { DocumentView } from '../types';
+import { AddManualDialog } from './AddManualDialog';
+import { DocumentCard } from './DocumentCard';
+import { DocumentSearchPanel } from './DocumentSearchPanel';
+import { DocumentViewerDialog } from './DocumentViewerDialog';
+
+export type SavedDocumentsClientProps = {
+  locale: LocaleCode;
+  initialDocuments: DocumentView[];
+};
+
+export function SavedDocumentsClient({
+  locale,
+  initialDocuments,
+}: SavedDocumentsClientProps) {
+  const t = useTranslations('documents');
+  const { toast } = useToast();
+
+  const [docs, setDocs] = useState<DocumentView[]>(initialDocuments);
+  const [addOpen, setAddOpen] = useState(false);
+  const [deleteTarget, setDeleteTarget] = useState<DocumentView | null>(null);
+  const [deleting, setDeleting] = useState(false);
+
+  const [viewerState, setViewerState] = useState<{
+    open: boolean;
+    documentId: string | null;
+    page: number;
+  }>({ open: false, documentId: null, page: 1 });
+
+  const handleOpenViewer = (documentId: string, page: number) => {
+    setViewerState({ open: true, documentId, page });
+  };
+
+  const handleAddedOrUpdated = (doc: DocumentView) => {
+    setDocs((prev) => {
+      const exists = prev.some((d) => d.id === doc.id);
+      if (exists) {
+        return prev.map((d) => (d.id === doc.id ? doc : d));
+      }
+      return [doc, ...prev];
+    });
+  };
+
+  const handleConfirmDelete = async () => {
+    if (!deleteTarget) {
+      return;
+    }
+    setDeleting(true);
+    try {
+      const response = await fetch(
+        `/api/documents/${encodeURIComponent(deleteTarget.id)}`,
+        {
+          method: 'DELETE',
+          headers: { 'x-locale': locale },
+        },
+      );
+      if (response.ok) {
+        setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
+        setDeleteTarget(null);
+        toast({
+          tone: 'success',
+          title: t('saved.deletedToast'),
+        });
+      }
+    } finally {
+      setDeleting(false);
+    }
+  };
+
+  const activeViewerDoc =
+    docs.find((d) => d.id === viewerState.documentId) ?? null;
+
+  const hasReadyDocs = docs.some((d) => d.status === 'ready');
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="saved-page">
+      <PageHeader
+        eyebrow={t('saved.eyebrow')}
+        title={t('saved.title')}
+        description={t('saved.description')}
+        action={
+          <Button
+            variant="action"
+            onClick={() => setAddOpen(true)}
+            data-testid="saved-add-manual"
+          >
+            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('section.addManual')}</span>
+          </Button>
+        }
+      />
+
+      <Tabs
+        label={t('saved.tabsLabel')}
+        defaultValue="manuals"
+        items={[
+          {
+            id: 'manuals',
+            label: t('saved.manualsTab'),
+            content: (
+              <div className="flex flex-col gap-6">
+                {hasReadyDocs ? (
+                  <DocumentSearchPanel
+                    locale={locale}
+                    onOpenPassage={handleOpenViewer}
+                  />
+                ) : null}
+
+                {docs.length > 0 ? (
+                  <ul
+                    className="flex flex-col gap-3"
+                    data-testid="saved-manuals-list"
+                  >
+                    {docs.map((doc) => (
+                      <li key={doc.id}>
+                        <DocumentCard
+                          document={doc}
+                          onOpen={handleOpenViewer}
+                          onUpdated={handleAddedOrUpdated}
+                          onDeleteRequest={setDeleteTarget}
+                        />
+                      </li>
+                    ))}
+                  </ul>
+                ) : (
+                  <EmptyState
+                    icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
+                    title={t('saved.emptyTitle')}
+                    text={t('saved.emptyText')}
+                    action={
+                      <Button
+                        variant="action"
+                        onClick={() => setAddOpen(true)}
+                      >
+                        <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+                        <span>{t('section.addManual')}</span>
+                      </Button>
+                    }
+                  />
+                )}
+              </div>
+            ),
+          },
+          {
+            id: 'guides',
+            label: t('saved.guidesTab'),
+            content: (
+              <EmptyState
+                icon={<Bookmark aria-hidden="true" className="h-6 w-6" />}
+                title={t('saved.guidesEmptyTitle')}
+                text={t('saved.guidesEmptyText')}
+              />
+            ),
+          },
+        ]}
+      />
+
+      <AddManualDialog
+        open={addOpen}
+        onClose={() => setAddOpen(false)}
+        locale={locale}
+        onCompleted={handleAddedOrUpdated}
+      />
+
+      <DocumentViewerDialog
+        open={viewerState.open}
+        onClose={() =>
+          setViewerState((prev) => ({ ...prev, open: false }))
+        }
+        documentId={viewerState.documentId}
+        initialPage={viewerState.page}
+        initialDocument={activeViewerDoc}
+        onDocumentUpdated={handleAddedOrUpdated}
+      />
+
+      <ConfirmDialog
+        open={deleteTarget !== null}
+        onClose={() => {
+          if (!deleting) {
+            setDeleteTarget(null);
+          }
+        }}
+        onConfirm={handleConfirmDelete}
+        title={t('saved.deleteTitle')}
+        description={t('saved.deleteDescription')}
+        confirmLabel={t('saved.deleteButton')}
+        loading={deleting}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/documents/extract.ts b/projects/sanad/product/src/modules/documents/extract.ts
new file mode 100644
index 0000000..4c4a56d
--- /dev/null
+++ b/projects/sanad/product/src/modules/documents/extract.ts
@@ -0,0 +1,423 @@
+import 'server-only';
+import { parse, type HTMLElement, type Node } from 'node-html-parser';
+import { extractText, getDocumentProxy } from 'unpdf';
+import { z } from 'zod';
+import { AppError, isAppError } from '@/lib/errors';
+import { aiStatus, getAi, type Ai } from '@/server/ai';
+import {
+  buildDocumentOcrSystemPrompt,
+  buildDocumentOcrUserPrompt,
+} from './prompts';
+import { MAX_DOCUMENT_BYTES, MAX_DOCUMENT_PAGES } from './types';
+
+export const MIN_EXTRACTED_PAGE_CHARS = 40;
+export const OCR_BATCH_SIZE = 10;
+export const MAX_OCR_PAGES = 60;
+const MAX_OCR_INLINE_PDF_BYTES = 20 * 1024 * 1024;
+
+export type ExtractedPage = {
+  page: number;
+  text: string;
+};
+
+export type DocumentExtractionResult = {
+  pages: ExtractedPage[];
+  totalPages: number;
+  unreadablePages: number[];
+  titleFromContent: string | null;
+};
+
+export type ExtractPdfOptions = {
+  userId: string;
+  projectId?: string;
+  ai?: Ai;
+  onProgress?: (fraction: number) => Promise<void>;
+};
+
+const ocrBatchResponseSchema = z.object({
+  pages: z.array(
+    z.object({
+      page: z.number().int().min(1),
+      text: z.string(),
+    }),
+  ),
+});
+
+function isPasswordPdfError(error: unknown): boolean {
+  if (typeof error !== 'object' || error === null) {
+    return false;
+  }
+  const name =
+    'name' in error && typeof (error as { name?: unknown }).name === 'string'
+      ? (error as { name: string }).name
+      : '';
+  const message =
+    'message' in error &&
+    typeof (error as { message?: unknown }).message === 'string'
+      ? (error as { message: string }).message
+      : '';
+  return name === 'PasswordException' || /password/i.test(message);
+}
+
+function cleanExtractedPageText(raw: string): string {
+  return raw
+    .replace(/\r\n/g, '\n')
+    .replace(/\r/g, '\n')
+    .replace(/\u0000/g, '')
+    .split('\n')
+    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
+    .join('\n')
+    .replace(/\n{3,}/g, '\n\n')
+    .trim();
+}
+
+export async function extractPdfPages(
+  buffer: Buffer,
+  options: ExtractPdfOptions,
+): Promise<DocumentExtractionResult> {
+  if (!Buffer.isBuffer(buffer) || buffer.byteLength === 0) {
+    throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
+  }
+  if (buffer.byteLength > MAX_DOCUMENT_BYTES) {
+    throw new AppError('too_large', 413, {
+      detail: 'document_too_large',
+      maxBytes: MAX_DOCUMENT_BYTES,
+    });
+  }
+
+  let proxy: Awaited<ReturnType<typeof getDocumentProxy>> | null = null;
+  let totalPages = 0;
+  let rawPageTexts: string[] = [];
+
+  try {
+    proxy = await getDocumentProxy(new Uint8Array(buffer));
+    totalPages = proxy.numPages;
+
+    if (!Number.isInteger(totalPages) || totalPages <= 0) {
+      throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
+    }
+    if (totalPages > MAX_DOCUMENT_PAGES) {
+      throw new AppError('too_large', 413, {
+        detail: 'too_many_pages',
+        maxPages: MAX_DOCUMENT_PAGES,
+        pages: totalPages,
+      });
+    }
+
+    const extracted = await extractText(proxy, { mergePages: false });
+    rawPageTexts = Array.isArray(extracted.text)
+      ? extracted.text
+      : [extracted.text];
+  } catch (error) {
+    if (isAppError(error)) {
+      throw error;
+    }
+    if (isPasswordPdfError(error)) {
+      throw new AppError('bad_request', 400, {
+        detail: 'pdf_password_protected',
+      });
+    }
+    throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
+  } finally {
+    if (proxy) {
+      await proxy.loadingTask.destroy().catch(() => {});
+    }
+  }
+
+  const pages: ExtractedPage[] = [];
+  const sparsePageNumbers: number[] = [];
+
+  for (let i = 0; i < totalPages; i += 1) {
+    const pageNumber = i + 1;
+    const text = cleanExtractedPageText(rawPageTexts[i] ?? '');
+    pages.push({ page: pageNumber, text });
+    if (text.length < MIN_EXTRACTED_PAGE_CHARS) {
+      sparsePageNumbers.push(pageNumber);
+    }
+  }
+
+  const unreadablePages: number[] = [];
+
+  if (sparsePageNumbers.length > 0) {
+    const pagesForOcr = sparsePageNumbers.slice(0, MAX_OCR_PAGES);
+    const overflowPages = sparsePageNumbers.slice(MAX_OCR_PAGES);
+    unreadablePages.push(...overflowPages);
+
+    const canUseAi =
+      Boolean(options.ai) ||
+      (aiStatus().available && buffer.byteLength <= MAX_OCR_INLINE_PDF_BYTES);
+
+    if (!canUseAi || buffer.byteLength > MAX_OCR_INLINE_PDF_BYTES) {
+      unreadablePages.push(...pagesForOcr);
+    } else {
+      const ai = options.ai ?? getAi();
+      const totalBatches = Math.ceil(pagesForOcr.length / OCR_BATCH_SIZE);
+
+      for (let batchIdx = 0; batchIdx < totalBatches; batchIdx += 1) {
+        const batchPages = pagesForOcr.slice(
+          batchIdx * OCR_BATCH_SIZE,
+          (batchIdx + 1) * OCR_BATCH_SIZE,
+        );
+        const batchSet = new Set(batchPages);
+
+        try {
+          const ocrResult = await ai.generate(
+            {
+              userId: options.userId,
+              purpose: 'documents.ocr',
+              projectId: options.projectId,
+            },
+            {
+              schema: ocrBatchResponseSchema,
+              system: buildDocumentOcrSystemPrompt(),
+              parts: [
+                {
+                  kind: 'document',
+                  mime: 'application/pdf',
+                  data: buffer,
+                },
+                {
+                  kind: 'text',
+                  text: buildDocumentOcrUserPrompt(batchPages),
+                },
+              ],
+              tier: 'lite',
+              maxOutputTokens: 8192,
+            },
+          );
+
+          const returnedPages = new Set<number>();
+          for (const item of ocrResult.pages) {
+            if (!batchSet.has(item.page)) {
+              continue;
+            }
+            const cleaned = cleanExtractedPageText(item.text);
+            const target = pages[item.page - 1];
+            if (target && cleaned.length > target.text.length) {
+              target.text = cleaned;
+            }
+            if (cleaned.length >= MIN_EXTRACTED_PAGE_CHARS) {
+              returnedPages.add(item.page);
+            }
+          }
+
+          for (const pageNum of batchPages) {
+            const target = pages[pageNum - 1];
+            if (
+              !returnedPages.has(pageNum) &&
+              (!target || target.text.length < MIN_EXTRACTED_PAGE_CHARS)
+            ) {
+              unreadablePages.push(pageNum);
+            }
+          }
+        } catch {
+          // If OCR fails (e.g. missing key, budget reached, or scripted mode without OCR fixture),
+          // record which pages could not be read rather than losing already extracted text.
+          unreadablePages.push(...batchPages);
+        }
+
+        if (options.onProgress) {
+          await options.onProgress((batchIdx + 1) / totalBatches);
+        }
+      }
+    }
+  }
+
+  const uniqueUnreadable = Array.from(new Set(unreadablePages)).sort(
+    (a, b) => a - b,
+  );
+
+  return {
+    pages,
+    totalPages,
+    unreadablePages: uniqueUnreadable,
+    titleFromContent: null,
+  };
+}
+
+const STRIP_HTML_SELECTORS =
+  'script, style, noscript, nav, header, footer, iframe, svg, template';
+
+const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
+const BLOCK_CONTAINER_TAGS = new Set([
+  'ARTICLE',
+  'ASIDE',
+  'BODY',
+  'DIV',
+  'DL',
+  'FIGURE',
+  'HTML',
+  'MAIN',
+  'SECTION',
+]);
+
+function collapseInlineWhitespace(text: string): string {
+  return text.replace(/\s+/g, ' ').trim();
+}
+
+function isHtmlElement(node: Node): node is HTMLElement {
+  return node.nodeType === 1;
+}
+
+function formatTableLines(tableEl: HTMLElement): string[] {
+  const lines: string[] = [];
+  const rows = tableEl.querySelectorAll('tr');
+  for (const row of rows) {
+    const cells = row
+      .querySelectorAll('th, td')
+      .map((cell) => collapseInlineWhitespace(cell.text))
+      .filter((cell) => cell.length > 0);
+    if (cells.length > 0) {
+      lines.push(cells.join(' | '));
+    }
+  }
+  return lines;
+}
+
+function collectHtmlBlocks(node: Node, out: string[]): void {
+  if (!isHtmlElement(node)) {
+    const text = collapseInlineWhitespace(node.text);
+    if (text.length > 0) {
+      out.push(text);
````

Cut off after 3000 of 9257 lines. See the rest with: git show 69702e7
