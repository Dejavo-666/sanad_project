# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `0bc4c6f`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/nav.json                        |  20 ++
 projects/sanad/product/messages/ar/ui.json                         | 226 ++++++++++++++
 projects/sanad/product/messages/en/nav.json                        |  20 ++
 projects/sanad/product/messages/en/ui.json                         | 226 ++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx           |  10 +
 projects/sanad/product/src/app/[locale]/(public)/layout.tsx        |  61 ++++
 projects/sanad/product/src/app/[locale]/design/design-showcase.tsx | 753 +++++++++++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/design/page.tsx            |  37 +++
 projects/sanad/product/src/app/[locale]/language-switch.tsx        |  36 +--
 projects/sanad/product/src/app/[locale]/layout.tsx                 |   3 +-
 projects/sanad/product/src/app/[locale]/page.tsx                   |   2 +-
 projects/sanad/product/src/app/globals.css                         |  10 +
 projects/sanad/product/src/app/icon.svg                            |  11 +
 projects/sanad/product/src/components/shell/AppShell.tsx           |  77 +++++
 projects/sanad/product/src/components/shell/BottomNav.tsx          | 106 +++++++
 projects/sanad/product/src/components/shell/LanguageSwitch.tsx     |  97 ++++++
 projects/sanad/product/src/components/shell/MoreSheet.tsx          |  67 ++++
 projects/sanad/product/src/components/shell/SideNav.tsx            | 165 ++++++++++
 projects/sanad/product/src/components/shell/TestModeBanner.tsx     |  36 +++
 projects/sanad/product/src/components/shell/TopBar.tsx             |  41 +++
 projects/sanad/product/src/components/ui/accordion.tsx             |  45 +++
 projects/sanad/product/src/components/ui/badge.tsx                 |  52 ++++
 projects/sanad/product/src/components/ui/button.tsx                | 103 +++++++
 projects/sanad/product/src/components/ui/card.tsx                  |  95 ++++++
 projects/sanad/product/src/components/ui/checkbox.tsx              |  94 ++++++
 projects/sanad/product/src/components/ui/confidence.tsx            |  71 +++++
 projects/sanad/product/src/components/ui/confirm-dialog.tsx        |  57 ++++
 projects/sanad/product/src/components/ui/dialog.tsx                | 205 ++++++++++++
 projects/sanad/product/src/components/ui/empty-state.tsx           |  37 +++
 projects/sanad/product/src/components/ui/field.tsx                 |  95 ++++++
 projects/sanad/product/src/components/ui/icon-button.tsx           |  73 +++++
 projects/sanad/product/src/components/ui/index.ts                  |  81 +++++
 projects/sanad/product/src/components/ui/input.tsx                 |  48 +++
 projects/sanad/product/src/components/ui/link-button.tsx           |  76 +++++
 projects/sanad/product/src/components/ui/notice.tsx                |  89 ++++++
 projects/sanad/product/src/components/ui/page-header.tsx           |  65 ++++
 projects/sanad/product/src/components/ui/progress.tsx              |  74 +++++
 projects/sanad/product/src/components/ui/radio-cards.tsx           | 151 +++++++++
 projects/sanad/product/src/components/ui/rich-text.tsx             | 201 ++++++++++++
 projects/sanad/product/src/components/ui/risk-badge.tsx            |  51 +++
 projects/sanad/product/src/components/ui/section.tsx               |  55 ++++
 projects/sanad/product/src/components/ui/select.tsx                |  84 +++++
 projects/sanad/product/src/components/ui/sheet.tsx                 | 164 ++++++++++
 projects/sanad/product/src/components/ui/skeleton.tsx              |  42 +++
 projects/sanad/product/src/components/ui/stage-progress.tsx        |  64 ++++
 projects/sanad/product/src/components/ui/switch.tsx                |  89 ++++++
 projects/sanad/product/src/components/ui/table.tsx                 | 101 ++++++
 projects/sanad/product/src/components/ui/tabs.tsx                  | 171 ++++++++++
 projects/sanad/product/src/components/ui/tech.tsx                  |  16 +
 projects/sanad/product/src/components/ui/term.tsx                  |  30 ++
 projects/sanad/product/src/components/ui/textarea.tsx              |  99 ++++++
 projects/sanad/product/src/components/ui/toast.tsx                 | 226 ++++++++++++++
 projects/sanad/product/src/components/ui/trust-badge.tsx           |  63 ++++
 projects/sanad/product/src/config/nav.ts                           | 107 +++++++
 projects/sanad/product/src/lib/trust.ts                            |  43 +++
 projects/sanad/product/tests/e2e/design.spec.ts                    | 168 ++++++++++
 projects/sanad/product/tests/unit/richtext.test.ts                 | 102 ++++++
 57 files changed, 5357 insertions(+), 34 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/ui.json b/projects/sanad/product/messages/ar/ui.json
