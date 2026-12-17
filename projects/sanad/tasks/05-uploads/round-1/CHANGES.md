# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `23381b0`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0005_uploads.sql                       |   4 +
 projects/sanad/product/messages/ar/uploads.json                             |  60 +++
 projects/sanad/product/messages/en/uploads.json                             |  60 +++
 projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx       |  37 ++
 .../product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx      | 128 +++++
 projects/sanad/product/src/app/api/ai/status/route.ts                       |   3 +
 projects/sanad/product/src/app/api/jobs/[id]/route.ts                       |   3 +
 projects/sanad/product/src/app/api/uploads/[id]/route.ts                    |   7 +
 projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts              |   3 +
 projects/sanad/product/src/app/api/uploads/route.ts                         |   3 +
 projects/sanad/product/src/db/schema/shared.ts                              |   1 +
 projects/sanad/product/src/modules/accounts/export-registry.ts              |  15 +-
 projects/sanad/product/src/modules/accounts/service.ts                      |   2 +-
 projects/sanad/product/src/modules/accounts/user-data.ts                    |   2 +-
 projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx       | 502 +++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadButton.tsx      | 736 ++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx        | 150 ++++++
 projects/sanad/product/src/modules/uploads/http.ts                          | 424 ++++++++++++++++
 projects/sanad/product/src/modules/uploads/service.ts                       | 937 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/sniff.ts                         | 409 ++++++++++++++++
 projects/sanad/product/src/modules/uploads/types.ts                         | 115 +++++
 projects/sanad/product/src/modules/uploads/user-data.ts                     |   9 +-
 projects/sanad/product/src/server/storage.ts                                | 255 ++++++++++
 projects/sanad/product/tests/e2e/uploads.spec.ts                            | 179 +++++++
 projects/sanad/product/tests/fixtures/uploads.ts                            | 359 ++++++++++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        | 356 ++++++++------
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/uploads/routes.test.ts                    | 492 +++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/service.test.ts                   | 462 ++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/sniff.test.ts                     | 131 +++++
 projects/sanad/product/tests/unit/uploads/storage.test.ts                   |  95 ++++
 31 files changed, 5776 insertions(+), 164 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0005_uploads.sql b/projects/sanad/product/db/migrations/0005_uploads.sql
