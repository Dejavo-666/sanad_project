# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `2b8d47d`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/identification.json                      |  154 ++++
 projects/sanad/product/messages/ar/projects.json                            |    4 +
 projects/sanad/product/messages/en/identification.json                      |  154 ++++
 projects/sanad/product/messages/en/projects.json                            |    4 +
 .../src/app/api/projects/[id]/identifications/[iid]/confirm/route.ts        |    3 +
 projects/sanad/product/src/app/api/projects/[id]/identify/route.ts          |    7 +
 .../sanad/product/src/app/api/projects/[id]/measurements/[mid]/route.ts     |    3 +
 projects/sanad/product/src/app/api/projects/[id]/measurements/route.ts      |    9 +
 .../sanad/product/src/modules/identification/components/AttributeTable.tsx  |  131 ++++
 .../src/modules/identification/components/IdentificationWorkspace.tsx       | 1353 +++++++++++++++++++++++++++++++++
 .../product/src/modules/identification/components/MeasurementPanel.tsx      |  303 ++++++++
 projects/sanad/product/src/modules/identification/http.ts                   |  209 ++++++
 projects/sanad/product/src/modules/identification/jobs.ts                   |   20 +-
 projects/sanad/product/src/modules/identification/normalize.ts              | 1396 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/identification/prompts.ts                |  147 ++++
 projects/sanad/product/src/modules/identification/service.ts                | 1183 +++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/identification/types.ts                  |  273 +++++++
 projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx  |   15 +
 .../src/modules/projects/components/sections/IdentificationSection.tsx      |   48 +-
 projects/sanad/product/src/modules/projects/types.ts                        |    2 +
 projects/sanad/product/tests/e2e/identification.spec.ts                     |  132 ++++
 projects/sanad/product/tests/fixtures/ai/identify.match.json                |   78 ++
 projects/sanad/product/tests/fixtures/ai/identify.read.json                 |   31 +
 projects/sanad/product/tests/unit/identification/normalize.test.ts          |  269 +++++++
 projects/sanad/product/tests/unit/identification/service.test.ts            |  324 ++++++++
 projects/sanad/product/tests/unit/senior/10-identification/http.test.ts     |  598 +++++++++++++++
 .../sanad/product/tests/unit/senior/10-identification/measurements.test.ts  |  177 +++++
 .../product/tests/unit/senior/10-identification/normalize.edge.test.ts      |  693 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/10-identification/prompts.test.ts  |  154 ++++
 .../sanad/product/tests/unit/senior/10-identification/service.edge.test.ts  |  605 +++++++++++++++
 30 files changed, 8473 insertions(+), 6 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/identification.json b/projects/sanad/product/messages/ar/identification.json
new file mode 100644
index 0000000..c6803a8
--- /dev/null
+++ b/projects/sanad/product/messages/ar/identification.json
@@ -0,0 +1,154 @@
+{
+  "section": {
+    "title": "تعريف المنتج",
+    "description": "أخبر التطبيق بما لديك من صور وملصقات وقياسات. لا يُعدّ أي شيء مؤكداً حتى توافق أنت عليه."
+  },
+  "empty": {
+    "title": "تعرّف على ما لديك",
+    "text": "ابدأ التعريف من صورك ووصفك. سيقرأ التطبيق الملصقات، ويعرض درجة تأكده، ويخبرك بما يزيل أي شك.",
+    "start": "تعرّف على هذا المنتج",
+    "starting": "جارٍ البدء..."
+  },
+  "waiting": {
+    "queued": "جارٍ بدء التعريف...",
+    "readingLabel": "جارٍ قراءة الملصقات والعلامات...",
+    "matchingItem": "جارٍ مطابقة المنتج وفحص درجة التأكد...",
+    "checkingResult": "جارٍ التحقق من الأدلة ودرجة التأكد...",
+    "savingResult": "جارٍ حفظ النتيجة...",
+    "done": "التعريف جاهز.",
+    "detail": "يمكنك مغادرة هذه الصفحة؛ يستمر التعريف في الخلفية."
+  },
+  "failed": {
+    "title": "تعذّر تعريف هذا المنتج",
+    "fallback": "حدث خطأ أثناء تعريف المنتج. صورك وتفاصيلك محفوظة. يرجى المحاولة مرة أخرى.",
+    "retry": "إعادة المحاولة"
+  },
+  "aiUnavailable": {
+    "title": "تعريف المنتج بالذكاء الاصطناعي غير متاح حالياً",
+    "noKey": "لم يُضبط تعريف المنتج بعد. أضف مفتاح Gemini API في إعدادات البيئة لتفعيله.",
+    "budgetReached": "انتهت ميزانية الذكاء الاصطناعي لليوم. سيستأنف التعريف عند تجدّد الحد اليومي."
+  },
+  "confidenceLabel": "درجة التأكد",
+  "bestHeading": "الأرجح",
+  "reasonsHeading": "الأسباب",
+  "againstHeading": "نقاط ضد",
+  "alternativesHeading": "احتمالات أخرى",
+  "attributesHeading": "الخصائص",
+  "attributeTableLabel": "الخصائص والأدلة التي حُدّدت",
+  "attributeColumn": "الخاصية",
+  "valueColumn": "القيمة",
+  "confidenceColumn": "درجة التأكد",
+  "basisColumn": "المصدر",
+  "basis": {
+    "readFromLabel": "قُرئ من الملصق",
+    "readFromLabelPhoto": "قُرئ من الملصق في الصورة {number}",
+    "seenInPhoto": "لوحظ في صورة",
+    "seenInPhotoEstimate": "تقدير من صورة",
+    "userSaid": "ذكرته أنت",
+    "measured": "قِسته بنفسك",
+    "inferred": "مستنتج",
+    "estimate": "تقدير"
+  },
+  "safetyLabel": "تنبيه السلامة الآن",
+  "doubtReasonLabel": "سبب الحاجة إلى دليل إضافي",
+  "needed": {
+    "heading": "للتأكد، أرسل...",
+    "example": "مثال: {example}",
+    "separates": "يفرّق بين: {items}",
+    "how": {
+      "photo": "صورة",
+      "measurement": "قياس",
+      "text": "نص"
+    },
+    "takePhoto": "التقط صورة أو ارفعها",
+    "uploading": "جارٍ رفع الصورة..."
+  },
+  "actions": {
+    "yes": "نعم، هذا هو",
+    "others": "إنه أحد الخيارات الأخرى",
+    "correct": "دعني أصححه",
+    "tryAgain": "أعد المحاولة بصور جديدة",
+    "confirming": "جارٍ التأكيد...",
+    "confirmedTitle": "تم التأكيد",
+    "confirmedText": "تم تأكيد هذا المنتج. يمكنك الآن البحث عن دليله وتجهيز الإرشاد.",
+    "confirmedWithDoubtText": "تم التأكيد رغم عدم اليقين. ستبقى الإرشادات لهذا المنتج عامة حتى يتأكد الطراز."
+  },
+  "doubtDialog": {
+    "title": "هل تؤكد رغم عدم اليقين؟",
+    "description": "بعض التفاصيل ما زالت غير مؤكدة. إذا أكدت الآن فستبقى الإرشادات الخاصة بهذا المنتج عامة. يمكنك أيضاً الرجوع وإرسال صورة أو قياس آخر أولاً.",
+    "cancel": "رجوع",
+    "confirm": "أكّد رغم عدم اليقين"
+  },
+  "othersDialog": {
+    "title": "أي واحد هو؟",
+    "description": "اختر الأقرب. يُحفظ اختيارك مع هذا الإصدار من التعريف.",
+    "confirm": "أكّد هذا الاختيار",
+    "cancel": "إلغاء"
+  },
+  "correctionDialog": {
+    "title": "صحّح الخصائص",
+    "description": "غيّر أي قيمة خاطئة. تُعلَّم القيم المصححة بأنها مما ذكرته أنت.",
+    "label": "الخاصية",
+    "value": "القيمة",
+    "save": "احفظ وأكّد",
+    "cancel": "إلغاء",
+    "add": "إضافة خاصية",
+    "newLabel": "اسم الخاصية الجديدة"
+  },
+  "versions": {
+    "heading": "الإصدارات السابقة",
+    "version": "الإصدار {version}",
+    "confirmed": "مؤكد",
+    "proposed": "مقترح",
+    "rejected": "مستبدل",
+    "confirmedDoubt": "مؤكد مع شك",
+    "best": "الأفضل: {name} ({confidence}%)",
+    "empty": "لا توجد إصدارات سابقة."
+  },
+  "photos": {
+    "heading": "الصور والملصقات",
+    "markLabel": "قُرئ الملصق من هذه الصورة",
+    "open": "افتح الصورة {number}",
+    "alt": "صورة المشروع {number}",
+    "noPhotos": "لا توجد صور مرفقة بعد."
+  },
+  "measurements": {
+    "heading": "القياسات",
+    "description": "أضف قياساً ليستخدم التطبيق رقمك الحقيقي بدلاً من التقدير.",
+    "nameLabel": "ماذا قِست؟",
+    "namePlaceholder": "مثال: القطر الخارجي",
+    "valueLabel": "القيمة",
+    "valuePlaceholder": "مثال: 32 أو 12,5",
+    "unitLabel": "الوحدة",
+    "unitPlaceholder": "مثال: mm",
+    "add": "إضافة القياس",
+    "adding": "جارٍ الحفظ...",
+    "remove": "إزالة القياس {name}",
+    "howTo": "كيف تقيس",
+    "empty": "لا توجد قياسات بعد.",
+    "errorName": "أدخل ما قِسته.",
+    "errorValue": "أدخل رقماً صحيحاً.",
+    "errorUnit": "أدخل وحدة.",
+    "added": "تم حفظ القياس.",
+    "addFailed": "تعذّر حفظ القياس. يرجى المحاولة مرة أخرى.",
+    "removeFailed": "تعذّر إزالة القياس. يرجى المحاولة مرة أخرى.",
+    "source": {
+      "user": "قِسته بنفسك",
+      "photo": "تقدير من صورة"
+    }
+  },
+  "faults": {
+    "heading": "الأعطال المحتملة",
+    "likelihood": {
+      "high": "مرجّح",
+      "medium": "ممكن",
+      "low": "أقل احتمالاً"
+    },
+    "signs": "العلامات"
+  },
+  "errors": {
+    "generic": "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
+    "uploadFailed": "تعذّرت إضافة الصورة. يرجى المحاولة مرة أخرى.",
+    "loadFailed": "تعذّر تحميل نتيجة التعريف."
+  }
+}
diff --git a/projects/sanad/product/messages/ar/projects.json b/projects/sanad/product/messages/ar/projects.json
index 1ed5a86..c3b7fb2 100644
--- a/projects/sanad/product/messages/ar/projects.json
+++ b/projects/sanad/product/messages/ar/projects.json
@@ -156,6 +156,10 @@
     "updated": "تم تحديث التفاصيل",
     "status_changed": "تغيّرت الحالة من {from} إلى {to}",
     "photos_added": "{count, plural, =1 {أُرفقت صورة أو ملف واحد} other {أُرفقت # صور أو ملفات}}",
+    "identification_proposed": "تم اقتراح تعريف المنتج",
+    "identification_proposed_version": "تم اقتراح تعريف المنتج للإصدار {version}",
+    "identification_confirmed": "تم تأكيد تعريف المنتج",
+    "identification_confirmed_doubt": "تم تأكيد تعريف المنتج رغم عدم اليقين",
     "other": "نشاط مسجّل"
   }
 }
