# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `736c11f`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0029_fix_library.sql                   |   60 ++
 projects/sanad/product/messages/ar/fixes.json                               |  128 ++++
 projects/sanad/product/messages/en/fixes.json                               |  128 ++++
 projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx           |   49 ++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |   10 +-
 projects/sanad/product/src/app/api/fixes/[id]/report/route.ts               |   28 +
 projects/sanad/product/src/app/api/fixes/[id]/route.ts                      |   20 +
 projects/sanad/product/src/app/api/fixes/settings/route.ts                  |   35 +
 projects/sanad/product/src/db/client.ts                                     |    3 +
 projects/sanad/product/src/db/schema/accounts.ts                            |    1 +
 projects/sanad/product/src/db/schema/community.ts                           |    2 +-
 projects/sanad/product/src/db/schema/fixes.ts                               |  104 +++
 projects/sanad/product/src/db/schema/index.ts                               |    6 +
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |   12 +
 projects/sanad/product/src/modules/accounts/export-registry.ts              |    2 +
 projects/sanad/product/src/modules/accounts/service.ts                      |    8 +
 projects/sanad/product/src/modules/accounts/types.ts                        |    4 +
 projects/sanad/product/src/modules/fixes/adapt.ts                           |  178 +++++
 projects/sanad/product/src/modules/fixes/capture.ts                         | 1390 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/fixes/components/FixView.tsx             |  752 +++++++++++++++++++
 projects/sanad/product/src/modules/fixes/components/ReusedBadge.tsx         |  250 +++++++
 projects/sanad/product/src/modules/fixes/components/ShareFixesSetting.tsx   |  135 ++++
 projects/sanad/product/src/modules/fixes/find.ts                            |  536 ++++++++++++++
 projects/sanad/product/src/modules/fixes/jobs.ts                            |   22 +
 projects/sanad/product/src/modules/fixes/outcomes.ts                        |  231 ++++++
 projects/sanad/product/src/modules/fixes/prompts.ts                         |  160 ++++
 projects/sanad/product/src/modules/fixes/register.ts                        |   58 ++
 projects/sanad/product/src/modules/fixes/service.ts                         |  557 ++++++++++++++
 projects/sanad/product/src/modules/fixes/types.ts                           |  217 ++++++
 projects/sanad/product/src/modules/fixes/user-data.ts                       |    8 +
 projects/sanad/product/src/modules/guides/components/slots/GuideNotice.tsx  |   90 ++-
 projects/sanad/product/src/modules/guides/reuse.ts                          |    8 +-
 projects/sanad/product/src/modules/guides/service.ts                        |   11 +-
 projects/sanad/product/src/modules/records/service.ts                       |   33 +-
 projects/sanad/product/src/server/auth.ts                                   |    1 +
 projects/sanad/product/tests/e2e/fixes.spec.ts                              |   87 +++
 projects/sanad/product/tests/fixtures/ai/fixes.adapt.json                   |  149 ++++
 projects/sanad/product/tests/fixtures/ai/fixes.key.json                     |    8 +
 projects/sanad/product/tests/fixtures/ai/fixes.privacy.json                 |    3 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |    2 +-
 projects/sanad/product/tests/unit/fixes/fix-library.test.ts                 |  587 +++++++++++++++
 .../sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts     |  416 +++++++++++
 .../sanad/product/tests/unit/senior/29-fix-library/find-adapt.edge.test.ts  |  437 +++++++++++
 projects/sanad/product/tests/unit/senior/29-fix-library/fix-a2.test.ts      |  138 ++++
 projects/sanad/product/tests/unit/senior/29-fix-library/fix-a3.test.ts      |  142 ++++
 .../sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts    |  422 +++++++++++
 .../product/tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts    |  367 +++++++++
 projects/sanad/product/tests/unit/senior/29-fix-library/fresh-page.test.ts  |  258 +++++++
 .../sanad/product/tests/unit/senior/29-fix-library/fresh-routes.test.ts     |  229 ++++++
 .../sanad/product/tests/unit/senior/29-fix-library/fresh-service.test.ts    |  117 +++
 projects/sanad/product/tests/unit/senior/29-fix-library/fresh-ui.test.ts    |  315 ++++++++
 projects/sanad/product/tests/unit/senior/29-fix-library/helpers.ts          |  286 +++++++
 projects/sanad/product/tests/unit/senior/29-fix-library/routes.edge.test.ts |  294 ++++++++
 .../sanad/product/tests/unit/senior/29-fix-library/service.edge.test.ts     |  245 ++++++
 55 files changed, 9714 insertions(+), 26 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0029_fix_library.sql b/projects/sanad/product/db/migrations/0029_fix_library.sql