new file mode 100644
index 0000000..df5d0ee
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0005_uploads.sql
@@ -0,0 +1,4 @@
+-- Task 05: Store PDF page counts on uploads.
+
+ALTER TABLE uploads
+  ADD COLUMN pages integer;
diff --git a/projects/sanad/product/messages/ar/uploads.json b/projects/sanad/product/messages/ar/uploads.json
new file mode 100644
index 0000000..6243158
--- /dev/null
+++ b/projects/sanad/product/messages/ar/uploads.json
@@ -0,0 +1,60 @@
+{
+  "button": {
+    "chooseFiles": "إضافة ملفات",
+    "chooseFile": "إضافة ملف",
+    "takePhoto": "التقاط صورة",
+    "dropHint": "أسقط الملفات هنا أو الصقها من الحافظة أو اخترها من جهازك.",
+    "dropActive": "أفلت الملفات لبدء الرفع",
+    "preparing": "جارٍ تجهيز الملف...",
+    "queued": "في انتظار الرفع...",
+    "uploading": "جارٍ رفع {name}",
+    "retry": "إعادة المحاولة",
+    "remove": "إزالة {name}",
+    "cancel": "إلغاء رفع {name}",
+    "limitsHint": "تُزال بيانات الموقع الجغرافي من الصور تلقائيًا قبل حفظها."
+  },
+  "grid": {
+    "listLabel": "الملفات المرفوعة",
+    "openPhoto": "عرض الصورة {name}",
+    "openDocument": "فتح ملف PDF {name}",
+    "openVideo": "فتح الفيديو {name}",
+    "removeItem": "إزالة {name}",
+    "removing": "جارٍ الإزالة...",
+    "pdfBadge": "PDF",
+    "audioBadge": "صوت",
+    "videoBadge": "فيديو",
+    "pages": "{count, plural, =1 {صفحة واحدة} =2 {صفحتان} few {# صفحات} other {# صفحة}}",
+    "empty": "لم تُضف أي ملفات بعد."
+  },
+  "viewer": {
+    "dialogTitle": "عارض الصور",
+    "counter": "{current} من {total}",
+    "zoomIn": "تكبير",
+    "zoomOut": "تصغير",
+    "resetZoom": "إعادة الضبط",
+    "previous": "الصورة السابقة",
+    "next": "الصورة التالية",
+    "close": "إغلاق العارض",
+    "zoomPercent": "{percent}%"
+  },
+  "errors": {
+    "heic": "صور HEIC غير مدعومة حاليًا. يرجى حفظ الصورة بصيغة JPEG أو اختيار \"الأكثر توافقًا\" (Most Compatible) في إعدادات كاميرا iPhone.",
+    "pdfPasswordProtected": "هذا الملف محمي بكلمة مرور. يرجى إزالة الحماية ورفع نسخة مفتوحة.",
+    "pdfCorrupt": "تعذّر فتح ملف PDF هذا؛ يبدو أن الملف تالف أو غير مكتمل.",
+    "imageDimensionsTooLarge": "أبعاد هذه الصورة كبيرة جدًا بحيث لا يمكن معالجتها بأمان. يرجى تصغيرها والمحاولة مرة أخرى.",
+    "imageCorrupt": "تعذّر قراءة هذه الصورة. يرجى إعادة حفظها أو التقاطها مرة أخرى.",
+    "fileTooLarge": "حجم هذا الملف كبير جدًا. الحد الأقصى المسموح به لهذا النوع هو {maxMb} ميجابايت.",
+    "posterInvalid": "تعذّرت معالجة صورة المعاينة للفيديو. حاول رفع الفيديو مرة أخرى.",
+    "uploadInUse": "هذا الملف مستخدم حاليًا في مشروع أو رسالة أو دليل أو وثيقة ولا يمكن حذفه.",
+    "missingFile": "يرجى اختيار ملف لرفعه.",
+    "multipleFilesNotAllowed": "يرجى إرسال ملف واحد في كل طلب رفع.",
+    "uploadFailed": "تعذّر رفع هذا الملف. يرجى المحاولة مرة أخرى.",
+    "networkError": "انقطع الاتصال أثناء الرفع. يرجى التحقق من اتصالك والمحاولة مرة أخرى."
+  },
+  "showcase": {
+    "eyebrow": "مساحة الملفات",
+    "title": "الصور والوثائق والصوت والفيديو",
+    "description": "أضف صورًا أو ملفات PDF أو مقاطع صوتية أو فيديو. يُعاد تحجيم الصور وتُزال بيانات الموقع الجغرافي منها تلقائيًا.",
+    "removeFailed": "تعذّرت إزالة هذا الملف الآن. يرجى المحاولة مرة أخرى."
+  }
+}
diff --git a/projects/sanad/product/messages/en/uploads.json b/projects/sanad/product/messages/en/uploads.json
new file mode 100644
index 0000000..cfeff39
--- /dev/null
+++ b/projects/sanad/product/messages/en/uploads.json
@@ -0,0 +1,60 @@
+{
+  "button": {
+    "chooseFiles": "Add files",
+    "chooseFile": "Add file",
+    "takePhoto": "Take photo",
+    "dropHint": "Drop files here, paste from clipboard, or choose from your device.",
+    "dropActive": "Release to upload files",
+    "preparing": "Preparing file...",
+    "queued": "Waiting to upload...",
+    "uploading": "Uploading {name}",
+    "retry": "Retry",
+    "remove": "Remove {name}",
+    "cancel": "Cancel upload of {name}",
+    "limitsHint": "Photos are cleaned of location data before saving."
+  },
+  "grid": {
+    "listLabel": "Uploaded files",
+    "openPhoto": "View photo {name}",
+    "openDocument": "Open PDF {name}",
+    "openVideo": "Open video {name}",
+    "removeItem": "Remove {name}",
+    "removing": "Removing...",
+    "pdfBadge": "PDF",
+    "audioBadge": "Audio",
+    "videoBadge": "Video",
+    "pages": "{count, plural, =1 {1 page} other {# pages}}",
+    "empty": "No files added yet."
+  },
+  "viewer": {
+    "dialogTitle": "Photo viewer",
+    "counter": "{current} of {total}",
+    "zoomIn": "Zoom in",
+    "zoomOut": "Zoom out",
+    "resetZoom": "Reset zoom",
+    "previous": "Previous photo",
+    "next": "Next photo",
+    "close": "Close viewer",
+    "zoomPercent": "{percent}%"
+  },
+  "errors": {
+    "heic": "HEIC photos are not supported yet. Please save as JPEG or choose \"Most Compatible\" in iPhone Camera settings.",
+    "pdfPasswordProtected": "This PDF is password-protected. Please remove the password and upload an unlocked copy.",
+    "pdfCorrupt": "This PDF could not be opened. The file appears damaged or incomplete.",
+    "imageDimensionsTooLarge": "This image has dimensions that are too large to process safely. Please resize it and try again.",
+    "imageCorrupt": "This image could not be read. Please try exporting or taking it again.",
+    "fileTooLarge": "This file is too large. Maximum allowed size for this file type is {maxMb} MB.",
+    "posterInvalid": "The video preview frame could not be processed. Try uploading the video again.",
+    "uploadInUse": "This file is still used by a project, message, guide, or document and cannot be deleted.",
+    "missingFile": "Please choose a file to upload.",
+    "multipleFilesNotAllowed": "Please send one file per upload request.",
+    "uploadFailed": "Could not upload this file. Please try again.",
+    "networkError": "Connection interrupted while uploading. Please check your connection and try again."
+  },
+  "showcase": {
+    "eyebrow": "Uploads workspace",
+    "title": "Photos, documents, audio and video",
+    "description": "Add photos, PDFs, audio clips, or videos. Photos are resized and stripped of location metadata automatically.",
+    "removeFailed": "Could not remove this file right now. Please try again."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx
new file mode 100644
index 0000000..ba41dfe
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx
@@ -0,0 +1,37 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { getEnv } from '@/lib/env';
+import { listUserUploads } from '@/modules/uploads/service';
+import { requirePageUser } from '@/server/auth';
+import { UploadsShowcase } from './uploads-showcase';
+
+export const dynamic = 'force-dynamic';
+
+type UploadsShowcasePageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function UploadsShowcasePage({
+  params,
+}: UploadsShowcasePageProps) {
+  const isAvailable =
+    process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI;
+
+  if (!isAvailable) {
+    notFound();
+  }
+
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await requirePageUser({ locale });
+  const initialUploads = await listUserUploads(user.id);
+
+  return <UploadsShowcase initialUploads={initialUploads} />;
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx b/projects/sanad/product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx
new file mode 100644
index 0000000..0dce337
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx
@@ -0,0 +1,128 @@
+'use client';
+
+import { useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { Card, Notice, PageHeader } from '@/components/ui';
+import {
+  PhotoViewer,
+  type PhotoViewerImage,
+} from '@/modules/uploads/components/PhotoViewer';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
+import type { Upload } from '@/modules/uploads/types';
+
+export type UploadsShowcaseProps = {
+  initialUploads: Upload[];
+};
+
+export function UploadsShowcase({ initialUploads }: UploadsShowcaseProps) {
+  const t = useTranslations('uploads');
+  const [uploads, setUploads] = useState<Upload[]>(initialUploads);
+  const [removingIds, setRemovingIds] = useState<Set<string>>(() => new Set());
+  const [errorMessage, setErrorMessage] = useState<string | null>(null);
+  const [viewerOpen, setViewerOpen] = useState(false);
+  const [viewerIndex, setViewerIndex] = useState(0);
+
+  const photoUploads = uploads.filter((u) => u.kind === 'image');
+  const viewerImages: PhotoViewerImage[] = photoUploads.map((u) => ({
+    id: u.id,
+    src: u.url,
+    alt: u.originalName,
+    caption: u.originalName,
+    width: u.width,
+    height: u.height,
+  }));
+
+  const handleUploaded = (upload: Upload) => {
+    setErrorMessage(null);
+    setUploads((prev) => [...prev, upload]);
+  };
+
+  const handleRemove = async (upload: Upload) => {
+    setErrorMessage(null);
+    setRemovingIds((prev) => {
+      const next = new Set(prev);
+      next.add(upload.id);
+      return next;
+    });
+
+    try {
+      const res = await fetch(`/api/uploads/${encodeURIComponent(upload.id)}`, {
+        method: 'DELETE',
+      });
+      if (!res.ok) {
+        let message = t('showcase.removeFailed');
+        try {
+          const json = (await res.json()) as { error?: { message?: string } };
+          if (typeof json.error?.message === 'string') {
+            message = json.error.message;
+          }
+        } catch {
+          // Use fallback error message
+        }
+        setErrorMessage(message);
+        return;
+      }
+
+      setUploads((prev) => prev.filter((item) => item.id !== upload.id));
+    } catch {
+      setErrorMessage(t('showcase.removeFailed'));
+    } finally {
+      setRemovingIds((prev) => {
+        const next = new Set(prev);
+        next.delete(upload.id);
+        return next;
+      });
+    }
+  };
+
+  const handleOpen = (upload: Upload) => {
+    if (upload.kind !== 'image') {
+      return;
+    }
+    const photoIdx = photoUploads.findIndex((item) => item.id === upload.id);
+    if (photoIdx >= 0) {
+      setViewerIndex(photoIdx);
+      setViewerOpen(true);
+    }
+  };
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('showcase.eyebrow')}
+        title={t('showcase.title')}
+        description={t('showcase.description')}
+      />
+
+      {errorMessage ? (
+        <Notice tone="danger" live>
+          {errorMessage}
+        </Notice>
+      ) : null}
+
+      <Card className="flex flex-col gap-5">
+        <UploadButton
+          onUploaded={handleUploaded}
+          kinds={['image', 'document', 'audio', 'video']}
+          multiple
+        />
+
+        <UploadGrid
+          uploads={uploads}
+          onRemove={handleRemove}
+          onOpen={handleOpen}
+          removingIds={removingIds}
+        />
+      </Card>
+
+      <PhotoViewer
+        open={viewerOpen}
+        onClose={() => setViewerOpen(false)}
+        images={viewerImages}
+        index={viewerIndex}
+        onIndexChange={setViewerIndex}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/ai/status/route.ts b/projects/sanad/product/src/app/api/ai/status/route.ts
new file mode 100644
index 0000000..016c837
--- /dev/null
+++ b/projects/sanad/product/src/app/api/ai/status/route.ts
@@ -0,0 +1,3 @@
+import { createAiStatusGetRoute } from '@/modules/uploads/http';
+
+export const GET = createAiStatusGetRoute();
diff --git a/projects/sanad/product/src/app/api/jobs/[id]/route.ts b/projects/sanad/product/src/app/api/jobs/[id]/route.ts
new file mode 100644
index 0000000..5949139
--- /dev/null
+++ b/projects/sanad/product/src/app/api/jobs/[id]/route.ts
@@ -0,0 +1,3 @@
+import { createJobByIdGetRoute } from '@/modules/uploads/http';
+
+export const GET = createJobByIdGetRoute();
diff --git a/projects/sanad/product/src/app/api/uploads/[id]/route.ts b/projects/sanad/product/src/app/api/uploads/[id]/route.ts
new file mode 100644
index 0000000..d2fd9e3
--- /dev/null
+++ b/projects/sanad/product/src/app/api/uploads/[id]/route.ts
@@ -0,0 +1,7 @@
+import {
+  createUploadByIdDeleteRoute,
+  createUploadByIdGetRoute,
+} from '@/modules/uploads/http';
+
+export const GET = createUploadByIdGetRoute();
+export const DELETE = createUploadByIdDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts b/projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts
new file mode 100644
index 0000000..31adade
--- /dev/null
+++ b/projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts
@@ -0,0 +1,3 @@
+import { createUploadThumbGetRoute } from '@/modules/uploads/http';
+
+export const GET = createUploadThumbGetRoute();
diff --git a/projects/sanad/product/src/app/api/uploads/route.ts b/projects/sanad/product/src/app/api/uploads/route.ts
new file mode 100644
index 0000000..da05389
--- /dev/null
+++ b/projects/sanad/product/src/app/api/uploads/route.ts
@@ -0,0 +1,3 @@
+import { createUploadsPostRoute } from '@/modules/uploads/http';
+
+export const POST = createUploadsPostRoute();
diff --git a/projects/sanad/product/src/db/schema/shared.ts b/projects/sanad/product/src/db/schema/shared.ts
index 134a407..d24ddfa 100644
--- a/projects/sanad/product/src/db/schema/shared.ts
+++ b/projects/sanad/product/src/db/schema/shared.ts
@@ -73,6 +73,7 @@ export const uploads = pgTable(
     width: integer('width'),
     height: integer('height'),
     durationS: integer('duration_s'),
+    pages: integer('pages'),
     sha256: text('sha256').notNull(),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
diff --git a/projects/sanad/product/src/modules/accounts/export-registry.ts b/projects/sanad/product/src/modules/accounts/export-registry.ts
index d8b266b..df5c51a 100644
--- a/projects/sanad/product/src/modules/accounts/export-registry.ts
+++ b/projects/sanad/product/src/modules/accounts/export-registry.ts
@@ -1,9 +1,10 @@
 import 'server-only';
+import type { Db } from '@/db/client';
 
 export type UserDataHandler = {
   key: string;
-  export: (userId: string) => Promise<unknown>;
-  deleteFiles?: (userId: string) => Promise<void>;
+  export: (userId: string, db?: Db) => Promise<unknown>;
+  deleteFiles?: (userId: string, db?: Db) => Promise<void>;
 };
 
 export type UserDataExportBundle = {
@@ -71,12 +72,13 @@ export async function getRegisteredUserDataHandlers(): Promise<
 
 export async function exportUserData(
   userId: string,
+  db?: Db,
 ): Promise<UserDataExportBundle> {
   const registered = await getRegisteredUserDataHandlers();
   const data: Record<string, unknown> = {};
 
   for (const handler of registered) {
-    data[handler.key] = await handler.export(userId);
+    data[handler.key] = await handler.export(userId, db);
   }
 
   return {
@@ -86,11 +88,14 @@ export async function exportUserData(
   };
 }
 
-export async function runDeleteUserFiles(userId: string): Promise<void> {
+export async function runDeleteUserFiles(
+  userId: string,
+  db?: Db,
+): Promise<void> {
   const registered = await getRegisteredUserDataHandlers();
   for (const handler of registered) {
     if (handler.deleteFiles) {
-      await handler.deleteFiles(userId);
+      await handler.deleteFiles(userId, db);
     }
   }
 }
diff --git a/projects/sanad/product/src/modules/accounts/service.ts b/projects/sanad/product/src/modules/accounts/service.ts
index ad1df03..8f58252 100644
--- a/projects/sanad/product/src/modules/accounts/service.ts
+++ b/projects/sanad/product/src/modules/accounts/service.ts
@@ -313,7 +313,7 @@ export async function deleteAccount(
     throw new AppError('not_found', 404);
   }
 
-  await runDeleteUserFiles(userId);
+  await runDeleteUserFiles(userId, db);
 
   const normalizedEmail = userRow.email.trim().toLowerCase();
   const rateLimitKeysToDelete = [
diff --git a/projects/sanad/product/src/modules/accounts/user-data.ts b/projects/sanad/product/src/modules/accounts/user-data.ts
index 648b758..1c804be 100644
--- a/projects/sanad/product/src/modules/accounts/user-data.ts
+++ b/projects/sanad/product/src/modules/accounts/user-data.ts
@@ -4,5 +4,5 @@ import { exportAccountData } from './service';
 
 registerUserData({
   key: 'profile',
-  export: (userId) => exportAccountData(userId),
+  export: (userId, db) => exportAccountData(userId, db),
 });
diff --git a/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx b/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx
new file mode 100644
index 0000000..c1a674a
--- /dev/null
+++ b/projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx
@@ -0,0 +1,502 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Full-size images are served from authenticated /api/uploads/[id] routes
+// requiring browser session cookies.
+
+import {
+  useCallback,
+  useEffect,
+  useId,
+  useRef,
+  useState,
+  type KeyboardEvent,
+  type MouseEvent,
+  type PointerEvent,
+  type ReactNode,
+  type WheelEvent,
+} from 'react';
+import {
+  ChevronLeft,
+  ChevronRight,
+  RotateCcw,
+  X,
+  ZoomIn,
+  ZoomOut,
+} from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import { Button, IconButton, Tech } from '@/components/ui';
+import { getFocusableElements, trapFocusOnTab } from '@/components/ui/dialog';
+import { cn } from '@/lib/cn';
+
+const MIN_ZOOM = 1;
+const MAX_ZOOM = 4;
+const ZOOM_STEP = 0.5;
+const WHEEL_ZOOM_STEP = 0.25;
+
+export type PhotoViewerImage = {
+  id: string;
+  src: string;
+  alt: string;
+  caption?: string;
+  width?: number | null;
+  height?: number | null;
+};
+
+export type PhotoViewerProps = {
+  open: boolean;
+  onClose: () => void;
+  images: readonly PhotoViewerImage[];
+  initialIndex?: number;
+  index?: number;
+  onIndexChange?: (nextIndex: number) => void;
+  overlay?: ReactNode;
+};
+
+type TransformState = {
+  imageId: string;
+  zoom: number;
+  x: number;
+  y: number;
+};
+
+type PointerPoint = {
+  x: number;
+  y: number;
+};
+
+function clampZoom(value: number): number {
+  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(value * 100) / 100));
+}
+
+function clampPan(offset: number, zoom: number, axisSpan: number): number {
+  if (zoom <= 1) {
+    return 0;
+  }
+  const maxPan = Math.max(120, ((zoom - 1) * axisSpan) / 2);
+  return Math.max(-maxPan, Math.min(maxPan, offset));
+}
+
+function distanceBetween(a: PointerPoint, b: PointerPoint): number {
+  return Math.hypot(a.x - b.x, a.y - b.y);
+}
+
+export function PhotoViewer({
+  open,
+  onClose,
+  images,
+  initialIndex = 0,
+  index,
+  onIndexChange,
+  overlay,
+}: PhotoViewerProps) {
+  const t = useTranslations('uploads');
+  const locale = useLocale();
+  const isRtl = locale === 'ar';
+  const titleId = useId();
+
+  const dialogRef = useRef<HTMLDialogElement | null>(null);
+  const openerRef = useRef<HTMLElement | null>(null);
+  const stageRef = useRef<HTMLDivElement | null>(null);
+  const pointersRef = useRef<Map<number, PointerPoint>>(new Map());
+  const dragStartRef = useRef<{
+    pointerId: number;
+    pointerX: number;
+    pointerY: number;
+    originX: number;
+    originY: number;
+  } | null>(null);
+  const pinchStartRef = useRef<{
+    distance: number;
+    zoom: number;
+  } | null>(null);
+
+  const [uncontrolledIndex, setUncontrolledIndex] = useState(initialIndex);
+
+  const rawIndex = index !== undefined ? index : uncontrolledIndex;
+  const activeIndex =
+    images.length > 0
+      ? Math.max(0, Math.min(images.length - 1, rawIndex))
+      : 0;
+  const currentImage = images[activeIndex] ?? null;
+  const currentImageId = currentImage?.id ?? '';
+
+  const [transform, setTransform] = useState<TransformState>({
+    imageId: currentImageId,
+    zoom: 1,
+    x: 0,
+    y: 0,
+  });
+
+  const zoom = transform.imageId === currentImageId ? transform.zoom : 1;
+  const offsetX = transform.imageId === currentImageId ? transform.x : 0;
+  const offsetY = transform.imageId === currentImageId ? transform.y : 0;
+
+  const setActiveIndex = useCallback(
+    (next: number) => {
+      if (images.length === 0) {
+        return;
+      }
+      const wrapped = ((next % images.length) + images.length) % images.length;
+      if (index === undefined) {
+        setUncontrolledIndex(wrapped);
+      }
+      onIndexChange?.(wrapped);
+    },
+    [images.length, index, onIndexChange],
+  );
+
+  const applyTransform = useCallback(
+    (nextZoom: number, nextX: number, nextY: number) => {
+      const clampedZ = clampZoom(nextZoom);
+      const rect = stageRef.current?.getBoundingClientRect();
+      const spanX = rect?.width ?? 360;
+      const spanY = rect?.height ?? 360;
+      setTransform({
+        imageId: currentImageId,
+        zoom: clampedZ,
+        x: clampPan(nextX, clampedZ, spanX),
+        y: clampPan(nextY, clampedZ, spanY),
+      });
+    },
+    [currentImageId],
+  );
+
+  const handleZoomIn = useCallback(() => {
+    applyTransform(zoom + ZOOM_STEP, offsetX, offsetY);
+  }, [applyTransform, offsetX, offsetY, zoom]);
+
+  const handleZoomOut = useCallback(() => {
+    const nextZoom = clampZoom(zoom - ZOOM_STEP);
+    applyTransform(
+      nextZoom,
+      nextZoom === 1 ? 0 : offsetX,
+      nextZoom === 1 ? 0 : offsetY,
+    );
+  }, [applyTransform, offsetX, offsetY, zoom]);
+
+  const handleResetZoom = useCallback(() => {
+    applyTransform(1, 0, 0);
+  }, [applyTransform]);
+
+  const handlePrev = useCallback(() => {
+    if (images.length > 1) {
+      setActiveIndex(activeIndex - 1);
+    }
+  }, [activeIndex, images.length, setActiveIndex]);
+
+  const handleNext = useCallback(() => {
+    if (images.length > 1) {
+      setActiveIndex(activeIndex + 1);
+    }
+  }, [activeIndex, images.length, setActiveIndex]);
+
+  useEffect(() => {
+    const dialog = dialogRef.current;
+    if (!dialog) {
+      return;
+    }
+
+    if (open && images.length > 0) {
+      if (!dialog.open) {
+        openerRef.current =
+          document.activeElement instanceof HTMLElement
+            ? document.activeElement
+            : null;
+        dialog.showModal();
+        const focusables = getFocusableElements(dialog);
+        const firstFocusable = focusables[0];
+        if (firstFocusable) {
+          firstFocusable.focus();
+        } else {
+          dialog.focus();
+        }
+      }
+    } else {
+      if (dialog.open) {
+        dialog.close();
+      }
+      const opener = openerRef.current;
+      openerRef.current = null;
+      if (opener && opener.isConnected) {
+        opener.focus();
+      }
+    }
+  }, [open, images.length]);
+
+  useEffect(() => {
+    const dialog = dialogRef.current;
+    return () => {
+      if (dialog?.open) {
+        dialog.close();
+      }
+    };
+  }, []);
+
+  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
+    trapFocusOnTab(event, dialogRef.current);
+
+    if (event.key === 'ArrowRight') {
+      event.preventDefault();
+      if (isRtl) {
+        handlePrev();
+      } else {
+        handleNext();
+      }
+    } else if (event.key === 'ArrowLeft') {
+      event.preventDefault();
+      if (isRtl) {
+        handleNext();
+      } else {
+        handlePrev();
+      }
+    } else if (event.key === '+' || event.key === '=') {
+      event.preventDefault();
+      handleZoomIn();
+    } else if (event.key === '-') {
+      event.preventDefault();
+      handleZoomOut();
+    } else if (event.key === '0') {
+      event.preventDefault();
+      handleResetZoom();
+    }
+  };
+
+  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
+    if (event.target === dialogRef.current) {
+      onClose();
+    }
+  };
+
+  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
+    event.preventDefault();
+    const delta = event.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP;
+    const nextZoom = clampZoom(zoom + delta);
+    applyTransform(
+      nextZoom,
+      nextZoom === 1 ? 0 : offsetX,
+      nextZoom === 1 ? 0 : offsetY,
+    );
+  };
+
+  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
+    event.currentTarget.setPointerCapture(event.pointerId);
+    pointersRef.current.set(event.pointerId, {
+      x: event.clientX,
+      y: event.clientY,
+    });
+
+    const active = Array.from(pointersRef.current.values());
+    if (active.length === 2 && active[0] && active[1]) {
+      dragStartRef.current = null;
+      pinchStartRef.current = {
+        distance: Math.max(1, distanceBetween(active[0], active[1])),
+        zoom,
+      };
+    } else if (active.length === 1 && zoom > 1) {
+      pinchStartRef.current = null;
+      dragStartRef.current = {
+        pointerId: event.pointerId,
+        pointerX: event.clientX,
+        pointerY: event.clientY,
+        originX: offsetX,
+        originY: offsetY,
+      };
+    }
+  };
+
+  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
+    if (!pointersRef.current.has(event.pointerId)) {
+      return;
+    }
+    pointersRef.current.set(event.pointerId, {
+      x: event.clientX,
+      y: event.clientY,
+    });
+
+    const active = Array.from(pointersRef.current.values());
+    if (active.length === 2 && active[0] && active[1] && pinchStartRef.current) {
+      const nextDist = distanceBetween(active[0], active[1]);
+      const ratio = nextDist / pinchStartRef.current.distance;
+      const nextZoom = clampZoom(pinchStartRef.current.zoom * ratio);
+      applyTransform(
+        nextZoom,
+        nextZoom === 1 ? 0 : offsetX,
+        nextZoom === 1 ? 0 : offsetY,
+      );
+      return;
+    }
+
+    if (
+      active.length === 1 &&
+      dragStartRef.current &&
+      dragStartRef.current.pointerId === event.pointerId &&
+      zoom > 1
+    ) {
+      const dx = event.clientX - dragStartRef.current.pointerX;
+      const dy = event.clientY - dragStartRef.current.pointerY;
+      applyTransform(
+        zoom,
+        dragStartRef.current.originX + dx,
+        dragStartRef.current.originY + dy,
+      );
+    }
+  };
+
+  const handlePointerUpOrCancel = (event: PointerEvent<HTMLDivElement>) => {
+    pointersRef.current.delete(event.pointerId);
+    if (dragStartRef.current?.pointerId === event.pointerId) {
+      dragStartRef.current = null;
+    }
+    if (pointersRef.current.size < 2) {
+      pinchStartRef.current = null;
+    }
+  };
+
+  const zoomPercent = Math.round(zoom * 100);
+
+  return (
+    <dialog
+      ref={dialogRef}
+      data-testid="photo-viewer"
+      tabIndex={-1}
+      aria-labelledby={titleId}
+      onCancel={(event) => {
+        event.preventDefault();
+        onClose();
+      }}
+      onClose={() => {
+        if (open) {
+          onClose();
+        }
+      }}
+      onClick={handleBackdropClick}
+      onKeyDown={handleDialogKeyDown}
+      className="m-auto w-[calc(100%-1.5rem)] max-w-4xl overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]"
+    >
+      <div className="flex max-h-[90dvh] flex-col">
+        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
+          <div className="min-w-0 flex-1">
+            <h2 id={titleId} className="truncate text-base font-semibold text-ink">
+              {currentImage ? (
+                <Tech>{currentImage.caption ?? currentImage.alt}</Tech>
+              ) : (
+                t('viewer.dialogTitle')
+              )}
+            </h2>
+            {images.length > 1 ? (
+              <p className="text-xs text-muted">
+                {t('viewer.counter', {
+                  current: String(activeIndex + 1),
+                  total: String(images.length),
+                })}
+              </p>
+            ) : null}
+          </div>
+
+          <IconButton
+            label={t('viewer.close')}
+            variant="quiet"
+            onClick={onClose}
+          >
+            <X className="h-5 w-5" />
+          </IconButton>
+        </div>
+
+        <div
+          ref={stageRef}
+          onWheel={handleWheel}
+          onPointerDown={handlePointerDown}
+          onPointerMove={handlePointerMove}
+          onPointerUp={handlePointerUpOrCancel}
+          onPointerCancel={handlePointerUpOrCancel}
+          className={cn(
+            'relative flex min-h-[45dvh] flex-1 touch-none items-center justify-center overflow-hidden bg-page p-3 select-none',
+            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
+          )}
+        >
+          {currentImage ? (
+            <div
+              data-testid="photo-viewer-stage"
+              data-zoom={String(zoom)}
+              className="relative inline-block max-h-full max-w-full transition-transform duration-100"
+              style={{
+                transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${zoom})`,
+                transformOrigin: 'center center',
+              }}
+            >
+              <img
+                data-testid="photo-viewer-image"
+                src={currentImage.src}
+                alt={currentImage.alt}
+                draggable={false}
+                className="block max-h-[60dvh] max-w-full object-contain select-none"
+              />
+              {overlay ? (
+                <div className="pointer-events-none absolute inset-0">
+                  {overlay}
+                </div>
+              ) : null}
+            </div>
+          ) : null}
+        </div>
+
+        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-card px-4 py-3">
+          <div className="flex items-center gap-2">
+            {images.length > 1 ? (
+              <>
+                <IconButton
+                  label={t('viewer.previous')}
+                  variant="secondary"
+                  onClick={handlePrev}
+                >
+                  <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" />
+                </IconButton>
+                <IconButton
+                  label={t('viewer.next')}
+                  variant="secondary"
+                  onClick={handleNext}
+                >
+                  <ChevronRight className="h-5 w-5 rtl:-scale-x-100" />
+                </IconButton>
+              </>
+            ) : null}
+          </div>
+
+          <div className="flex items-center gap-2">
+            <IconButton
+              label={t('viewer.zoomOut')}
+              variant="secondary"
+              disabled={zoom <= MIN_ZOOM}
+              onClick={handleZoomOut}
+            >
+              <ZoomOut className="h-5 w-5" />
+            </IconButton>
+
+            <Button
+              data-testid="photo-viewer-zoom"
+              variant="secondary"
+              onClick={handleResetZoom}
+              aria-label={t('viewer.resetZoom')}
+              className="min-w-[4.5rem]"
+            >
+              <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <Tech mono>
+                {t('viewer.zoomPercent', { percent: String(zoomPercent) })}
+              </Tech>
+            </Button>
+
+            <IconButton
+              label={t('viewer.zoomIn')}
+              variant="secondary"
+              disabled={zoom >= MAX_ZOOM}
+              onClick={handleZoomIn}
+            >
+              <ZoomIn className="h-5 w-5" />
+            </IconButton>
+          </div>
+        </div>
+      </div>
+    </dialog>
+  );
+}
diff --git a/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx b/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx
new file mode 100644
index 0000000..ae946e9
--- /dev/null
+++ b/projects/sanad/product/src/modules/uploads/components/UploadButton.tsx
@@ -0,0 +1,736 @@
+'use client';
+
+import {
+  useCallback,
+  useEffect,
+  useId,
+  useRef,
+  useState,
+  type ChangeEvent,
+  type ClipboardEvent,
+  type DragEvent,
+} from 'react';
+import {
+  Camera,
+  RotateCw,
+  Upload as UploadIcon,
+  X,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, IconButton, Progress, Tech } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import {
+  ALL_UPLOAD_KINDS,
+  formatFileSize,
+  getAcceptAttribute,
+  MAX_IMAGE_DIMENSION,
+  type Upload,
+  type UploadIntent,
+  type UploadKind,
+} from '../types';
+
+const MAX_CONCURRENT_UPLOADS = 3;
+const VIDEO_POSTER_TIMEOUT_MS = 3_000;
+const VIDEO_POSTER_MAX_DIM = 800;
+
+type QueueStatus = 'queued' | 'preparing' | 'uploading' | 'error';
+
+type QueueItem = {
+  id: string;
+  file: File;
+  name: string;
+  size: number;
+  status: QueueStatus;
+  progress: number;
+  error: string | null;
+};
+
+export type UploadButtonProps = {
+  onUploaded: (upload: Upload) => void;
+  onError?: (message: string, fileName: string) => void;
+  kinds?: readonly UploadKind[];
+  multiple?: boolean;
+  disabled?: boolean;
+  intent?: UploadIntent;
+  className?: string;
+};
+
+function canShrinkInBrowser(file: File): boolean {
+  return (
+    file.type === 'image/jpeg' ||
+    file.type === 'image/png' ||
+    file.type === 'image/webp'
+  );
+}
+
+async function decodeImageDimensionsAndDraw(
+  file: File,
+): Promise<{ blob: Blob; name: string } | null> {
+  if (typeof document === 'undefined') {
+    return null;
+  }
+
+  let width = 0;
+  let height = 0;
+  let drawSource: CanvasImageSource | null = null;
+  let cleanup: (() => void) | null = null;
+
+  try {
+    if (typeof createImageBitmap === 'function') {
+      const bitmap = await createImageBitmap(file);
+      width = bitmap.width;
+      height = bitmap.height;
+      drawSource = bitmap;
+      cleanup = () => bitmap.close();
+    } else {
+      const objectUrl = URL.createObjectURL(file);
+      cleanup = () => URL.revokeObjectURL(objectUrl);
+      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
+        const element = new Image();
+        element.onload = () => resolve(element);
+        element.onerror = () => reject(new Error('decode_failed'));
+        element.src = objectUrl;
+      });
+      width = img.naturalWidth;
+      height = img.naturalHeight;
+      drawSource = img;
+    }
+
+    if (
+      !drawSource ||
+      width <= 0 ||
+      height <= 0 ||
+      (width <= MAX_IMAGE_DIMENSION && height <= MAX_IMAGE_DIMENSION)
+    ) {
+      return null;
+    }
+
+    const scale = Math.min(
+      MAX_IMAGE_DIMENSION / width,
+      MAX_IMAGE_DIMENSION / height,
+    );
+    const targetWidth = Math.max(1, Math.round(width * scale));
+    const targetHeight = Math.max(1, Math.round(height * scale));
+
+    const canvas = document.createElement('canvas');
+    canvas.width = targetWidth;
+    canvas.height = targetHeight;
+    const ctx = canvas.getContext('2d');
+    if (!ctx) {
+      return null;
+    }
+
+    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);
+
+    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
+    const blob = await new Promise<Blob | null>((resolve) => {
+      canvas.toBlob(
+        (result) => resolve(result),
+        outputType,
+        outputType === 'image/jpeg' ? 0.85 : undefined,
+      );
+    });
+
+    if (!blob || blob.size === 0) {
+      return null;
+    }
+
+    return { blob, name: file.name };
+  } catch {
+    return null;
+  } finally {
+    cleanup?.();
+  }
+}
+
+async function extractVideoPoster(
+  file: File,
+): Promise<{ poster: Blob | null; durationS: number | null }> {
+  if (typeof document === 'undefined' || typeof URL === 'undefined') {
+    return { poster: null, durationS: null };
+  }
+
+  const objectUrl = URL.createObjectURL(file);
+  const video = document.createElement('video');
+  video.muted = true;
+  video.playsInline = true;
+  video.preload = 'metadata';
+
+  try {
+    return await new Promise<{ poster: Blob | null; durationS: number | null }>(
+      (resolve) => {
+        let settled = false;
+        const finish = (value: {
+          poster: Blob | null;
+          durationS: number | null;
+        }) => {
+          if (settled) {
+            return;
+          }
+          settled = true;
+          clearTimeout(timeoutId);
+          resolve(value);
+        };
+
+        const timeoutId = setTimeout(() => {
+          finish({ poster: null, durationS: null });
+        }, VIDEO_POSTER_TIMEOUT_MS);
+
+        video.onerror = () => {
+          finish({ poster: null, durationS: null });
+        };
+
+        video.onloadedmetadata = () => {
+          const durationS =
+            Number.isFinite(video.duration) && video.duration >= 0
+              ? Math.round(video.duration)
+              : null;
+          const seekTarget =
+            Number.isFinite(video.duration) && video.duration > 0
+              ? Math.min(1, video.duration / 2)
+              : 0;
+
+          video.onseeked = () => {
+            try {
+              const vw = video.videoWidth;
+              const vh = video.videoHeight;
+              if (vw <= 0 || vh <= 0) {
+                finish({ poster: null, durationS });
+                return;
+              }
+              const scale = Math.min(
+                1,
+                VIDEO_POSTER_MAX_DIM / vw,
+                VIDEO_POSTER_MAX_DIM / vh,
+              );
+              const canvas = document.createElement('canvas');
+              canvas.width = Math.max(1, Math.round(vw * scale));
+              canvas.height = Math.max(1, Math.round(vh * scale));
+              const ctx = canvas.getContext('2d');
+              if (!ctx) {
+                finish({ poster: null, durationS });
+                return;
+              }
+              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
+              canvas.toBlob(
+                (blob) => finish({ poster: blob, durationS }),
+                'image/jpeg',
+                0.82,
+              );
+            } catch {
+              finish({ poster: null, durationS });
+            }
+          };
+
+          try {
+            video.currentTime = seekTarget;
+          } catch {
+            finish({ poster: null, durationS });
+          }
+        };
+
+        video.src = objectUrl;
+      },
+    );
+  } finally {
+    video.removeAttribute('src');
+    video.load();
+    URL.revokeObjectURL(objectUrl);
+  }
+}
+
+function parseUploadResponse(
+  rawText: string,
+): { upload?: Upload; errorMessage?: string } {
+  try {
+    const parsed: unknown = JSON.parse(rawText);
+    if (typeof parsed !== 'object' || parsed === null) {
+      return {};
+    }
+    const obj = parsed as {
+      upload?: Upload;
+      error?: { message?: unknown };
+    };
+    const errorMessage =
+      typeof obj.error?.message === 'string' ? obj.error.message : undefined;
+    return {
+      upload: obj.upload,
+      errorMessage,
+    };
+  } catch {
+    return {};
+  }
+}
+
+function makeQueueId(): string {
+  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
+    return crypto.randomUUID();
+  }
+  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
+}
+
+export function UploadButton({
+  onUploaded,
+  onError,
+  kinds = ALL_UPLOAD_KINDS,
+  multiple = true,
+  disabled = false,
+  intent,
+  className,
+}: UploadButtonProps) {
+  const t = useTranslations('uploads');
+  const fileInputId = useId();
+  const cameraInputId = useId();
+  const fileInputRef = useRef<HTMLInputElement | null>(null);
+  const cameraInputRef = useRef<HTMLInputElement | null>(null);
+
+  const [items, setItems] = useState<QueueItem[]>([]);
+  const [dragging, setDragging] = useState(false);
+
+  const itemsRef = useRef<QueueItem[]>([]);
+  const activeIdsRef = useRef<Set<string>>(new Set());
+  const cancelledIdsRef = useRef<Set<string>>(new Set());
+  const xhrsRef = useRef<Map<string, XMLHttpRequest>>(new Map());
+  const mountedRef = useRef(true);
+  const onUploadedRef = useRef(onUploaded);
+  const onErrorRef = useRef(onError);
+  const intentRef = useRef(intent);
+  const pumpRef = useRef<() => void>(() => {});
+
+  useEffect(() => {
+    onUploadedRef.current = onUploaded;
+    onErrorRef.current = onError;
+    intentRef.current = intent;
+  }, [onUploaded, onError, intent]);
+
+  useEffect(() => {
+    mountedRef.current = true;
+    const xhrs = xhrsRef.current;
+    return () => {
+      mountedRef.current = false;
+      for (const xhr of xhrs.values()) {
+        xhr.abort();
+      }
+      xhrs.clear();
+    };
+  }, []);
+
+  const updateItems = useCallback(
+    (updater: (prev: QueueItem[]) => QueueItem[]) => {
+      const next = updater(itemsRef.current);
+      itemsRef.current = next;
+      if (mountedRef.current) {
+        setItems(next);
+      }
+    },
+    [],
+  );
+
+  const runItemUpload = useCallback(
+    async (item: QueueItem) => {
+      const itemId = item.id;
+      activeIdsRef.current.add(itemId);
+
+      updateItems((prev) =>
+        prev.map((entry) =>
+          entry.id === itemId
+            ? { ...entry, status: 'preparing', progress: 0, error: null }
+            : entry,
+        ),
+      );
+
+      let uploadBlob: Blob = item.file;
+      let posterBlob: Blob | null = null;
+      let durationS: number | null = null;
+
+      try {
+        if (canShrinkInBrowser(item.file)) {
+          const shrunk = await decodeImageDimensionsAndDraw(item.file);
+          if (shrunk) {
+            uploadBlob = shrunk.blob;
+          }
+        } else if (
+          item.file.type.startsWith('video/') &&
+          intentRef.current !== 'audio'
+        ) {
+          const extracted = await extractVideoPoster(item.file);
+          posterBlob = extracted.poster;
+          durationS = extracted.durationS;
+        }
+      } catch {
+        // Fall back to original file when browser preparation cannot decode it.
+      }
+
+      if (cancelledIdsRef.current.has(itemId) || !mountedRef.current) {
+        activeIdsRef.current.delete(itemId);
+        pumpRef.current();
+        return;
+      }
+
+      updateItems((prev) =>
+        prev.map((entry) =>
+          entry.id === itemId
+            ? { ...entry, status: 'uploading', progress: 0 }
+            : entry,
+        ),
+      );
+
+      const formData = new FormData();
+      formData.append('file', uploadBlob, item.name);
+      if (intentRef.current === 'audio') {
+        formData.append('intent', 'audio');
+      }
+      if (durationS !== null) {
+        formData.append('durationS', String(durationS));
+      }
+      if (posterBlob) {
+        formData.append('poster', posterBlob, 'poster.jpg');
+      }
+
+      await new Promise<void>((resolve) => {
+        const xhr = new XMLHttpRequest();
+        xhrsRef.current.set(itemId, xhr);
+
+        xhr.upload.onprogress = (event) => {
+          if (!event.lengthComputable || cancelledIdsRef.current.has(itemId)) {
+            return;
+          }
+          const pct = Math.min(
+            99,
+            Math.max(0, Math.round((event.loaded / event.total) * 100)),
+          );
+          updateItems((prev) =>
+            prev.map((entry) =>
+              entry.id === itemId ? { ...entry, progress: pct } : entry,
+            ),
+          );
+        };
+
+        const handleFailure = (message: string) => {
+          xhrsRef.current.delete(itemId);
+          activeIdsRef.current.delete(itemId);
+          if (!cancelledIdsRef.current.has(itemId)) {
+            updateItems((prev) =>
+              prev.map((entry) =>
+                entry.id === itemId
+                  ? { ...entry, status: 'error', error: message }
+                  : entry,
+              ),
+            );
+            onErrorRef.current?.(message, item.name);
+          }
+          resolve();
+          pumpRef.current();
+        };
+
+        xhr.onload = () => {
+          xhrsRef.current.delete(itemId);
+          activeIdsRef.current.delete(itemId);
+
+          if (cancelledIdsRef.current.has(itemId)) {
+            resolve();
+            pumpRef.current();
+            return;
+          }
+
+          const parsed = parseUploadResponse(xhr.responseText);
+          if (xhr.status >= 200 && xhr.status < 300 && parsed.upload) {
+            updateItems((prev) => prev.filter((entry) => entry.id !== itemId));
+            onUploadedRef.current(parsed.upload);
+            resolve();
+            pumpRef.current();
+            return;
+          }
+
+          const message = parsed.errorMessage ?? t('errors.uploadFailed');
+          updateItems((prev) =>
+            prev.map((entry) =>
+              entry.id === itemId
+                ? { ...entry, status: 'error', error: message }
+                : entry,
+            ),
+          );
+          onErrorRef.current?.(message, item.name);
+          resolve();
+          pumpRef.current();
+        };
+
+        xhr.onerror = () => handleFailure(t('errors.networkError'));
+        xhr.onabort = () => {
+          xhrsRef.current.delete(itemId);
+          activeIdsRef.current.delete(itemId);
+          resolve();
+          pumpRef.current();
+        };
+
+        xhr.open('POST', '/api/uploads', true);
+        xhr.send(formData);
+      });
+    },
+    [t, updateItems],
+  );
+
+  const pumpQueue = useCallback(() => {
+    if (!mountedRef.current) {
+      return;
+    }
+
+    while (activeIdsRef.current.size < MAX_CONCURRENT_UPLOADS) {
+      const next = itemsRef.current.find(
+        (entry) =>
+          entry.status === 'queued' &&
+          !activeIdsRef.current.has(entry.id) &&
+          !cancelledIdsRef.current.has(entry.id),
+      );
+      if (!next) {
+        break;
+      }
+      void runItemUpload(next);
+    }
+  }, [runItemUpload]);
+
+  useEffect(() => {
+    pumpRef.current = pumpQueue;
+  }, [pumpQueue]);
+
+  const enqueueFiles = useCallback(
+    (incoming: File[]) => {
+      if (disabled || incoming.length === 0) {
+        return;
+      }
+
+      const selected = multiple ? incoming : incoming.slice(0, 1);
+      const nextItems: QueueItem[] = selected.map((file) => ({
+        id: makeQueueId(),
+        file,
+        name: file.name || 'upload',
+        size: file.size,
+        status: 'queued',
+        progress: 0,
+        error: null,
+      }));
+
+      updateItems((prev) => [...prev, ...nextItems]);
+      pumpQueue();
+    },
+    [disabled, multiple, pumpQueue, updateItems],
+  );
+
+  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
+    const fileList = event.target.files ? Array.from(event.target.files) : [];
+    event.target.value = '';
+    enqueueFiles(fileList);
+  };
+
+  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
+    if (disabled) {
+      return;
+    }
+    event.preventDefault();
+    event.dataTransfer.dropEffect = 'copy';
+    if (!dragging) {
+      setDragging(true);
+    }
+  };
+
+  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
+    if (
+      event.currentTarget.contains(event.relatedTarget as Node | null)
+    ) {
+      return;
+    }
+    setDragging(false);
+  };
+
+  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
+    event.preventDefault();
+    setDragging(false);
+    if (disabled) {
+      return;
+    }
+    const dropped = Array.from(event.dataTransfer.files);
+    enqueueFiles(dropped);
+  };
+
+  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
+    if (disabled) {
+      return;
+    }
+    const pastedFiles = Array.from(event.clipboardData.files);
+    if (pastedFiles.length > 0) {
+      event.preventDefault();
+      enqueueFiles(pastedFiles);
+    }
+  };
+
+  const handleRetry = (id: string) => {
+    cancelledIdsRef.current.delete(id);
+    updateItems((prev) =>
+      prev.map((entry) =>
+        entry.id === id
+          ? { ...entry, status: 'queued', progress: 0, error: null }
+          : entry,
+      ),
+    );
+    pumpQueue();
+  };
+
+  const handleRemoveQueueItem = (id: string) => {
+    cancelledIdsRef.current.add(id);
+    const activeXhr = xhrsRef.current.get(id);
+    if (activeXhr) {
+      activeXhr.abort();
+      xhrsRef.current.delete(id);
+    }
+    updateItems((prev) => prev.filter((entry) => entry.id !== id));
+  };
+
+  const effectiveKinds = kinds.length > 0 ? kinds : ALL_UPLOAD_KINDS;
+  const acceptsImages = effectiveKinds.includes('image');
+  const acceptAttr = getAcceptAttribute(effectiveKinds);
+
+  return (
+    <div
+      onDragEnter={handleDragOver}
+      onDragOver={handleDragOver}
+      onDragLeave={handleDragLeave}
+      onDrop={handleDrop}
+      onPaste={handlePaste}
+      className={cn(
+        'flex flex-col gap-3 rounded-card border border-dashed p-4 text-start transition-colors duration-150',
+        dragging
+          ? 'border-primary bg-primary-soft'
+          : 'border-line bg-card',
+        className,
+      )}
+    >
+      <input
+        id={fileInputId}
+        ref={fileInputRef}
+        data-testid="upload-file-input"
+        type="file"
+        accept={acceptAttr}
+        multiple={multiple}
+        disabled={disabled}
+        onChange={handleFileInputChange}
+        className="sr-only"
+      />
+
+      {acceptsImages ? (
+        <input
+          id={cameraInputId}
+          ref={cameraInputRef}
+          data-testid="upload-camera-input"
+          type="file"
+          accept="image/*"
+          capture="environment"
+          disabled={disabled}
+          onChange={handleFileInputChange}
+          className="sr-only"
+        />
+      ) : null}
+
+      <div className="flex flex-wrap items-center gap-2.5">
+        <Button
+          variant="primary"
+          disabled={disabled}
+          onClick={() => fileInputRef.current?.click()}
+        >
+          <UploadIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>
+            {multiple ? t('button.chooseFiles') : t('button.chooseFile')}
+          </span>
+        </Button>
+
+        {acceptsImages ? (
+          <Button
+            variant="secondary"
+            disabled={disabled}
+            onClick={() => cameraInputRef.current?.click()}
+          >
+            <Camera aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('button.takePhoto')}</span>
+          </Button>
+        ) : null}
+      </div>
+
+      <p className="text-sm text-muted">
+        {dragging ? t('button.dropActive') : t('button.dropHint')}
+      </p>
+      <p className="text-xs text-muted">{t('button.limitsHint')}</p>
+
+      {items.length > 0 ? (
+        <ul className="flex flex-col gap-2.5 border-t border-line pt-3">
+          {items.map((item) => (
+            <li
+              key={item.id}
+              className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
+            >
+              <div className="flex items-start justify-between gap-2">
+                <div className="min-w-0 flex-1">
+                  <p className="truncate text-sm font-medium text-ink">
+                    <Tech>{item.name}</Tech>
+                  </p>
+                  <p className="text-xs text-muted">
+                    <Tech>{formatFileSize(item.size)}</Tech>
+                    {item.status !== 'error' ? (
+                      <>
+                        {' · '}
+                        {item.status === 'preparing'
+                          ? t('button.preparing')
+                          : item.status === 'queued'
+                            ? t('button.queued')
+                            : t('button.uploading', { name: item.name })}
+                      </>
+                    ) : null}
+                  </p>
+                </div>
+
+                <div className="flex shrink-0 items-center gap-1">
+                  {item.status === 'error' ? (
+                    <Button
+                      variant="secondary"
+                      onClick={() => handleRetry(item.id)}
+                    >
+                      <RotateCw aria-hidden="true" className="h-4 w-4 shrink-0" />
+                      <span>{t('button.retry')}</span>
+                    </Button>
+                  ) : null}
+
+                  <IconButton
+                    label={
+                      item.status === 'error'
+                        ? t('button.remove', { name: item.name })
+                        : t('button.cancel', { name: item.name })
+                    }
+                    variant="quiet"
+                    onClick={() => handleRemoveQueueItem(item.id)}
+                  >
+                    <X className="h-4 w-4" />
+                  </IconButton>
+                </div>
+              </div>
+
+              {item.status === 'uploading' ||
+              item.status === 'preparing' ||
+              item.status === 'queued' ? (
+                <Progress
+                  value={item.progress}
+                  label={t('button.uploading', { name: item.name })}
+                  showValue
+                  size="sm"
+                />
+              ) : null}
+
+              {item.status === 'error' && item.error ? (
+                <p role="alert" className="text-xs font-medium text-danger">
+                  {item.error}
+                </p>
+              ) : null}
+            </li>
+          ))}
+        </ul>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx b/projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx
new file mode 100644
index 0000000..f544794
--- /dev/null
+++ b/projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx
@@ -0,0 +1,150 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Uploaded thumbnails are served from authenticated /api/uploads/[id]/thumb routes
+// that rely on browser session cookies rather than next/image's unauthenticated optimizer.
+
+import { FileText, Film, Music, X } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Badge, IconButton, Tech } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import { formatFileSize, type Upload } from '../types';
+
+export type UploadGridProps = {
+  uploads: readonly Upload[];
+  onRemove?: (upload: Upload) => void | Promise<void>;
+  onOpen?: (upload: Upload, index: number) => void;
+  removingIds?: ReadonlySet<string>;
+  className?: string;
+};
+
+export function UploadGrid({
+  uploads,
+  onRemove,
+  onOpen,
+  removingIds,
+  className,
+}: UploadGridProps) {
+  const t = useTranslations('uploads');
+
+  if (uploads.length === 0) {
+    return (
+      <p className={cn('text-sm text-muted', className)}>{t('grid.empty')}</p>
+    );
+  }
+
+  return (
+    <ul
+      aria-label={t('grid.listLabel')}
+      className={cn(
+        'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4',
+        className,
+      )}
+    >
+      {uploads.map((upload, index) => {
+        const isRemoving = removingIds?.has(upload.id) ?? false;
+        const previewSrc = upload.thumbUrl ?? (upload.kind === 'image' ? upload.url : null);
+
+        return (
+          <li
+            key={upload.id}
+            data-testid={`upload-card-${upload.kind}`}
+            aria-busy={isRemoving || undefined}
+            className="relative flex flex-col overflow-hidden rounded-card border border-line bg-card text-start"
+          >
+            {onRemove ? (
+              <div className="absolute end-1.5 top-1.5 z-10">
+                <IconButton
+                  label={t('grid.removeItem', { name: upload.originalName })}
+                  variant="secondary"
+                  loading={isRemoving}
+                  disabled={isRemoving}
+                  onClick={() => {
+                    void onRemove(upload);
+                  }}
+                  className="bg-card/95 shadow-sm"
+                >
+                  <X className="h-4 w-4" />
+                </IconButton>
+              </div>
+            ) : null}
+
+            {upload.kind === 'image' && previewSrc ? (
+              <button
+                type="button"
+                aria-label={t('grid.openPhoto', { name: upload.originalName })}
+                onClick={() => onOpen?.(upload, index)}
+                className="group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden bg-page focus-visible:outline-offset-[-3px]"
+              >
+                <img
+                  src={previewSrc}
+                  alt={upload.originalName}
+                  loading="lazy"
+                  className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
+                />
+              </button>
+            ) : upload.kind === 'document' ? (
+              <a
+                href={upload.url}
+                target="_blank"
+                rel="noopener noreferrer"
+                aria-label={t('grid.openDocument', { name: upload.originalName })}
+                className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-page p-4 text-center text-primary hover:bg-primary-soft"
+              >
+                <FileText aria-hidden="true" className="h-8 w-8" />
+                <Badge tone="info">{t('grid.pdfBadge')}</Badge>
+                {upload.pages !== null ? (
+                  <span className="text-xs text-muted">
+                    {t('grid.pages', { count: upload.pages })}
+                  </span>
+                ) : null}
+              </a>
+            ) : upload.kind === 'video' ? (
+              <a
+                href={upload.url}
+                target="_blank"
+                rel="noopener noreferrer"
+                aria-label={t('grid.openVideo', { name: upload.originalName })}
+                className="relative flex aspect-square w-full flex-col items-center justify-center gap-2 overflow-hidden bg-page text-primary hover:bg-primary-soft"
+              >
+                {previewSrc ? (
+                  <img
+                    src={previewSrc}
+                    alt={upload.originalName}
+                    loading="lazy"
+                    className="h-full w-full object-cover"
+                  />
+                ) : (
+                  <>
+                    <Film aria-hidden="true" className="h-8 w-8" />
+                    <Badge tone="neutral">{t('grid.videoBadge')}</Badge>
+                  </>
+                )}
+              </a>
+            ) : (
+              <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-page p-3">
+                <Music aria-hidden="true" className="h-7 w-7 text-primary" />
+                <Badge tone="neutral">{t('grid.audioBadge')}</Badge>
+                <audio
+                  controls
+                  preload="none"
+                  src={upload.url}
+                  className="w-full max-w-full"
+                />
+              </div>
+            )}
+
+            <div className="flex flex-col gap-0.5 border-t border-line p-2.5">
+              <p className="truncate text-xs font-medium text-ink">
+                <Tech>{upload.originalName}</Tech>
+              </p>
+              <p className="text-xs text-muted">
+                <Tech>{formatFileSize(upload.size)}</Tech>
+              </p>
+            </div>
+          </li>
+        );
+      })}
+    </ul>
+  );
+}
diff --git a/projects/sanad/product/src/modules/uploads/http.ts b/projects/sanad/product/src/modules/uploads/http.ts
new file mode 100644
index 0000000..6c50bb6
--- /dev/null
+++ b/projects/sanad/product/src/modules/uploads/http.ts
@@ -0,0 +1,424 @@
+import 'server-only';
+import { NextResponse } from 'next/server';
+import type { Db } from '@/db/client';
+import type { LocaleCode } from '@/db/schema';
+import { AppError, isAppError } from '@/lib/errors';
+import { aiStatus } from '@/server/ai';
+import type { SessionUser } from '@/server/auth';
+import {
+  apiRoute,
+  getLocalizedErrorMessage,
+  resolveRequestLocale,
+} from '@/server/http';
+import { readJob } from '@/server/jobs';
+import { enforceRateLimit } from '@/server/rate-limit';
+import { getStorage, type Storage } from '@/server/storage';
+import {
+  buildContentDisposition,
+  createUpload,
+  deleteUpload,
+  getLocalizedUploadErrorMessage,
+  getUploadRateLimitKey,
+  getUploadRecordForAccess,
+  parseByteRange,
+  type UploadServiceOptions,
+} from './service';
+import {
+  MAX_MULTIPART_REQUEST_BYTES,
+  MAX_POSTER_BYTES,
+  UPLOAD_RATE_LIMIT,
+  UPLOAD_RATE_WINDOW_SECONDS,
+  type UploadIntent,
+} from './types';
+
+export type RouteTestDeps = {
+  db?: Db;
+  storage?: Storage;
+  getSession?: (req: Request) => Promise<SessionUser | null>;
+};
+
+export function bufferToBodyInit(buf: Buffer): ArrayBuffer {
+  const copy = new Uint8Array(buf.byteLength);
+  copy.set(buf);
+  return copy.buffer;
+}
+
+export async function readBoundedMultipartFormData(
+  req: Request,
+  maxBytes: number = MAX_MULTIPART_REQUEST_BYTES,
+): Promise<FormData> {
+  const contentType = req.headers.get('content-type') ?? '';
+  if (!contentType.toLowerCase().includes('multipart/form-data')) {
+    throw new AppError('bad_request', 400, { detail: 'missing_file' });
+  }
+
+  const contentLengthHeader = req.headers.get('content-length');
+  if (contentLengthHeader !== null) {
+    const parsedLength = Number(contentLengthHeader);
+    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
+      throw new AppError('too_large', 413, {
+        detail: 'file_too_large',
+        maxBytes,
+      });
+    }
+  }
+
+  let bodyBytes: Uint8Array<ArrayBuffer>;
+  if (req.body) {
+    const reader = req.body.getReader();
+    const chunks: Uint8Array[] = [];
+    let totalBytes = 0;
+
+    try {
+      while (true) {
+        const { done, value } = await reader.read();
+        if (done) {
+          break;
+        }
+        if (value) {
+          totalBytes += value.byteLength;
+          if (totalBytes > maxBytes) {
+            await reader.cancel().catch(() => {});
+            throw new AppError('too_large', 413, {
+              detail: 'file_too_large',
+              maxBytes,
+            });
+          }
+          chunks.push(value);
+        }
+      }
+    } finally {
+      reader.releaseLock();
+    }
+
+    const combined = new Uint8Array(totalBytes);
+    let offset = 0;
+    for (const chunk of chunks) {
+      combined.set(chunk, offset);
+      offset += chunk.byteLength;
+    }
+    bodyBytes = combined;
+  } else {
+    const arr = await req.arrayBuffer();
+    if (arr.byteLength > maxBytes) {
+      throw new AppError('too_large', 413, {
+        detail: 'file_too_large',
+        maxBytes,
+      });
+    }
+    bodyBytes = new Uint8Array(arr);
+  }
+
+  try {
+    const synthetic = new Response(bodyBytes.buffer, {
+      headers: { 'content-type': contentType },
+    });
+    return await synthetic.formData();
+  } catch {
+    throw new AppError('bad_request', 400, { detail: 'missing_file' });
+  }
+}
+
+function isFileLike(value: unknown): value is Blob & { name?: string } {
+  return (
+    typeof value === 'object' &&
+    value !== null &&
+    'arrayBuffer' in value &&
+    typeof (value as { arrayBuffer?: unknown }).arrayBuffer === 'function'
+  );
+}
+
+function buildUploadAppErrorResponse(
+  locale: LocaleCode,
+  error: AppError,
+): Response {
+  const specificMessage = getLocalizedUploadErrorMessage(
+    locale,
+    error.code,
+    error.details,
+  );
+  const message =
+    specificMessage ?? getLocalizedErrorMessage(locale, error.code);
+  const body =
+    error.details !== undefined
+      ? { error: { code: error.code, message, details: error.details } }
+      : { error: { code: error.code, message } };
+  return NextResponse.json(body, { status: error.status });
+}
+
+export function createUploadsPostRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, req }) => {
+      const locale = resolveRequestLocale(req, user);
+      try {
+        await enforceRateLimit(
+          getUploadRateLimitKey(user.id),
+          UPLOAD_RATE_LIMIT,
+          UPLOAD_RATE_WINDOW_SECONDS,
+          { db: deps.db },
+        );
+
+        const formData = await readBoundedMultipartFormData(
+          req,
+          MAX_MULTIPART_REQUEST_BYTES,
+        );
+
+        const fileEntries = formData.getAll('file');
+        if (fileEntries.length === 0) {
+          throw new AppError('bad_request', 400, { detail: 'missing_file' });
+        }
+        if (fileEntries.length > 1) {
+          throw new AppError('bad_request', 400, {
+            detail: 'multiple_files_not_allowed',
+          });
+        }
+
+        const fileEntry = fileEntries[0];
+        if (!isFileLike(fileEntry)) {
+          throw new AppError('bad_request', 400, { detail: 'missing_file' });
+        }
+
+        const rawIntent = formData.get('intent');
+        const intent: UploadIntent | undefined =
+          typeof rawIntent === 'string' &&
+          rawIntent.trim().toLowerCase() === 'audio'
+            ? 'audio'
+            : undefined;
+
+        const rawDuration = formData.get('durationS');
+        let durationS: number | null = null;
+        if (typeof rawDuration === 'string' && rawDuration.trim().length > 0) {
+          const parsedDuration = Number(rawDuration);
+          if (Number.isFinite(parsedDuration) && parsedDuration >= 0) {
+            durationS = parsedDuration;
+          }
+        }
+
+        let posterBuffer: Buffer | null = null;
+        const posterEntry = formData.get('poster');
+        if (posterEntry !== null && isFileLike(posterEntry)) {
+          if (posterEntry.size > MAX_POSTER_BYTES) {
+            throw new AppError('too_large', 413, {
+              detail: 'file_too_large',
+              kind: 'image',
+              maxBytes: MAX_POSTER_BYTES,
+            });
+          }
+          if (posterEntry.size > 0) {
+            posterBuffer = Buffer.from(await posterEntry.arrayBuffer());
+          }
+        }
+
+        const dataBuffer = Buffer.from(await fileEntry.arrayBuffer());
+        const originalName =
+          typeof fileEntry.name === 'string' && fileEntry.name.length > 0
+            ? fileEntry.name
+            : 'upload';
+
+        const serviceOpts: UploadServiceOptions = {
+          db: deps.db,
+          storage: deps.storage,
+        };
+
+        const upload = await createUpload(
+          {
+            userId: user.id,
+            data: dataBuffer,
+            originalName,
+            intent,
+            poster: posterBuffer,
+            durationS,
+          },
+          serviceOpts,
+        );
+
+        return NextResponse.json({ upload }, { status: 201 });
+      } catch (error) {
+        if (isAppError(error)) {
+          return buildUploadAppErrorResponse(locale, error);
+        }
+        throw error;
+      }
+    },
+  );
+}
+
+export function createUploadByIdGetRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params, req }) => {
+      const id = params.id?.trim();
+      if (!id) {
+        throw new AppError('not_found', 404);
+      }
+
+      const serviceOpts: UploadServiceOptions = {
+        db: deps.db,
+        storage: deps.storage,
+      };
+      const record = await getUploadRecordForAccess(user, id, serviceOpts);
+      const storage = deps.storage ?? getStorage();
+
+      const csp =
+        record.mime === 'application/pdf'
+          ? "frame-ancestors 'self'"
+          : "sandbox; default-src 'none'";
+
+      const baseHeaders: Record<string, string> = {
+        'Content-Type': record.mime,
+        'X-Content-Type-Options': 'nosniff',
+        'Content-Security-Policy': csp,
+        'Cache-Control': 'private, max-age=3600',
+        'Content-Disposition': buildContentDisposition(
+          'inline',
+          record.originalName,
+        ),
+      };
+
+      const supportsRange =
+        record.kind === 'audio' || record.kind === 'video';
+      const rangeHeader = req.headers.get('range');
+
+      if (supportsRange) {
+        baseHeaders['Accept-Ranges'] = 'bytes';
+      }
+
+      if (supportsRange && rangeHeader !== null) {
+        const parsed = parseByteRange(rangeHeader, record.size);
+        if (!parsed.ok) {
+          return new Response(null, {
+            status: 416,
+            headers: {
+              'Content-Range': `bytes */${record.size}`,
+              'Accept-Ranges': 'bytes',
+              'X-Content-Type-Options': 'nosniff',
+              'Cache-Control': 'private, max-age=3600',
+            },
+          });
+        }
+
+        const slice = storage.getRange
+          ? await storage.getRange(record.storageKey, parsed.start, parsed.end)
+          : (await storage.get(record.storageKey)).subarray(
+              parsed.start,
+              parsed.end + 1,
+            );
+
+        return new Response(bufferToBodyInit(slice), {
+          status: 206,
+          headers: {
+            ...baseHeaders,
+            'Content-Range': `bytes ${parsed.start}-${parsed.end}/${record.size}`,
+            'Content-Length': String(slice.byteLength),
+          },
+        });
+      }
+
+      const data = await storage.get(record.storageKey);
+      return new Response(bufferToBodyInit(data), {
+        status: 200,
+        headers: {
+          ...baseHeaders,
+          'Content-Length': String(data.byteLength),
+        },
+      });
+    },
+  );
+}
+
+export function createUploadByIdDeleteRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params, req }) => {
+      const id = params.id?.trim();
+      if (!id) {
+        throw new AppError('not_found', 404);
+      }
+
+      const locale = resolveRequestLocale(req, user);
+      try {
+        return await deleteUpload(user.id, id, {
+          db: deps.db,
+          storage: deps.storage,
+        });
+      } catch (error) {
+        if (isAppError(error)) {
+          return buildUploadAppErrorResponse(locale, error);
+        }
+        throw error;
+      }
+    },
+  );
+}
+
+export function createUploadThumbGetRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params }) => {
+      const id = params.id?.trim();
+      if (!id) {
+        throw new AppError('not_found', 404);
+      }
+
+      const serviceOpts: UploadServiceOptions = {
+        db: deps.db,
+        storage: deps.storage,
+      };
+      const record = await getUploadRecordForAccess(user, id, serviceOpts);
+      if (!record.thumbKey) {
+        throw new AppError('not_found', 404);
+      }
+
+      const storage = deps.storage ?? getStorage();
+      const thumb = await storage.get(record.thumbKey);
+
+      return new Response(bufferToBodyInit(thumb), {
+        status: 200,
+        headers: {
+          'Content-Type': 'image/webp',
+          'Content-Length': String(thumb.byteLength),
+          'X-Content-Type-Options': 'nosniff',
+          'Content-Security-Policy': "sandbox; default-src 'none'",
+          'Cache-Control': 'private, max-age=3600',
+          'Content-Disposition': buildContentDisposition(
+            'inline',
+            `${record.originalName}.webp`,
+          ),
+        },
+      });
+    },
+  );
+}
+
+export function createJobByIdGetRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params }) => {
+      const id = params.id?.trim();
+      if (!id) {
+        throw new AppError('not_found', 404);
+      }
+
+      const snapshot = await readJob(user.id, id, { db: deps.db });
+      return NextResponse.json(snapshot, {
+        headers: {
+          'Cache-Control': 'no-store',
+        },
+      });
+    },
+  );
+}
+
+export function createAiStatusGetRoute(deps: RouteTestDeps = {}) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async () => {
+      return NextResponse.json(aiStatus(), {
+        headers: {
+          'Cache-Control': 'no-store',
+        },
+      });
+    },
+  );
+}
diff --git a/projects/sanad/product/src/modules/uploads/service.ts b/projects/sanad/product/src/modules/uploads/service.ts
new file mode 100644
index 0000000..25e3624
--- /dev/null
+++ b/projects/sanad/product/src/modules/uploads/service.ts
@@ -0,0 +1,937 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, asc, eq, inArray, sql } from 'drizzle-orm';
+import sharp from 'sharp';
+import { getDocumentProxy } from 'unpdf';
+import arUploads from '../../../messages/ar/uploads.json';
+import enUploads from '../../../messages/en/uploads.json';
+import { getDb, type Db } from '@/db/client';
+import {
+  documents,
+  messages,
+  practicalSubmissions,
+  projectUploads,
+  uploads,
+  visuals,
+  type LocaleCode,
+} from '@/db/schema';
+import { getEnv } from '@/lib/env';
+import { AppError, isAppError, type ErrorCode } from '@/lib/errors';
+import type { AiPart } from '@/server/ai';
+import type { SessionUser } from '@/server/auth';
+import { logEvent } from '@/server/log';
+import { deleteRateLimitKeys } from '@/server/rate-limit';
+import {
+  buildUploadStorageKey,
+  getStorage,
+  type Storage,
+} from '@/server/storage';
+import { sniffFileTypeOrThrow } from './sniff';
+import {
+  getUploadThumbUrl,
+  getUploadUrl,
+  MAX_AI_PART_FILES,
+  MAX_AI_PART_TOTAL_BYTES,
+  MAX_IMAGE_DIMENSION,
+  MAX_INPUT_PIXELS,
+  MAX_POSTER_BYTES,
+  THUMB_MAX_DIMENSION,
+  UPLOAD_LIMITS_BYTES,
+  type Upload,
+  type UploadIntent,
+  type UploadRecord,
+} from './types';
+
+export type UploadAccessUser = Pick<SessionUser, 'id' | 'role'>;
+
+export type UploadAccessRule = (
+  user: UploadAccessUser,
+  upload: Upload,
+) => boolean | Promise<boolean>;
+
+export const ownerUploadAccessRule: UploadAccessRule = (user, upload) =>
+  upload.userId === user.id;
+
+export const uploadAccessRules: UploadAccessRule[] = [ownerUploadAccessRule];
+
+export async function canReadUpload(
+  user: UploadAccessUser,
+  upload: Upload,
+): Promise<boolean> {
+  for (const rule of uploadAccessRules) {
+    if (await rule(user, upload)) {
+      return true;
+    }
+  }
+  return false;
+}
+
+export type UploadServiceOptions = {
+  db?: Db;
+  storage?: Storage;
+};
+
+export type CreateUploadInput = {
+  userId: string;
+  data: Buffer;
+  originalName: string;
+  intent?: UploadIntent;
+  poster?: Buffer | null;
+  durationS?: number | null;
+};
+
+export type ParsedByteRange =
+  | { ok: true; start: number; end: number }
+  | { ok: false };
+
+const UPLOAD_ERROR_CATALOGUES = {
+  en: enUploads.errors,
+  ar: arUploads.errors,
+} as const;
+
+export function getUploadRateLimitKey(userId: string): string {
+  const secret = getEnv().BETTER_AUTH_SECRET ?? 'sanad-uploads-rate-limit';
+  const digest = crypto
+    .createHmac('sha256', secret)
+    .update(`uploads:create:${userId}`, 'utf8')
+    .digest('hex');
+  return `uploads:create:${digest}`;
+}
+
+export function sanitizeOriginalName(
+  rawName: string | undefined,
+  fallbackExt: string,
+): string {
+  const base = (rawName ?? '')
+    .replace(/[\x00-\x1f\x7f]/g, '')
+    .replace(/^.*[\\/]/, '')
+    .trim();
+
+  if (base.length === 0 || base === '.' || base === '..') {
+    return `upload.${fallbackExt}`;
+  }
+
+  return base.slice(0, 200);
+}
+
+function encodeRfc5987(value: string): string {
+  return encodeURIComponent(value).replace(
+    /['()*]/g,
+    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
+  );
+}
+
+export function buildContentDisposition(
+  disposition: 'inline' | 'attachment',
+  originalName: string,
+): string {
+  const cleaned = originalName
+    .replace(/[\x00-\x1f\x7f]/g, '')
+    .replace(/[\\/]/g, '_')
+    .trim();
+  const safeUtf8 = cleaned.length > 0 ? cleaned.slice(0, 200) : 'file';
+  const asciiFallback = safeUtf8
+    .replace(/[^\x20-\x7e]/g, '_')
+    .replace(/["\\;]/g, '_')
+    .trim();
+  const finalAscii = asciiFallback.length > 0 ? asciiFallback : 'file';
+  return `${disposition}; filename="${finalAscii}"; filename*=UTF-8''${encodeRfc5987(safeUtf8)}`;
+}
+
+export function parseByteRange(
+  rangeHeader: string,
+  totalSize: number,
+): ParsedByteRange {
+  if (totalSize <= 0) {
+    return { ok: false };
+  }
+
+  const trimmed = rangeHeader.trim();
+  if (!trimmed.toLowerCase().startsWith('bytes=')) {
+    return { ok: false };
+  }
+
+  const spec = trimmed.slice('bytes='.length).trim();
+  if (spec.length === 0 || spec.includes(',')) {
+    return { ok: false };
+  }
+
+  const dashIndex = spec.indexOf('-');
+  if (dashIndex === -1 || spec.indexOf('-', dashIndex + 1) !== -1) {
+    return { ok: false };
+  }
+
+  const startStr = spec.slice(0, dashIndex).trim();
+  const endStr = spec.slice(dashIndex + 1).trim();
+
+  if (startStr.length === 0 && endStr.length === 0) {
+    return { ok: false };
+  }
+
+  if (startStr.length === 0) {
+    if (!/^\d+$/.test(endStr)) {
+      return { ok: false };
+    }
+    const suffixLength = Number.parseInt(endStr, 10);
+    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
+      return { ok: false };
+    }
+    const start = Math.max(0, totalSize - suffixLength);
+    return { ok: true, start, end: totalSize - 1 };
+  }
+
+  if (!/^\d+$/.test(startStr)) {
+    return { ok: false };
+  }
+  const start = Number.parseInt(startStr, 10);
+  if (!Number.isSafeInteger(start) || start < 0 || start >= totalSize) {
+    return { ok: false };
+  }
+
+  if (endStr.length === 0) {
+    return { ok: true, start, end: totalSize - 1 };
+  }
+
+  if (!/^\d+$/.test(endStr)) {
+    return { ok: false };
+  }
+  const parsedEnd = Number.parseInt(endStr, 10);
+  if (!Number.isSafeInteger(parsedEnd) || parsedEnd < start) {
+    return { ok: false };
+  }
+
+  return { ok: true, start, end: Math.min(parsedEnd, totalSize - 1) };
+}
+
+export function toUploadDto(row: typeof uploads.$inferSelect): Upload {
+  const hasThumb = row.thumbKey !== null && row.thumbKey.length > 0;
+  return {
+    id: row.id,
+    userId: row.userId,
+    kind: row.kind,
+    mime: row.mime,
+    size: row.size,
+    originalName: row.originalName,
+    width: row.width,
+    height: row.height,
+    durationS: row.durationS,
+    pages: row.pages,
+    sha256: row.sha256,
+    hasThumb,
+    url: getUploadUrl(row.id),
+    thumbUrl: hasThumb ? getUploadThumbUrl(row.id) : null,
+    createdAt: row.createdAt.toISOString(),
+    updatedAt: row.updatedAt.toISOString(),
+  };
+}
+
+function toUploadRecord(row: typeof uploads.$inferSelect): UploadRecord {
+  return {
+    ...toUploadDto(row),
+    storageKey: row.storageKey,
+    thumbKey: row.thumbKey,
+  };
+}
+
+function isPixelLimitError(error: unknown): boolean {
+  if (!(error instanceof Error)) {
+    return false;
+  }
+  return /pixel limit/i.test(error.message);
+}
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
+type ProcessedImageResult = {
+  data: Buffer;
+  thumb: Buffer;
+  mime: 'image/jpeg' | 'image/png';
+  ext: 'jpg' | 'png';
+  width: number;
+  height: number;
+};
+
+async function processImageBuffer(
+  buffer: Buffer,
+  isPngSource: boolean,
+): Promise<ProcessedImageResult> {
+  try {
+    const meta = await sharp(buffer, {
+      limitInputPixels: MAX_INPUT_PIXELS,
+      failOn: 'error',
+    }).metadata();
+
+    if (
+      typeof meta.width === 'number' &&
+      typeof meta.height === 'number' &&
+      meta.width * meta.height > MAX_INPUT_PIXELS
+    ) {
+      throw new AppError('too_large', 413, {
+        detail: 'image_dimensions_too_large',
+        maxPixels: MAX_INPUT_PIXELS,
+      });
+    }
+
+    const keepAsPng = isPngSource && Boolean(meta.hasAlpha);
+
+    let pipeline = sharp(buffer, {
+      limitInputPixels: MAX_INPUT_PIXELS,
+      failOn: 'error',
+    })
+      .rotate()
+      .resize({
+        width: MAX_IMAGE_DIMENSION,
+        height: MAX_IMAGE_DIMENSION,
+        fit: 'inside',
+        withoutEnlargement: true,
+      });
+
+    if (keepAsPng) {
+      pipeline = pipeline.png({ compressionLevel: 9 });
+    } else {
+      pipeline = pipeline.jpeg({ quality: 85 });
+    }
+
+    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
+
+    const thumb = await sharp(data, {
+      limitInputPixels: MAX_INPUT_PIXELS,
+    })
+      .resize({
+        width: THUMB_MAX_DIMENSION,
+        height: THUMB_MAX_DIMENSION,
+        fit: 'inside',
+        withoutEnlargement: true,
+      })
+      .webp({ quality: 80 })
+      .toBuffer();
+
+    return {
+      data,
+      thumb,
+      mime: keepAsPng ? 'image/png' : 'image/jpeg',
+      ext: keepAsPng ? 'png' : 'jpg',
+      width: info.width,
+      height: info.height,
+    };
+  } catch (error) {
+    if (isAppError(error)) {
+      throw error;
+    }
+    if (isPixelLimitError(error)) {
+      throw new AppError('too_large', 413, {
+        detail: 'image_dimensions_too_large',
+        maxPixels: MAX_INPUT_PIXELS,
+      });
+    }
+    throw new AppError('bad_request', 400, { detail: 'image_corrupt' });
+  }
+}
+
+async function processPosterBuffer(
+  buffer: Buffer,
+): Promise<{ thumb: Buffer; width: number; height: number }> {
+  if (buffer.byteLength > MAX_POSTER_BYTES) {
+    throw new AppError('too_large', 413, {
+      detail: 'file_too_large',
+      kind: 'image',
+      maxBytes: MAX_POSTER_BYTES,
+    });
+  }
+
+  const sniffed = sniffFileTypeOrThrow(buffer);
+  if (sniffed.kind !== 'image' || sniffed.format === 'heic') {
+    throw new AppError('bad_request', 400, { detail: 'poster_invalid' });
+  }
+
+  try {
+    const meta = await sharp(buffer, {
+      limitInputPixels: MAX_INPUT_PIXELS,
+      failOn: 'error',
+    }).metadata();
+
+    if (
+      typeof meta.width === 'number' &&
+      typeof meta.height === 'number' &&
+      meta.width * meta.height > MAX_INPUT_PIXELS
+    ) {
+      throw new AppError('too_large', 413, {
+        detail: 'image_dimensions_too_large',
+        maxPixels: MAX_INPUT_PIXELS,
+      });
+    }
+
+    const { data: thumb, info } = await sharp(buffer, {
+      limitInputPixels: MAX_INPUT_PIXELS,
+      failOn: 'error',
+    })
+      .rotate()
+      .resize({
+        width: THUMB_MAX_DIMENSION,
+        height: THUMB_MAX_DIMENSION,
+        fit: 'inside',
+        withoutEnlargement: true,
+      })
+      .webp({ quality: 80 })
+      .toBuffer({ resolveWithObject: true });
+
+    return {
+      thumb,
+      width: info.width,
+      height: info.height,
+    };
+  } catch (error) {
+    if (isAppError(error)) {
+      throw error;
+    }
+    if (isPixelLimitError(error)) {
+      throw new AppError('too_large', 413, {
+        detail: 'image_dimensions_too_large',
+        maxPixels: MAX_INPUT_PIXELS,
+      });
+    }
+    throw new AppError('bad_request', 400, { detail: 'poster_invalid' });
+  }
+}
+
+async function inspectPdfBuffer(buffer: Buffer): Promise<{ pages: number }> {
+  const bytesCopy = new Uint8Array(buffer);
+  let proxy: Awaited<ReturnType<typeof getDocumentProxy>> | null = null;
+  try {
+    proxy = await getDocumentProxy(bytesCopy);
+    const numPages = proxy.numPages;
+    if (!Number.isInteger(numPages) || numPages <= 0) {
+      throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
+    }
+    return { pages: numPages };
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
+      await proxy.destroy().catch(() => {});
+    }
+  }
+}
+
+function normalizeDuration(value: number | null | undefined): number | null {
+  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
+    return null;
+  }
+  return Math.min(86_400, Math.round(value));
+}
+
+export async function createUpload(
+  input: CreateUploadInput,
+  opts: UploadServiceOptions = {},
+): Promise<Upload> {
+  if (!Buffer.isBuffer(input.data) || input.data.byteLength === 0) {
+    throw new AppError('bad_request', 400, { detail: 'missing_file' });
+  }
+
+  const sniffed = sniffFileTypeOrThrow(input.data, { intent: input.intent });
+
+  if (sniffed.format === 'heic') {
+    throw new AppError('unsupported_type', 415, { detail: 'heic' });
+  }
+
+  const maxBytes = UPLOAD_LIMITS_BYTES[sniffed.kind];
+  if (input.data.byteLength > maxBytes) {
+    throw new AppError('too_large', 413, {
+      detail: 'file_too_large',
+      kind: sniffed.kind,
+      maxBytes,
+    });
+  }
+
+  const uploadId = crypto.randomUUID();
+  let finalData = input.data;
+  let finalMime = sniffed.mime;
+  let finalExt = sniffed.ext;
+  let thumbData: Buffer | null = null;
+  let width: number | null = null;
+  let height: number | null = null;
+  let pages: number | null = null;
+  let durationS: number | null = null;
+
+  if (sniffed.kind === 'image') {
+    const processed = await processImageBuffer(
+      input.data,
+      sniffed.format === 'png',
+    );
+    finalData = processed.data;
+    thumbData = processed.thumb;
+    finalMime = processed.mime;
+    finalExt = processed.ext;
+    width = processed.width;
+    height = processed.height;
+  } else if (sniffed.kind === 'document') {
+    const pdfInfo = await inspectPdfBuffer(input.data);
+    pages = pdfInfo.pages;
+  } else if (sniffed.kind === 'video') {
+    durationS = normalizeDuration(input.durationS);
+    if (input.poster && input.poster.byteLength > 0) {
+      const poster = await processPosterBuffer(input.poster);
+      thumbData = poster.thumb;
+      width = poster.width;
+      height = poster.height;
+    }
+  } else if (sniffed.kind === 'audio') {
+    durationS = normalizeDuration(input.durationS);
+  }
+
+  const originalName = sanitizeOriginalName(input.originalName, finalExt);
+  const storageKey = buildUploadStorageKey(
+    input.userId,
+    uploadId,
+    `file.${finalExt}`,
+  );
+  const thumbKey = thumbData
+    ? buildUploadStorageKey(input.userId, uploadId, 'thumb.webp')
+    : null;
+  const sha256 = crypto.createHash('sha256').update(finalData).digest('hex');
+
+  const storage = opts.storage ?? getStorage();
+  const db = opts.db ?? (await getDb());
+
+  const writtenKeys: string[] = [];
+  try {
+    await storage.put(storageKey, finalData, finalMime);
+    writtenKeys.push(storageKey);
+
+    if (thumbData && thumbKey) {
+      await storage.put(thumbKey, thumbData, 'image/webp');
+      writtenKeys.push(thumbKey);
+    }
+
+    const now = new Date();
+    const [inserted] = await db
+      .insert(uploads)
+      .values({
+        id: uploadId,
+        userId: input.userId,
+        kind: sniffed.kind,
+        mime: finalMime,
+        size: finalData.byteLength,
+        storageKey,
+        thumbKey,
+        originalName,
+        width,
+        height,
+        durationS,
+        pages,
+        sha256,
+        createdAt: now,
+        updatedAt: now,
+      })
+      .returning();
+
+    if (!inserted) {
+      throw new AppError('internal', 500);
+    }
+
+    logEvent('info', 'upload.created', {
+      uploadId: inserted.id,
+      kind: inserted.kind,
+      mime: inserted.mime,
+      size: inserted.size,
+      hasThumb: inserted.thumbKey !== null,
+      pages: inserted.pages,
+    });
+
+    return toUploadDto(inserted);
+  } catch (error) {
+    for (const key of writtenKeys) {
+      await storage.delete(key).catch(() => {});
+    }
+    throw error;
+  }
+}
+
+export async function saveGeneratedImage(
+  userId: string,
+  data: Buffer,
+  mime: string,
+  name: string,
+  opts: UploadServiceOptions = {},
+): Promise<Upload> {
+  void mime;
+  const sniffed = sniffFileTypeOrThrow(data);
+  if (sniffed.kind !== 'image' || sniffed.format === 'heic') {
+    throw new AppError('unsupported_type', 415);
+  }
+  return createUpload(
+    {
+      userId,
+      data,
+      originalName: name,
+    },
+    opts,
+  );
+}
+
+export async function getUpload(
+  userId: string,
+  uploadId: string,
+  opts: UploadServiceOptions = {},
+): Promise<Upload> {
+  const db = opts.db ?? (await getDb());
+  const [row] = await db
+    .select()
+    .from(uploads)
+    .where(and(eq(uploads.id, uploadId), eq(uploads.userId, userId)))
+    .limit(1);
+
+  if (!row) {
+    throw new AppError('not_found', 404);
+  }
+
+  return toUploadDto(row);
+}
+
+export async function getUploadRecordForAccess(
+  user: UploadAccessUser,
+  uploadId: string,
+  opts: UploadServiceOptions = {},
+): Promise<UploadRecord> {
+  const db = opts.db ?? (await getDb());
+  const [row] = await db
+    .select()
+    .from(uploads)
+    .where(eq(uploads.id, uploadId))
+    .limit(1);
+
+  if (!row) {
+    throw new AppError('not_found', 404);
+  }
+
+  const record = toUploadRecord(row);
+  const allowed = await canReadUpload(user, record);
+  if (!allowed) {
+    throw new AppError('not_found', 404);
+  }
+
+  return record;
+}
+
+export async function listUserUploads(
+  userId: string,
+  opts: UploadServiceOptions = {},
+): Promise<Upload[]> {
+  const db = opts.db ?? (await getDb());
+  const rows = await db
+    .select()
+    .from(uploads)
+    .where(eq(uploads.userId, userId))
+    .orderBy(asc(uploads.createdAt));
+
+  return rows.map(toUploadDto);
+}
+
+async function findUploadReferences(
+  db: Db,
+  uploadId: string,
+): Promise<string[]> {
+  const usedBy: string[] = [];
+  const jsonArrayParam = JSON.stringify([uploadId]);
+
+  const [projRef] = await db
+    .select({ id: projectUploads.id })
+    .from(projectUploads)
+    .where(eq(projectUploads.uploadId, uploadId))
+    .limit(1);
+  if (projRef) {
+    usedBy.push('project');
+  }
+
+  const [msgRef] = await db
+    .select({ id: messages.id })
+    .from(messages)
+    .where(sql`${messages.uploadIds} @> ${jsonArrayParam}::jsonb`)
+    .limit(1);
+  if (msgRef) {
+    usedBy.push('message');
+  }
+
+  const [visualRef] = await db
+    .select({ id: visuals.id })
+    .from(visuals)
+    .where(eq(visuals.uploadId, uploadId))
+    .limit(1);
+  if (visualRef) {
+    usedBy.push('guide');
+  }
+
+  const [docRef] = await db
+    .select({ id: documents.id })
+    .from(documents)
+    .where(eq(documents.uploadId, uploadId))
+    .limit(1);
+  if (docRef) {
+    usedBy.push('document');
+  }
+
+  const [submissionRef] = await db
+    .select({ id: practicalSubmissions.id })
+    .from(practicalSubmissions)
+    .where(sql`${practicalSubmissions.uploadIds} @> ${jsonArrayParam}::jsonb`)
+    .limit(1);
+  if (submissionRef) {
+    usedBy.push('submission');
+  }
+
+  return usedBy;
+}
````

Cut off after 3000 of 6225 lines. See the rest with: git show 23381b0