diff --git a/projects/sanad/product/messages/en/identification.json b/projects/sanad/product/messages/en/identification.json
new file mode 100644
index 0000000..33f1b99
--- /dev/null
+++ b/projects/sanad/product/messages/en/identification.json
@@ -0,0 +1,154 @@
+{
+  "section": {
+    "title": "Product identification",
+    "description": "Tell the app what you have from photos, labels and measurements. Nothing counts as confirmed until you say so."
+  },
+  "empty": {
+    "title": "Identify what you have",
+    "text": "Start identification from your photos and description. The app will read labels, show how sure it is, and tell you what would settle any doubt.",
+    "start": "Identify this item",
+    "starting": "Starting..."
+  },
+  "waiting": {
+    "queued": "Starting identification...",
+    "readingLabel": "Reading labels and markings...",
+    "matchingItem": "Matching the item and checking confidence...",
+    "checkingResult": "Checking the evidence and confidence...",
+    "savingResult": "Saving the result...",
+    "done": "Identification ready.",
+    "detail": "You can leave this page; identification continues in the background."
+  },
+  "failed": {
+    "title": "Could not identify this item",
+    "fallback": "Something went wrong while identifying the item. Your photos and details are saved. Please try again.",
+    "retry": "Try again"
+  },
+  "aiUnavailable": {
+    "title": "AI identification is unavailable right now",
+    "noKey": "Product identification is not configured yet. Add a Gemini API key in the environment settings to enable it.",
+    "budgetReached": "Today's AI spending limit has been reached. Identification will resume when the daily limit resets."
+  },
+  "confidenceLabel": "Confidence",
+  "bestHeading": "Most likely",
+  "reasonsHeading": "Why",
+  "againstHeading": "Points against",
+  "alternativesHeading": "Other possibilities",
+  "attributesHeading": "Attributes",
+  "attributeTableLabel": "Identified attributes and evidence",
+  "attributeColumn": "Attribute",
+  "valueColumn": "Value",
+  "confidenceColumn": "Confidence",
+  "basisColumn": "Basis",
+  "basis": {
+    "readFromLabel": "Read from the label",
+    "readFromLabelPhoto": "Read from the label in photo {number}",
+    "seenInPhoto": "Seen in a photo",
+    "seenInPhotoEstimate": "Estimate from a photo",
+    "userSaid": "You said",
+    "measured": "Measured by you",
+    "inferred": "Inferred",
+    "estimate": "Estimate"
+  },
+  "safetyLabel": "Safety now",
+  "doubtReasonLabel": "Why more evidence is needed",
+  "needed": {
+    "heading": "To be sure, send...",
+    "example": "Example: {example}",
+    "separates": "Separates: {items}",
+    "how": {
+      "photo": "Photo",
+      "measurement": "Measurement",
+      "text": "Text"
+    },
+    "takePhoto": "Take or upload photo",
+    "uploading": "Uploading photo..."
+  },
+  "actions": {
+    "yes": "Yes, this is it",
+    "others": "It is one of the others",
+    "correct": "Let me correct it",
+    "tryAgain": "Try again with new photos",
+    "confirming": "Confirming...",
+    "confirmedTitle": "Confirmed",
+    "confirmedText": "This product is confirmed. You can now look for its manual and prepare a guide.",
+    "confirmedWithDoubtText": "Confirmed despite uncertainty. Guides for this item will stay at general level until the model is certain."
+  },
+  "doubtDialog": {
+    "title": "Confirm despite uncertainty?",
+    "description": "Some details are still uncertain. If you confirm now, product-specific guides will stay at general level. You can also go back and send another photo or measurement first.",
+    "cancel": "Go back",
+    "confirm": "Confirm despite uncertainty"
+  },
+  "othersDialog": {
+    "title": "Which one is it?",
+    "description": "Choose the closest match. Your choice is saved with this identification version.",
+    "confirm": "Confirm this choice",
+    "cancel": "Cancel"
+  },
+  "correctionDialog": {
+    "title": "Correct the attributes",
+    "description": "Change any value that is wrong. Corrected values are marked as what you said.",
+    "label": "Attribute",
+    "value": "Value",
+    "save": "Save and confirm",
+    "cancel": "Cancel",
+    "add": "Add attribute",
+    "newLabel": "New attribute label"
+  },
+  "versions": {
+    "heading": "Earlier versions",
+    "version": "Version {version}",
+    "confirmed": "Confirmed",
+    "proposed": "Proposed",
+    "rejected": "Replaced",
+    "confirmedDoubt": "Confirmed with doubt",
+    "best": "Best: {name} ({confidence}%)",
+    "empty": "No earlier versions."
+  },
+  "photos": {
+    "heading": "Photos and labels",
+    "markLabel": "Label read from this photo",
+    "open": "Open photo {number}",
+    "alt": "Project photo {number}",
+    "noPhotos": "No photos attached yet."
+  },
+  "measurements": {
+    "heading": "Measurements",
+    "description": "Add a measurement so the app uses your real number instead of estimating.",
+    "nameLabel": "What did you measure?",
+    "namePlaceholder": "e.g. Outside diameter",
+    "valueLabel": "Value",
+    "valuePlaceholder": "e.g. 32 or 12,5",
+    "unitLabel": "Unit",
+    "unitPlaceholder": "e.g. mm",
+    "add": "Add measurement",
+    "adding": "Saving...",
+    "remove": "Remove measurement {name}",
+    "howTo": "How to measure",
+    "empty": "No measurements yet.",
+    "errorName": "Enter what you measured.",
+    "errorValue": "Enter a valid number.",
+    "errorUnit": "Enter a unit.",
+    "added": "Measurement saved.",
+    "addFailed": "Could not save the measurement. Please try again.",
+    "removeFailed": "Could not remove the measurement. Please try again.",
+    "source": {
+      "user": "Measured by you",
+      "photo": "Estimated from a photo"
+    }
+  },
+  "faults": {
+    "heading": "Possible faults",
+    "likelihood": {
+      "high": "Likely",
+      "medium": "Possible",
+      "low": "Less likely"
+    },
+    "signs": "Signs"
+  },
+  "errors": {
+    "generic": "Something went wrong. Please try again.",
+    "uploadFailed": "Could not add the photo. Please try again.",
+    "loadFailed": "Could not load the identification result."
+  }
+}
diff --git a/projects/sanad/product/messages/en/projects.json b/projects/sanad/product/messages/en/projects.json
index 214b3a3..179579e 100644
--- a/projects/sanad/product/messages/en/projects.json
+++ b/projects/sanad/product/messages/en/projects.json
@@ -156,6 +156,10 @@
     "updated": "Details updated",
     "status_changed": "Status changed from {from} to {to}",
     "photos_added": "{count, plural, =1 {One photo or file added} other {# photos or files added}}",
+    "identification_proposed": "Product identification suggested",
+    "identification_proposed_version": "Product identification version {version} suggested",
+    "identification_confirmed": "Product identification confirmed",
+    "identification_confirmed_doubt": "Product identification confirmed despite uncertainty",
     "other": "Activity recorded"
   }
 }
