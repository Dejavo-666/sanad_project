# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `63de991`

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
 projects/sanad/product/src/app/global-error.tsx             |    68 +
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
 38 files changed, 11952 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index 5b7708c..22603b4 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -4,7 +4,6 @@ export default defineConfig({
   testDir: './tests/e2e',
   fullyParallel: false,
   workers: 1,
-  globalSetup: './tests/e2e/global-setup.ts',
   use: {
     baseURL: 'http://localhost:3100',
     channel: 'msedge',
@@ -31,7 +30,8 @@ export default defineConfig({
     },
   ],
   webServer: {
-    command: 'npm run build && npx next start -p 3100',
+    command:
+      'node tests/e2e/global-setup.ts && npm run build && npx next start -p 3100',
     url: 'http://localhost:3100/api/health',
     timeout: 240_000,
     reuseExistingServer: false,
diff --git a/projects/sanad/product/src/app/global-error.tsx b/projects/sanad/product/src/app/global-error.tsx
index ad2c21b..5749411 100644
--- a/projects/sanad/product/src/app/global-error.tsx
+++ b/projects/sanad/product/src/app/global-error.tsx
@@ -1,6 +1,8 @@
 'use client';
 
 import { useEffect } from 'react';
+import arCommon from '../../messages/ar/common.json';
+import enCommon from '../../messages/en/common.json';
 import './globals.css';
 
 type GlobalErrorProps = {
@@ -16,13 +18,17 @@ export default function GlobalError({ error, reset }: GlobalErrorProps) {
   return (
     <html lang="en" dir="ltr">
       <body className="min-h-dvh bg-page text-ink antialiased">
-        <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
-          <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8">
+        <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col items-center justify-center gap-6 p-6">
+          <section
+            lang="en"
+            dir="ltr"
+            className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8"
+          >
             <h1 className="text-2xl font-semibold text-ink">
-              Something went wrong
+              {enCommon.error.title}
             </h1>
             <p className="mt-3 text-base text-muted">
-              A critical error occurred while loading the application.
+              {enCommon.error.description}
             </p>
             <div className="mt-6">
               <button
@@ -30,7 +36,28 @@ export default function GlobalError({ error, reset }: GlobalErrorProps) {
                 onClick={() => reset()}
                 className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
               >
-                Try again
+                {enCommon.error.retry}
+              </button>
+            </div>
+          </section>
+          <section
+            lang="ar"
+            dir="rtl"
+            className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8"
+          >
+            <h2 className="text-2xl font-semibold text-ink">
+              {arCommon.error.title}
+            </h2>
+            <p className="mt-3 text-base text-muted">
+              {arCommon.error.description}
+            </p>
+            <div className="mt-6">
+              <button
+                type="button"
+                onClick={() => reset()}
+                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
+              >
+                {arCommon.error.retry}
               </button>
             </div>
           </section>
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index 82ef000..db981aa 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -32,12 +32,19 @@
   --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
 
   --text-xs: 0.8125rem;
+  --text-xs--line-height: 1.6;
   --text-sm: 0.875rem;
+  --text-sm--line-height: 1.6;
   --text-base: 1rem;
+  --text-base--line-height: 1.6;
   --text-lg: 1.125rem;
+  --text-lg--line-height: 1.6;
   --text-xl: 1.375rem;
+  --text-xl--line-height: 1.3;
   --text-2xl: 1.75rem;
+  --text-2xl--line-height: 1.3;
   --text-3xl: 2.25rem;
+  --text-3xl--line-height: 1.3;
 
   /* Shape & layout */
   --radius-control: 10px;
@@ -60,6 +67,13 @@
 
   [lang="ar"] {
     line-height: 1.8;
+    --text-xs--line-height: 1.8;
+    --text-sm--line-height: 1.8;
+    --text-base--line-height: 1.8;
+    --text-lg--line-height: 1.8;
+    --text-xl--line-height: 1.5;
+    --text-2xl--line-height: 1.5;
+    --text-3xl--line-height: 1.5;
   }
 
   body {
diff --git a/projects/sanad/product/src/lib/env.ts b/projects/sanad/product/src/lib/env.ts
index 1b954b5..9d51145 100644
--- a/projects/sanad/product/src/lib/env.ts
+++ b/projects/sanad/product/src/lib/env.ts
@@ -1,12 +1,17 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
 import { z } from 'zod';
 
+const AUTH_SECRET_HINT =
+  'BETTER_AUTH_SECRET must be at least 32 characters long. ' +
+  'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))" ' +
+  'and add it to your .env file.';
+
 const envSchema = z
   .object({
     GEMINI_API_KEY: z.string().trim().min(1).optional(),
     BETTER_AUTH_SECRET: z
       .string()
-      .min(32, 'BETTER_AUTH_SECRET must be at least 32 characters long')
+      .min(32, AUTH_SECRET_HINT)
       .optional(),
     APP_URL: z.url().default('http://localhost:3000'),
     DATABASE_URL: z.string().trim().min(1).optional(),
@@ -80,12 +85,8 @@ export function getEnv(): Env {
 
 export function getAuthSecret(): string {
   const secret = getEnv().BETTER_AUTH_SECRET;
-  if (!secret || secret.length < 32) {
-    throw new Error(
-      'BETTER_AUTH_SECRET is required and must be at least 32 characters long. ' +
-        'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))" ' +
-        'and add it to your .env file.',
-    );
+  if (!secret) {
+    throw new Error(`BETTER_AUTH_SECRET is required. ${AUTH_SECRET_HINT}`);
   }
   return secret;
 }
diff --git a/projects/sanad/product/tests/e2e/global-setup.ts b/projects/sanad/product/tests/e2e/global-setup.ts
index 7f42a40..c45707c 100644
--- a/projects/sanad/product/tests/e2e/global-setup.ts
+++ b/projects/sanad/product/tests/e2e/global-setup.ts
@@ -1,7 +1,5 @@
 import fs from 'node:fs';
 import path from 'node:path';
 
-export default async function globalSetup(): Promise<void> {
-  const dataDir = path.join(process.cwd(), '.data-e2e');
-  fs.rmSync(dataDir, { recursive: true, force: true });
-}
+const dataDir = path.join(process.cwd(), '.data-e2e');
+fs.rmSync(dataDir, { recursive: true, force: true });
diff --git a/projects/sanad/product/tests/e2e/smoke.spec.ts b/projects/sanad/product/tests/e2e/smoke.spec.ts
index ab495c4..b514e50 100644
--- a/projects/sanad/product/tests/e2e/smoke.spec.ts
+++ b/projects/sanad/product/tests/e2e/smoke.spec.ts
@@ -47,3 +47,19 @@ test('returns ok from /api/health', async ({ request }) => {
   expect(response.status()).toBe(200);
   await expect(response.json()).resolves.toEqual({ ok: true });
 });
+
+test('applies 1.6 line height on /en and 1.8 on /ar', async ({ page }) => {
+  await page.goto('/en');
+  const enRatio = await page.locator('main p').evaluate((el) => {
+    const style = window.getComputedStyle(el);
+    return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
+  });
+  expect(enRatio).toBeCloseTo(1.6, 1);
+
+  await page.goto('/ar');
+  const arRatio = await page.locator('main p').evaluate((el) => {
+    const style = window.getComputedStyle(el);
+    return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
+  });
+  expect(arRatio).toBeCloseTo(1.8, 1);
+});
diff --git a/projects/sanad/product/tests/unit/env.test.ts b/projects/sanad/product/tests/unit/env.test.ts
index b320507..ddf063e 100644
--- a/projects/sanad/product/tests/unit/env.test.ts
+++ b/projects/sanad/product/tests/unit/env.test.ts
@@ -115,6 +115,7 @@ describe('env', () => {
     resetEnvForTests();
     process.env.BETTER_AUTH_SECRET = 'too-short';
     expect(() => getEnv()).toThrow(/32 characters/);
+    expect(() => getEnv()).toThrow(/randomBytes\(32\)/);
 
     resetEnvForTests();
     const validSecret = 'a'.repeat(32);
diff --git a/projects/sanad/product/tests/unit/messages.test.ts b/projects/sanad/product/tests/unit/messages.test.ts
index d08cfbd..6921cb7 100644
--- a/projects/sanad/product/tests/unit/messages.test.ts
+++ b/projects/sanad/product/tests/unit/messages.test.ts
@@ -42,19 +42,184 @@ function flattenMessages(
   return result;
 }
 
-function extractPlaceholders(text: string): string[] {
-  const names = new Set<string>();
-  const regex = /\{([a-zA-Z0-9_]+)\s*(?:,|\})/g;
-  let match: RegExpExecArray | null = regex.exec(text);
+const BRANCHING_TYPES = new Set(['plural', 'select', 'selectordinal']);
+
+function skipWhitespace(text: string, start: number): number {
+  let i = start;
+  while (i < text.length && /\s/.test(text[i] ?? '')) {
+    i += 1;
+  }
+  return i;
+}
+
+function skipQuoted(text: string, start: number): number {
+  let i = start + 1;
+  while (i < text.length) {
+    if (text[i] === "'") {
+      if (text[i + 1] === "'") {
+        i += 2;
+        continue;
+      }
+      return i + 1;
+    }
+    i += 1;
+  }
+  return i;
+}
+
+function scanMessage(
+  text: string,
+  start: number,
+  stopAtClosingBrace: boolean,
+  names: Set<string>,
+): number {
+  let i = start;
+  while (i < text.length) {
+    const ch = text[i];
+    if (ch === "'") {
+      const next = text[i + 1];
+      if (next === "'") {
+        i += 2;
+        continue;
+      }
+      if (next === '{' || next === '}') {
+        i = skipQuoted(text, i);
+        continue;
+      }
+      i += 1;
+      continue;
+    }
+
+    if (ch === '}' && stopAtClosingBrace) {
+      return i + 1;
+    }
 
-  while (match !== null) {
-    const name = match[1];
-    if (name !== undefined) {
-      names.add(name);
+    if (ch === '{') {
+      i = scanArgument(text, i + 1, names);
+      continue;
+    }
+
+    i += 1;
+  }
+  return i;
+}
+
+function scanBranches(
+  text: string,
+  start: number,
+  names: Set<string>,
+): number {
+  let i = start;
+  while (i < text.length) {
+    i = skipWhitespace(text, i);
+    if (i >= text.length) {
+      return i;
+    }
+    if (text[i] === '}') {
+      return i + 1;
+    }
+
+    const tokenStart = i;
+    while (
+      i < text.length &&
+      text[i] !== '{' &&
+      text[i] !== '}' &&
+      !/\s/.test(text[i] ?? '')
+    ) {
+      i += 1;
+    }
+    const token = text.slice(tokenStart, i);
+
+    if (token.startsWith('offset:')) {
+      continue;
+    }
+
+    i = skipWhitespace(text, i);
+    if (text[i] === '{') {
+      i = scanMessage(text, i + 1, true, names);
+    } else if (i === tokenStart) {
+      i += 1;
     }
-    match = regex.exec(text);
   }
+  return i;
+}
 
+function scanArgument(
+  text: string,
+  start: number,
+  names: Set<string>,
+): number {
+  let i = skipWhitespace(text, start);
+  const nameStart = i;
+  while (
+    i < text.length &&
+    text[i] !== ',' &&
+    text[i] !== '}' &&
+    !/\s/.test(text[i] ?? '')
+  ) {
+    i += 1;
+  }
+  const name = text.slice(nameStart, i).trim();
+  if (name.length > 0) {
+    names.add(name);
+  }
+
+  i = skipWhitespace(text, i);
+  if (i >= text.length) {
+    return i;
+  }
+  if (text[i] === '}') {
+    return i + 1;
+  }
+
+  if (text[i] === ',') {
+    i = skipWhitespace(text, i + 1);
+    const typeStart = i;
+    while (
+      i < text.length &&
+      text[i] !== ',' &&
+      text[i] !== '}' &&
+      !/\s/.test(text[i] ?? '')
+    ) {
+      i += 1;
+    }
+    const argType = text.slice(typeStart, i).trim().toLowerCase();
+    i = skipWhitespace(text, i);
+
+    if (text[i] === ',') {
+      i += 1;
+      if (BRANCHING_TYPES.has(argType)) {
+        return scanBranches(text, i, names);
+      }
+    }
+  }
+
+  let depth = 1;
+  while (i < text.length && depth > 0) {
+    const ch = text[i];
+    if (ch === "'") {
+      const next = text[i + 1];
+      if (next === "'") {
+        i += 2;
+        continue;
+      }
+      if (next === '{' || next === '}') {
+        i = skipQuoted(text, i);
+        continue;
+      }
+    } else if (ch === '{') {
+      depth += 1;
+    } else if (ch === '}') {
+      depth -= 1;
+    }
+    i += 1;
+  }
+  return i;
+}
+
+function extractPlaceholders(text: string): string[] {
+  const names = new Set<string>();
+  scanMessage(text, 0, false, names);
   return Array.from(names).sort();
 }
 
@@ -124,3 +289,44 @@ describe('messages', () => {
     }
   });
 });
+
+describe('extractPlaceholders', () => {
+  it('matches plural messages with single-word branches across English and Arabic', () => {
+    const en = extractPlaceholders('{count, plural, =0 {None} other {# projects}}');
+    const ar = extractPlaceholders('{count, plural, =0 {لا شيء} other {# مشروع}}');
+
+    expect(en).toEqual(['count']);
+    expect(ar).toEqual(['count']);
+    expect(ar).toEqual(en);
+  });
+
+  it('detects differing simple placeholder names', () => {
+    expect(extractPlaceholders('{name}')).not.toEqual(extractPlaceholders('{nam}'));
+  });
+
+  it('extracts nested placeholders inside plural and select branches', () => {
+    expect(
+      extractPlaceholders(
+        '{count, plural, one {{name} has one} other {{name} has #}}',
+      ),
+    ).toEqual(['count', 'name']);
+
+    expect(
+      extractPlaceholders(
+        '{role, select, admin {Admin {name}} other {Member {name}}}',
+      ),
+    ).toEqual(['name', 'role']);
+
+    expect(
+      extractPlaceholders(
+        '{count, plural, offset:1 =0 {None} =1 {{name}} other {{name} and # others}}',
+      ),
+    ).toEqual(['count', 'name']);
+  });
+
+  it('handles contractions and ICU-quoted literal braces', () => {
+    expect(
+      extractPlaceholders("It's {brand}'s guide for '{literal}'"),
+    ).toEqual(['brand']);
+  });
+});
````
