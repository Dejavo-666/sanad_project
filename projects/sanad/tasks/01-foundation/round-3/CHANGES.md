# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `305641e`

## Files changed by this task so far

```
 projects/sanad/product/.env.example                         |    38 +
 projects/sanad/product/.gitignore                           |     9 +
 projects/sanad/product/.nvmrc                               |     1 +
 projects/sanad/product/README.md                            |    53 +
 projects/sanad/product/eslint.config.mjs                    |    20 +
 projects/sanad/product/messages/ar/common.json              |    22 +
 projects/sanad/product/messages/ar/errors.json              |    16 +
 projects/sanad/product/messages/en/common.json              |    22 +
 projects/sanad/product/messages/en/errors.json              |    16 +
 projects/sanad/product/next.config.ts                       |    20 +
 projects/sanad/product/package-lock.json                    | 10383 ++++++++++++++++++++++++++++++++++++++++++++++++++
 projects/sanad/product/package.json                         |    56 +
 projects/sanad/product/playwright.config.ts                 |    46 +
 projects/sanad/product/postcss.config.mjs                   |     7 +
 projects/sanad/product/src/app/[locale]/[...rest]/page.tsx  |     5 +
 projects/sanad/product/src/app/[locale]/error.tsx           |    42 +
 projects/sanad/product/src/app/[locale]/language-switch.tsx |    32 +
 projects/sanad/product/src/app/[locale]/layout.tsx          |    69 +
 projects/sanad/product/src/app/[locale]/not-found.tsx       |    28 +
 projects/sanad/product/src/app/[locale]/page.tsx            |    36 +
 projects/sanad/product/src/app/api/health/route.ts          |     5 +
 projects/sanad/product/src/app/global-error.tsx             |    71 +
 projects/sanad/product/src/app/globals.css                  |   101 +
 projects/sanad/product/src/config/brand.ts                  |    13 +
 projects/sanad/product/src/i18n/navigation.ts               |     5 +
 projects/sanad/product/src/i18n/request.ts                  |    97 +
 projects/sanad/product/src/i18n/routing.ts                  |    13 +
 projects/sanad/product/src/lib/cn.ts                        |    10 +
 projects/sanad/product/src/lib/env.ts                       |    96 +
 projects/sanad/product/src/lib/errors.ts                    |    36 +
 projects/sanad/product/src/proxy.ts                         |     8 +
 projects/sanad/product/tests/e2e/global-setup.ts            |     5 +
 projects/sanad/product/tests/e2e/smoke.spec.ts              |    65 +
 projects/sanad/product/tests/unit/env.test.ts               |   125 +
 projects/sanad/product/tests/unit/messages.test.ts          |   332 ++
 projects/sanad/product/tests/unit/stubs/server-only.ts      |     2 +
 projects/sanad/product/tsconfig.json                        |    33 +
 projects/sanad/product/vitest.config.ts                     |    17 +
 38 files changed, 11955 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/app/[locale]/error.tsx b/projects/sanad/product/src/app/[locale]/error.tsx
index 4170aac..6de6b8f 100644
--- a/projects/sanad/product/src/app/[locale]/error.tsx
+++ b/projects/sanad/product/src/app/[locale]/error.tsx
@@ -6,10 +6,10 @@ import { Link } from '@/i18n/navigation';
 
 type LocaleErrorProps = {
   error: Error & { digest?: string };
-  reset: () => void;
+  retry: () => void;
 };
 
-export default function LocaleError({ error, reset }: LocaleErrorProps) {
+export default function LocaleError({ error, retry }: LocaleErrorProps) {
   const t = useTranslations('common');
 
   useEffect(() => {
@@ -24,7 +24,7 @@ export default function LocaleError({ error, reset }: LocaleErrorProps) {
         <div className="mt-6 flex flex-wrap gap-3">
           <button
             type="button"
-            onClick={() => reset()}
+            onClick={() => retry()}
             className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
           >
             {t('error.retry')}
diff --git a/projects/sanad/product/src/app/global-error.tsx b/projects/sanad/product/src/app/global-error.tsx
index 5749411..879469e 100644
--- a/projects/sanad/product/src/app/global-error.tsx
+++ b/projects/sanad/product/src/app/global-error.tsx
@@ -7,16 +7,19 @@ import './globals.css';
 
 type GlobalErrorProps = {
   error: Error & { digest?: string };
-  reset: () => void;
+  retry: () => void;
 };
 
-export default function GlobalError({ error, reset }: GlobalErrorProps) {
+export default function GlobalError({ error, retry }: GlobalErrorProps) {
   useEffect(() => {
     console.error(error);
   }, [error]);
 
   return (
     <html lang="en" dir="ltr">
+      <head>
+        <title>{`${enCommon.error.title} — ${arCommon.error.title}`}</title>
+      </head>
       <body className="min-h-dvh bg-page text-ink antialiased">
         <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col items-center justify-center gap-6 p-6">
           <section
@@ -33,7 +36,7 @@ export default function GlobalError({ error, reset }: GlobalErrorProps) {
             <div className="mt-6">
               <button
                 type="button"
-                onClick={() => reset()}
+                onClick={() => retry()}
                 className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
               >
                 {enCommon.error.retry}
@@ -54,7 +57,7 @@ export default function GlobalError({ error, reset }: GlobalErrorProps) {
             <div className="mt-6">
               <button
                 type="button"
-                onClick={() => reset()}
+                onClick={() => retry()}
                 className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
               >
                 {arCommon.error.retry}
````