index ac877c3..70d524e 100644
--- a/projects/sanad/product/messages/ar/ui.json
+++ b/projects/sanad/product/messages/ar/ui.json
@@ -199,7 +199,7 @@
       "termLabel2": "سيفون حرف P",
       "termOriginal2": "P-trap",
       "richTextHeading": "عرض النص المنسّق الآمن",
-      "richTextSample": "ضع **وعاءً منخفضًا** أسفل الفتحة قبل فك الغطاء.\n\n- اسحب **خرطوم التفريغ** وانزع سدادته.\n- شدّ المشبك بعزم {token} بعد شطف المصفاة.\n- يتم تجاهل وسوم مثل <script>alert(1)</script> أو [الروابط الخارجية](https://example.com) فتظهر كنص عادي.",
+      "richTextSample": "ضع **وعاءً منخفضًا** أسفل الفتحة قبل فك الغطاء.\n\n- اسحب **خرطوم التفريغ** وانزع سدادته.\n- شدّ المشبك بعزم {token} بعد شطف المصفاة.\n- يتم تجاهل وسوم مثل {scriptTag} أو [الروابط الخارجية](https://example.com) فتظهر كنص عادي.",
       "richTextTokenValue": "2.5 Nm (صفحة 14)"
     },
     "table": {
@@ -215,7 +215,7 @@
       "row1Qty": "1",
       "row2Part": "مشبك خرطوم زنبركي",
       "row2Code": "00172272",
-      "row2Spec": "28–34 mm stainless",
+      "row2Spec": "28–34 مم، فولاذ مقاوم للصدأ",
       "row2Qty": "2",
       "row3Part": "مجموعة مضخة التصريف",
       "row3Code": "00145787",
diff --git a/projects/sanad/product/messages/en/ui.json b/projects/sanad/product/messages/en/ui.json
index 5edc2fa..f983d83 100644
--- a/projects/sanad/product/messages/en/ui.json
+++ b/projects/sanad/product/messages/en/ui.json
@@ -199,7 +199,7 @@
       "termLabel2": "Drain siphon",
       "termOriginal2": "P-trap",
       "richTextHeading": "Safe RichText rendering",
-      "richTextSample": "Place a **shallow tray** beneath the flap before turning the cap.\n\n- Pull out the **drain hose** and remove its plug.\n- Tighten the clamp to {token} after rinsing the filter.\n- Ignore literal markup like <script>alert(1)</script> or [external links](https://example.com) — they stay plain text.",
+      "richTextSample": "Place a **shallow tray** beneath the flap before turning the cap.\n\n- Pull out the **drain hose** and remove its plug.\n- Tighten the clamp to {token} after rinsing the filter.\n- Ignore literal markup like {scriptTag} or [external links](https://example.com) — they stay plain text.",
       "richTextTokenValue": "2.5 Nm (Page 14)"
     },
     "table": {
diff --git a/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx b/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx
index 3b7e2d7..74e4fa4 100644
--- a/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx
+++ b/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx
@@ -658,7 +658,7 @@ export function DesignShowcase() {
             </div>
           </Card>
 
-          <Card>
+          <Card data-testid="design-richtext">
             <h3 className="text-sm font-semibold text-ink">
               {t('design.text.richTextHeading')}
             </h3>
@@ -666,6 +666,7 @@ export function DesignShowcase() {
               className="mt-3 max-w-[68ch]"
               text={t('design.text.richTextSample', {
                 token: '{{fact:torque}}',
+                scriptTag: '<script>alert(1)</script>',
               })}
               renderToken={(token) =>
                 token === 'fact:torque' ? (
@@ -719,9 +720,7 @@ export function DesignShowcase() {
               <TableCell>
                 <Tech mono>{t('design.table.row2Code')}</Tech>
               </TableCell>
-              <TableCell>
-                <Tech>{t('design.table.row2Spec')}</Tech>
-              </TableCell>
+              <TableCell>{t('design.table.row2Spec')}</TableCell>
               <TableCell>
                 <Tech>{t('design.table.row2Qty')}</Tech>
               </TableCell>
diff --git a/projects/sanad/product/src/components/shell/LanguageSwitch.tsx b/projects/sanad/product/src/components/shell/LanguageSwitch.tsx
index e97eadb..440edb2 100644
--- a/projects/sanad/product/src/components/shell/LanguageSwitch.tsx
+++ b/projects/sanad/product/src/components/shell/LanguageSwitch.tsx
@@ -1,6 +1,6 @@
 'use client';
 
-import { Suspense } from 'react';
+import { Suspense, useSyncExternalStore } from 'react';
 import { Globe } from 'lucide-react';
 import { useSearchParams } from 'next/navigation';
 import { useLocale, useTranslations } from 'next-intl';
@@ -15,6 +15,16 @@ export type LanguageSwitchProps = {
 const SWITCH_CLASSES =
   'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line bg-card px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary';
 
+const emptySubscribe = () => () => {};
+
+function useIsClient(): boolean {
+  return useSyncExternalStore(
+    emptySubscribe,
+    () => true,
+    () => false,
+  );
+}
+
 function buildQueryObject(
   searchParams: ReturnType<typeof useSearchParams>,
 ): Record<string, string | string[]> | null {
@@ -37,37 +47,36 @@ function buildQueryObject(
   return query;
 }
 
-function LanguageSwitchWithQuery({ className }: LanguageSwitchProps) {
+function LanguageSwitchPlaceholder({ className }: LanguageSwitchProps) {
   const locale = useLocale();
-  const pathname = usePathname();
-  const searchParams = useSearchParams();
   const t = useTranslations('common');
   const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
-  const query = buildQueryObject(searchParams);
 
   return (
-    <Link
-      href={query ? { pathname, query } : pathname}
-      locale={nextLocale}
-      hrefLang={nextLocale}
-      lang={nextLocale}
-      className={cn(SWITCH_CLASSES, className)}
-    >
+    <span lang={nextLocale} className={cn(SWITCH_CLASSES, className)}>
       <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
       <span>{t('language.switchTo')}</span>
-    </Link>
+    </span>
   );
 }
 
-function LanguageSwitchFallback({ className }: LanguageSwitchProps) {
+function LanguageSwitchWithQuery({ className }: LanguageSwitchProps) {
+  const isClient = useIsClient();
   const locale = useLocale();
   const pathname = usePathname();
+  const searchParams = useSearchParams();
   const t = useTranslations('common');
   const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
 
+  if (!isClient) {
+    return <LanguageSwitchPlaceholder className={className} />;
+  }
+
+  const query = buildQueryObject(searchParams);
+
   return (
     <Link
-      href={pathname}
+      href={query ? { pathname, query } : pathname}
       locale={nextLocale}
       hrefLang={nextLocale}
       lang={nextLocale}
@@ -81,7 +90,7 @@ function LanguageSwitchFallback({ className }: LanguageSwitchProps) {
 
 export function LanguageSwitch({ className }: LanguageSwitchProps) {
   return (
-    <Suspense fallback={<LanguageSwitchFallback className={className} />}>
+    <Suspense fallback={<LanguageSwitchPlaceholder className={className} />}>
       <LanguageSwitchWithQuery className={className} />
     </Suspense>
   );
diff --git a/projects/sanad/product/src/components/ui/page-header.tsx b/projects/sanad/product/src/components/ui/page-header.tsx
index 67bc3e5..77798e2 100644
--- a/projects/sanad/product/src/components/ui/page-header.tsx
+++ b/projects/sanad/product/src/components/ui/page-header.tsx
@@ -44,8 +44,8 @@ export function PageHeader({
         </div>
       ) : null}
 
-      <div className="flex flex-wrap items-start justify-between gap-4">
-        <div className="min-w-0 flex-1">
+      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
+        <div className="min-w-0 sm:flex-1">
           {eyebrow ? (
             <p className="text-sm font-medium text-primary">{eyebrow}</p>
           ) : null}
@@ -58,7 +58,7 @@ export function PageHeader({
             </p>
           ) : null}
         </div>
-        {action ? <div className="shrink-0">{action}</div> : null}
+        {action ? <div className="shrink-0 self-start">{action}</div> : null}
       </div>
     </div>
   );
diff --git a/projects/sanad/product/src/components/ui/tabs.tsx b/projects/sanad/product/src/components/ui/tabs.tsx
index a3a010c..6c23439 100644
--- a/projects/sanad/product/src/components/ui/tabs.tsx
+++ b/projects/sanad/product/src/components/ui/tabs.tsx
@@ -160,7 +160,7 @@ export function Tabs({
             aria-labelledby={tabId}
             hidden={!isSelected}
             tabIndex={0}
-            className="pt-4 focus:outline-none"
+            className="mt-4 rounded-control"
           >
             {isSelected ? item.content : null}
           </div>
diff --git a/projects/sanad/product/tests/e2e/design.spec.ts b/projects/sanad/product/tests/e2e/design.spec.ts
index 3043ece..29a50ef 100644
--- a/projects/sanad/product/tests/e2e/design.spec.ts
+++ b/projects/sanad/product/tests/e2e/design.spec.ts
@@ -19,6 +19,15 @@ for (const locale of LOCALES) {
         ),
       ).toBeVisible();
 
+      const richTextCard = page.getByTestId('design-richtext');
+      await expect(richTextCard).toContainText('<script>alert(1)</script>');
+      await expect(richTextCard).not.toContainText('richTextSample');
+      await expect(richTextCard).toContainText('2.5 Nm');
+      await expect(richTextCard.locator('script')).toHaveCount(0);
+      await expect(richTextCard.locator('p')).toHaveCount(1);
+      await expect(richTextCard.locator('li')).toHaveCount(3);
+      await expect(richTextCard.locator('strong')).toHaveCount(2);
+
       const axeResults = await new AxeBuilder({ page }).analyze();
       const blockingViolations = axeResults.violations.filter(
         (violation) =>
@@ -115,6 +124,18 @@ for (const locale of LOCALES) {
       await page.keyboard.press(backwardKey);
       await expect(thirdTab).toHaveAttribute('aria-selected', 'true');
       await expect(thirdTab).toBeFocused();
+
+      await page.keyboard.press('Tab');
+      const activePanel = tabsContainer.locator(
+        '[role="tabpanel"]:not([hidden])',
+      );
+      await expect(activePanel).toBeFocused();
+      const outline = await activePanel.evaluate((el) => {
+        const style = window.getComputedStyle(el);
+        return { style: style.outlineStyle, width: style.outlineWidth };
+      });
+      expect(outline.style).toBe('solid');
+      expect(outline.width).toBe('3px');
     });
   });
 }
````