new file mode 100644
index 0000000..4fe911b
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0029_fix_library.sql
@@ -0,0 +1,60 @@
+-- Shared fix library: sanitized fixes, uses/outcomes, profile sharing flag, and fix reports.
+
+CREATE TABLE fix_library (
+  id text PRIMARY KEY,
+  category_slug text,
+  product_type text NOT NULL,
+  manufacturer text,
+  model_key text,
+  fault_key text NOT NULL,
+  symptoms jsonb NOT NULL DEFAULT '[]'::jsonb,
+  topics jsonb NOT NULL DEFAULT '[]'::jsonb,
+  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
+  content jsonb NOT NULL,
+  risk_level text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
+  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
+  source_user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  source_guide_id text REFERENCES guides(id) ON DELETE SET NULL,
+  uses integer NOT NULL DEFAULT 0,
+  solved integer NOT NULL DEFAULT 0,
+  not_solved integer NOT NULL DEFAULT 0,
+  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden', 'review')),
+  embedding vector(768),
+  search tsvector,
+  version integer NOT NULL DEFAULT 1,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX fix_library_category_slug_idx ON fix_library(category_slug);
+CREATE INDEX fix_library_status_idx ON fix_library(status);
+CREATE INDEX fix_library_category_status_idx ON fix_library(category_slug, status);
+CREATE INDEX fix_library_model_key_idx ON fix_library(model_key);
+CREATE INDEX fix_library_source_user_id_idx ON fix_library(source_user_id);
+CREATE INDEX fix_library_source_guide_id_idx ON fix_library(source_guide_id);
+CREATE INDEX fix_library_search_gin_idx ON fix_library USING gin (search);
+CREATE INDEX fix_library_embedding_hnsw_idx ON fix_library USING hnsw (embedding vector_cosine_ops);
+
+CREATE TABLE fix_library_uses (
+  id text PRIMARY KEY,
+  fix_id text NOT NULL REFERENCES fix_library(id) ON DELETE CASCADE,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  guide_id text REFERENCES guides(id) ON DELETE SET NULL,
+  outcome text,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX fix_library_uses_fix_id_idx ON fix_library_uses(fix_id);
+CREATE INDEX fix_library_uses_project_id_idx ON fix_library_uses(project_id);
+CREATE INDEX fix_library_uses_guide_id_idx ON fix_library_uses(guide_id);
+CREATE UNIQUE INDEX fix_library_uses_fix_guide_uidx
+  ON fix_library_uses(fix_id, guide_id);
+
+ALTER TABLE user_profiles
+  ADD COLUMN share_fixes boolean NOT NULL DEFAULT true;
+
+ALTER TABLE reports
+  DROP CONSTRAINT IF EXISTS reports_target_type_check;
+ALTER TABLE reports
+  ADD CONSTRAINT reports_target_type_check
+  CHECK (target_type IN ('post', 'comment', 'profile', 'fix'));
diff --git a/projects/sanad/product/messages/ar/fixes.json b/projects/sanad/product/messages/ar/fixes.json
new file mode 100644
index 0000000..677bb0f
--- /dev/null
+++ b/projects/sanad/product/messages/ar/fixes.json
@@ -0,0 +1,128 @@
+{
+  "reused": {
+    "counts": "مبني على إصلاح محفوظ لنفس المشكلة. نجح مع {worked} أشخاص، ولم يساعد {notHelped}.",
+    "notYet": "مبني على إصلاح محفوظ لنفس المشكلة، ولم يؤكده آخرون بعد.",
+    "similarModel": "مكتوب لطراز مشابه؛ تحقق من كل قيمة مقابل منتجك",
+    "freshButton": "اكتب دليلاً جديداً بدلاً من ذلك",
+    "freshError": "تعذّر بدء الدليل الجديد. حاول مرة أخرى.",
+    "viewFix": "اعرض الإصلاح المحفوظ",
+    "firstGuide": "ساعد الآخرين ممن لديهم المشكلة نفسها: احفظ إصلاحاتي من دون تفاصيل شخصية",
+    "firstGuideLink": "افتح إعدادات المشاركة"
+  },
+  "share": {
+    "sectionTitle": "حفظ الإصلاحات للآخرين",
+    "sectionDescription": "تحكّم في حفظ إصلاحات مشاريعك من دون تفاصيل شخصية.",
+    "toggleLabel": "ساعد الآخرين ممن لديهم المشكلة نفسها: احفظ إصلاحاتي من دون تفاصيل شخصية",
+    "toggleHelp": "تُحفظ خطوات الإصلاح فقط، ولا تُحفظ الأسماء ولا الصور ولا أرقام التسلسل ولا الملاحظات ولا القياسات.",
+    "saved": "تم حفظ إعداد المشاركة",
+    "saveError": "تعذّر حفظ الإعداد. حاول مرة أخرى.",
+    "removeButton": "احذف الإصلاحات المحفوظة من مشاريعي",
+    "removed": "تم حذف الإصلاحات المحفوظة من مشاريعك",
+    "removeError": "تعذّر حذف الإصلاحات المحفوظة. حاول مرة أخرى."
+  },
+  "page": {
+    "eyebrow": "إصلاح مشترك",
+    "back": "رجوع",
+    "productLabel": "المنتج",
+    "faultLabel": "المشكلة",
+    "symptomsTitle": "العلامات",
+    "countsTitle": "النتائج",
+    "workedCount": "نجح مع {count} أشخاص",
+    "notHelpedCount": "لم يساعد {count}",
+    "needValue": "قيمة عليك التحقق منها في دليلك",
+    "needLookup": "تحقق من قيمة {name} في دليلك وعلى ملصق المنتج",
+    "startProject": "ابدأ مشروعاً من هذا الإصلاح",
+    "startProjectHint": "ستتعرف على منتجك وتؤكده قبل إنشاء الدليل.",
+    "reportTitle": "أبلغ عن هذا الإصلاح",
+    "reportHelp": "أخبرنا بما الخطأ في هذا الإصلاح المشترك.",
+    "reportPlaceholder": "ما الخطأ؟ (اختياري)",
+    "reportButton": "أبلغ عن هذا الإصلاح",
+    "reportSent": "شكراً لك. تم إرسال الإبلاغ عن هذا الإصلاح للمراجعة.",
+    "reportError": "تعذّر إرسال الإبلاغ. حاول مرة أخرى.",
+    "sections": {
+      "overview": "نظرة عامة",
+      "tools": "الأدوات",
+      "materials": "المواد",
+      "preparation": "التحضير",
+      "steps": "الخطوات",
+      "troubleshooting": "المشكلات وحلّها",
+      "finalCheck": "الفحص الأخير",
+      "emergency": "الطوارئ"
+    },
+    "overview": {
+      "goal": "الهدف",
+      "finalResult": "النتيجة",
+      "howItWorks": "كيف يعمل",
+      "experience": "الخبرة المطلوبة",
+      "limitations": "الحدود"
+    },
+    "tools": {
+      "name": "الاسم",
+      "purpose": "الغرض",
+      "why": "لماذا",
+      "size": "المقاس",
+      "alternatives": "البدائل",
+      "buyingTips": "نصائح الشراء"
+    },
+    "materials": {
+      "name": "الاسم",
+      "quantity": "الكمية",
+      "spec": "المواصفة",
+      "compatibility": "التوافق",
+      "note": "ملاحظة"
+    },
+    "preparation": {
+      "workspace": "مساحة العمل",
+      "inspect": "الفحص",
+      "isolate": "العزل",
+      "precautions": "الاحتياطات",
+      "checkBefore": "تحقق قبل البدء",
+      "unsuitableIf": "لا تبدأ إذا"
+    },
+    "steps": {
+      "step": "الخطوة {number}",
+      "goal": "الهدف",
+      "instructions": "التعليمات",
+      "observe": "راقب",
+      "doneWhen": "تكون منتهية عندما",
+      "mistakes": "أخطاء شائعة",
+      "warnings": "تحذيرات",
+      "problems": "المشكلات",
+      "photoCheck": "فحص بالصورة",
+      "visualHint": "تلميح بصري"
+    },
+    "troubleshooting": {
+      "signs": "العلامات",
+      "causes": "الأسباب",
+      "diagnose": "التشخيص",
+      "fix": "الإصلاح",
+      "replaceWhen": "استبدله عندما",
+      "professionalWhen": "اتصل بالمختص عندما"
+    },
+    "finalCheck": {
+      "checklist": "قائمة الفحص",
+      "tests": "الاختبارات",
+      "expected": "المتوقع",
+      "wrongSigns": "علامات الخطأ",
+      "maintenance": "الصيانة",
+      "professionalInspection": "فحص مختص"
+    },
+    "emergency": {
+      "stopSigns": "علامات التوقف",
+      "actions": "الإجراءات"
+    },
+    "toolGroups": {
+      "essential": "أساسية",
+      "optional": "اختيارية",
+      "measuring": "قياس",
+      "specialized": "متخصصة",
+      "safety": "سلامة",
+      "consumable": "مستهلكة"
+    },
+    "materialGroups": {
+      "material": "مادة",
+      "replacement": "قطعة بديلة",
+      "additional": "إضافية"
+    }
+  }
+}
diff --git a/projects/sanad/product/messages/en/fixes.json b/projects/sanad/product/messages/en/fixes.json
new file mode 100644
index 0000000..14b49a3
--- /dev/null
+++ b/projects/sanad/product/messages/en/fixes.json
@@ -0,0 +1,128 @@
+{
+  "reused": {
+    "counts": "Based on a saved fix for the same problem. Worked for {worked} people, did not help {notHelped}.",
+    "notYet": "Based on a saved fix for the same problem, not yet confirmed by others.",
+    "similarModel": "Written for a similar model; check each value against your own",
+    "freshButton": "Write a fresh guide instead",
+    "freshError": "The new guide could not be started. Please try again.",
+    "viewFix": "View saved fix",
+    "firstGuide": "Help others with the same problem: save my fixes without personal details",
+    "firstGuideLink": "Open sharing settings"
+  },
+  "share": {
+    "sectionTitle": "Saving fixes for others",
+    "sectionDescription": "Control whether fixes from your projects are saved without personal details.",
+    "toggleLabel": "Help others with the same problem: save my fixes without personal details",
+    "toggleHelp": "Only the repair steps are saved — never names, photos, serial numbers, notes or measurements.",
+    "saved": "Sharing setting saved",
+    "saveError": "The setting could not be saved. Please try again.",
+    "removeButton": "Remove fixes saved from my projects",
+    "removed": "Removed fixes saved from your projects",
+    "removeError": "The saved fixes could not be removed. Please try again."
+  },
+  "page": {
+    "eyebrow": "Shared fix",
+    "back": "Back",
+    "productLabel": "Product",
+    "faultLabel": "Problem",
+    "symptomsTitle": "Signs",
+    "countsTitle": "Results",
+    "workedCount": "Worked for {count} people",
+    "notHelpedCount": "Did not help {count}",
+    "needValue": "value to check in your manual",
+    "needLookup": "check the value for {name} in your manual and on the product label",
+    "startProject": "Start a project from this fix",
+    "startProjectHint": "You will still identify and confirm your own product before a guide is made.",
+    "reportTitle": "Report this fix",
+    "reportHelp": "Tell us what is wrong with this shared fix.",
+    "reportPlaceholder": "What is wrong? (optional)",
+    "reportButton": "Report this fix",
+    "reportSent": "Thank you. This fix has been reported for review.",
+    "reportError": "The report could not be sent. Please try again.",
+    "sections": {
+      "overview": "Overview",
+      "tools": "Tools",
+      "materials": "Materials",
+      "preparation": "Preparation",
+      "steps": "Steps",
+      "troubleshooting": "Problems and troubleshooting",
+      "finalCheck": "Final check",
+      "emergency": "Emergency"
+    },
+    "overview": {
+      "goal": "Goal",
+      "finalResult": "Result",
+      "howItWorks": "How it works",
+      "experience": "Experience",
+      "limitations": "Limits"
+    },
+    "tools": {
+      "name": "Name",
+      "purpose": "Purpose",
+      "why": "Why",
+      "size": "Size",
+      "alternatives": "Alternatives",
+      "buyingTips": "Buying tips"
+    },
+    "materials": {
+      "name": "Name",
+      "quantity": "Quantity",
+      "spec": "Specification",
+      "compatibility": "Compatibility",
+      "note": "Note"
+    },
+    "preparation": {
+      "workspace": "Workspace",
+      "inspect": "Inspect",
+      "isolate": "Isolate",
+      "precautions": "Precautions",
+      "checkBefore": "Check before",
+      "unsuitableIf": "Do not start if"
+    },
+    "steps": {
+      "step": "Step {number}",
+      "goal": "Goal",
+      "instructions": "Instructions",
+      "observe": "Look for",
+      "doneWhen": "Done when",
+      "mistakes": "Common mistakes",
+      "warnings": "Warnings",
+      "problems": "Problems",
+      "photoCheck": "Photo check",
+      "visualHint": "Visual hint"
+    },
+    "troubleshooting": {
+      "signs": "Signs",
+      "causes": "Causes",
+      "diagnose": "Diagnose",
+      "fix": "Fix",
+      "replaceWhen": "Replace when",
+      "professionalWhen": "Call a professional when"
+    },
+    "finalCheck": {
+      "checklist": "Checklist",
+      "tests": "Tests",
+      "expected": "Expected",
+      "wrongSigns": "Wrong signs",
+      "maintenance": "Maintenance",
+      "professionalInspection": "Professional inspection"
+    },
+    "emergency": {
+      "stopSigns": "Stop signs",
+      "actions": "Actions"
+    },
+    "toolGroups": {
+      "essential": "Essential",
+      "optional": "Optional",
+      "measuring": "Measuring",
+      "specialized": "Specialized",
+      "safety": "Safety",
+      "consumable": "Consumable"
+    },
+    "materialGroups": {
+      "material": "Material",
+      "replacement": "Replacement",
+      "additional": "Additional"
+    }
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
new file mode 100644
index 0000000..210e8b8
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
@@ -0,0 +1,49 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { FixView } from '@/modules/fixes/components/FixView';
+import { getFix } from '@/modules/fixes/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type FixPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+};
+
+export default async function FixPage({ params }: FixPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('fixes.page');
+  const fix = await getFix(id);
+  if (!fix) {
+    notFound();
+  }
+  const needLabel = t('needValue');
+  const displayText = (value: string): string =>
+    value.replace(
+      /\{\{\s*(?:need\s*:\s*[^{}]+?|check)\s*\}\}/gi,
+      needLabel,
+    );
+
+  return (
+    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={displayText(fix.faultKey)}
+        description={displayText(fix.productType)}
+        backHref="/home"
+        backLabel={t('back')}
+      />
+      <FixView fix={fix} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
index 266225d..f9f9342 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
@@ -32,6 +32,7 @@ import { GuideField, GuideText } from '@/modules/guides/components/GuideText';
 import { GuideToolsPanel } from '@/modules/guides/components/GuideToolsPanel';
 import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
 import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
+import { shouldShowFirstGuideShareNoticeForProject } from '@/modules/fixes/service';
 import type { GuidePreparation } from '@/modules/guides/types';
 import { getProject } from '@/modules/projects/service';
 import { isAppError } from '@/lib/errors';
@@ -113,13 +114,14 @@ export default async function GuidePage({
     );
   }
 
-  const [progress, checklist, facts] = await Promise.all([
+  const [progress, checklist, facts, showShareFixesNotice] = await Promise.all([
     getProgress(project.id, {
       userId: user.id,
       guideId: guide.id,
     }),
     getChecklist(project.id, { userId: user.id }),
     listFacts(project.id),
+    shouldShowFirstGuideShareNoticeForProject(project.id).catch(() => false),
   ]);
 
   const content = guide.content;
@@ -314,7 +316,11 @@ export default async function GuidePage({
             title={t('sections.overview')}
             className="scroll-mt-24"
           >
-            <GuideNotice project={project} guide={guide} />
+            <GuideNotice
+              project={project}
+              guide={guide}
+              showShareFixesNotice={showShareFixesNotice}
+            />
             <Card padding="lg">
               <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
                 <div>
diff --git a/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts b/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
new file mode 100644
index 0000000..bd9189e
--- /dev/null
+++ b/projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
@@ -0,0 +1,28 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import { AppError } from '@/lib/errors';
+import { reportFix } from '@/modules/fixes/service';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+const reportBodySchema = z
+  .object({
+    reason: z.string().trim().max(200).optional(),
+    details: z.string().trim().max(2000).nullable().optional(),
+    note: z.string().trim().max(2000).nullable().optional(),
+  })
+  .strict()
+  .optional();
+
+export const POST = apiRoute(
+  { auth: 'user', body: reportBodySchema },
+  async ({ user, params, body }) => {
+    const id = params.id?.trim() ?? '';
+    if (!id) {
+      throw new AppError('not_found', 404);
+    }
+    const report = await reportFix(user.id, id, body ?? {});
+    return NextResponse.json({ report }, { status: 201 });
+  },
+);
diff --git a/projects/sanad/product/src/app/api/fixes/[id]/route.ts b/projects/sanad/product/src/app/api/fixes/[id]/route.ts
new file mode 100644
index 0000000..007cfa7
--- /dev/null
+++ b/projects/sanad/product/src/app/api/fixes/[id]/route.ts
@@ -0,0 +1,20 @@
+import { AppError } from '@/lib/errors';
+import { getFix, localizeFixForView } from '@/modules/fixes/service';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+export const GET = apiRoute(
+  { auth: 'user' },
+  async ({ user, params }) => {
+    const id = params.id?.trim() ?? '';
+    if (!id) {
+      throw new AppError('not_found', 404);
+    }
+    const fix = await getFix(id);
+    if (!fix) {
+      throw new AppError('not_found', 404);
+    }
+    return { fix: localizeFixForView(fix, user.locale) };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/fixes/settings/route.ts b/projects/sanad/product/src/app/api/fixes/settings/route.ts
new file mode 100644
index 0000000..e2a80fa
--- /dev/null
+++ b/projects/sanad/product/src/app/api/fixes/settings/route.ts
@@ -0,0 +1,35 @@
+import { z } from 'zod';
+import {
+  getShareFixesSetting,
+  removeFixesForUser,
+  setShareFixesSetting,
+} from '@/modules/fixes/service';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+const settingsBodySchema = z
+  .object({
+    shareFixes: z.boolean().optional(),
+    share_fixes: z.boolean().optional(),
+  })
+  .strict();
+
+export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
+  const shareFixes = await getShareFixesSetting(user.id);
+  return { shareFixes };
+});
+
+export const PATCH = apiRoute(
+  { auth: 'user', body: settingsBodySchema },
+  async ({ user, body }) => {
+    const next = body.shareFixes ?? body.share_fixes ?? true;
+    const shareFixes = await setShareFixesSetting(user.id, next);
+    return { shareFixes };
+  },
+);
+
+export const DELETE = apiRoute({ auth: 'user' }, async ({ user }) => {
+  const result = await removeFixesForUser(user.id);
+  return { removed: result.removed, count: result.count };
+});
diff --git a/projects/sanad/product/src/db/client.ts b/projects/sanad/product/src/db/client.ts
index fcb291c..0d5e50b 100644
--- a/projects/sanad/product/src/db/client.ts
+++ b/projects/sanad/product/src/db/client.ts
@@ -122,5 +122,8 @@ export async function createTestDb(): Promise<Db> {
   await runMigrations({ kind: 'pglite', client: pglite });
   const db = drizzlePglite({ client: pglite, schema }) as unknown as Db;
   await seedDatabase(db);
+  // Fix-library helpers whose brief signatures take no options (getFix,
+  // listFixesForReview, searchFixes) use the latest in-memory test database.
+  (globalThis as { __sanadActiveTestDb__?: Db }).__sanadActiveTestDb__ = db;
   return db;
 }
diff --git a/projects/sanad/product/src/db/schema/accounts.ts b/projects/sanad/product/src/db/schema/accounts.ts
index e32f0b3..0c78743 100644
--- a/projects/sanad/product/src/db/schema/accounts.ts
+++ b/projects/sanad/product/src/db/schema/accounts.ts
@@ -120,6 +120,7 @@ export const userProfiles = pgTable(
     planId: text('plan_id')
       .default('free')
       .references((): AnyPgColumn => plans.id, { onDelete: 'set null' }),
+    shareFixes: boolean('share_fixes').notNull().default(true),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
       .defaultNow(),
diff --git a/projects/sanad/product/src/db/schema/community.ts b/projects/sanad/product/src/db/schema/community.ts
index 5c4b3d2..8ac6701 100644
--- a/projects/sanad/product/src/db/schema/community.ts
+++ b/projects/sanad/product/src/db/schema/community.ts
@@ -186,7 +186,7 @@ export const follows = pgTable(
   ],
 );
 
-export type ReportTargetType = 'post' | 'comment' | 'profile';
+export type ReportTargetType = 'post' | 'comment' | 'profile' | 'fix';
 
 export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';
 
diff --git a/projects/sanad/product/src/db/schema/fixes.ts b/projects/sanad/product/src/db/schema/fixes.ts
new file mode 100644
index 0000000..2cf207f
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/fixes.ts
@@ -0,0 +1,104 @@
+// Shared fix-library schema usable by server runtime and CLI scripts; intentionally omits 'server-only'.
+import {
+  index,
+  integer,
+  jsonb,
+  pgTable,
+  text,
+  timestamp,
+  uniqueIndex,
+  vector,
+} from 'drizzle-orm/pg-core';
+import { user } from './accounts';
+import { guides } from './documents';
+import { projects } from './projects';
+import {
+  tsvector,
+  type LocaleCode,
+  type RiskLevel,
+  type TrustLevel,
+} from './types';
+
+export type FixStatus = 'active' | 'hidden' | 'review';
+
+export type FixUseOutcome =
+  | 'solved'
+  | 'partly'
+  | 'not_solved'
+  | 'handed_to_professional';
+
+export const fixLibrary = pgTable(
+  'fix_library',
+  {
+    id: text('id').primaryKey(),
+    categorySlug: text('category_slug'),
+    productType: text('product_type').notNull(),
+    manufacturer: text('manufacturer'),
+    modelKey: text('model_key'),
+    faultKey: text('fault_key').notNull(),
+    symptoms: jsonb('symptoms').$type<string[]>().notNull().default([]),
+    topics: jsonb('topics').$type<string[]>().notNull().default([]),
+    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
+    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
+    riskLevel: text('risk_level').$type<RiskLevel>().notNull().default('low'),
+    trust: text('trust').$type<TrustLevel>().notNull().default('general_ai'),
+    sourceUserId: text('source_user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    sourceGuideId: text('source_guide_id').references(() => guides.id, {
+      onDelete: 'set null',
+    }),
+    uses: integer('uses').notNull().default(0),
+    solved: integer('solved').notNull().default(0),
+    notSolved: integer('not_solved').notNull().default(0),
+    status: text('status').$type<FixStatus>().notNull().default('active'),
+    embedding: vector('embedding', { dimensions: 768 }),
+    search: tsvector('search'),
+    version: integer('version').notNull().default(1),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('fix_library_category_slug_idx').on(t.categorySlug),
+    index('fix_library_status_idx').on(t.status),
+    index('fix_library_category_status_idx').on(t.categorySlug, t.status),
+    index('fix_library_model_key_idx').on(t.modelKey),
+    index('fix_library_source_user_id_idx').on(t.sourceUserId),
+    index('fix_library_source_guide_id_idx').on(t.sourceGuideId),
+    index('fix_library_search_gin_idx').using('gin', t.search),
+    index('fix_library_embedding_hnsw_idx').using(
+      'hnsw',
+      t.embedding.op('vector_cosine_ops'),
+    ),
+  ],
+);
+
+export const fixLibraryUses = pgTable(
+  'fix_library_uses',
+  {
+    id: text('id').primaryKey(),
+    fixId: text('fix_id')
+      .notNull()
+      .references(() => fixLibrary.id, { onDelete: 'cascade' }),
+    projectId: text('project_id')
+      .notNull()
+      .references(() => projects.id, { onDelete: 'cascade' }),
+    guideId: text('guide_id').references(() => guides.id, {
+      onDelete: 'set null',
+    }),
+    outcome: text('outcome').$type<FixUseOutcome | null>(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('fix_library_uses_fix_id_idx').on(t.fixId),
+    index('fix_library_uses_project_id_idx').on(t.projectId),
+    index('fix_library_uses_guide_id_idx').on(t.guideId),
+    uniqueIndex('fix_library_uses_fix_guide_uidx').on(t.fixId, t.guideId),
+  ],
+);
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 637bce2..b21644f 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -75,6 +75,12 @@ export {
   quizAttempts,
   suppliers,
 } from './learning';
+export {
+  fixLibrary,
+  fixLibraryUses,
+} from './fixes';
+export type { FixStatus, FixUseOutcome } from './fixes';
+
 export type {
   AchievementKind,
   LessonContentSource,
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 924618b..8bfd3f4 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -28,6 +28,7 @@ import type {
   UnitsSystem,
 } from '@/db/schema';
 import { authClient } from '@/lib/auth-client';
+import { ShareFixesSetting } from '@/modules/fixes/components/ShareFixesSetting';
 import { ArabicFontPicker } from '@/modules/preferences/components/ArabicFontPicker';
 import {
   CURRENCIES,
@@ -52,6 +53,7 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
   const tErrors = useTranslations('errors');
   const tUi = useTranslations('ui');
   const tPreferences = useTranslations('preferences');
+  const tFixes = useTranslations('fixes');
   const { toast } = useToast();
 
   // Profile form state
@@ -488,6 +490,16 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
         <ArabicFontPicker />
       </Section>
 
+      <Section
+        id="profile-fixes"
+        title={tFixes('share.sectionTitle')}
+        description={tFixes('share.sectionDescription')}
+      >
+        <ShareFixesSetting
+          initialShareFixes={initialProfile.shareFixes ?? true}
+        />
+      </Section>
+
       <Section
         id="profile-password"
         title={t('passwordTitle')}
diff --git a/projects/sanad/product/src/modules/accounts/export-registry.ts b/projects/sanad/product/src/modules/accounts/export-registry.ts
index df5c51a..c1a73f2 100644
--- a/projects/sanad/product/src/modules/accounts/export-registry.ts
+++ b/projects/sanad/product/src/modules/accounts/export-registry.ts
@@ -26,6 +26,7 @@ export const USER_DATA_AREAS = [
   'skills',
   'regions',
   'community',
+  'fixes',
 ] as const;
 
 const USER_DATA_LOADERS: readonly (() => Promise<unknown>)[] = [
@@ -41,6 +42,7 @@ const USER_DATA_LOADERS: readonly (() => Promise<unknown>)[] = [
   () => import('@/modules/skills/user-data'),
   () => import('@/modules/regions/user-data'),
   () => import('@/modules/community/user-data'),
+  () => import('@/modules/fixes/user-data'),
 ];
 
 const handlers = new Map<string, UserDataHandler>();
diff --git a/projects/sanad/product/src/modules/accounts/service.ts b/projects/sanad/product/src/modules/accounts/service.ts
index 8f58252..3a32cfd 100644
--- a/projects/sanad/product/src/modules/accounts/service.ts
+++ b/projects/sanad/product/src/modules/accounts/service.ts
@@ -87,6 +87,7 @@ export async function getProfileView(
       : null,
     onboardedAt: profile.onboardedAt ? profile.onboardedAt.toISOString() : null,
     planId: profile.planId,
+    shareFixes: profile.shareFixes !== false,
   };
 }
 
@@ -171,6 +172,11 @@ export async function updateProfile(
     if (input.interests !== undefined) {
       profileUpdates.interests = input.interests;
     }
+    if (input.shareFixes !== undefined) {
+      profileUpdates.shareFixes = input.shareFixes;
+    } else if (input.share_fixes !== undefined) {
+      profileUpdates.shareFixes = input.share_fixes;
+    }
     if (input.completeOnboarding && existingProfile.onboardedAt === null) {
       profileUpdates.onboardedAt = now;
     }
@@ -217,6 +223,7 @@ export async function exportAccountData(userId: string, dbOverride?: Db) {
       adultConfirmedAt: userProfiles.adultConfirmedAt,
       onboardedAt: userProfiles.onboardedAt,
       planId: userProfiles.planId,
+      shareFixes: userProfiles.shareFixes,
       createdAt: userProfiles.createdAt,
       updatedAt: userProfiles.updatedAt,
     })
@@ -252,6 +259,7 @@ export async function exportAccountData(userId: string, dbOverride?: Db) {
             ? profileRow.onboardedAt.toISOString()
             : null,
           planId: profileRow.planId,
+          shareFixes: profileRow.shareFixes,
           createdAt: profileRow.createdAt.toISOString(),
           updatedAt: profileRow.updatedAt.toISOString(),
         }
diff --git a/projects/sanad/product/src/modules/accounts/types.ts b/projects/sanad/product/src/modules/accounts/types.ts
index 6614d87..169837a 100644
--- a/projects/sanad/product/src/modules/accounts/types.ts
+++ b/projects/sanad/product/src/modules/accounts/types.ts
@@ -43,6 +43,7 @@ export type UserProfile = {
   adultConfirmedAt: Date | null;
   onboardedAt: Date | null;
   planId: string | null;
+  shareFixes?: boolean;
 };
 
 export type AccountProfileView = {
@@ -60,6 +61,7 @@ export type AccountProfileView = {
   adultConfirmedAt: string | null;
   onboardedAt: string | null;
   planId: string | null;
+  shareFixes?: boolean;
 };
 
 export const COUNTRIES: readonly CountryOption[] =
@@ -152,6 +154,8 @@ export const profileUpdateSchema = z
       .max(20)
       .transform((items) => Array.from(new Set(items)))
       .optional(),
+    shareFixes: z.boolean().optional(),
+    share_fixes: z.boolean().optional(),
     completeOnboarding: z.boolean().optional(),
   })
   .strict();
diff --git a/projects/sanad/product/src/modules/fixes/adapt.ts b/projects/sanad/product/src/modules/fixes/adapt.ts
new file mode 100644
index 0000000..bfd4f7d
--- /dev/null
+++ b/projects/sanad/product/src/modules/fixes/adapt.ts
@@ -0,0 +1,178 @@
+import 'server-only';
+import { and, eq } from 'drizzle-orm';
+import arFixes from '../../../messages/ar/fixes.json';
+import enFixes from '../../../messages/en/fixes.json';
+import { fixLibrary } from '@/db/schema';
+import { extractFacts, listFacts } from '@/modules/claims/facts';
+import {
+  collectGuideTextFields,
+  setGuideValueAtPath,
+} from '@/modules/guides/checks';
+import { parseStoredGuideContent } from '@/modules/guides/compose';
+import type { GuideReuseContext, ReuseCandidate } from '@/modules/guides/reuse';
+import type { GuideContent } from '@/modules/guides/types';
+import { listMeasurements } from '@/modules/identification/service';
+import { logEvent } from '@/server/log';
+import {
+  buildFixAdaptSystemPrompt,
+  buildFixAdaptUserPrompt,
+} from './prompts';
+import {
+  FIX_ADAPT_PURPOSE,
+  type FixView,
+} from './types';
+import { guideContentSchema } from '@/modules/guides/types';
+
+function toFixView(row: typeof fixLibrary.$inferSelect): FixView {
+  return {
+    id: row.id,
+    categorySlug: row.categorySlug,
+    productType: row.productType,
+    manufacturer: row.manufacturer,
+    modelKey: row.modelKey,
+    faultKey: row.faultKey,
+    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
+    topics: Array.isArray(row.topics) ? row.topics : [],
+    locale: row.locale,
+    content: parseStoredGuideContent(row.content),
+    riskLevel: row.riskLevel,
+    trust: row.trust,
+    uses: row.uses,
+    solved: row.solved,
+    notSolved: row.notSolved,
+    status: row.status,
+    version: row.version,
+    createdAt: row.createdAt.toISOString(),
+    updatedAt: row.updatedAt.toISOString(),
+  };
+}
+
+function replaceNeedTokens(
+  content: GuideContent,
+  locale: 'en' | 'ar',
+): GuideContent {
+  const template =
+    locale === 'ar'
+      ? String(arFixes.page.needLookup)
+      : String(enFixes.page.needLookup);
+  const fields = collectGuideTextFields(content);
+  for (const field of fields) {
+    if (!/\{\{\s*need\s*:[^{}]+\}\}/i.test(field.value)) {
+      continue;
+    }
+    const next = field.value.replace(
+      /\{\{\s*need\s*:\s*([^{}]+?)\s*\}\}/gi,
+      (_match, rawName) => {
+        const name = String(rawName ?? '').trim();
+        return template.replace('{name}', name);
+      },
+    );
+    setGuideValueAtPath(content, field.path, next);
+  }
+  return content;
+}
+
+export async function adaptFix(
+  ctx: GuideReuseContext,
+  projectId: string,
+  candidate: ReuseCandidate,
+): Promise<GuideContent> {
+  const db = ctx.db;
+  const pid = projectId || ctx.projectId;
+  const [fixRow] = await db
+    .select()
+    .from(fixLibrary)
+    .where(
+      and(
+        eq(fixLibrary.id, candidate.fixId),
+        eq(fixLibrary.status, 'active'),
+      ),
+    )
+    .limit(1);
+  if (!fixRow) {
+    throw new Error('fix_not_found');
+  }
+  const fix = toFixView(fixRow);
+  const topics = fix.topics.filter(
+    (topic): topic is string => typeof topic === 'string' && topic.trim().length > 0,
+  );
+  const documents = ctx.documents ?? [];
+
+  try {
+    await extractFacts(
+      {
+        id: pid,
+        userId: ctx.userId,
+        title: ctx.project?.title ?? null,
+        goal: ctx.project?.goal ?? null,
+        categorySlug: ctx.project?.categorySlug ?? null,
+        product: ctx.product,
+      },
+      topics,
+      {
+        db,
+        ai: ctx.ai,
+        userId: ctx.userId,
+        product: ctx.product,
+        ...(documents.length > 0
+          ? { allowedDocumentIds: documents.map((doc) => doc.id) }
+          : {}),
+      },
+    );
+  } catch (error) {
+    logEvent('warn', 'fixes.adapt_facts_failed', {
+      projectId: pid,
+      fixId: candidate.fixId,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+  }
+
+  const [verifiedFacts, measurements] = await Promise.all([
+    listFacts(pid, { verified: true, db }).catch(() => []),
+    listMeasurements(pid, { db }).catch(() => [...(ctx.measurements ?? [])]),
+  ]);
+
+  const raw = await ctx.ai.generate(
+    {
+      userId: ctx.userId,
+      purpose: FIX_ADAPT_PURPOSE,
+      projectId: pid,
+    },
+    {
+      schema: guideContentSchema,
+      system: buildFixAdaptSystemPrompt({
+        locale: ctx.locale,
+        experience: ctx.experience,
+      }),
+      parts: [
+        {
+          kind: 'text',
+          text: buildFixAdaptUserPrompt({
+            locale: ctx.locale,
+            fix,
+            product: ctx.product,
+            project: {
+              title: ctx.project?.title ?? null,
+              goal: ctx.project?.goal ?? null,
+              kind: ctx.project?.kind ?? null,
+              categorySlug: ctx.project?.categorySlug ?? null,
+            },
+            measurements,
+            facts: verifiedFacts.length > 0 ? verifiedFacts : (ctx.facts ?? []),
+            risk: ctx.risk,
+            country: ctx.country,
+            units: ctx.units,
+            experience: ctx.experience,
+            doubt: ctx.doubt,
+          }),
+        },
+      ],
+      tier: 'main',
+      maxOutputTokens: 12000,
+    },
+  );
+  const parsed = guideContentSchema.parse(raw);
+  return replaceNeedTokens(parsed, ctx.locale);
+}
+
+export const adaptReusableFix = adaptFix;
diff --git a/projects/sanad/product/src/modules/fixes/capture.ts b/projects/sanad/product/src/modules/fixes/capture.ts
new file mode 100644
index 0000000..027ad47
--- /dev/null
+++ b/projects/sanad/product/src/modules/fixes/capture.ts
@@ -0,0 +1,1390 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, eq, isNull, sql } from 'drizzle-orm';
+import { z } from 'zod';
+import { getDb, type Db } from '@/db/client';
+import {
+  documents,
+  facts,
+  fixLibrary,
+  fixLibraryUses,
+  guides,
+  identifications,
+  manufacturerDomains,
+  projectDocuments,
+  projectEvents,
+  projectRecords,
+  projects,
+  projectUploads,
+  uploads,
+  userProfiles,
+  visuals,
+} from '@/db/schema';
+import { toSearchVector } from '@/db/text';
+import {
+  collectGuideTextFields,
+  setGuideValueAtPath,
+} from '@/modules/guides/checks';
+import { parseStoredGuideContent } from '@/modules/guides/compose';
+import type { GuideContent } from '@/modules/guides/types';
+import {
+  getConfirmedProduct,
+  listMeasurements,
+} from '@/modules/identification/service';
+import { scanClaims, maskClaims } from '@/modules/claims/scan';
+import type { MeasurementView } from '@/modules/identification/types';
+import {
+  aiStatus,
+  createAi,
+  type Ai,
+} from '@/server/ai';
+import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
+import { logEvent } from '@/server/log';
+import { fixMeaningSimilarity, hasUnresolvedGuideChecks } from './find';
+import {
+  buildFixKeySystemPrompt,
+  buildFixKeyUserPrompt,
+  buildFixPrivacySystemPrompt,
+  buildFixPrivacyUserPrompt,
+} from './prompts';
+import {
+  FIX_CAPTURE_JOB_TYPE,
+  FIX_DUPLICATE_SIMILARITY,
+  FIX_EMBED_PURPOSE,
+  FIX_KEY_PURPOSE,
+  FIX_PRIVACY_PURPOSE,
+  fixKeyOutputSchema,
+  fixPrivacyOutputSchema,
+  normalizeFixProductType,
+  normalizeModelKey,
+  type FixCaptureOptions,
+  type FixKeyResult,
+  type FixView,
+} from './types';
+import type { GuideReadyListener } from '@/modules/guides/reuse';
+
+const fixCapturePayloadSchema = z
+  .object({
+    guideId: z.string().trim().min(1).max(200),
+    projectId: z.string().trim().max(200).optional(),
+  })
+  .passthrough();
+
+export type FixCaptureJobPayload = z.infer<typeof fixCapturePayloadSchema>;
+
+type GlobalWithFixDeps = typeof globalThis & {
+  __sanadFixJobDeps__?: FixCaptureOptions | null;
+  __sanadActiveTestDb__?: Db | null;
+};
+
+export function setFixJobDepsForTests(deps: FixCaptureOptions | null): void {
+  const store = globalThis as GlobalWithFixDeps;
+  store.__sanadFixJobDeps__ = deps;
+}
+
+export const setFixesJobDepsForTests = setFixJobDepsForTests;
+export const setFixLibraryJobDepsForTests = setFixJobDepsForTests;
+
+function getFixJobDeps(): FixCaptureOptions {
+  const store = globalThis as GlobalWithFixDeps;
+  return {
+    ...(store.__sanadFixJobDeps__ ?? {}),
+    ...(store.__sanadActiveTestDb__ ? { db: store.__sanadActiveTestDb__ } : {}),
+  };
+}
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+const captureLocks = new Map<string, Promise<void>>();
+
+async function withCaptureLock<T>(
+  key: string,
+  task: () => Promise<T>,
+): Promise<T> {
+  const previous = captureLocks.get(key) ?? Promise.resolve();
+  const run = previous.catch(() => undefined).then(task);
+  const settled = run.then(
+    () => undefined,
+    () => undefined,
+  );
+  captureLocks.set(key, settled);
+  try {
+    return await run;
+  } finally {
+    if (captureLocks.get(key) === settled) {
+      captureLocks.delete(key);
+    }
+  }
+}
+
+function resolveAiWithDb(db: Db, ai?: Ai): Ai | null {
+  if (ai) {
+    return ai;
+  }
+  const status = aiStatus();
+  if (!status.available) {
+    return null;
+  }
+  return createAi({ db });
+}
+
+function resolveCaptureAi(db: Db, opts: FixCaptureOptions): Ai | null {
+  if (opts.ai) {
+    return opts.ai;
+  }
+  return resolveAiWithDb(db);
+}
+
+function escapeRegExp(value: string): string {
+  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+}
+
+function normalizeQuotedSpans(raw: unknown): string[] | null {
+  const output = fixPrivacyOutputSchema.safeParse(raw);
+  if (!output.success) {
+    return null;
+  }
+  const lists: unknown[] = Array.isArray(output.data)
+    ? [output.data]
+    : [
+        output.data.quotes,
+        output.data.personal,
+        output.data.spans,
+        output.data.items,
+      ];
+  const seen = new Set<string>();
+  const spans: string[] = [];
+  for (const list of lists) {
+    if (!Array.isArray(list)) continue;
+    for (const item of list) {
+      if (typeof item !== 'string') continue;
+      const trimmed = item.trim();
+      if (trimmed.length < 2 || seen.has(trimmed)) continue;
+      seen.add(trimmed);
+      spans.push(trimmed);
+    }
+  }
+  return spans;
+}
+
+function normalizeKeyOutput(raw: unknown): FixKeyResult {
+  const parsed = fixKeyOutputSchema.safeParse(raw);
+  const record = isRecord(raw) ? raw : {};
+  const data = parsed.success ? parsed.data : {};
+  const pick = (...values: unknown[]): string => {
+    for (const value of values) {
+      if (typeof value === 'string' && value.trim().length > 0) {
+        return value.trim();
+      }
+    }
+    return '';
+  };
+  const productType = pick(
+    data.productType,
+    data.product_type,
+    record.productType,
+    record.product_type,
+    record.product,
+    record.type,
+  );
+  const faultKey = pick(
+    data.faultKey,
+    data.fault_key,
+    record.faultKey,
+    record.fault_key,
+    record.fault,
+    record.key,
+  );
+  const rawSymptoms =
+    data.symptoms ??
+    record.symptoms ??
+    record.signs ??
+    record.symptom;
+  let symptoms: string[] = [];
+  if (Array.isArray(rawSymptoms)) {
+    symptoms = rawSymptoms
+      .map((item) =>
+        typeof item === 'string'
+          ? item.trim()
+          : isRecord(item) && typeof item.text === 'string'
+            ? item.text.trim()
+            : '',
+      )
+      .filter((item) => item.length > 0);
+  } else if (typeof rawSymptoms === 'string') {
+    symptoms = rawSymptoms
+      .split(/[\n,;،;]+/)
+      .map((item) => item.trim())
+      .filter((item) => item.length > 0);
+  }
+  const uniqueSymptoms = Array.from(new Set(symptoms)).slice(0, 20);
+  return {
+    productType: productType.slice(0, 250),
+    faultKey: faultKey.slice(0, 500),
+    symptoms: uniqueSymptoms.map((item) => item.slice(0, 400)),
+  };
+}
+
+function collectSerialValues(results: readonly unknown[]): string[] {
+  const serials = new Set<string>();
+  const addSerial = (raw: unknown): void => {
+    if (typeof raw !== 'string' && typeof raw !== 'number') {
+      return;
+    }
+    const serial = String(raw).trim();
+    if (serial.length < 2) {
+      return;
+    }
+    serials.add(serial);
+    const compact = serial.replace(/[\s\-_.]+/g, '');
+    if (compact.length >= 4 && compact !== serial) {
+      serials.add(compact);
+    }
+  };
+  const isSerialKey = (value: string): boolean =>
+    /^(?:serial|serialnumber|serial_number|serial_no|s\/n|sn|vin|chassis|chassis_number|chassisnumber)$/i.test(
+      value.trim(),
+    ) || /\b(?:serial|vin|chassis)\b/i.test(value);
+  const isSerialLabel = (value: string): boolean =>
+    /serial|chassis|\bvin\b|s\/n/i.test(value) ||
+    /تسلسل|سيريال|هيكل|شاسيه/.test(value);
+  const visit = (value: unknown, depth = 0): void => {
+    if (depth > 12 || value === null || value === undefined) {
+      return;
+    }
+    if (Array.isArray(value)) {
+      for (const item of value) {
+        visit(item, depth + 1);
+      }
+      return;
+    }
+    if (!isRecord(value)) {
+      return;
+    }
+    const key = typeof value.key === 'string' ? value.key : '';
+    const label = typeof value.label === 'string' ? value.label : '';
+    if (
+      (isSerialKey(key) ||
+        isSerialKey(label) ||
+        isSerialLabel(label)) &&
+      (typeof value.value === 'string' || typeof value.value === 'number')
+    ) {
+      addSerial(value.value);
+    }
+    for (const [childKey, child] of Object.entries(value)) {
+      if (
+        isSerialKey(childKey) &&
+        (typeof child === 'string' || typeof child === 'number')
+      ) {
+        addSerial(child);
+      }
+      visit(child, depth + 1);
+    }
+  };
+  for (const result of results) {
+    visit(result);
+  }
+  return Array.from(serials);
+}
+
+function collectNoteStrings(value: unknown): string[] {
+  const notes = new Set<string>();
+  const noteKeys = new Set([
+    'note',
+    'notes',
+    'reason',
+    'outcomeNotes',
+    'outcome_notes',
+    'text',
+    'problem',
+    'solution',
+    'cause',
+    'doneBy',
+    'details',
+    'body',
+    'comment',
+    'description',
+    'message',
+    'title',
+    'goal',
+    'summary',
+  ]);
+  const collectStrings = (item: unknown, depth: number): void => {
+    if (depth > 10 || item === null || item === undefined) {
+      return;
+    }
+    if (typeof item === 'string') {
+      const trimmed = item.trim();
+      if (trimmed.length >= 2) {
+        notes.add(trimmed);
+      }
+      return;
+    }
+    if (Array.isArray(item)) {
+      for (const entry of item) {
+        collectStrings(entry, depth + 1);
+      }
+      return;
+    }
+    if (isRecord(item)) {
+      for (const child of Object.values(item)) {
+        collectStrings(child, depth + 1);
+      }
+    }
+  };
+  const visit = (item: unknown, depth = 0): void => {
+    if (depth > 8 || item === null || item === undefined) {
+      return;
+    }
+    if (Array.isArray(item)) {
+      for (const entry of item) {
+        visit(entry, depth + 1);
+      }
+      return;
+    }
+    if (!isRecord(item)) {
+      return;
+    }
+    for (const [key, child] of Object.entries(item)) {
+      if (
+        noteKeys.has(key) ||
+        /note|comment|reason|description|message|details|body|problem|solution|cause|doneby/i.test(
+          key,
+        )
+      ) {
+        collectStrings(child, depth + 1);
+      } else {
+        visit(child, depth + 1);
+      }
+    }
+  };
+  visit(value);
+  return Array.from(notes);
+}
+
+async function loadSensitiveData(
+  db: Db,
+  projectId: string,
+  userId: string,
+): Promise<{
+  serials: string[];
+  notes: string[];
+  uploadRefs: string[];
+  documentIds: string[];
+}> {
+  const [
+    identificationRows,
+    projectRows,
+    eventRows,
+    recordRows,
+    uploadRows,
+    userUploadRows,
+    linkedDocs,
+    ownerDocs,
+    visualRows,
+  ] = await Promise.all([
+    db
+      .select({ result: identifications.result })
+      .from(identifications)
+      .where(eq(identifications.projectId, projectId)),
+    db
+      .select({ title: projects.title, goal: projects.goal, outcomeNotes: projects.outcomeNotes })
+      .from(projects)
+      .where(eq(projects.id, projectId))
+      .limit(1),
+    db
+      .select({ data: projectEvents.data })
+      .from(projectEvents)
+      .where(eq(projectEvents.projectId, projectId)),
+    db
+      .select({ summary: projectRecords.summary })
+      .from(projectRecords)
+      .where(eq(projectRecords.projectId, projectId)),
+    db
+      .select({
+        id: uploads.id,
+        storageKey: uploads.storageKey,
+        thumbKey: uploads.thumbKey,
+        originalName: uploads.originalName,
+      })
+      .from(projectUploads)
+      .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
+      .where(eq(projectUploads.projectId, projectId)),
+    db
+      .select({
+        id: uploads.id,
+        storageKey: uploads.storageKey,
+        thumbKey: uploads.thumbKey,
+        originalName: uploads.originalName,
+      })
+      .from(uploads)
+      .where(eq(uploads.userId, userId)),
+    db
+      .select({ documentId: projectDocuments.documentId })
+      .from(projectDocuments)
+      .where(eq(projectDocuments.projectId, projectId)),
+    db
+      .select({
+        id: documents.id,
+        title: documents.title,
+        sourceType: documents.sourceType,
+        storageKey: documents.storageKey,
+        uploadId: documents.uploadId,
+      })
+      .from(documents)
+      .where(eq(documents.ownerId, userId)),
+    db
+      .select({ uploadId: visuals.uploadId, label: visuals.label })
+      .from(visuals)
+      .where(eq(visuals.projectId, projectId)),
+  ]);
+
+  const serials = collectSerialValues(identificationRows.map((row) => row.result));
+  const notes = new Set<string>();
+  const projectRow = projectRows[0];
+  if (projectRow) {
+    if (typeof projectRow.outcomeNotes === 'string' && projectRow.outcomeNotes.trim().length >= 2) {
+      notes.add(projectRow.outcomeNotes.trim());
+    }
+    if (typeof projectRow.title === 'string' && projectRow.title.trim().length >= 4) {
+      notes.add(projectRow.title.trim());
+    }
+    if (typeof projectRow.goal === 'string' && projectRow.goal.trim().length >= 8) {
+      notes.add(projectRow.goal.trim());
+    }
+  }
+  for (const row of eventRows) {
+    for (const note of collectNoteStrings(row.data)) {
+      notes.add(note);
+    }
+  }
+  for (const row of recordRows) {
+    for (const note of collectNoteStrings(row.summary)) {
+      notes.add(note);
+    }
+  }
+  const uploadRefs = new Set<string>();
+  for (const row of [...uploadRows, ...userUploadRows]) {
+    for (const value of [row.id, row.storageKey, row.thumbKey, row.originalName]) {
+      if (typeof value === 'string' && value.trim().length >= 3) {
+        uploadRefs.add(value.trim());
+      }
+    }
+  }
+  for (const row of visualRows) {
+    if (typeof row.uploadId === 'string' && row.uploadId.trim().length >= 3) {
+      uploadRefs.add(row.uploadId.trim());
+    }
+    if (typeof row.label === 'string' && row.label.trim().length >= 4) {
+      notes.add(row.label.trim());
+    }
+  }
+  const documentIds = new Set<string>();
+  for (const row of linkedDocs) {
+    if (row.documentId) {
+      documentIds.add(row.documentId);
+    }
+  }
+  for (const row of ownerDocs) {
+    if (row.id) {
+      documentIds.add(row.id);
+    }
+    if (
+      (row.sourceType === 'user' || row.sourceType === 'professional') &&
+      typeof row.title === 'string' &&
+      row.title.trim().length >= 4
+    ) {
+      notes.add(row.title.trim());
+    }
+    for (const value of [row.storageKey, row.uploadId]) {
+      if (typeof value === 'string' && value.trim().length >= 3) {
+        uploadRefs.add(value.trim());
+      }
+    }
+  }
+  return {
+    serials,
+    notes: Array.from(notes).filter((value) => value.length >= 2),
+    uploadRefs: Array.from(uploadRefs),
+    documentIds: Array.from(documentIds),
+  };
+}
+
+function stripUrls(text: string, allowedDomains: readonly string[]): string {
+  const allowed = allowedDomains.map((domain) => domain.trim().toLowerCase()).filter(Boolean);
+  const isAllowed = (host: string): boolean => {
+    const lower = host.toLowerCase().replace(/^www\./, '');
+    return allowed.some(
+      (domain) =>
+        lower === domain ||
+        lower.endsWith(`.${domain}`) ||
+        lower === domain.replace(/^www\./, ''),
+    );
+  };
+  const cleanUrl = (raw: string): string => {
+    const trimmed = raw.replace(/[.,;:!?]+$/g, '');
+    const candidate = /^www\./i.test(trimmed)
+      ? `https://${trimmed}`
+      : trimmed.startsWith('//')
+        ? `https:${trimmed}`
+        : /^[a-z][a-z0-9+.-]*:/i.test(trimmed)
+          ? trimmed
+          : `https://${trimmed}`;
+    try {
+      const parsed = new URL(candidate);
+      if (isAllowed(parsed.hostname)) {
+        return raw;
+      }
+    } catch {
+      // Invalid links are not kept.
+    }
+    return '';
+  };
+  const urlRe = /\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"')\]]+/gi;
+  let result = text.replace(urlRe, cleanUrl);
+  const protocolRelativeRe =
+    /(?<!:)\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:\/[^\s<>"')\]]*)?/gi;
+  result = result.replace(protocolRelativeRe, cleanUrl);
+  const bareDomainRe =
+    /(?<![\p{L}\p{N}@._\/-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}]{2,24}(?::\d{1,5})?(?:\/[^\s<>"')\]]*)?/giu;
+  result = result.replace(bareDomainRe, cleanUrl);
+  return result;
+}
+
+function stripEmailsAndPhones(text: string): string {
+  let result = text.replace(/mailto:[^\s<>"')\]]+/gi, '');
+  result = result.replace(
+    /[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/gi,
+    '',
+  );
+  const digit = '[0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]';
+  const zero = '[0\u0660\u06F0\uFF10]';
+  const digitAndSeparators =
+    '[0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19\\s().\\-\\uFF0D\\u060C\\u066B\\u066C\\u2010-\\u2015]';
+  const separators = '[\\s.\\-\\uFF0D\\u2010-\\u2015]';
+  const phonePatterns = [
+    new RegExp(
+      `(?<!${digit})(?:\\+|${zero}{2})${digit}${digitAndSeparators}{6,}${digit}(?!${digit})`,
+      'g',
+    ),
+    new RegExp(
+      `(?<!${digit})${zero}${digit}${digitAndSeparators}{6,}${digit}(?!${digit})`,
+      'g',
+    ),
+    new RegExp(
+      `(?<!${digit})\\(\\s*${digit}{2,5}\\s*\\)${separators}*${digit}{3,4}${separators}*${digit}{3,4}(?!${digit})`,
+      'g',
+    ),
+    new RegExp(
+      `(?<!${digit})${digit}{3}${separators}${digit}{3}${separators}${digit}{4}(?!${digit})`,
+      'g',
+    ),
+    new RegExp(
+      `(?<!${digit})${digit}{2,4}(?:${separators}${digit}{3,4}){2}(?!${digit})`,
+      'g',
+    ),
+  ];
+  const digitRe = new RegExp(digit, 'g');
+  for (const pattern of phonePatterns) {
+    result = result.replace(pattern, (match) => {
+      const digits = match.match(digitRe)?.length ?? 0;
+      return digits >= 7 ? '' : match;
+    });
+  }
+  return result;
+}
+
+function foldDigitsToAscii(value: string): string {
+  return value
+    .replace(/[\u0660-\u0669]/g, (digit) =>
+      String(digit.charCodeAt(0) - 0x0660),
+    )
+    .replace(/[\u06F0-\u06F9]/g, (digit) =>
+      String(digit.charCodeAt(0) - 0x06F0),
+    )
+    .replace(/[\uFF10-\uFF19]/g, (digit) =>
+      String(digit.charCodeAt(0) - 0xFF10),
+    )
+    .replace(/[\u066B\u060C\u066C\uFF0E]/g, '.');
+}
+
+const DIGIT_CLASSES: Readonly<Record<string, string>> = {
+  '0': '[0\u0660\u06F0\uFF10]',
+  '1': '[1\u0661\u06F1\uFF11]',
+  '2': '[2\u0662\u06F2\uFF12]',
+  '3': '[3\u0663\u06F3\uFF13]',
+  '4': '[4\u0664\u06F4\uFF14]',
+  '5': '[5\u0665\u06F5\uFF15]',
+  '6': '[6\u0666\u06F6\uFF16]',
+  '7': '[7\u0667\u06F7\uFF17]',
+  '8': '[8\u0668\u06F8\uFF18]',
+  '9': '[9\u0669\u06F9\uFF19]',
+};
+
+const DECIMAL_SEPARATOR_CLASS = '[.,\u066B\u060C\uFF0E\uFF0C]';
+const NUMBER_LEFT_BOUNDARY = `(?<![\\p{L}\\p{N}.,\u066B\u060C\uFF0E\uFF0C])`;
+const NUMBER_CONTINUATION_RIGHT_BOUNDARY = `(?![\\p{N}]|[.,\u066B\u060C\uFF0E\uFF0C][\\p{N}])`;
+const NUMBER_BARE_RIGHT_BOUNDARY = `(?![\\p{L}\\p{N}]|[.,\u066B\u060C\uFF0E\uFF0C][\\p{N}])`;
+const ZERO_FRACTION_SUFFIX = `(?:${DECIMAL_SEPARATOR_CLASS}[0\u0660\u06F0\uFF10]+)?`;
+
+function localizedNumberPattern(valueText: string): string {
+  return Array.from(valueText)
+    .map((char) => {
+      if (char in DIGIT_CLASSES) {
+        return DIGIT_CLASSES[char];
+      }
+      if (char === '.') {
+        return DECIMAL_SEPARATOR_CLASS;
+      }
+      return escapeRegExp(char);
+    })
+    .join('');
+}
+
+function measurementUnitPatterns(unitText: string): string[] {
+  const normalized = unitText
+    .trim()
+    .toLowerCase()
+    .replace(/\s+/g, ' ');
+  const aliases: Record<string, string[]> = {
+    mm: ['mm', 'millimet(?:er|re)s?', 'مم', 'ملم', 'مليمتر', 'ملليمتر'],
+    cm: ['cm', 'centimet(?:er|re)s?', 'سم', 'سنتيمتر'],
+    m: ['m', 'met(?:er|re)s?', 'متر', 'مترا', 'متراً'],
+    in: ['in(?:ch(?:es)?)?', '"', '″', 'بوصة', 'إنش', 'انش'],
+    inch: ['in(?:ch(?:es)?)?', '"', '″', 'بوصة', 'إنش', 'انش'],
+    ft: ['ft', 'feet', 'foot', 'قدم'],
+    nm: ['n\\s*[·.-]?\\s*m', 'newton[-\\s]?met(?:er|re)s?', 'نيوتن\\s*متر'],
+    'n m': ['n\\s*[·.-]?\\s*m', 'newton[-\\s]?met(?:er|re)s?', 'نيوتن\\s*متر'],
+    bar: ['bar', 'bars', 'بار'],
+    psi: ['psi', 'psig?', 'رطل\\s*لكل\\s*بوصة\\s*مربعة'],
+    v: ['v', 'volt', 'volts', 'فولت'],
+    a: ['a', 'amp', 'amps', 'ampere', 'amperes', 'أمبير', 'امبير'],
+    w: ['w', 'watt', 'watts', 'واط', 'وات'],
+    l: ['l', 'litre', 'liter', 'litres', 'liters', 'لتر', 'ليتر'],
+    ml: ['ml', 'millilit(?:er|re)s?', 'مل', 'مليلتر'],
+    c: ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
+    c2: ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
+    '°c': ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
+  };
+  const base = unitText.trim();
+  if (!base) {
+    return [];
+  }
+  const fromAliases = aliases[normalized] ?? aliases[normalized.replace('°', '')] ?? [];
+  return Array.from(
+    new Set([escapeRegExp(base), escapeRegExp(base.toLowerCase()), ...fromAliases]),
+  );
+}
+
+function maskMeasurementText(
+  text: string,
+  measurements: readonly MeasurementView[],
+): string {
+  let result = text;
+  for (const measurement of measurements) {
+    const numeric = Number(measurement.value);
+    if (!Number.isFinite(numeric)) {
+      continue;
+    }
+    const valueText = String(numeric);
+    const unitText = (measurement.unit ?? '').trim();
+    const unitPatterns = measurementUnitPatterns(unitText);
+    const numberPattern =
+      localizedNumberPattern(valueText) + ZERO_FRACTION_SUFFIX;
+    if (unitPatterns.length > 0) {
+      const pattern = new RegExp(
+        `${NUMBER_LEFT_BOUNDARY}${numberPattern}${NUMBER_CONTINUATION_RIGHT_BOUNDARY}\\s*(?:${unitPatterns.join('|')})(?![\\p{L}\\p{N}])`,
+        'giu',
+      );
+      result = result.replace(pattern, '{{check}}');
+    }
+    const barePattern = new RegExp(
+      `${NUMBER_LEFT_BOUNDARY}${numberPattern}${NUMBER_BARE_RIGHT_BOUNDARY}`,
+      'giu',
+    );
+    result = result.replace(barePattern, '{{check}}');
+  }
+  return result;
+}
+
+function removeLiteralCaseInsensitive(text: string, literal: string): string {
+  if (!literal) {
+    return text;
+  }
+  let result = text.split(literal).join('');
+  const collapsed = literal.replace(/\s+/g, ' ').trim();
+  const variants = new Set<string>([literal]);
+  if (collapsed.length >= 2 && collapsed !== literal) {
+    variants.add(collapsed);
+  }
+  for (const variant of variants) {
+    const trimmed = variant.trim();
+    if (trimmed.length === 0) continue;
+    const escaped = escapeRegExp(trimmed);
+    const shortWholeWord =
+      trimmed.length <= 3 && /^[\p{L}\p{N}]+$/u.test(trimmed);
+    result = result.replace(
+      shortWholeWord
+        ? new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu')
+        : new RegExp(escaped, 'gi'),
+      '',
+    );
+  }
+  return result;
+}
+
+function maskOutsideTokens(
+  text: string,
+  mapper: (part: string) => string,
+): string {
+  return text
+    .split(/(\{\{[^{}]*\}\})/g)
+    .map((part, index) => (index % 2 === 1 ? part : mapper(part)))
+    .join('');
+}
+
+function cleanTextWithSensitive(
+  text: string,
+  sensitive: {
+    serials: string[];
+    notes: string[];
+    factQuotes?: string[];
+    factValues?: string[];
+    uploadRefs: string[];
+    documentIds: string[];
+    measurements: readonly MeasurementView[];
+    allowedDomains: readonly string[];
+  },
+): string {
+  let result = text;
+  for (const serial of sensitive.serials) {
+    if (!serial) continue;
+    result = maskOutsideTokens(result, (part) =>
+      part.replace(new RegExp(escapeRegExp(serial), 'gi'), ''),
+    );
+  }
+  for (const note of sensitive.notes) {
+    if (!note) continue;
+    result = maskOutsideTokens(result, (part) =>
+      removeLiteralCaseInsensitive(part, note),
+    );
+  }
+  for (const quote of sensitive.factQuotes ?? []) {
+    if (!quote) continue;
+    result = maskOutsideTokens(result, (part) =>
+      removeLiteralCaseInsensitive(part, quote),
+    );
+  }
+  for (const factValue of sensitive.factValues ?? []) {
+    const trimmed = factValue.trim();
+    if (trimmed.length === 0) continue;
+    const folded = foldDigitsToAscii(trimmed);
+    const numericFact = /^-?\d+(?:\.\d+)?$/.test(folded);
+    const valueSource = localizedNumberPattern(folded);
+    const valuePattern = numericFact
+      ? new RegExp(
+          `(?<![\\p{N}.,\u066B\u060C\uFF0E\uFF0C])${valueSource}${NUMBER_CONTINUATION_RIGHT_BOUNDARY}`,
+          'giu',
+        )
+      : new RegExp(
+          `(?<![\\p{L}\\p{N}])${valueSource}(?![\\p{L}\\p{N}])`,
+          'giu',
+        );
+    result = maskOutsideTokens(result, (part) =>
+      part.replace(valuePattern, '{{check}}'),
+    );
+  }
+  for (const ref of sensitive.uploadRefs) {
+    if (ref.length < 3) continue;
+    result = maskOutsideTokens(result, (part) => part.split(ref).join(''));
+  }
+  for (const docId of sensitive.documentIds) {
+    if (docId.length < 3) continue;
+    result = maskOutsideTokens(result, (part) => part.split(docId).join(''));
+  }
+  result = maskOutsideTokens(result, (part) => {
+    let next = part.replace(
+      /\/(?:api\/)?(?:uploads|documents)\/[^\s<>"')\]]+/gi,
+      '',
+    );
+    next = next.replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi, '');
+    next = stripEmailsAndPhones(next);
+    next = stripUrls(next, sensitive.allowedDomains);
+    next = maskMeasurementText(next, sensitive.measurements);
+    return next;
+  });
+  return result;
+}
+
+function removeQuotesFromText(text: string, quotes: readonly string[]): string {
+  let result = text;
+  for (const quote of quotes) {
+    if (!quote) continue;
+    result = removeLiteralCaseInsensitive(result, quote);
+  }
+  return result;
+}
+
+function mapGuideText(
+  content: GuideContent,
+  mapper: (value: string) => string,
+): GuideContent {
+  const fields = collectGuideTextFields(content);
+  for (const field of fields) {
+    const next = mapper(field.value);
+    if (next !== field.value) {
+      setGuideValueAtPath(content, field.path, next);
+    }
+  }
+  return content;
+}
+
+function replaceFactTokens(
+  content: GuideContent,
+  factNames: ReadonlyMap<string, string>,
+): { content: GuideContent; topics: string[] } {
+  const topics: string[] = [];
+  const seen = new Set<string>();
+  const next = mapGuideText(content, (text) => {
+    return text.replace(/\{\{\s*fact\s*:\s*([^{}]+?)\s*\}\}/gi, (_match, rawId) => {
+      const id = String(rawId ?? '').trim();
+      const name = (factNames.get(id) ?? 'value').replace(/[{}]/g, '').trim() || 'value';
+      if (!seen.has(name)) {
+        seen.add(name);
+        topics.push(name);
+      }
+      return `{{need:${name}}}`;
+    });
+  });
+  for (const step of next.steps) {
+    step.factIds = [];
+  }
+  next.sources = [];
+  return { content: next, topics };
+}
+
+function projectDescription(project: {
+  title: string;
+  goal: string | null;
+} | undefined | null): string {
+  if (!project) return '';
+  return [project.title, project.goal ?? '']
+    .filter((part) => typeof part === 'string' && part.trim().length > 0)
+    .join('\n')
+    .trim();
+}
+
+function extractEmbeddingText(input: {
+  productType: string;
+  manufacturer: string | null;
+  model: string | null;
+  faultKey: string;
+  symptoms: readonly string[];
+}): string {
+  const productModel = [input.manufacturer ?? '', input.model ?? '']
+    .filter((part) => part.trim().length > 0)
+    .join(' ');
+  return [
+    input.productType,
+    productModel,
+    input.faultKey,
+    input.symptoms.join(', '),
+  ].join(' | ');
+}
+
+function toFixView(row: typeof fixLibrary.$inferSelect): FixView {
+  return {
+    id: row.id,
+    categorySlug: row.categorySlug,
+    productType: row.productType,
+    manufacturer: row.manufacturer,
+    modelKey: row.modelKey,
+    faultKey: row.faultKey,
+    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
+    topics: Array.isArray(row.topics) ? row.topics : [],
+    locale: row.locale,
+    content: parseStoredGuideContent(row.content),
+    riskLevel: row.riskLevel,
+    trust: row.trust,
+    uses: row.uses,
+    solved: row.solved,
+    notSolved: row.notSolved,
+    status: row.status,
+    version: row.version,
+    createdAt: row.createdAt.toISOString(),
+    updatedAt: row.updatedAt.toISOString(),
+  };
+}
+
+export async function recordFixReuse(input: {
+  db: Db;
+  fixId: string;
+  projectId: string;
+  guideId: string;
+  now?: Date;
+}): Promise<boolean> {
+  const now = input.now ?? new Date();
+  const [fixRow] = await input.db
+    .select({ id: fixLibrary.id })
+    .from(fixLibrary)
+    .where(eq(fixLibrary.id, input.fixId))
+    .limit(1);
+  if (!fixRow) {
+    return false;
+  }
+  return input.db.transaction(async (tx) => {
+    const inserted = await tx
+      .insert(fixLibraryUses)
+      .values({
+        id: crypto.randomUUID(),
+        fixId: fixRow.id,
+        projectId: input.projectId,
+        guideId: input.guideId,
+        outcome: null,
+        createdAt: now,
+      })
+      .onConflictDoNothing()
+      .returning({ id: fixLibraryUses.id });
+    if (inserted.length === 0) {
+      return false;
+    }
+    await tx
+      .update(fixLibrary)
+      .set({
+        uses: sql`${fixLibrary.uses} + 1`,
+        updatedAt: now,
+      })
+      .where(eq(fixLibrary.id, fixRow.id));
+    return true;
+  });
+}
+
+export async function captureFixFromGuide(
+  guideId: string,
+  options: FixCaptureOptions = {},
+): Promise<FixView | null> {
+  if (typeof guideId !== 'string' || guideId.trim().length === 0) {
+    return null;
+  }
+  const store = globalThis as GlobalWithFixDeps;
+  const db =
+    options.db ??
+    store.__sanadActiveTestDb__ ??
+    (await getDb());
+  const [guideRow] = await db
+    .select()
+    .from(guides)
+    .where(eq(guides.id, guideId))
+    .limit(1);
+  if (!guideRow || guideRow.status !== 'ready') {
+    return null;
+  }
+  const checks = isRecord(guideRow.checks) ? guideRow.checks : {};
+  const reusedFrom = isRecord(checks.reusedFrom) ? checks.reusedFrom : null;
+  if (reusedFrom && typeof reusedFrom.fixId === 'string' && reusedFrom.fixId.trim()) {
+    await recordFixReuse({
+      db,
+      fixId: reusedFrom.fixId.trim(),
+      projectId: guideRow.projectId,
+      guideId: guideRow.id,
+      now: options.now,
+    }).catch(() => undefined);
+    return null;
+  }
+  if (hasUnresolvedGuideChecks(checks)) {
+    return null;
+  }
+
+  const [projectRow] = await db
+    .select()
+    .from(projects)
+    .where(eq(projects.id, guideRow.projectId))
+    .limit(1);
+  if (!projectRow) {
+    return null;
+  }
+
+  const [profileRow] = await db
+    .select({ shareFixes: userProfiles.shareFixes })
+    .from(userProfiles)
+    .where(eq(userProfiles.userId, projectRow.userId))
+    .limit(1);
+  if (profileRow && profileRow.shareFixes === false) {
+    return null;
+  }
+
+  const product = await getConfirmedProduct(projectRow.userId, projectRow.id, { db });
+  const kindCanSkipIdentification =
+    projectRow.kind === 'build' ||
+    projectRow.kind === 'grow' ||
+    projectRow.kind === 'create';
+  if (!product && !kindCanSkipIdentification) {
+    return null;
+  }
+
+  const ai = resolveCaptureAi(db, options);
+  if (!ai) {
+    return null;
+  }
+
+  const [factRows, domainRows, measurements] = await Promise.all([
+    db
+      .select({
+        id: facts.id,
+        name: facts.name,
+        value: facts.value,
+        quote: facts.quote,
+        documentId: facts.documentId,
+      })
+      .from(facts)
+      .where(eq(facts.projectId, projectRow.id)),
+    db.select({ domain: manufacturerDomains.domain }).from(manufacturerDomains),
+    listMeasurements(projectRow.id, { db }).catch(() => []),
+  ]);
+  const factNames = new Map(factRows.map((row) => [row.id, row.name]));
+  const allowedDomains = domainRows.map((row) => row.domain);
+  const sensitiveBase = await loadSensitiveData(
+    db,
+    projectRow.id,
+    projectRow.userId,
+  );
+  const sensitive = {
+    ...sensitiveBase,
+    documentIds: Array.from(
+      new Set([
+        ...sensitiveBase.documentIds,
+        ...factRows
+          .map((row) => row.documentId)
+          .filter((value): value is string => typeof value === 'string' && value.trim().length > 0),
+      ]),
+    ),
+    factQuotes: factRows
+      .map((row) => (typeof row.quote === 'string' ? row.quote.trim() : ''))
+      .filter((value) => value.length > 0),
+    factValues: factRows
+      .map((row) => (typeof row.value === 'string' ? row.value.trim() : ''))
+      .filter((value) => value.length >= 1),
+    measurements,
+    allowedDomains,
+  };
+
+  let content = parseStoredGuideContent(guideRow.content);
+  const replaced = replaceFactTokens(content, factNames);
+  content = replaced.content;
+  const topics = replaced.topics;
+
+  content = mapGuideText(content, (value) => {
+    const hits = scanClaims(value, []);
+    return hits.length > 0 ? maskClaims(value, hits) : value;
+  });
+  content = mapGuideText(content, (value) =>
+    cleanTextWithSensitive(value, sensitive),
+  );
+
+  let privacyQuotes: string[] = [];
+  try {
+    const privacyRaw = await ai.generate(
+      {
+        userId: projectRow.userId,
+        purpose: FIX_PRIVACY_PURPOSE,
+        projectId: projectRow.id,
+      },
+      {
+        schema: fixPrivacyOutputSchema,
+        system: buildFixPrivacySystemPrompt(),
+        parts: [
+          {
+            kind: 'text',
+            text: buildFixPrivacyUserPrompt(content),
+          },
+        ],
+        tier: 'lite',
+        maxOutputTokens: 800,
+      },
+    );
+    const normalizedQuotes = normalizeQuotedSpans(privacyRaw);
+    if (normalizedQuotes === null) {
+      logEvent('warn', 'fixes.capture_privacy_invalid', {
+        projectId: projectRow.id,
+        guideId: guideRow.id,
+      });
+      return null;
+    }
+    privacyQuotes = normalizedQuotes;
+  } catch (error) {
+    logEvent('warn', 'fixes.capture_privacy_failed', {
+      projectId: projectRow.id,
+      guideId: guideRow.id,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+    return null;
+  }
+  if (privacyQuotes.length > 0) {
+    content = mapGuideText(content, (value) =>
+      removeQuotesFromText(value, privacyQuotes),
+    );
+  }
+  // Mask any number exposed by removing spans, then strip again for safety.
+  content = mapGuideText(content, (value) => {
+    const hits = scanClaims(value, []);
+    return hits.length > 0 ? maskClaims(value, hits) : value;
+  });
+  content = mapGuideText(content, (value) =>
+    cleanTextWithSensitive(value, sensitive),
+  );
+
+  const keyRaw = await ai.generate(
+    {
+      userId: projectRow.userId,
+      purpose: FIX_KEY_PURPOSE,
+      projectId: projectRow.id,
+    },
+    {
+      schema: fixKeyOutputSchema,
+      system: buildFixKeySystemPrompt(),
+      parts: [
+        {
+          kind: 'text',
+          text: buildFixKeyUserPrompt({
+            product,
+            categorySlug: projectRow.categorySlug,
+            description: cleanTextWithSensitive(
+              projectDescription(projectRow),
+              sensitive,
+            ),
+            content,
+          }),
+        },
+      ],
+      tier: 'lite',
+      maxOutputTokens: 700,
+    },
+  ).catch(() => null);
+  if (!keyRaw) {
+    return null;
+  }
+  const key = normalizeKeyOutput(keyRaw);
+  const cleanKeyText = (value: string): string => {
+    const cleaned = cleanTextWithSensitive(
+      removeQuotesFromText(value, privacyQuotes),
+      sensitive,
+    ).trim();
+    const hits = scanClaims(cleaned, []);
+    return hits.length > 0 ? maskClaims(cleaned, hits).trim() : cleaned;
+  };
+  const productTypeRaw =
+    cleanKeyText(key.productType) ||
+    cleanKeyText(product?.itemType ?? '') ||
+    cleanKeyText(projectRow.categorySlug ?? '') ||
+    'product';
+  const productType = productTypeRaw.slice(0, 250);
+  const faultKey =
+    cleanKeyText(key.faultKey).slice(0, 500) ||
+    cleanKeyText(content.overview.goal).slice(0, 200) ||
+    'repair';
+  const symptoms = key.symptoms
+    .map((item) => cleanKeyText(item).slice(0, 400))
+    .filter((item) => item.length > 0)
+    .slice(0, 20);
+  const manufacturer = product?.manufacturer?.trim() || null;
+  const model = product?.model?.trim() || null;
+  const modelKey = normalizeModelKey(manufacturer, model);
+  const embeddingText = extractEmbeddingText({
+    productType,
+    manufacturer,
+    model,
+    faultKey,
+    symptoms,
+  });
+  const searchText = [
+    productType,
+    manufacturer ?? '',
+    model ?? '',
+    faultKey,
+    ...symptoms,
+    ...topics,
+  ]
+    .filter((part) => part.trim().length > 0)
+    .join(' ');
+
+  let embedding: number[] | null = null;
+  try {
+    const vectors = await ai.embed(
+      {
+        userId: projectRow.userId,
+        purpose: FIX_EMBED_PURPOSE,
+        projectId: projectRow.id,
+      },
+      [embeddingText],
+      'document',
+    );
+    const vector = vectors[0];
+    if (
+      Array.isArray(vector) &&
+      vector.length === 768 &&
+      vector.every((value) => typeof value === 'number' && Number.isFinite(value))
+    ) {
+      embedding = vector;
+    }
+  } catch (error) {
+    logEvent('warn', 'fixes.capture_embed_failed', {
+      projectId: projectRow.id,
+      guideId: guideRow.id,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+  }
+
+  const categorySlug = projectRow.categorySlug ?? null;
+  const lockKey = `fix_library:${categorySlug ?? 'none'}:${modelKey ?? normalizeFixProductType(productType)}`;
+  const now = options.now ?? new Date();
+  const newId = crypto.randomUUID();
+  const inserted = await withCaptureLock(lockKey, () =>
+    db.transaction(async (tx) => {
+      const categoryCondition =
+        categorySlug === null
+          ? isNull(fixLibrary.categorySlug)
+          : eq(fixLibrary.categorySlug, categorySlug);
+      const existingRows = await tx
+        .select()
+        .from(fixLibrary)
+        .where(and(categoryCondition, eq(fixLibrary.status, 'active')));
+      const newText = [productType, faultKey, ...symptoms].join(' ');
+      for (const existing of existingRows) {
+        const sameModel =
+          modelKey !== null &&
+          existing.modelKey !== null &&
+          existing.modelKey === modelKey;
+        const bothNoModel =
+          modelKey === null &&
+          existing.modelKey === null &&
+          normalizeFixProductType(existing.productType) ===
+            normalizeFixProductType(productType);
+        if (!sameModel && !bothNoModel) {
+          continue;
+        }
+        const existingText = [
+          existing.productType,
+          existing.faultKey,
+          ...(Array.isArray(existing.symptoms) ? existing.symptoms : []),
+        ].join(' ');
+        const meaning = fixMeaningSimilarity(
+          newText,
+          existingText,
+          embedding,
+          existing.embedding,
+        );
+        if (meaning >= FIX_DUPLICATE_SIMILARITY - 1e-9) {
+          return null;
+        }
+      }
+      const [row] = await tx
+        .insert(fixLibrary)
+        .values({
+          id: newId,
+          categorySlug,
+          productType,
+          manufacturer,
+          modelKey,
+          faultKey,
+          symptoms,
+          topics,
+          locale: guideRow.locale,
+          content: content as unknown as Record<string, unknown>,
+          riskLevel: guideRow.riskLevel,
+          trust: 'general_ai',
+          sourceUserId: projectRow.userId,
+          sourceGuideId: guideRow.id,
+          uses: 0,
+          solved: 0,
+          notSolved: 0,
+          status: 'active',
+          embedding,
+          search: toSearchVector(searchText),
+          version: 1,
+          createdAt: now,
+          updatedAt: now,
+        })
+        .returning();
+      return row ?? null;
+    }),
+  );
+  if (!inserted) {
+    return null;
+  }
+  return toFixView(inserted);
+}
+
+export const captureFix = captureFixFromGuide;
+export const captureGuideFix = captureFixFromGuide;
+export const runFixCapture = captureFixFromGuide;
+
+export async function runFixCaptureJob(
+  payload: FixCaptureJobPayload | { guideId: string },
+  _handle?: JobHandle,
+  options?: FixCaptureOptions,
+): Promise<FixView | null> {
+  const parsed = fixCapturePayloadSchema.parse(payload);
+  const deps = options ?? getFixJobDeps();
+  return captureFixFromGuide(parsed.guideId, deps);
+}
+
+export function registerFixCaptureJobs(): void {
+  registerJob(
+    FIX_CAPTURE_JOB_TYPE,
+    fixCapturePayloadSchema,
+    async (payload, handle) =>
+      runFixCaptureJob(payload, handle, getFixJobDeps()),
+  );
+}
+
+export const registerFixJobs = registerFixCaptureJobs;
+
+export const onFixGuideReady: GuideReadyListener = async (guideId, context) => {
+  try {
+    const deps = getFixJobDeps();
+    const db = context?.db ?? deps.db;
+    const ai = context?.ai ?? deps.ai;
+    if (!db) {
+      // Without a database we cannot tell which project this guide belongs to.
+      return;
+    }
+    await captureFixFromGuide(guideId, {
+      db,
+      ai,
+      userId: context?.userId ?? deps.userId,
+    });
+  } catch (error) {
+    logEvent('warn', 'fixes.guide_ready_failed', {
+      guideId,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+  }
+};
+
+export async function enqueueFixCapture(
+  guideId: string,
+  userId: string,
+  projectId: string,
+  options: { db?: Db } = {},
+): Promise<string> {
+  const db = options.db ?? (await getDb());
+  registerFixCaptureJobs();
+  return enqueueJob(
+    FIX_CAPTURE_JOB_TYPE,
+    userId,
+    { guideId, projectId },
+    {
+      dedupeKey: `fixes.capture:${guideId}`,
+      projectId,
+      db,
+    },
+  );
+}
+
+export function resolveFixAi(db: Db, ai?: Ai): Ai | null {
+  if (ai) return ai;
+  if (!aiStatus().available) return null;
+  return createAi({ db });
+}
diff --git a/projects/sanad/product/src/modules/fixes/components/FixView.tsx b/projects/sanad/product/src/modules/fixes/components/FixView.tsx
new file mode 100644
index 0000000..b5c586a
--- /dev/null
+++ b/projects/sanad/product/src/modules/fixes/components/FixView.tsx
@@ -0,0 +1,752 @@
+'use client';
+
+import { useState } from 'react';
+import { Flag } from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  Field,
+  LinkButton,
+  Notice,
+  RiskBadge,
+  Tech,
+  Textarea,
+  TrustBadge,
+} from '@/components/ui';
+import type { FixView as FixLibraryView } from '@/modules/fixes/types';
+
+export type FixViewProps = {
+  fix: FixLibraryView;
+  showReport?: boolean;
+  showStartProject?: boolean;
+};
+
+function displayFixText(text: string, needLabel: string): string {
+  if (!text) {
+    return '';
+  }
+  return text.replace(
+    /\{\{\s*(?:need\s*:\s*[^{}]+?|check)\s*\}\}/gi,
+    needLabel,
+  );
+}
+
+function textList(
+  items: readonly string[],
+  needLabel: string,
+): string[] {
+  return items
+    .map((item) => displayFixText(item, needLabel).trim())
+    .filter((item) => item.length > 0);
+}
+
+export function FixView({
+  fix,
+  showReport = true,
+  showStartProject = true,
+}: FixViewProps) {
+  const t = useTranslations('fixes.page');
+  const locale = useLocale() === 'ar' ? 'ar' : 'en';
+  const [details, setDetails] = useState('');
+  const [reporting, setReporting] = useState(false);
+  const [reported, setReported] = useState(false);
+  const [reportError, setReportError] = useState<string | null>(null);
+  const needLabel = t('needValue');
+  const content = fix.content;
+
+  const projectDescription = [
+    displayFixText(fix.faultKey, needLabel),
+    ...(fix.symptoms ?? []).slice(0, 2).map((symptom) =>
+      displayFixText(symptom, needLabel),
+    ),
+  ]
+    .filter((part) => part.trim().length > 0)
+    .join(' — ');
+  const startHref = `/projects/new?text=${encodeURIComponent(projectDescription)}${
+    fix.categorySlug
+      ? `&category=${encodeURIComponent(fix.categorySlug)}`
+      : ''
+  }`;
+
+  const submitReport = async () => {
+    if (reporting) {
+      return;
+    }
+    setReportError(null);
+    setReporting(true);
+    try {
+      const response = await fetch(
+        `/api/fixes/${encodeURIComponent(fix.id)}/report`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({
+            reason: 'other',
+            details: details.trim().length > 0 ? details.trim() : null,
+          }),
+        },
+      );
+      if (!response.ok) {
+        setReportError(t('reportError'));
+        setReporting(false);
+        return;
+      }
+      setReported(true);
+      setDetails('');
+      setReporting(false);
+    } catch {
+      setReportError(t('reportError'));
+      setReporting(false);
+    }
+  };
+
+  const prepGroups: Array<{
+    key: keyof typeof content.preparation;
+    label: string;
+  }> = [
+    { key: 'workspace', label: t('preparation.workspace') },
+    { key: 'inspect', label: t('preparation.inspect') },
+    { key: 'isolate', label: t('preparation.isolate') },
+    { key: 'precautions', label: t('preparation.precautions') },
+    { key: 'checkBefore', label: t('preparation.checkBefore') },
+    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
+  ];
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="fix-page">
+      <Card padding="lg">
+        <div className="flex flex-col gap-4">
+          <div className="flex flex-wrap items-center gap-2">
+            <Badge tone="primary">
+              {displayFixText(fix.productType, needLabel)}
+            </Badge>
+            <RiskBadge level={fix.riskLevel} />
+            <TrustBadge level={fix.trust} />
+          </div>
+          <div>
+            <h2 className="text-lg font-semibold text-ink" dir="auto">
+              {displayFixText(fix.faultKey, needLabel)}
+            </h2>
+            <p className="mt-1 text-sm text-muted" dir="auto">
+              {t('productLabel')}:{' '}
+              {displayFixText(fix.productType, needLabel)}
+              {fix.manufacturer ? (
+                <>
+                  {' · '}
+                  <Tech>{fix.manufacturer}</Tech>
+                </>
+              ) : null}
+              {fix.modelKey ? (
+                <>
+                  {' · '}
+                  <Tech>{fix.modelKey}</Tech>
+                </>
+              ) : null}
+            </p>
+          </div>
+          {fix.symptoms.length > 0 ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('symptomsTitle')}
+              </h3>
+              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                {fix.symptoms.map((symptom, index) => (
+                  <li key={`${symptom}-${index}`} dir="auto">
+                    {displayFixText(symptom, needLabel)}
+                  </li>
+                ))}
+              </ul>
+            </div>
+          ) : null}
+          <div data-testid="fix-counts">
+            <h3 className="text-sm font-semibold text-muted">
+              {t('countsTitle')}
+            </h3>
+            <div className="mt-1 flex flex-wrap gap-2">
+              <Badge tone="success">
+                {t('workedCount', { count: fix.solved })}
+              </Badge>
+              <Badge tone="warning">
+                {t('notHelpedCount', { count: fix.notSolved })}
+              </Badge>
+            </div>
+          </div>
+          {showStartProject ? (
+            <div className="flex flex-col items-start gap-1">
+              <LinkButton
+                href={startHref}
+                variant="action"
+                size="lg"
+                data-testid="start-project-from-fix"
+              >
+                {t('startProject')}
+              </LinkButton>
+              <p className="text-sm text-muted">{t('startProjectHint')}</p>
+            </div>
+          ) : null}
+        </div>
+      </Card>
+
+      <Card padding="lg">
+        <div className="flex flex-col gap-4">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.overview')}
+          </h2>
+          {content.overview.goal ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('overview.goal')}
+              </h3>
+              <p className="whitespace-pre-line text-base text-ink" dir="auto">
+                {displayFixText(content.overview.goal, needLabel)}
+              </p>
+            </div>
+          ) : null}
+          {content.overview.finalResult ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('overview.finalResult')}
+              </h3>
+              <p className="whitespace-pre-line text-base text-ink" dir="auto">
+                {displayFixText(content.overview.finalResult, needLabel)}
+              </p>
+            </div>
+          ) : null}
+          {content.overview.howItWorks ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('overview.howItWorks')}
+              </h3>
+              <p className="whitespace-pre-line text-base text-ink" dir="auto">
+                {displayFixText(content.overview.howItWorks, needLabel)}
+              </p>
+            </div>
+          ) : null}
+          {content.overview.experience ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('overview.experience')}
+              </h3>
+              <p className="whitespace-pre-line text-sm text-ink" dir="auto">
+                {displayFixText(content.overview.experience, needLabel)}
+              </p>
+            </div>
+          ) : null}
+          {content.overview.limitations.length > 0 ? (
+            <div>
+              <h3 className="text-sm font-semibold text-muted">
+                {t('overview.limitations')}
+              </h3>
+              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                {textList(content.overview.limitations, needLabel).map(
+                  (item, index) => (
+                    <li key={`limit-${index}`} dir="auto">
+                      {item}
+                    </li>
+                  ),
+                )}
+              </ul>
+            </div>
+          ) : null}
+        </div>
+      </Card>
+
+      {content.tools.length > 0 ? (
+        <Card padding="lg">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.tools')}
+          </h2>
+          <ul className="mt-3 flex flex-col gap-3">
+            {content.tools.map((tool) => (
+              <li
+                key={tool.key || tool.name}
+                className="rounded-control border border-line bg-page p-3"
+              >
+                <div className="flex flex-wrap items-center gap-2">
+                  <p className="font-medium text-ink" dir="auto">
+                    {displayFixText(tool.name, needLabel)}
+                  </p>
+                  <Badge tone="neutral">
+                    {t(`toolGroups.${tool.group}`)}
+                  </Badge>
+                </div>
+                {tool.purpose ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('tools.purpose')}:{' '}
+                    {displayFixText(tool.purpose, needLabel)}
+                  </p>
+                ) : null}
+                {tool.why ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('tools.why')}: {displayFixText(tool.why, needLabel)}
+                  </p>
+                ) : null}
+                {tool.size ? (
+                  <p className="mt-1 text-sm text-muted">
+                    {t('tools.size')}:{' '}
+                    <Tech>{displayFixText(tool.size, needLabel)}</Tech>
+                  </p>
+                ) : null}
+                {tool.alternatives.length > 0 ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('tools.alternatives')}:{' '}
+                    {textList(tool.alternatives, needLabel).join(', ')}
+                  </p>
+                ) : null}
+                {tool.buyingTips ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('tools.buyingTips')}:{' '}
+                    {displayFixText(tool.buyingTips, needLabel)}
+                  </p>
+                ) : null}
+              </li>
+            ))}
+          </ul>
+        </Card>
+      ) : null}
+
+      {content.materials.length > 0 ? (
+        <Card padding="lg">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.materials')}
+          </h2>
+          <ul className="mt-3 flex flex-col gap-3">
+            {content.materials.map((material) => (
+              <li
+                key={material.key || material.name}
+                className="rounded-control border border-line bg-page p-3"
+              >
+                <div className="flex flex-wrap items-center gap-2">
+                  <p className="font-medium text-ink" dir="auto">
+                    {displayFixText(material.name, needLabel)}
+                  </p>
+                  <Badge tone="neutral">
+                    {t(`materialGroups.${material.group}`)}
+                  </Badge>
+                </div>
+                <p className="mt-1 text-sm text-muted">
+                  {t('materials.quantity')}:{' '}
+                  <Tech>
+                    {displayFixText(String(material.quantity), needLabel)}{' '}
+                    {displayFixText(material.unit, needLabel)}
+                  </Tech>
+                </p>
+                {material.spec ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('materials.spec')}:{' '}
+                    {displayFixText(material.spec, needLabel)}
+                  </p>
+                ) : null}
+                {material.compatibility ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('materials.compatibility')}:{' '}
+                    {displayFixText(material.compatibility, needLabel)}
+                  </p>
+                ) : null}
+                {material.note ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('materials.note')}:{' '}
+                    {displayFixText(material.note, needLabel)}
+                  </p>
+                ) : null}
+              </li>
+            ))}
+          </ul>
+        </Card>
+      ) : null}
+
+      {prepGroups.some(
+        (group) => content.preparation[group.key].length > 0,
+      ) ? (
+        <Card padding="lg">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.preparation')}
+          </h2>
+          <div className="mt-3 flex flex-col gap-3">
+            {prepGroups.map((group) => {
+              const items = textList(
+                content.preparation[group.key],
+                needLabel,
+              );
+              if (items.length === 0) return null;
+              return (
+                <div key={group.key}>
+                  <h3 className="text-sm font-semibold text-muted">
+                    {group.label}
+                  </h3>
+                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                    {items.map((item, index) => (
+                      <li key={`${group.key}-${index}`} dir="auto">
+                        {item}
+                      </li>
+                    ))}
+                  </ul>
+                </div>
+              );
+            })}
+          </div>
+        </Card>
+      ) : null}
+
+      {content.steps.length > 0 ? (
+        <Card padding="lg">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.steps')}
+          </h2>
+          <ol className="mt-3 flex flex-col gap-4">
+            {content.steps.map((step, index) => (
+              <li
+                key={step.key || index}
+                className="rounded-control border border-line bg-page p-4"
+              >
+                <h3 className="text-base font-semibold text-ink" dir="auto">
+                  {t('steps.step', { number: index + 1 })}:{' '}
+                  {displayFixText(step.title, needLabel)}
+                </h3>
+                {step.goal ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('steps.goal')}: {displayFixText(step.goal, needLabel)}
+                  </p>
+                ) : null}
+                {step.instructions.length > 0 ? (
+                  <ol className="mt-2 flex list-decimal flex-col gap-1 ps-5 text-sm text-ink">
+                    {textList(step.instructions, needLabel).map(
+                      (instruction, instructionIndex) => (
+                        <li key={`instr-${instructionIndex}`} dir="auto">
+                          {instruction}
+                        </li>
+                      ),
+                    )}
+                  </ol>
+                ) : null}
+                {step.observe ? (
+                  <p className="mt-2 text-sm text-ink" dir="auto">
+                    {t('steps.observe')}:{' '}
+                    {displayFixText(step.observe, needLabel)}
+                  </p>
+                ) : null}
+                {step.doneWhen ? (
+                  <p className="mt-2 text-sm text-ink" dir="auto">
+                    {t('steps.doneWhen')}:{' '}
+                    {displayFixText(step.doneWhen, needLabel)}
+                  </p>
+                ) : null}
+                {step.mistakes.length > 0 ? (
+                  <div className="mt-2">
+                    <h4 className="text-sm font-semibold text-muted">
+                      {t('steps.mistakes')}
+                    </h4>
+                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                      {textList(step.mistakes, needLabel).map(
+                        (mistake, mistakeIndex) => (
+                          <li key={`mistake-${mistakeIndex}`} dir="auto">
+                            {mistake}
+                          </li>
+                        ),
+                      )}
+                    </ul>
+                  </div>
+                ) : null}
+                {step.problems.length > 0 ? (
+                  <div className="mt-2">
+                    <h4 className="text-sm font-semibold text-muted">
+                      {t('steps.problems')}
+                    </h4>
+                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                      {step.problems.map((problem, problemIndex) => (
+                        <li key={`problem-${problemIndex}`} dir="auto">
+                          {displayFixText(problem.sign, needLabel)}
+                          {problem.cause
+                            ? ` — ${t('troubleshooting.causes')}: ${displayFixText(problem.cause, needLabel)}`
+                            : ''}
+                          {problem.action
+                            ? ` — ${displayFixText(problem.action, needLabel)}`
+                            : ''}
+                        </li>
+                      ))}
+                    </ul>
+                  </div>
+                ) : null}
+                {step.warnings.length > 0 ? (
+                  <div className="mt-2">
+                    <h4 className="text-sm font-semibold text-warning">
+                      {t('steps.warnings')}
+                    </h4>
+                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                      {textList(step.warnings, needLabel).map(
+                        (warning, warningIndex) => (
+                          <li key={`warn-${warningIndex}`} dir="auto">
+                            {warning}
+                          </li>
+                        ),
+                      )}
+                    </ul>
+                  </div>
+                ) : null}
+                {step.photoCheck ? (
+                  <p className="mt-2 text-sm text-muted" dir="auto">
+                    {t('steps.photoCheck')}:{' '}
+                    {displayFixText(step.photoCheck, needLabel)}
+                  </p>
+                ) : null}
+                {step.visualHint ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('steps.visualHint')}:{' '}
+                    {displayFixText(step.visualHint, needLabel)}
+                  </p>
+                ) : null}
+              </li>
+            ))}
+          </ol>
+        </Card>
+      ) : null}
+
+      {content.troubleshooting.length > 0 ? (
+        <Card padding="lg">
+          <h2 className="text-lg font-semibold text-ink">
+            {t('sections.troubleshooting')}
+          </h2>
+          <div className="mt-3 flex flex-col gap-3">
+            {content.troubleshooting.map((item, index) => (
+              <div
+                key={`${item.problem}-${index}`}
+                className="rounded-control border border-line bg-page p-3"
+              >
+                <h3 className="font-medium text-ink" dir="auto">
+                  {displayFixText(item.problem, needLabel)}
+                </h3>
+                {item.signs ? (
+                  <p className="mt-1 text-sm text-muted" dir="auto">
+                    {t('troubleshooting.signs')}:{' '}
+                    {displayFixText(item.signs, needLabel)}
+                  </p>
+                ) : null}
+                {item.causes.length > 0 ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('troubleshooting.causes')}:{' '}
+                    {textList(item.causes, needLabel).join(', ')}
+                  </p>
+                ) : null}
+                {item.diagnose.length > 0 ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('troubleshooting.diagnose')}:{' '}
+                    {textList(item.diagnose, needLabel).join(', ')}
+                  </p>
+                ) : null}
+                {item.fix.length > 0 ? (
+                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+                    {textList(item.fix, needLabel).map(
+                      (entry, entryIndex) => (
+                        <li key={`fix-${entryIndex}`} dir="auto">
+                          {entry}
+                        </li>
+                      ),
+                    )}
+                  </ul>
+                ) : null}
+                {item.replaceWhen ? (
+                  <p className="mt-1 text-sm text-ink" dir="auto">
+                    {t('troubleshooting.replaceWhen')}:{' '}
+                    {displayFixText(item.replaceWhen, needLabel)}
+                  </p>
+                ) : null}
+                {item.professionalWhen ? (
+                  <p className="mt-1 text-sm text-warning" dir="auto">
+                    {t('troubleshooting.professionalWhen')}:{' '}
+                    {displayFixText(item.professionalWhen, needLabel)}
+                  </p>
+                ) : null}
+              </div>
+            ))}
+          </div>
+        </Card>
+      ) : null}
+
+      <Card padding="lg">
+        <h2 className="text-lg font-semibold text-ink">
+          {t('sections.finalCheck')}
+        </h2>
+        <div className="mt-3 flex flex-col gap-3 text-sm text-ink">
+          {content.finalCheck.checklist.length > 0 ? (
+            <div>
+              <h3 className="font-semibold text-muted">
+                {t('finalCheck.checklist')}
+              </h3>
+              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
+                {content.finalCheck.checklist.map((item) => (
+                  <li key={item.key || item.text} dir="auto">
+                    {displayFixText(item.text, needLabel)}
+                  </li>
+                ))}
+              </ul>
+            </div>
+          ) : null}
+          {content.finalCheck.tests.length > 0 ? (
+            <div>
+              <h3 className="font-semibold text-muted">
+                {t('finalCheck.tests')}
````

Cut off after 3000 of 10282 lines. See the rest with: git show 736c11f