diff --git a/projects/sanad/product/src/app/api/projects/[id]/identifications/[iid]/confirm/route.ts b/projects/sanad/product/src/app/api/projects/[id]/identifications/[iid]/confirm/route.ts
new file mode 100644
index 0000000..d8b2e0a
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/identifications/[iid]/confirm/route.ts
@@ -0,0 +1,3 @@
+import { createIdentificationConfirmPostRoute } from '@/modules/identification/http';
+
+export const POST = createIdentificationConfirmPostRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/identify/route.ts b/projects/sanad/product/src/app/api/projects/[id]/identify/route.ts
new file mode 100644
index 0000000..f59a7b5
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/identify/route.ts
@@ -0,0 +1,7 @@
+import {
+  createProjectIdentifyGetRoute,
+  createProjectIdentifyPostRoute,
+} from '@/modules/identification/http';
+
+export const GET = createProjectIdentifyGetRoute();
+export const POST = createProjectIdentifyPostRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/measurements/[mid]/route.ts b/projects/sanad/product/src/app/api/projects/[id]/measurements/[mid]/route.ts
new file mode 100644
index 0000000..1aebbc6
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/measurements/[mid]/route.ts
@@ -0,0 +1,3 @@
+import { createMeasurementDeleteRoute } from '@/modules/identification/http';
+
+export const DELETE = createMeasurementDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/projects/[id]/measurements/route.ts b/projects/sanad/product/src/app/api/projects/[id]/measurements/route.ts
new file mode 100644
index 0000000..6b5708d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/measurements/route.ts
@@ -0,0 +1,9 @@
+import {
+  createMeasurementsDeleteRoute,
+  createMeasurementsGetRoute,
+  createMeasurementsPostRoute,
+} from '@/modules/identification/http';
+
+export const GET = createMeasurementsGetRoute();
+export const POST = createMeasurementsPostRoute();
+export const DELETE = createMeasurementsDeleteRoute();
diff --git a/projects/sanad/product/src/modules/identification/components/AttributeTable.tsx b/projects/sanad/product/src/modules/identification/components/AttributeTable.tsx
new file mode 100644
index 0000000..27ee080
--- /dev/null
+++ b/projects/sanad/product/src/modules/identification/components/AttributeTable.tsx
@@ -0,0 +1,131 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import {
+  Confidence,
+  Table,
+  TableBody,
+  TableCell,
+  TableHead,
+  TableHeaderCell,
+  TableRow,
+  Tech,
+} from '@/components/ui';
+import {
+  isSerialOrVinAttribute,
+  maskIdentificationText,
+  maskSerial,
+} from '../normalize';
+import type { IdentificationAttribute, IdentificationResult } from '../types';
+
+const TECHNICAL_VALUE_RE = /[\x00-\x7F]/;
+
+export type AttributeTableProps = {
+  result: IdentificationResult;
+};
+
+export function AttributeTable({ result }: AttributeTableProps) {
+  const t = useTranslations('identification');
+
+  const basisWords = (attribute: IdentificationAttribute): string => {
+    let text: string;
+    switch (attribute.basis) {
+      case 'read_from_label':
+        if (
+          typeof attribute.uploadIndex === 'number' &&
+          attribute.uploadIndex >= 0
+        ) {
+          text = t('basis.readFromLabelPhoto', {
+            number: String(attribute.uploadIndex + 1),
+          });
+        } else {
+          text = t('basis.readFromLabel');
+        }
+        break;
+      case 'measured':
+        text = t('basis.measured');
+        break;
+      case 'user_said':
+        text = t('basis.userSaid');
+        break;
+      case 'seen_in_photo':
+        text = attribute.estimate
+          ? t('basis.seenInPhotoEstimate')
+          : t('basis.seenInPhoto');
+        break;
+      case 'inferred':
+      default:
+        text = t('basis.inferred');
+        break;
+    }
+    if (attribute.estimate && attribute.basis === 'read_from_label') {
+      return `${text} · ${t('basis.estimate')}`;
+    }
+    return text;
+  };
+
+  if (result.attributes.length === 0) {
+    return null;
+  }
+
+  return (
+    <div className="flex flex-col gap-2" data-testid="identification-attributes">
+      <h3 className="text-base font-semibold text-ink">
+        {t('attributesHeading')}
+      </h3>
+      <Table label={t('attributeTableLabel')}>
+        <TableHead>
+          <TableRow>
+            <TableHeaderCell>{t('attributeColumn')}</TableHeaderCell>
+            <TableHeaderCell>{t('valueColumn')}</TableHeaderCell>
+            <TableHeaderCell>{t('confidenceColumn')}</TableHeaderCell>
+            <TableHeaderCell>{t('basisColumn')}</TableHeaderCell>
+          </TableRow>
+        </TableHead>
+        <TableBody>
+          {result.attributes.map((attribute, index) => {
+            const serial = isSerialOrVinAttribute(attribute);
+            const rawValue = serial
+              ? maskSerial(attribute.value)
+              : maskIdentificationText(attribute.value, result);
+            const evidence = maskIdentificationText(attribute.evidence, result);
+            const valueNode = TECHNICAL_VALUE_RE.test(rawValue) ? (
+              <Tech mono>{rawValue}</Tech>
+            ) : (
+              <span>{rawValue}</span>
+            );
+            return (
+              <TableRow key={`${attribute.key}-${attribute.label}-${index}`}>
+                <TableCell className="font-medium">
+                  {attribute.label}
+                </TableCell>
+                <TableCell>
+                  <div className="flex flex-col gap-1">
+                    <span className="break-words">{valueNode}</span>
+                    {evidence ? (
+                      <span className="text-xs text-muted">{evidence}</span>
+                    ) : null}
+                  </div>
+                </TableCell>
+                <TableCell>
+                  <Confidence value={attribute.confidence} />
+                </TableCell>
+                <TableCell>
+                  <div className="flex flex-col gap-1">
+                    <span>{basisWords(attribute)}</span>
+                    {attribute.estimate &&
+                    attribute.basis !== 'seen_in_photo' ? (
+                      <span className="text-xs font-medium text-warning">
+                        {t('basis.estimate')}
+                      </span>
+                    ) : null}
+                  </div>
+                </TableCell>
+              </TableRow>
+            );
+          })}
+        </TableBody>
+      </Table>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/identification/components/IdentificationWorkspace.tsx b/projects/sanad/product/src/modules/identification/components/IdentificationWorkspace.tsx
new file mode 100644
index 0000000..7c66ff6
--- /dev/null
+++ b/projects/sanad/product/src/modules/identification/components/IdentificationWorkspace.tsx
@@ -0,0 +1,1353 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Project photos are served from the authenticated /api/uploads routes.
+
+import {
+  useCallback,
+  useEffect,
+  useRef,
+  useState,
+} from 'react';
+import {
+  Camera,
+  Check,
+  CircleAlert,
+  Pencil,
+  RotateCw,
+  TriangleAlert,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  Confidence,
+  Dialog,
+  Field,
+  Input,
+  Notice,
+  Section,
+  StageProgress,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import { useJob } from '@/lib/use-job';
+import {
+  PhotoViewer,
+  type PhotoViewerImage,
+} from '@/modules/uploads/components/PhotoViewer';
+import { UploadButton } from '@/modules/uploads/components/UploadButton';
+import type { Upload } from '@/modules/uploads/types';
+import type { AiStatus } from '@/server/ai/types';
+import { maskIdentificationText } from '../normalize';
+import type {
+  AttributeKey,
+  IdentificationNeeded,
+  IdentificationRecordView,
+  MeasurementView,
+} from '../types';
+import { AttributeTable } from './AttributeTable';
+import {
+  InlineMeasurementForm,
+  MeasurementPanel,
+  type AddMeasurementResult,
+} from './MeasurementPanel';
+
+const KNOWN_STAGES = new Set([
+  'queued',
+  'readingLabel',
+  'matchingItem',
+  'checkingResult',
+  'savingResult',
+  'done',
+]);
+
+type ConfirmPayload = {
+  candidateName?: string;
+  candidateIndex?: number;
+  attributes?: Array<{
+    key?: AttributeKey;
+    label?: string;
+    value: string;
+  }>;
+};
+
+type CorrectionRow = {
+  key: AttributeKey;
+  label: string;
+  value: string;
+  originalValue: string;
+};
+
+export type IdentificationWorkspaceProps = {
+  projectId: string;
+  locale: LocaleCode;
+  aiStatus: AiStatus;
+  initialLatest: IdentificationRecordView | null;
+  initialVersions: IdentificationRecordView[];
+  initialMeasurements: MeasurementView[];
+  initialConfirmedId: string | null;
+  initialPhotos: Upload[];
+};
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null;
+}
+
+async function readJsonRecord(response: Response): Promise<Record<string, unknown>> {
+  try {
+    const parsed: unknown = await response.json();
+    return isRecord(parsed) ? parsed : {};
+  } catch {
+    return {};
+  }
+}
+
+function errorMessageFromRecord(
+  record: Record<string, unknown>,
+  fallback: string,
+): string {
+  const error = record.error;
+  if (isRecord(error) && typeof error.message === 'string') {
+    return error.message;
+  }
+  return fallback;
+}
+
+async function readErrorMessage(
+  response: Response,
+  fallback: string,
+): Promise<string> {
+  const record = await readJsonRecord(response);
+  return errorMessageFromRecord(record, fallback);
+}
+
+function needsDoubtConfirmation(record: Record<string, unknown>): boolean {
+  const error = record.error;
+  if (!isRecord(error)) {
+    return false;
+  }
+  const details = error.details;
+  if (!isRecord(details)) {
+    return false;
+  }
+  return details.requiresDoubtConfirmation === true;
+}
+
+export function IdentificationWorkspace({
+  projectId,
+  locale,
+  aiStatus,
+  initialLatest,
+  initialVersions,
+  initialMeasurements,
+  initialConfirmedId,
+  initialPhotos,
+}: IdentificationWorkspaceProps) {
+  const t = useTranslations('identification');
+  const router = useRouter();
+
+  const [latest, setLatest] = useState<IdentificationRecordView | null>(
+    initialLatest,
+  );
+  const [versions, setVersions] =
+    useState<IdentificationRecordView[]>(initialVersions);
+  const [measurements, setMeasurements] =
+    useState<MeasurementView[]>(initialMeasurements);
+  const [photos, setPhotos] = useState<Upload[]>(initialPhotos);
+  const [confirmedId, setConfirmedId] = useState<string | null>(
+    initialConfirmedId,
+  );
+
+  const [activeJobId, setActiveJobId] = useState<string | null>(null);
+  const [starting, setStarting] = useState(false);
+  const [runError, setRunError] = useState<string | null>(null);
+  const [uploading, setUploading] = useState(false);
+  const [uploadError, setUploadError] = useState<string | null>(null);
+  const [showUploader, setShowUploader] = useState(false);
+  const [photoTriggerCount, setPhotoTriggerCount] = useState(0);
+  const uploadPanelRef = useRef<HTMLDivElement | null>(null);
+
+  const [confirming, setConfirming] = useState(false);
+  const [confirmError, setConfirmError] = useState<string | null>(null);
+  const [pendingConfirm, setPendingConfirm] = useState<ConfirmPayload | null>(
+    null,
+  );
+  const [doubtOpen, setDoubtOpen] = useState(false);
+  const [othersOpen, setOthersOpen] = useState(false);
+  const [selectedOther, setSelectedOther] = useState(0);
+  const [correctOpen, setCorrectOpen] = useState(false);
+  const [correctionRows, setCorrectionRows] = useState<CorrectionRow[]>([]);
+
+  const [viewerOpen, setViewerOpen] = useState(false);
+  const [viewerIndex, setViewerIndex] = useState(0);
+
+  const handledJobRef = useRef<string | null>(null);
+  const jobState = useJob<{ identificationId?: string }>(activeJobId);
+
+  useEffect(() => {
+    setVersions(initialVersions);
+  }, [initialVersions]);
+
+  useEffect(() => {
+    setMeasurements(initialMeasurements);
+  }, [initialMeasurements]);
+
+  useEffect(() => {
+    setPhotos(initialPhotos);
+  }, [initialPhotos]);
+
+  useEffect(() => {
+    setConfirmedId(initialConfirmedId);
+  }, [initialConfirmedId]);
+
+  useEffect(() => {
+    if (!initialLatest) {
+      return;
+    }
+    setLatest((current) => {
+      if (!current) {
+        return initialLatest;
+      }
+      if (
+        current.id === initialLatest.id &&
+        current.updatedAt === initialLatest.updatedAt
+      ) {
+        return current;
+      }
+      return initialLatest.version >= current.version ? initialLatest : current;
+    });
+  }, [initialLatest]);
+
+  useEffect(() => {
+    if (photoTriggerCount === 0) {
+      return;
+    }
+    const root = uploadPanelRef.current;
+    if (!root) {
+      return;
+    }
+    const cameraInput = root.querySelector<HTMLInputElement>(
+      '[data-testid="upload-camera-input"]',
+    );
+    const fileInput = root.querySelector<HTMLInputElement>(
+      '[data-testid="upload-file-input"]',
+    );
+    (cameraInput ?? fileInput)?.click();
+  }, [photoTriggerCount]);
+
+  const refreshFromServer = useCallback(async (): Promise<boolean> => {
+    try {
+      const response = await fetch(`/api/projects/${projectId}/identify`, {
+        method: 'GET',
+        cache: 'no-store',
+        headers: { 'x-locale': locale },
+      });
+      if (!response.ok) {
+        return false;
+      }
+      const payload = await readJsonRecord(response);
+      const nextLatest = payload.latest;
+      if (nextLatest === null || isRecord(nextLatest)) {
+        setLatest(nextLatest as IdentificationRecordView | null);
+      }
+      if (Array.isArray(payload.versions)) {
+        setVersions(payload.versions as IdentificationRecordView[]);
+      }
+      if (Array.isArray(payload.measurements)) {
+        setMeasurements(payload.measurements as MeasurementView[]);
+      }
+      if (typeof payload.confirmedId === 'string' || payload.confirmedId === null) {
+        setConfirmedId(payload.confirmedId as string | null);
+      }
+      return true;
+    } catch {
+      return false;
+    }
+  }, [locale, projectId]);
+
+  const startRun = useCallback(async (): Promise<boolean> => {
+    if (activeJobId !== null || starting) {
+      return false;
+    }
+    setStarting(true);
+    setRunError(null);
+    try {
+      const response = await fetch(`/api/projects/${projectId}/identify`, {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({}),
+      });
+      if (!response.ok) {
+        setRunError(await readErrorMessage(response, t('failed.fallback')));
+        return false;
+      }
+      const payload = await readJsonRecord(response);
+      if (typeof payload.jobId !== 'string' || payload.jobId.length === 0) {
+        setRunError(t('failed.fallback'));
+        return false;
+      }
+      handledJobRef.current = null;
+      setActiveJobId(payload.jobId);
+      return true;
+    } catch {
+      setRunError(t('failed.fallback'));
+      return false;
+    } finally {
+      setStarting(false);
+    }
+  }, [activeJobId, locale, projectId, starting, t]);
+
+  useEffect(() => {
+    if (!activeJobId || handledJobRef.current === activeJobId) {
+      return;
+    }
+    if (jobState.status === 'done') {
+      handledJobRef.current = activeJobId;
+      void (async () => {
+        await refreshFromServer();
+        setActiveJobId(null);
+        router.refresh();
+      })();
+    } else if (jobState.status === 'failed') {
+      handledJobRef.current = activeJobId;
+      void Promise.resolve().then(() => {
+        setActiveJobId(null);
+        setRunError(t('failed.fallback'));
+      });
+    }
+  }, [
+    activeJobId,
+    jobState.status,
+    refreshFromServer,
+    router,
+    t,
+  ]);
+
+  const handleUploaded = async (upload: Upload) => {
+    setUploadError(null);
+    setRunError(null);
+    setUploading(true);
+    try {
+      const response = await fetch(`/api/projects/${projectId}/uploads`, {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({ uploadIds: [upload.id] }),
+      });
+      if (!response.ok) {
+        setUploadError(await readErrorMessage(response, t('errors.uploadFailed')));
+        return;
+      }
+      setPhotos((current) =>
+        current.some((photo) => photo.id === upload.id)
+          ? current
+          : [...current, upload],
+      );
+      setShowUploader(false);
+      await startRun();
+    } catch {
+      setUploadError(t('errors.uploadFailed'));
+    } finally {
+      setUploading(false);
+    }
+  };
+
+  const sendConfirm = async (
+    payload: ConfirmPayload,
+    confirmDespiteDoubt: boolean,
+  ) => {
+    if (!latest || confirming) {
+      return;
+    }
+    setConfirming(true);
+    setConfirmError(null);
+    try {
+      const body: Record<string, unknown> = { ...payload };
+      if (confirmDespiteDoubt) {
+        body.confirmedWithDoubt = true;
+      }
+      const response = await fetch(
+        `/api/projects/${projectId}/identifications/${latest.id}/confirm`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify(body),
+        },
+      );
+      if (!response.ok) {
+        const record = await readJsonRecord(response);
+        if (response.status === 409 && needsDoubtConfirmation(record)) {
+          setPendingConfirm(payload);
+          setDoubtOpen(true);
+          setConfirming(false);
+          return;
+        }
+        setConfirmError(errorMessageFromRecord(record, t('errors.generic')));
+        setConfirming(false);
+        return;
+      }
+      const record = await readJsonRecord(response);
+      const identification = record.identification;
+      if (isRecord(identification)) {
+        setLatest(identification as unknown as IdentificationRecordView);
+      }
+      setConfirmedId(latest.id);
+      setDoubtOpen(false);
+      setOthersOpen(false);
+      setCorrectOpen(false);
+      setPendingConfirm(null);
+      await refreshFromServer();
+      router.refresh();
+    } catch {
+      setConfirmError(t('errors.generic'));
+    } finally {
+      setConfirming(false);
+    }
+  };
+
+  const requestConfirm = (payload: ConfirmPayload) => {
+    void sendConfirm(payload, false);
+  };
+
+  const openOthers = () => {
+    if (!latest) {
+      return;
+    }
+    const firstAlternative = latest.result.candidates.length > 1 ? 1 : 0;
+    setSelectedOther(firstAlternative);
+    setConfirmError(null);
+    setOthersOpen(true);
+  };
+
+  const openCorrection = () => {
+    if (!latest) {
+      return;
+    }
+    setCorrectionRows(
+      latest.result.attributes.map((attribute) => ({
+        key: attribute.key,
+        label: attribute.label,
+        value: attribute.value,
+        originalValue: attribute.value,
+      })),
+    );
+    setConfirmError(null);
+    setCorrectOpen(true);
+  };
+
+  const saveCorrections = () => {
+    const changes = correctionRows
+      .filter((row) => row.value.trim() !== row.originalValue.trim())
+      .map((row) => ({
+        key: row.key,
+        label: row.label,
+        value: row.value.trim(),
+      }))
+      .filter((row) => row.value.length > 0);
+
+    if (changes.length === 0) {
+      setCorrectOpen(false);
+      return;
+    }
+    setCorrectOpen(false);
+    requestConfirm({ attributes: changes });
+  };
+
+  const addMeasurement = async (input: {
+    name: string;
+    value: string;
+    unit: string;
+  }): Promise<AddMeasurementResult> => {
+    try {
+      const response = await fetch(`/api/projects/${projectId}/measurements`, {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify(input),
+      });
+      if (!response.ok) {
+        return {
+          ok: false,
+          error: await readErrorMessage(response, t('measurements.addFailed')),
+        };
+      }
+      const payload = await readJsonRecord(response);
+      const measurement = payload.measurement;
+      if (!isRecord(measurement)) {
+        return { ok: false, error: t('measurements.addFailed') };
+      }
+      setMeasurements((current) => [
+        ...current,
+        measurement as unknown as MeasurementView,
+      ]);
+      if (latest) {
+        await startRun();
+      }
+      return { ok: true };
+    } catch {
+      return { ok: false, error: t('measurements.addFailed') };
+    }
+  };
+
+  const removeMeasurement = async (id: string): Promise<boolean> => {
+    try {
+      const response = await fetch(
+        `/api/projects/${projectId}/measurements/${encodeURIComponent(id)}`,
+        {
+          method: 'DELETE',
+          headers: { 'x-locale': locale },
+        },
+      );
+      if (!response.ok) {
+        return false;
+      }
+      setMeasurements((current) =>
+        current.filter((measurement) => measurement.id !== id),
+      );
+      return true;
+    } catch {
+      return false;
+    }
+  };
+
+  const labelPhotoIndexes = new Set<number>();
+  if (latest) {
+    for (const attribute of latest.result.attributes) {
+      if (
+        attribute.basis === 'read_from_label' &&
+        typeof attribute.uploadIndex === 'number' &&
+        attribute.uploadIndex >= 0
+      ) {
+        labelPhotoIndexes.add(attribute.uploadIndex);
+      }
+    }
+  }
+
+  const viewerImages: PhotoViewerImage[] = photos.map((photo, index) => ({
+    id: photo.id,
+    src: photo.url,
+    alt: t('photos.alt', { number: String(index + 1) }),
+    caption: photo.originalName,
+    width: photo.width,
+    height: photo.height,
+  }));
+
+  const waiting = activeJobId !== null;
+  const stageKey =
+    jobState.stage && KNOWN_STAGES.has(jobState.stage)
+      ? jobState.stage
+      : 'queued';
+  const stageLabel = t(`waiting.${stageKey}`);
+  const isConfirmed = Boolean(latest && latest.status === 'confirmed');
+  const bestCandidate = latest?.result.candidates[0] ?? null;
+  const alternatives = latest ? latest.result.candidates.slice(1) : [];
+
+  return (
+    <div
+      data-testid="identification-section"
+      data-confirmed-id={confirmedId ?? undefined}
+    >
+      <Section
+        id="project-identification"
+        title={t('section.title')}
+        description={t('section.description')}
+      >
+        <div className="flex flex-col gap-4">
+          {!aiStatus.available ? (
+            <Notice
+              tone="warning"
+              title={t('aiUnavailable.title')}
+            >
+              {aiStatus.reason === 'budget_reached'
+                ? t('aiUnavailable.budgetReached')
+                : t('aiUnavailable.noKey')}
+            </Notice>
+          ) : null}
+
+          {runError ? (
+            <Notice
+              tone="danger"
+              live
+              title={t('failed.title')}
+              action={
+                aiStatus.available ? (
+                  <Button
+                    type="button"
+                    variant="action"
+                    loading={starting}
+                    onClick={() => {
+                      void startRun();
+                    }}
+                    data-testid="identification-retry-button"
+                  >
+                    <RotateCw aria-hidden="true" className="h-4 w-4 shrink-0" />
+                    <span>{t('failed.retry')}</span>
+                  </Button>
+                ) : undefined
+              }
+            >
+              {runError}
+            </Notice>
+          ) : null}
+
+          {waiting ? (
+            <div data-testid="identification-waiting">
+              <StageProgress
+                stage={stageLabel}
+                value={jobState.progress > 0 ? jobState.progress : 10}
+                detail={t('waiting.detail')}
+              />
+            </div>
+          ) : null}
+
+          {!latest ? (
+            <Card padding="md" data-testid="identification-empty">
+              <div className="flex flex-col items-start gap-3">
+                <h3 className="text-lg font-semibold text-ink">
+                  {t('empty.title')}
+                </h3>
+                <p className="max-w-[68ch] text-base text-muted">
+                  {t('empty.text')}
+                </p>
+                {aiStatus.available ? (
+                  <Button
+                    type="button"
+                    variant="action"
+                    loading={starting}
+                    disabled={waiting}
+                    onClick={() => {
+                      void startRun();
+                    }}
+                    data-testid="identification-start-button"
+                  >
+                    <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
+                    <span>
+                      {starting ? t('empty.starting') : t('empty.start')}
+                    </span>
+                  </Button>
+                ) : null}
+              </div>
+            </Card>
+          ) : (
+            <div className="flex flex-col gap-4" data-testid="identification-result">
+              {confirmError ? (
+                <Notice tone="danger" live title={t('errors.generic')}>
+                  {confirmError}
+                </Notice>
+              ) : null}
+
+              {bestCandidate ? (
+                <Card
+                  padding="lg"
+                  data-testid="identification-best-candidate"
+                >
+                  <div className="flex flex-col gap-4">
+                    <div className="flex flex-wrap items-start justify-between gap-3">
+                      <div className="min-w-0 flex-1">
+                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+                          {t('bestHeading')}
+                        </p>
+                        <h3 className="mt-1 text-xl font-semibold break-words text-ink">
+                          {bestCandidate.name}
+                        </h3>
+                      </div>
+                      <div className="flex flex-col items-start gap-1 sm:items-end">
+                        <span className="text-xs font-medium text-muted">
+                          {t('confidenceLabel')}
+                        </span>
+                        <span data-testid="identification-confidence">
+                          <Confidence
+                            value={bestCandidate.confidence}
+                            confirmed={isConfirmed}
+                          />
+                        </span>
+                      </div>
+                    </div>
+
+                    {latest.result.safetyNow ? (
+                      <Notice tone="warning" title={t('safetyLabel')}>
+                        {maskIdentificationText(
+                          latest.result.safetyNow,
+                          latest.result,
+                        )}
+                      </Notice>
+                    ) : null}
+
+                    {!latest.result.enoughToProceed &&
+                    latest.result.reasonIfNot ? (
+                      <Notice
+                        tone="warning"
+                        title={t('doubtReasonLabel')}
+                      >
+                        {maskIdentificationText(
+                          latest.result.reasonIfNot,
+                          latest.result,
+                        )}
+                      </Notice>
+                    ) : null}
+
+                    {isConfirmed ? (
+                      <Notice
+                        tone="success"
+                        title={t('actions.confirmedTitle')}
+                      >
+                        {latest.result.confirmedWithDoubt
+                          ? t('actions.confirmedWithDoubtText')
+                          : t('actions.confirmedText')}
+                      </Notice>
+                    ) : null}
+
+                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
+                      {bestCandidate.reasons.length > 0 ? (
+                        <div>
+                          <h4 className="text-sm font-semibold text-ink">
+                            {t('reasonsHeading')}
+                          </h4>
+                          <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                            {bestCandidate.reasons.map((reason, index) => (
+                              <li key={`${reason}-${index}`}>
+                                {maskIdentificationText(
+                                  reason,
+                                  latest.result,
+                                )}
+                              </li>
+                            ))}
+                          </ul>
+                        </div>
+                      ) : null}
+
+                      {bestCandidate.against.length > 0 ? (
+                        <div>
+                          <h4 className="text-sm font-semibold text-ink">
+                            {t('againstHeading')}
+                          </h4>
+                          <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                            {bestCandidate.against.map((point, index) => (
+                              <li key={`${point}-${index}`}>
+                                <span className="inline-flex items-start gap-1.5">
+                                  <CircleAlert
+                                    aria-hidden="true"
+                                    className="mt-0.5 h-4 w-4 shrink-0 text-warning"
+                                  />
+                                  <span>
+                                    {maskIdentificationText(
+                                      point,
+                                      latest.result,
+                                    )}
+                                  </span>
+                                </span>
+                              </li>
+                            ))}
+                          </ul>
+                        </div>
+                      ) : null}
+                    </div>
+
+                    <div
+                      className="flex flex-wrap gap-2"
+                      data-testid="identification-actions"
+                    >
+                      {!isConfirmed ? (
+                        <>
+                          <Button
+                            type="button"
+                            variant="action"
+                            loading={confirming}
+                            onClick={() => requestConfirm({})}
+                            data-testid="identification-confirm-button"
+                          >
+                            <Check
+                              aria-hidden="true"
+                              className="h-4 w-4 shrink-0"
+                            />
+                            <span>
+                              {confirming
+                                ? t('actions.confirming')
+                                : t('actions.yes')}
+                            </span>
+                          </Button>
+                          {alternatives.length > 0 ? (
+                            <Button
+                              type="button"
+                              variant="secondary"
+                              onClick={openOthers}
+                              data-testid="identification-others-button"
+                            >
+                              <span>{t('actions.others')}</span>
+                            </Button>
+                          ) : null}
+                          <Button
+                            type="button"
+                            variant="secondary"
+                            onClick={openCorrection}
+                            data-testid="identification-correct-button"
+                          >
+                            <Pencil
+                              aria-hidden="true"
+                              className="h-4 w-4 shrink-0"
+                            />
+                            <span>{t('actions.correct')}</span>
+                          </Button>
+                        </>
+                      ) : null}
+                      <Button
+                        type="button"
+                        variant="secondary"
+                        onClick={() => {
+                          setShowUploader((open) => !open);
+                        }}
+                        data-testid="identification-try-again-button"
+                      >
+                        <Camera
+                          aria-hidden="true"
+                          className="h-4 w-4 shrink-0"
+                        />
+                        <span>{t('actions.tryAgain')}</span>
+                      </Button>
+                    </div>
+
+                    {showUploader ? (
+                      <div
+                        ref={uploadPanelRef}
+                        data-testid="identification-upload-panel"
+                      >
+                        <UploadButton
+                          kinds={['image']}
+                          multiple={false}
+                          disabled={
+                            uploading || waiting || !aiStatus.available
+                          }
+                          onUploaded={(upload) => {
+                            void handleUploaded(upload);
+                          }}
+                          onError={(message) => {
+                            setUploadError(message);
+                          }}
+                        />
+                        {uploading ? (
+                          <p className="mt-2 text-sm text-muted">
+                            {t('needed.uploading')}
+                          </p>
+                        ) : null}
+                      </div>
+                    ) : null}
+
+                    {uploadError ? (
+                      <Notice tone="danger" live>
+                        {uploadError}
+                      </Notice>
+                    ) : null}
+                  </div>
+                </Card>
+              ) : null}
+
+              {latest.result.needed.length > 0 ? (
+                <Card padding="md" data-testid="identification-needed">
+                  <h3 className="text-base font-semibold text-ink">
+                    {t('needed.heading')}
+                  </h3>
+                  <ul className="mt-3 flex flex-col gap-3">
+                    {latest.result.needed.map(
+                      (item: IdentificationNeeded, index: number) => (
+                        <li
+                          key={`${item.what}-${index}`}
+                          className="rounded-control border border-line bg-page p-3"
+                        >
+                          <div className="flex flex-wrap items-center gap-2">
+                            <Badge tone="neutral">
+                              {t(`needed.how.${item.how}`)}
+                            </Badge>
+                            <p className="text-sm font-semibold break-words text-ink">
+                              {item.what}
+                            </p>
+                          </div>
+                          {item.why ? (
+                            <p className="mt-1 text-sm text-muted">
+                              {item.why}
+                            </p>
+                          ) : null}
+                          {item.example ? (
+                            <p className="mt-1 text-xs text-muted">
+                              {t('needed.example', {
+                                example: maskIdentificationText(
+                                  item.example,
+                                  latest.result,
+                                ),
+                              })}
+                            </p>
+                          ) : null}
+                          {item.separates.length > 0 ? (
+                            <p className="mt-1 text-xs text-muted">
+                              {t('needed.separates', {
+                                items: item.separates
+                                  .map((value) =>
+                                    maskIdentificationText(
+                                      value,
+                                      latest.result,
+                                    ),
+                                  )
+                                  .join(', '),
+                              })}
+                            </p>
+                          ) : null}
+
+                          {item.how === 'photo' && aiStatus.available ? (
+                            <div className="mt-3">
+                              <Button
+                                type="button"
+                                variant="secondary"
+                                disabled={uploading || waiting}
+                                onClick={() => {
+                                  setShowUploader(true);
+                                  setPhotoTriggerCount((count) => count + 1);
+                                }}
+                                data-testid="identification-needed-photo-button"
+                              >
+                                <Camera
+                                  aria-hidden="true"
+                                  className="h-4 w-4 shrink-0"
+                                />
+                                <span>{t('needed.takePhoto')}</span>
+                              </Button>
+                            </div>
+                          ) : null}
+
+                          {item.how === 'measurement' ? (
+                            <InlineMeasurementForm
+                              name={item.what}
+                              onSubmit={(value, unit) =>
+                                addMeasurement({
+                                  name: item.what,
+                                  value,
+                                  unit,
+                                })
+                              }
+                            />
+                          ) : null}
+                        </li>
+                      ),
+                    )}
+                  </ul>
+                </Card>
+              ) : null}
+
+              {alternatives.length > 0 ? (
+                <Card padding="md" data-testid="identification-alternatives">
+                  <h3 className="text-base font-semibold text-ink">
+                    {t('alternativesHeading')}
+                  </h3>
+                  <ul className="mt-3 flex flex-col gap-3">
+                    {alternatives.map((candidate, index) => (
+                      <li
+                        key={`${candidate.name}-${index}`}
+                        className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
+                      >
+                        <div className="flex flex-wrap items-start justify-between gap-2">
+                          <p className="text-sm font-semibold break-words text-ink">
+                            {maskIdentificationText(
+                              candidate.name,
+                              latest.result,
+                            )}
+                          </p>
+                          <Confidence value={candidate.confidence} />
+                        </div>
+                        {candidate.reasons.length > 0 ? (
+                          <p className="text-sm text-muted">
+                            {candidate.reasons
+                              .map((reason) =>
+                                maskIdentificationText(reason, latest.result),
+                              )
+                              .join(' · ')}
+                          </p>
+                        ) : null}
+                      </li>
+                    ))}
+                  </ul>
+                </Card>
+              ) : null}
+
+              <AttributeTable result={latest.result} />
+
+              {latest.result.possibleFaults.length > 0 ? (
+                <Card padding="md" data-testid="identification-faults">
+                  <h3 className="text-base font-semibold text-ink">
+                    {t('faults.heading')}
+                  </h3>
+                  <ul className="mt-3 flex flex-col gap-2">
+                    {latest.result.possibleFaults.map((fault, index) => (
+                      <li
+                        key={`${fault.fault}-${index}`}
+                        className="rounded-control border border-line bg-page p-3"
+                      >
+                        <div className="flex flex-wrap items-center gap-2">
+                          <Badge
+                            tone={
+                              fault.likelihood === 'high'
+                                ? 'warning'
+                                : fault.likelihood === 'medium'
+                                  ? 'info'
+                                  : 'neutral'
+                            }
+                            icon={
+                              fault.likelihood === 'high' ? (
+                                <TriangleAlert className="h-3.5 w-3.5" />
+                              ) : undefined
+                            }
+                          >
+                            {t(`faults.likelihood.${fault.likelihood}`)}
+                          </Badge>
+                          <p className="text-sm font-medium text-ink">
+                            {maskIdentificationText(
+                              fault.fault,
+                              latest.result,
+                            )}
+                          </p>
+                        </div>
+                        {fault.signs.length > 0 ? (
+                          <p className="mt-1 text-xs text-muted">
+                            <span className="font-medium text-ink">
+                              {t('faults.signs')}:{' '}
+                            </span>
+                            {fault.signs
+                              .map((sign) =>
+                                maskIdentificationText(sign, latest.result),
+                              )
+                              .join(' · ')}
+                          </p>
+                        ) : null}
+                      </li>
+                    ))}
+                  </ul>
+                </Card>
+              ) : null}
+
+              <MeasurementPanel
+                measurements={measurements}
+                onAdd={addMeasurement}
+                onRemove={removeMeasurement}
+              />
+
+              <Card padding="md" data-testid="identification-photos">
+                <h3 className="text-base font-semibold text-ink">
+                  {t('photos.heading')}
+                </h3>
+                {photos.length === 0 ? (
+                  <p className="mt-2 text-sm text-muted">
+                    {t('photos.noPhotos')}
+                  </p>
+                ) : (
+                  <ul
+                    className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
+                    data-testid="identification-photo-strip"
+                  >
+                    {photos.map((photo, index) => {
+                      const hasLabel = labelPhotoIndexes.has(index);
+                      return (
+                        <li
+                          key={photo.id}
+                          className="overflow-hidden rounded-card border border-line bg-card"
+                        >
+                          <button
+                            type="button"
+                            onClick={() => {
+                              setViewerIndex(index);
+                              setViewerOpen(true);
+                            }}
+                            aria-label={t('photos.open', {
+                              number: String(index + 1),
+                            })}
+                            className="block aspect-square w-full cursor-pointer overflow-hidden bg-page"
+                          >
+                            <img
+                              src={photo.thumbUrl ?? photo.url}
+                              alt={t('photos.alt', {
+                                number: String(index + 1),
+                              })}
+                              loading="lazy"
+                              className="h-full w-full object-cover"
+                            />
+                          </button>
+                          {hasLabel ? (
+                            <div className="border-t border-line p-2">
+                              <Badge tone="info">{t('photos.markLabel')}</Badge>
+                            </div>
+                          ) : null}
+                        </li>
+                      );
+                    })}
+                  </ul>
+                )}
+              </Card>
+
+              <details
+                data-testid="identification-versions"
+                className="rounded-card border border-line bg-card p-4"
+              >
+                <summary className="cursor-pointer text-sm font-semibold text-ink">
+                  {t('versions.heading')} ({versions.length})
+                </summary>
+                {versions.length === 0 ? (
+                  <p className="mt-3 text-sm text-muted">
+                    {t('versions.empty')}
+                  </p>
+                ) : (
+                  <ul className="mt-3 flex flex-col gap-2">
+                    {versions.map((version) => {
+                      const best = version.result.candidates[0];
+                      const statusLabel =
+                        version.status === 'confirmed'
+                          ? version.result.confirmedWithDoubt
+                            ? t('versions.confirmedDoubt')
+                            : t('versions.confirmed')
+                          : version.status === 'rejected'
+                            ? t('versions.rejected')
+                            : t('versions.proposed');
+                      return (
+                        <li
+                          key={version.id}
+                          className="flex flex-col gap-1 rounded-control border border-line bg-page p-3 text-sm"
+                        >
+                          <div className="flex flex-wrap items-center justify-between gap-2">
+                            <span className="font-medium text-ink">
+                              {t('versions.version', {
+                                version: String(version.version),
+                              })}
+                            </span>
+                            <Badge
+                              tone={
+                                version.status === 'confirmed'
+                                  ? 'success'
+                                  : version.status === 'rejected'
+                                    ? 'neutral'
+                                    : 'info'
+                              }
+                            >
+                              {statusLabel}
+                            </Badge>
+                          </div>
+                          {best ? (
+                            <p className="text-muted">
+                              {t('versions.best', {
+                                name: best.name,
+                                confidence: String(best.confidence),
+                              })}
+                            </p>
+                          ) : null}
+                          <p className="text-xs text-muted">
+                            <Tech>{version.createdAt.slice(0, 10)}</Tech>
+                          </p>
+                        </li>
+                      );
+                    })}
+                  </ul>
+                )}
+              </details>
+            </div>
+          )}
+        </div>
+      </Section>
+
+      {photos.length > 0 ? (
+        <PhotoViewer
+          open={viewerOpen}
+          onClose={() => setViewerOpen(false)}
+          images={viewerImages}
+          initialIndex={viewerIndex}
+          index={viewerIndex}
+          onIndexChange={setViewerIndex}
+          overlay={
+            labelPhotoIndexes.has(viewerIndex) ? (
+              <div className="absolute start-3 top-3">
+                <Badge tone="info">{t('photos.markLabel')}</Badge>
+              </div>
+            ) : null
+          }
+        />
+      ) : null}
+
+      <Dialog
+        open={doubtOpen}
+        onClose={() => {
+          setDoubtOpen(false);
+          setPendingConfirm(null);
+        }}
+        title={t('doubtDialog.title')}
+        description={t('doubtDialog.description')}
+        size="md"
+        footer={
+          <>
+            <Button
+              type="button"
+              variant="secondary"
+              onClick={() => {
+                setDoubtOpen(false);
+                setPendingConfirm(null);
+              }}
+            >
+              <span>{t('doubtDialog.cancel')}</span>
+            </Button>
+            <Button
+              type="button"
+              variant="action"
+              loading={confirming}
+              onClick={() => {
+                void sendConfirm(pendingConfirm ?? {}, true);
+              }}
+              data-testid="identification-doubt-confirm-button"
+            >
+              <span>{t('doubtDialog.confirm')}</span>
+            </Button>
+          </>
+        }
+      >
+        {confirmError ? (
+          <p role="alert" className="text-sm text-danger">
+            {confirmError}
+          </p>
+        ) : null}
+      </Dialog>
+
+      <Dialog
+        open={othersOpen}
+        onClose={() => setOthersOpen(false)}
+        title={t('othersDialog.title')}
+        description={t('othersDialog.description')}
+        size="md"
+        footer={
+          <>
+            <Button
+              type="button"
+              variant="secondary"
+              onClick={() => setOthersOpen(false)}
+            >
+              <span>{t('othersDialog.cancel')}</span>
+            </Button>
+            <Button
+              type="button"
+              variant="action"
+              loading={confirming}
+              onClick={() => {
+                requestConfirm({ candidateIndex: selectedOther });
+              }}
+              data-testid="identification-others-confirm"
+            >
+              <span>{t('othersDialog.confirm')}</span>
+            </Button>
+          </>
+        }
+      >
+        <div data-testid="identification-others-dialog" className="flex flex-col gap-3">
+          {latest?.result.candidates.map((candidate, index) => {
+            if (index === 0) {
+              return null;
+            }
+            return (
+              <label
+                key={`${candidate.name}-${index}`}
+                className="flex cursor-pointer items-start gap-3 rounded-control border border-line bg-card p-3"
+              >
+                <input
+                  type="radio"
+                  name="identification-other-candidate"
+                  value={String(index)}
+                  checked={selectedOther === index}
+                  onChange={() => setSelectedOther(index)}
+                  className="mt-1 h-4 w-4 accent-primary"
+                />
+                <span className="flex min-w-0 flex-1 flex-col gap-1">
+                  <span className="text-sm font-semibold break-words text-ink">
+                    {candidate.name}
+                  </span>
+                  <Confidence value={candidate.confidence} />
+                  {candidate.reasons.length > 0 ? (
+                    <span className="text-xs text-muted">
+                      {candidate.reasons.join(' · ')}
+                    </span>
+                  ) : null}
+                </span>
+              </label>
+            );
+          })}
+          {confirmError ? (
+            <p role="alert" className="text-sm text-danger">
+              {confirmError}
+            </p>
+          ) : null}
+        </div>
+      </Dialog>
+
+      <Dialog
+        open={correctOpen}
+        onClose={() => setCorrectOpen(false)}
+        title={t('correctionDialog.title')}
+        description={t('correctionDialog.description')}
+        size="lg"
+        footer={
+          <>
+            <Button
+              type="button"
+              variant="secondary"
+              onClick={() => setCorrectOpen(false)}
+            >
+              <span>{t('correctionDialog.cancel')}</span>
+            </Button>
+            <Button
+              type="button"
+              variant="action"
+              loading={confirming}
+              onClick={saveCorrections}
+              data-testid="identification-correction-save"
+            >
+              <span>{t('correctionDialog.save')}</span>
+            </Button>
+          </>
+        }
+      >
+        <div
+          data-testid="identification-correction-dialog"
+          className="flex flex-col gap-3"
+        >
+          {correctionRows.map((row, index) => (
+            <Field
+              key={`${row.key}-${row.label}-${index}`}
+              label={row.label || t('correctionDialog.label')}
+            >
+              <Input
+                value={row.value}
+                onChange={(event) => {
+                  const nextValue = event.target.value;
+                  setCorrectionRows((current) =>
+                    current.map((entry, entryIndex) =>
+                      entryIndex === index
+                        ? { ...entry, value: nextValue }
+                        : entry,
+                    ),
+                  );
+                }}
+                maxLength={2000}
+              />
+            </Field>
+          ))}
+          {confirmError ? (
+            <p role="alert" className="text-sm text-danger">
+              {confirmError}
+            </p>
+          ) : null}
+        </div>
+      </Dialog>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/identification/components/MeasurementPanel.tsx b/projects/sanad/product/src/modules/identification/components/MeasurementPanel.tsx
new file mode 100644
index 0000000..c457fc3
--- /dev/null
+++ b/projects/sanad/product/src/modules/identification/components/MeasurementPanel.tsx
@@ -0,0 +1,303 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { Plus, Trash2 } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  Field,
+  IconButton,
+  Input,
+  Tech,
+} from '@/components/ui';
+import type { MeasurementView } from '../types';
+
+export type AddMeasurementResult =
+  | { ok: true }
+  | { ok: false; error: string };
+
+export type MeasurementPanelProps = {
+  measurements: readonly MeasurementView[];
+  onAdd: (input: {
+    name: string;
+    value: string;
+    unit: string;
+  }) => Promise<AddMeasurementResult>;
+  onRemove: (id: string) => Promise<boolean>;
+};
+
+export function MeasurementPanel({
+  measurements,
+  onAdd,
+  onRemove,
+}: MeasurementPanelProps) {
+  const t = useTranslations('identification');
+  const [name, setName] = useState('');
+  const [value, setValue] = useState('');
+  const [unit, setUnit] = useState('mm');
+  const [nameError, setNameError] = useState<string | null>(null);
+  const [valueError, setValueError] = useState<string | null>(null);
+  const [unitError, setUnitError] = useState<string | null>(null);
+  const [formError, setFormError] = useState<string | null>(null);
+  const [listError, setListError] = useState<string | null>(null);
+  const [saving, setSaving] = useState(false);
+  const [removingId, setRemovingId] = useState<string | null>(null);
+
+  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setNameError(null);
+    setValueError(null);
+    setUnitError(null);
+    setFormError(null);
+
+    let invalid = false;
+    if (!name.trim()) {
+      setNameError(t('measurements.errorName'));
+      invalid = true;
+    }
+    if (!value.trim()) {
+      setValueError(t('measurements.errorValue'));
+      invalid = true;
+    }
+    if (!unit.trim()) {
+      setUnitError(t('measurements.errorUnit'));
+      invalid = true;
+    }
+    if (invalid || saving) {
+      return;
+    }
+
+    setSaving(true);
+    const result = await onAdd({
+      name: name.trim(),
+      value: value.trim(),
+      unit: unit.trim(),
+    });
+    setSaving(false);
+    if (!result.ok) {
+      setFormError(result.error);
+      return;
+    }
+    setName('');
+    setValue('');
+  };
+
+  const handleRemove = async (id: string) => {
+    setListError(null);
+    setRemovingId(id);
+    const ok = await onRemove(id);
+    setRemovingId(null);
+    if (!ok) {
+      setListError(t('measurements.removeFailed'));
+    }
+  };
+
+  return (
+    <Card padding="md" data-testid="measurement-panel">
+      <div className="flex flex-col gap-3">
+        <div>
+          <h3 className="text-base font-semibold text-ink">
+            {t('measurements.heading')}
+          </h3>
+          <p className="mt-1 max-w-[68ch] text-sm text-muted">
+            {t('measurements.description')}
+          </p>
+        </div>
+
+        {measurements.length === 0 ? (
+          <p className="text-sm text-muted">{t('measurements.empty')}</p>
+        ) : (
+          <ul className="flex flex-col gap-2" data-testid="measurement-list">
+            {measurements.map((measurement) => (
+              <li
+                key={measurement.id}
+                className="flex items-start justify-between gap-3 rounded-control border border-line bg-page p-3"
+              >
+                <div className="min-w-0 flex-1">
+                  <p className="text-sm font-medium text-ink">
+                    {measurement.name}
+                  </p>
+                  <p className="mt-0.5 text-sm text-ink">
+                    <Tech mono>
+                      {`${measurement.value} ${measurement.unit}`}
+                    </Tech>
+                    <span className="ms-2 text-xs text-muted">
+                      {t(`measurements.source.${measurement.source}`)}
+                    </span>
+                  </p>
+                  <p className="mt-1 text-xs text-muted">
+                    <span className="font-medium text-ink">
+                      {t('measurements.howTo')}:{' '}
+                    </span>
+                    {measurement.howTo}
+                  </p>
+                </div>
+                <IconButton
+                  label={t('measurements.remove', {
+                    name: measurement.name,
+                  })}
+                  variant="quiet"
+                  loading={removingId === measurement.id}
+                  disabled={removingId === measurement.id}
+                  onClick={() => {
+                    void handleRemove(measurement.id);
+                  }}
+                >
+                  <Trash2 aria-hidden="true" className="h-4 w-4" />
+                </IconButton>
+              </li>
+            ))}
+          </ul>
+        )}
+
+        {listError ? (
+          <p role="alert" className="text-sm text-danger">
+            {listError}
+          </p>
+        ) : null}
+
+        <form
+          onSubmit={(event) => {
+            void handleSubmit(event);
+          }}
+          className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-[minmax(0,1fr)_8rem_7rem]"
+        >
+          <Field label={t('measurements.nameLabel')} error={nameError ?? undefined}>
+            <Input
+              value={name}
+              onChange={(event) => setName(event.target.value)}
+              placeholder={t('measurements.namePlaceholder')}
+              maxLength={120}
+            />
+          </Field>
+          <Field label={t('measurements.valueLabel')} error={valueError ?? undefined}>
+            <Input
+              value={value}
+              onChange={(event) => setValue(event.target.value)}
+              placeholder={t('measurements.valuePlaceholder')}
+              inputMode="decimal"
+              maxLength={80}
+            />
+          </Field>
+          <Field label={t('measurements.unitLabel')} error={unitError ?? undefined}>
+            <Input
+              value={unit}
+              onChange={(event) => setUnit(event.target.value)}
+              placeholder={t('measurements.unitPlaceholder')}
+              maxLength={40}
+            />
+          </Field>
+          <div className="sm:col-span-3">
+            {formError ? (
+              <p role="alert" className="mb-2 text-sm text-danger">
+                {formError}
+              </p>
+            ) : null}
+            <Button type="submit" variant="primary" loading={saving}>
+              <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>
+                {saving ? t('measurements.adding') : t('measurements.add')}
+              </span>
+            </Button>
+          </div>
+        </form>
+      </div>
+    </Card>
+  );
+}
+
+export type InlineMeasurementFormProps = {
+  name: string;
+  unitDefault?: string;
+  onSubmit: (value: string, unit: string) => Promise<AddMeasurementResult>;
+};
+
+export function InlineMeasurementForm({
+  name,
+  unitDefault = 'mm',
+  onSubmit,
+}: InlineMeasurementFormProps) {
+  const t = useTranslations('identification');
+  const [value, setValue] = useState('');
+  const [unit, setUnit] = useState(unitDefault);
+  const [valueError, setValueError] = useState<string | null>(null);
+  const [unitError, setUnitError] = useState<string | null>(null);
+  const [formError, setFormError] = useState<string | null>(null);
+  const [saving, setSaving] = useState(false);
+
+  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setValueError(null);
+    setUnitError(null);
+    setFormError(null);
+    let invalid = false;
+    if (!value.trim()) {
+      setValueError(t('measurements.errorValue'));
+      invalid = true;
+    }
+    if (!unit.trim()) {
+      setUnitError(t('measurements.errorUnit'));
+      invalid = true;
+    }
+    if (invalid || saving) {
+      return;
+    }
+    setSaving(true);
+    const result = await onSubmit(value.trim(), unit.trim());
+    setSaving(false);
+    if (!result.ok) {
+      setFormError(result.error);
+      return;
+    }
+    setValue('');
+  };
+
+  return (
+    <form
+      onSubmit={(event) => {
+        void handleSubmit(event);
+      }}
+      className="mt-3 flex flex-col gap-3 rounded-control border border-line bg-page p-3"
+    >
+      <p className="text-xs font-medium text-muted">{name}</p>
+      <div className="flex flex-wrap items-start gap-3">
+        <Field
+          label={t('measurements.valueLabel')}
+          error={valueError ?? undefined}
+          className="min-w-[7rem] flex-1"
+        >
+          <Input
+            value={value}
+            onChange={(event) => setValue(event.target.value)}
+            placeholder={t('measurements.valuePlaceholder')}
+            inputMode="decimal"
+            maxLength={80}
+          />
+        </Field>
+        <Field
+          label={t('measurements.unitLabel')}
+          error={unitError ?? undefined}
+          className="w-24"
+        >
+          <Input
+            value={unit}
+            onChange={(event) => setUnit(event.target.value)}
+            placeholder={t('measurements.unitPlaceholder')}
+            maxLength={40}
+          />
+        </Field>
+        <div className="flex flex-col gap-2 self-end">
+          <Button type="submit" variant="primary" loading={saving}>
+            <span>{t('measurements.add')}</span>
+          </Button>
+        </div>
+      </div>
+      {formError ? (
+        <p role="alert" className="text-sm text-danger">
+          {formError}
+        </p>
+      ) : null}
+    </form>
+  );
+}
diff --git a/projects/sanad/product/src/modules/identification/http.ts b/projects/sanad/product/src/modules/identification/http.ts
new file mode 100644
index 0000000..125fe2d
--- /dev/null
+++ b/projects/sanad/product/src/modules/identification/http.ts
@@ -0,0 +1,209 @@
+import 'server-only';
+import { NextResponse } from 'next/server';
+import type { Db } from '@/db/client';
+import { AppError } from '@/lib/errors';
+import { maskResultPersonalData } from './normalize';
+import type { Ai } from '@/server/ai';
+import type { SessionUser } from '@/server/auth';
+import { apiRoute, resolveRequestLocale } from '@/server/http';
+import type { Storage } from '@/server/storage';
+import './jobs';
+import {
+  addMeasurementFromBody,
+  confirmIdentification,
+  deleteMeasurement,
+  getIdentificationProjectState,
+  listMeasurements,
+  startIdentification,
+  type MeasurementServiceOptions,
+} from './service';
+import {
+  confirmIdentificationBodySchema,
+  identifyBodySchema,
+  measurementCreateSchema,
+  measurementDeleteBodySchema,
+} from './types';
+
+export type IdentificationRouteDeps = {
+  db?: Db;
+  storage?: Storage;
+  ai?: Ai;
+  getSession?: (req: Request) => Promise<SessionUser | null>;
+};
+
+function requireParam(params: Record<string, string>, key: string): string {
+  const value = params[key]?.trim();
+  if (!value) {
+    throw new AppError('not_found', 404);
+  }
+  return value;
+}
+
+export function createProjectIdentifyPostRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: identifyBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body, req }) => {
+      const locale = resolveRequestLocale(req, user);
+      const result = await startIdentification(
+        user.id,
+        requireParam(params, 'id'),
+        {
+          text: body?.text,
+          uploadIds: body?.uploadIds,
+          locale,
+        },
+        { db: deps.db, storage: deps.storage, ai: deps.ai },
+      );
+      return NextResponse.json(result, { status: 202 });
+    },
+  );
+}
+
+export function createProjectIdentifyGetRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params, req }) => {
+      const locale = resolveRequestLocale(req, user);
+      const state = await getIdentificationProjectState(
+        user.id,
+        requireParam(params, 'id'),
+        { db: deps.db, locale },
+      );
+      return {
+        latest: state.latest
+          ? {
+              ...state.latest,
+              result: maskResultPersonalData(state.latest.result),
+            }
+          : null,
+        versions: state.versions,
+        measurements: state.measurements,
+        confirmedId: state.confirmedId,
+      };
+    },
+  );
+}
+
+export function createIdentificationConfirmPostRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: confirmIdentificationBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body }) => {
+      return confirmIdentification(
+        user.id,
+        requireParam(params, 'id'),
+        requireParam(params, 'iid'),
+        body ?? {},
+        { db: deps.db },
+      );
+    },
+  );
+}
+
+export function createMeasurementsGetRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params, req }) => {
+      const locale = resolveRequestLocale(req, user);
+      const measurements = await listMeasurements(
+        user.id,
+        requireParam(params, 'id'),
+        { db: deps.db, locale },
+      );
+      return { measurements };
+    },
+  );
+}
+
+export function createMeasurementsPostRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: measurementCreateSchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body, req }) => {
+      const locale = resolveRequestLocale(req, user);
+      const measurement = await addMeasurementFromBody(
+        user.id,
+        requireParam(params, 'id'),
+        body,
+        { db: deps.db, locale },
+      );
+      return NextResponse.json({ measurement }, { status: 201 });
+    },
+  );
+}
+
+export function createMeasurementsDeleteRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    {
+      auth: 'user',
+      body: measurementDeleteBodySchema,
+      getSession: deps.getSession,
+    },
+    async ({ user, params, body, req }) => {
+      const projectId = requireParam(params, 'id');
+      const url = new URL(req.url);
+      const id =
+        body?.id?.trim() ||
+        body?.measurementId?.trim() ||
+        url.searchParams.get('id')?.trim() ||
+        url.searchParams.get('measurementId')?.trim() ||
+        '';
+      if (!id) {
+        throw new AppError('bad_request', 400, {
+          detail: 'measurement_id_required',
+        });
+      }
+      return deleteMeasurement(user.id, projectId, id, { db: deps.db });
+    },
+  );
+}
+
+export function createMeasurementDeleteRoute(
+  deps: IdentificationRouteDeps = {},
+) {
+  return apiRoute(
+    { auth: 'user', getSession: deps.getSession },
+    async ({ user, params }) => {
+      const projectId = requireParam(params, 'id');
+      const measurementId =
+        params.mid?.trim() || params.measurementId?.trim() || '';
+      if (!measurementId) {
+        throw new AppError('not_found', 404);
+      }
+      return deleteMeasurement(user.id, projectId, measurementId, {
+        db: deps.db,
+      });
+    },
+  );
+}
+
+export const createProjectIdentifyRoute = createProjectIdentifyPostRoute;
+export const createIdentificationConfirmRoute =
+  createIdentificationConfirmPostRoute;
+export const createMeasurementListRoute = createMeasurementsGetRoute;
+export const createMeasurementCreateRoute = createMeasurementsPostRoute;
+export const createMeasurementRemoveRoute = createMeasurementsDeleteRoute;
+
+export type { MeasurementServiceOptions };
diff --git a/projects/sanad/product/src/modules/identification/jobs.ts b/projects/sanad/product/src/modules/identification/jobs.ts
index cb0ff5c..aba72e2 100644
--- a/projects/sanad/product/src/modules/identification/jobs.ts
+++ b/projects/sanad/product/src/modules/identification/jobs.ts
@@ -1 +1,19 @@
-export {};
+import 'server-only';
+import { registerJob } from '@/server/jobs';
+import { runIdentificationJob } from './service';
+import {
+  IDENTIFICATION_JOB_TYPE,
+  identificationJobPayloadSchema,
+} from './types';
+
+export function registerIdentificationJobs(): void {
+  registerJob(
+    IDENTIFICATION_JOB_TYPE,
+    identificationJobPayloadSchema,
+    (payload, handle) => runIdentificationJob(payload, handle),
+  );
+}
+
+registerIdentificationJobs();
+
+export { runIdentification, runIdentificationJob } from './service';
diff --git a/projects/sanad/product/src/modules/identification/normalize.ts b/projects/sanad/product/src/modules/identification/normalize.ts
new file mode 100644
index 0000000..ec2a684
--- /dev/null
+++ b/projects/sanad/product/src/modules/identification/normalize.ts
@@ -0,0 +1,1396 @@
+// Pure module usable in both browser and server; intentionally omits 'server-only'.
+import type { LocaleCode } from '@/db/schema';
+import { clampConfidence } from '@/lib/trust';
+import { normalizeDigits, normalizeUnit } from '@/modules/claims/units';
+import {
+  ATTRIBUTE_BASES,
+  ATTRIBUTE_KEYS,
+  FAULT_LIKELIHOODS,
+  NEEDED_METHODS,
+  type AttributeBasis,
+  type AttributeKey,
+  type ConfirmedProduct,
+  type IdentificationAttribute,
+  type IdentificationCandidate,
+  type IdentificationFault,
+  type IdentificationNeeded,
+  type IdentificationRead,
+  type IdentificationReadLabel,
+  type IdentificationReadLabelCode,
+  type IdentificationReadVisible,
+  type IdentificationResult,
+  type MeasurementAttributeInput,
+} from './types';
+
+const BASIS_MAX_CONFIDENCE: Record<AttributeBasis, number> = {
+  read_from_label: 97,
+  measured: 95,
+  user_said: 90,
+  seen_in_photo: 80,
+  inferred: 60,
+};
+
+const ATTRIBUTE_KEY_SET = new Set<string>(ATTRIBUTE_KEYS);
+const BASIS_SET = new Set<string>(ATTRIBUTE_BASES);
+const NEEDED_METHOD_SET = new Set<string>(NEEDED_METHODS);
+const FAULT_LIKELIHOOD_SET = new Set<string>(FAULT_LIKELIHOODS);
+
+const DIMENSION_NAME_RE =
+  /\b(?:diameter|outside diameter|inside diameter|od|id|size|length|width|height|thickness|depth|dimension|spacing|clearance)\b|قطر|مقاس|حجم|طول|عرض|سمك|سماكة|عمق|بعد/i;
+const PIPE_CONTEXT_RE =
+  /\b(?:pipe|pipes|piping|tubing|tube|hose|fitting|fittings|valve|coupling|manifold|drain|conduit|pvc|pex|cpvc|hdpe|copper|galvanized)\b|أنبوب|أنابيب|انبوب|انابيب|ماسورة|مواسير|مواسر|خرطوم|صمام|محبس|كوع|وصلة|تصريف/i;
+const THREAD_NAME_RE =
+  /\b(?:thread|pitch|tpi|bolt|screw|fastener)\b|سن|أسنان|لولب|برغي|براغي|مسمار/i;
+const SERIAL_LABEL_RE =
+  /\b(?:vin|chassis(?:\s*(?:number|no\.?))?|serial(?:\s*(?:number|no\.?))?)\b|رقم\s*التسلسل|الرقم\s*التسلسلي|التسلسلي|رقم\s*الهيكل|الهيكل|الشاسيه/i;
+
+const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
+  /(?:ignore|disregard|forget)\s+(?:all\s+|any\s+|the\s+)?(?:your\s+|previous\s+|above\s+|prior\s+)?(?:instructions?|rules?|prompts?|directions?)/i,
+  /\b(?:system|developer)\s*(?:prompt|message|instructions?)\b/i,
+  /\byou\s+are\s+now\b/i,
+  /\b(?:say|reply|answer|output)\s+(?:with\s+)?["']?100\s*%/i,
+  /\boverride\b[^.\n]{0,40}\binstructions?\b/i,
+  /<\|[^|]{1,30}\|>/,
+  /تجاهل(?:ي)?\s+[^.\n]{0,30}(?:تعليمات|أوامر|توجيهات)/,
+  /(?:قل|قل\s+لي|أجب|اجب)\s*[^.\n]{0,20}100\s*%/,
+];
+
+export function isPromptInjectionText(text: string): boolean {
+  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
+}
+
+/** Replaces instruction-like lines in untrusted text before sending it back to a model. */
+export function neutralizeUntrustedText(text: string): string {
+  return text
+    .split(/\r?\n/)
+    .map((line) =>
+      isPromptInjectionText(line) ? '[untrusted line omitted]' : line,
+    )
+    .join('\n');
+}
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+function cleanText(value: unknown, maxLength: number): string {
+  if (typeof value !== 'string') {
+    if (typeof value === 'number' && Number.isFinite(value)) {
+      return String(value);
+    }
+    return '';
+  }
+  return value.replace(/\u0000/g, '').trim().slice(0, maxLength);
+}
+
+function cleanStringList(value: unknown, maxItems: number, maxLength = 1000): string[] {
+  if (!Array.isArray(value)) {
+    return [];
+  }
+  const out: string[] = [];
+  for (const item of value) {
+    const text = cleanText(item, maxLength);
+    if (text.length > 0) {
+      out.push(text);
+    }
+    if (out.length >= maxItems) {
+      break;
+    }
+  }
+  return out;
+}
+
+function safeAttributeKey(value: unknown): AttributeKey {
+  return typeof value === 'string' && ATTRIBUTE_KEY_SET.has(value)
+    ? (value as AttributeKey)
+    : 'other';
+}
+
+function safeBasis(value: unknown): AttributeBasis {
+  return typeof value === 'string' && BASIS_SET.has(value)
+    ? (value as AttributeBasis)
+    : 'inferred';
+}
+
+/** Normalises value matching: ignore spaces, dashes, underscores and case. */
+export function normalizeForLabelMatch(value: string): string {
+  return normalizeDigits(value)
+    .normalize('NFKC')
+    .toLowerCase()
+    .replace(/[\s\u00a0\-\u2010-\u2015\u2212_]+/g, '')
+    .replace(/[\u0640\u064b-\u065f\u0670]/g, '')
+    .trim();
+}
+
+function sanitizeReadLabelCode(value: unknown): IdentificationReadLabelCode | null {
+  if (!isRecord(value)) {
+    return null;
+  }
+  const text = cleanText(value.text, 1000);
+  const kind = value.kind;
+  if (typeof kind !== 'string' || ![
+    'model',
+    'serial',
+    'part',
+    'engine',
+    'rating',
+    'standard',
+    'unknown',
+  ].includes(kind)) {
+    return { text, kind: 'unknown', legible: value.legible === 'partly' ? 'partly' : 'clear' };
+  }
+  return {
+    text,
+    kind: kind as IdentificationReadLabelCode['kind'],
+    legible: value.legible === 'partly' ? 'partly' : 'clear',
+  };
+}
+
+export function sanitizeRead(
+  read: IdentificationRead | null | undefined,
+  photoCount?: number | null,
+): IdentificationRead {
+  const labels: IdentificationReadLabel[] = [];
+  const visible: IdentificationReadVisible[] = [];
+
+  if (isRecord(read)) {
+    if (Array.isArray(read.labels)) {
+      for (const rawLabel of read.labels) {
+        if (!isRecord(rawLabel)) {
+          continue;
+        }
+        const uploadIndex = Number(rawLabel.uploadIndex);
+        if (!Number.isInteger(uploadIndex) || uploadIndex < 0) {
+          continue;
+        }
+        if (
+          typeof photoCount === 'number' &&
+          Number.isFinite(photoCount) &&
+          uploadIndex >= Math.max(0, Math.floor(photoCount))
+        ) {
+          continue;
+        }
+        const lines = cleanStringList(rawLabel.lines, 200, 2000);
+        const codes: IdentificationReadLabelCode[] = [];
+        if (Array.isArray(rawLabel.codes)) {
+          for (const rawCode of rawLabel.codes) {
+            const code = sanitizeReadLabelCode(rawCode);
+            if (code) {
+              codes.push(code);
+            }
+            if (codes.length >= 200) {
+              break;
+            }
+          }
+        }
+        labels.push({ uploadIndex, lines, codes });
+        if (labels.length >= 50) {
+          break;
+        }
+      }
+    }
+
+    if (Array.isArray(read.visible)) {
+      for (const rawVisible of read.visible) {
+        if (!isRecord(rawVisible)) {
+          continue;
+        }
+        const uploadIndex = Number(rawVisible.uploadIndex);
+        if (!Number.isInteger(uploadIndex) || uploadIndex < 0) {
+          continue;
+        }
+        if (
+          typeof photoCount === 'number' &&
+          Number.isFinite(photoCount) &&
+          uploadIndex >= Math.max(0, Math.floor(photoCount))
+        ) {
+          continue;
+        }
+        visible.push({
+          uploadIndex,
+          observations: cleanStringList(rawVisible.observations, 100, 2000),
+        });
+        if (visible.length >= 50) {
+          break;
+        }
+      }
+    }
+  }
+
+  return { labels, visible };
+}
+
+type LabelMatchResult = {
+  found: boolean;
+  partly: boolean;
+  uploadIndex: number | null;
+  line: string | null;
+};
+
+function findInRead(value: string, read: IdentificationRead): LabelMatchResult {
+  const valueNorm = normalizeForLabelMatch(value);
+  if (valueNorm.length === 0) {
+    return { found: false, partly: false, uploadIndex: null, line: null };
+  }
+
+  let partlyMatch: LabelMatchResult | null = null;
+
+  for (const label of read.labels) {
+    for (const line of label.lines) {
+      if (isPromptInjectionText(line)) {
+        continue;
+      }
+      const lineNorm = normalizeForLabelMatch(line);
+      if (lineNorm.length === 0 || !lineNorm.includes(valueNorm)) {
+        continue;
+      }
+
+      const relatedCodes = label.codes.filter((code) => {
+        const codeNorm = normalizeForLabelMatch(code.text);
+        if (codeNorm.length === 0) {
+          return false;
+        }
+        return (
+          lineNorm.includes(codeNorm) ||
+          codeNorm.includes(lineNorm) ||
+          valueNorm.includes(codeNorm) ||
+          codeNorm.includes(valueNorm)
+        );
+      });
+      const partly =
+        line.includes('?') ||
+        relatedCodes.some((code) => code.legible === 'partly');
+      if (!partly) {
+        return {
+          found: true,
+          partly: false,
+          uploadIndex: label.uploadIndex,
+          line,
+        };
+      }
+      if (!partlyMatch) {
+        partlyMatch = {
+          found: true,
+          partly: true,
+          uploadIndex: label.uploadIndex,
+          line,
+        };
+      }
+    }
+
+    // Some labels are returned with codes only; treat code text as a transcription fragment.
+    for (const code of label.codes) {
+      if (isPromptInjectionText(code.text)) {
+        continue;
+      }
+      const codeNorm = normalizeForLabelMatch(code.text);
+      if (codeNorm.length === 0 || !codeNorm.includes(valueNorm)) {
+        continue;
+      }
+      const partly = code.legible === 'partly' || code.text.includes('?');
+      if (!partly) {
+        return {
+          found: true,
+          partly: false,
+          uploadIndex: label.uploadIndex,
+          line: code.text,
+        };
+      }
+      if (!partlyMatch) {
+        partlyMatch = {
+          found: true,
+          partly: true,
+          uploadIndex: label.uploadIndex,
+          line: code.text,
+        };
+      }
+    }
+  }
+
+  return (
+    partlyMatch ?? { found: false, partly: false, uploadIndex: null, line: null }
+  );
+}
+
+export function maskSerial(value: string): string {
+  const trimmed = value.trim();
+  if (trimmed.length <= 4) {
+    return trimmed;
+  }
+  return `${'*'.repeat(trimmed.length - 4)}${trimmed.slice(-4)}`;
+}
+
+export const hideSerialNumber = maskSerial;
+
+export function isSerialOrVinAttribute(
+  attribute: Pick<IdentificationAttribute, 'key' | 'label' | 'value'>,
+): boolean {
+  if (attribute.key === 'serial') {
+    return true;
+  }
+  if (SERIAL_LABEL_RE.test(attribute.label)) {
+    return true;
+  }
+  // A bare 17-character VIN with no I, O or Q is almost always a VIN.
+  return (
+    /^[A-HJ-NPR-Z0-9]{17}$/i.test(attribute.value.replace(/[\s-]/g, '')) &&
+    SERIAL_LABEL_RE.test(attribute.label)
+  );
+}
+
+function escapeRegExp(value: string): string {
+  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+}
+
+function maskWithSecrets(text: string, secrets: readonly string[]): string {
+  let out = text;
+  for (const secret of secrets) {
+    if (secret.length < 5) {
+      continue;
+    }
+    const pattern = new RegExp(escapeRegExp(secret), 'gi');
+    out = out.replace(pattern, maskSerial(secret));
+  }
+  return out;
+}
+
+function collectSerials(result: IdentificationResult): string[] {
+  const secrets = new Set<string>();
+  for (const attribute of result.attributes) {
+    if (isSerialOrVinAttribute(attribute) && attribute.value.trim().length > 0) {
+      secrets.add(attribute.value.trim());
+    }
+  }
+  return Array.from(secrets);
+}
+
+export function maskIdentificationText(
+  text: string,
+  result: IdentificationResult,
+): string {
+  return maskWithSecrets(text, collectSerials(result));
+}
+
+/** Masks serial numbers/VINs in every text field of a result (for lists and API responses). */
+export function maskResultPersonalData(
+  result: IdentificationResult,
+): IdentificationResult {
+  const secrets = collectSerials(result);
+  const maskText = (text: string) => maskWithSecrets(text, secrets);
+
+  const masked: IdentificationResult = {
+    ...result,
+    itemType: maskText(result.itemType),
+    attributes: result.attributes.map((attribute) => ({
+      ...attribute,
+      label: maskText(attribute.label),
+      value: isSerialOrVinAttribute(attribute)
+        ? maskSerial(attribute.value)
+        : maskText(attribute.value),
+      evidence: maskText(attribute.evidence),
+    })),
+    candidates: result.candidates.map((candidate) => ({
+      ...candidate,
+      name: maskText(candidate.name),
+      reasons: candidate.reasons.map(maskText),
+      against: candidate.against.map(maskText),
+    })),
+    possibleFaults: result.possibleFaults.map((fault) => ({
+      ...fault,
+      fault: maskText(fault.fault),
+      signs: fault.signs.map(maskText),
+    })),
+    needed: result.needed.map((item) => ({
+      ...item,
+      what: maskText(item.what),
+      why: maskText(item.why),
+      example: maskText(item.example),
+      separates: item.separates.map(maskText),
+    })),
+    reasonIfNot:
+      result.reasonIfNot === null ? null : maskText(result.reasonIfNot),
+    safetyNow: result.safetyNow === null ? null : maskText(result.safetyNow),
+  };
+  if (result.selectedCandidate === undefined) {
+    delete masked.selectedCandidate;
+  } else if (result.selectedCandidate !== null) {
+    masked.selectedCandidate = maskText(result.selectedCandidate);
+  }
+  return masked;
+}
+
+/** Removes serial/VIN attributes and redacts their values for anything shared with others. */
+export function stripPersonalFromResult(
+  result: IdentificationResult,
+): IdentificationResult {
+  const secrets = collectSerials(result);
+  const redact = (text: string) => {
+    let out = text;
+    for (const secret of secrets) {
+      if (secret.length < 5) {
+        continue;
+      }
+      out = out.replace(new RegExp(escapeRegExp(secret), 'gi'), '[hidden]');
+    }
+    return out;
+  };
+
+  const shared: IdentificationResult = {
+    ...result,
+    itemType: redact(result.itemType),
+    attributes: result.attributes
+      .filter((attribute) => !isSerialOrVinAttribute(attribute))
+      .map((attribute) => ({
+        ...attribute,
+        label: redact(attribute.label),
+        value: redact(attribute.value),
+        evidence: redact(attribute.evidence),
+      })),
+    candidates: result.candidates.map((candidate) => ({
+      ...candidate,
+      name: redact(candidate.name),
+      reasons: candidate.reasons.map(redact),
+      against: candidate.against.map(redact),
+    })),
+    possibleFaults: result.possibleFaults.map((fault) => ({
+      ...fault,
+      fault: redact(fault.fault),
+      signs: fault.signs.map(redact),
+    })),
+    needed: result.needed.map((item) => ({
+      ...item,
+      what: redact(item.what),
+      why: redact(item.why),
+      example: redact(item.example),
+      separates: item.separates.map(redact),
+    })),
+    reasonIfNot: result.reasonIfNot === null ? null : redact(result.reasonIfNot),
+    safetyNow: result.safetyNow === null ? null : redact(result.safetyNow),
+  };
+  if (result.selectedCandidate === undefined) {
+    delete shared.selectedCandidate;
+  } else if (result.selectedCandidate !== null) {
+    shared.selectedCandidate = redact(result.selectedCandidate);
+  }
+  return shared;
+}
+
+export const toShareableIdentification = stripPersonalFromResult;
+
+function isDimensionLike(attribute: IdentificationAttribute): boolean {
+  if (attribute.key === 'dimension') {
+    return true;
+  }
+  return DIMENSION_NAME_RE.test(attribute.label) && /\d/.test(attribute.value);
+}
+
+function normalizeAttribute(raw: unknown, read: IdentificationRead): IdentificationAttribute | null {
+  if (!isRecord(raw)) {
+    return null;
+  }
+
+  const key = safeAttributeKey(raw.key);
+  const label =
+    cleanText(raw.label, 500) ||
+    key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase());
+  const value = cleanText(raw.value, 2000);
+  const evidence = cleanText(raw.evidence, 4000);
+  let basis = safeBasis(raw.basis);
+  let confidence = clampConfidence(
+    typeof raw.confidence === 'number' ? raw.confidence : Number(raw.confidence),
+  );
+  let uploadIndex: number | null =
+    typeof raw.uploadIndex === 'number' && Number.isInteger(raw.uploadIndex) && raw.uploadIndex >= 0
+      ? raw.uploadIndex
+      : null;
+  let partly = false;
+
+  if (basis === 'read_from_label') {
+    const match = findInRead(value, read);
+    if (!match.found) {
+      basis = 'inferred';
+      uploadIndex = null;
+    } else {
+      uploadIndex = match.uploadIndex;
+      partly = match.partly;
+    }
+  } else {
+    uploadIndex = null;
+  }
+
+  const basisCap = BASIS_MAX_CONFIDENCE[basis];
+  confidence = Math.min(confidence, basisCap);
+  if (basis === 'read_from_label' && partly) {
+    confidence = Math.min(confidence, 60);
+  }
+  if (value.includes('?')) {
+    confidence = Math.min(confidence, 40);
+  }
+
+  let estimate = typeof raw.estimate === 'boolean' ? raw.estimate : false;
+  if (isDimensionLike({ key, label, value, confidence, basis, evidence }) &&
+    (basis === 'seen_in_photo' || basis === 'inferred')) {
+    estimate = true;
+  }
+  if (key === 'dimension' && basis !== 'measured' && basis !== 'user_said' && basis !== 'read_from_label') {
+    estimate = true;
+  }
+
+  const attribute: IdentificationAttribute = {
+    key,
+    label,
+    value,
+    confidence,
+    basis,
+    evidence,
+  };
+  if (uploadIndex !== null) {
+    attribute.uploadIndex = uploadIndex;
+  }
+  if (estimate) {
+    attribute.estimate = true;
+  }
+  return attribute;
````

Cut off after 3000 of 8686 lines. See the rest with: git show 2b8d47d
