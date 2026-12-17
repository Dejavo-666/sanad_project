# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `06aa84f`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/preferences.json                         |   7 ++
 projects/sanad/product/messages/en/preferences.json                         |   7 ++
 projects/sanad/product/package-lock.json                                    |  40 ++++++++
 projects/sanad/product/package.json                                         |   4 +
 projects/sanad/product/src/app/[locale]/layout.tsx                          |  22 ++++-
 projects/sanad/product/src/app/api/preferences/arabic-font/route.ts         |  39 ++++++++
 projects/sanad/product/src/app/globals.css                                  |  22 ++++-
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  10 ++
 .../sanad/product/src/modules/preferences/components/ArabicFontPicker.tsx   | 183 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/preferences/fonts.ts                     |  44 +++++++++
 projects/sanad/product/tests/e2e/font-choice.spec.ts                        |  53 +++++++++++
 projects/sanad/product/tests/unit/preferences/fonts.test.ts                 |  58 ++++++++++++
 12 files changed, 487 insertions(+), 2 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/preferences.json b/projects/sanad/product/messages/ar/preferences.json
new file mode 100644
index 0000000..6ee94a7
--- /dev/null
+++ b/projects/sanad/product/messages/ar/preferences.json
@@ -0,0 +1,7 @@
+{
+  "title": "خط اللغة العربية",
+  "help": "يُستخدم للنص العربي في التطبيق كله على هذا الجهاز.",
+  "defaultMark": "(افتراضي)",
+  "saveError": "تعذّر حفظ اختيار الخط. يرجى المحاولة مرة أخرى.",
+  "preview": "أهلاً بك في سند. افحص القطعة، ثم شدّ البرغي بعزم ٢٥ نيوتن·متر."
+}
diff --git a/projects/sanad/product/messages/en/preferences.json b/projects/sanad/product/messages/en/preferences.json
new file mode 100644
index 0000000..fb5742e
--- /dev/null
+++ b/projects/sanad/product/messages/en/preferences.json
@@ -0,0 +1,7 @@
+{
+  "title": "Arabic font",
+  "help": "Used for Arabic text across the app on this device.",
+  "defaultMark": "(default)",
+  "saveError": "We could not save your font choice. Please try again.",
+  "preview": "أهلاً بك في سند. افحص القطعة، ثم شدّ البرغي بعزم ٢٥ نيوتن·متر."
+}
diff --git a/projects/sanad/product/package-lock.json b/projects/sanad/product/package-lock.json
index dd01f04..6dce7c9 100644
--- a/projects/sanad/product/package-lock.json
+++ b/projects/sanad/product/package-lock.json
@@ -10,9 +10,13 @@
       "dependencies": {
         "@electric-sql/pglite": "0.6.3",
         "@electric-sql/pglite-pgvector": "0.1.3",
+        "@fontsource/almarai": "5.3.1",
         "@fontsource/cairo": "5.3.1",
         "@fontsource/ibm-plex-mono": "5.3.2",
         "@fontsource/ibm-plex-sans": "5.3.1",
+        "@fontsource/ibm-plex-sans-arabic": "5.3.1",
+        "@fontsource/noto-sans-arabic": "5.3.1",
+        "@fontsource/tajawal": "5.3.1",
         "@google/genai": "3.9.0",
         "better-auth": "1.7.30",
         "drizzle-orm": "0.45.4",
@@ -1104,6 +1108,15 @@
         "node": "^18.18.0 || ^20.9.0 || >=21.1.0"
       }
     },
+    "node_modules/@fontsource/almarai": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/almarai/-/almarai-5.3.1.tgz",
+      "integrity": "sha512-MuYjH0TFTCk3bNo6No+f5nl9rXVAeMAG9JAnxu4n8TA2EvrbqLRQRKOM8d1L+3wJcd9O0ejzceKrwpoYic02yQ==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
     "node_modules/@fontsource/cairo": {
       "version": "5.3.1",
       "resolved": "https://registry.npmjs.org/@fontsource/cairo/-/cairo-5.3.1.tgz",
@@ -1131,6 +1144,33 @@
         "url": "https://github.com/sponsors/ayuhito"
       }
     },
+    "node_modules/@fontsource/ibm-plex-sans-arabic": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/ibm-plex-sans-arabic/-/ibm-plex-sans-arabic-5.3.1.tgz",
+      "integrity": "sha512-MGCFBnmbHH3AAsJCVVQE6MteuXGHhTub4RiRkgWog/Gqso7U1tGVQfH7Y6QgxKaF5am/b3i4g1wMvA/OpKuafw==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
+    "node_modules/@fontsource/noto-sans-arabic": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/noto-sans-arabic/-/noto-sans-arabic-5.3.1.tgz",
+      "integrity": "sha512-kQoLozJlnAR0r5FUiY/oeZ1B73CDFvETdtgG4nmmDaZli8R4jWWxoBQbeq2LB/jDmf9k35/NwgnZe4xfwBITcg==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
+    "node_modules/@fontsource/tajawal": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/tajawal/-/tajawal-5.3.1.tgz",
+      "integrity": "sha512-xsjllR8xOSK9j0mM4XU9+bSwkaPrE6mOWhG/rsdmmsag3npuPfHV+4OLTQDG+5mx6btyg1CkR/dDO0Tpm8zZfA==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
     "node_modules/@formatjs/fast-memoize": {
       "version": "3.1.8",
       "resolved": "https://registry.npmjs.org/@formatjs/fast-memoize/-/fast-memoize-3.1.8.tgz",
diff --git a/projects/sanad/product/package.json b/projects/sanad/product/package.json
index 42faa08..6bc837d 100644
--- a/projects/sanad/product/package.json
+++ b/projects/sanad/product/package.json
@@ -19,9 +19,13 @@
   "dependencies": {
     "@electric-sql/pglite": "0.6.3",
     "@electric-sql/pglite-pgvector": "0.1.3",
+    "@fontsource/almarai": "5.3.1",
     "@fontsource/cairo": "5.3.1",
     "@fontsource/ibm-plex-mono": "5.3.2",
     "@fontsource/ibm-plex-sans": "5.3.1",
+    "@fontsource/ibm-plex-sans-arabic": "5.3.1",
+    "@fontsource/noto-sans-arabic": "5.3.1",
+    "@fontsource/tajawal": "5.3.1",
     "@google/genai": "3.9.0",
     "better-auth": "1.7.30",
     "drizzle-orm": "0.45.4",
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index 0126afd..0a5bbd5 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -4,10 +4,22 @@ import '@fontsource/ibm-plex-sans/600.css';
 import '@fontsource/cairo/400.css';
 import '@fontsource/cairo/500.css';
 import '@fontsource/cairo/600.css';
+import '@fontsource/ibm-plex-sans-arabic/400.css';
+import '@fontsource/ibm-plex-sans-arabic/500.css';
+import '@fontsource/ibm-plex-sans-arabic/600.css';
+import '@fontsource/noto-sans-arabic/400.css';
+import '@fontsource/noto-sans-arabic/500.css';
+import '@fontsource/noto-sans-arabic/600.css';
+import '@fontsource/tajawal/400.css';
+import '@fontsource/tajawal/500.css';
+import '@fontsource/tajawal/700.css';
+import '@fontsource/almarai/400.css';
+import '@fontsource/almarai/700.css';
 import '@fontsource/ibm-plex-mono/400.css';
 import '../globals.css';
 
 import type { Metadata } from 'next';
+import { cookies } from 'next/headers';
 import { hasLocale, NextIntlClientProvider } from 'next-intl';
 import {
   getMessages,
@@ -18,6 +30,10 @@ import { notFound } from 'next/navigation';
 import { ToastProvider } from '@/components/ui/toast';
 import { getBrandName } from '@/config/brand';
 import { getLocaleDirection, routing } from '@/i18n/routing';
+import {
+  ARABIC_FONT_COOKIE,
+  parseArabicFont,
+} from '@/modules/preferences/fonts';
 
 type LocaleLayoutProps = {
   children: React.ReactNode;
@@ -57,9 +73,13 @@ export default async function LocaleLayout({
   setRequestLocale(locale);
   const messages = await getMessages();
   const dir = getLocaleDirection(locale);
+  const cookieStore = await cookies();
+  const arabicFont = parseArabicFont(
+    cookieStore.get(ARABIC_FONT_COOKIE)?.value,
+  );
 
   return (
-    <html lang={locale} dir={dir}>
+    <html lang={locale} dir={dir} data-ar-font={arabicFont}>
       <body className="min-h-dvh bg-page text-ink antialiased">
         <NextIntlClientProvider locale={locale} messages={messages}>
           <ToastProvider>{children}</ToastProvider>
diff --git a/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
new file mode 100644
index 0000000..d8d8d90
--- /dev/null
+++ b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
@@ -0,0 +1,39 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import {
+  ARABIC_FONTS,
+  ARABIC_FONT_COOKIE,
+  type ArabicFontId,
+} from '@/modules/preferences/fonts';
+import { apiRoute } from '@/server/http';
+
+const ARABIC_FONT_IDS = ARABIC_FONTS.map((font) => font.id) as [
+  ArabicFontId,
+  ...ArabicFontId[],
+];
+
+const arabicFontPreferenceSchema = z
+  .object({
+    font: z.enum(ARABIC_FONT_IDS),
+  })
+  .strict();
+
+export const POST = apiRoute(
+  {
+    auth: 'user',
+    body: arabicFontPreferenceSchema,
+  },
+  async ({ body }) => {
+    const response = NextResponse.json({ font: body.font });
+    response.cookies.set({
+      name: ARABIC_FONT_COOKIE,
+      value: body.font,
+      path: '/',
+      maxAge: 60 * 60 * 24 * 365,
+      sameSite: 'lax',
+      httpOnly: true,
+      secure: process.env.NODE_ENV === 'production',
+    });
+    return response;
+  },
+);
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index 38c5e57..00270d9 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -34,7 +34,7 @@
   --color-info-soft: #e4edf7;
 
   /* Typography */
-  --font-sans: "IBM Plex Sans", "Cairo", ui-sans-serif, system-ui, sans-serif;
+  --font-sans: "IBM Plex Sans", var(--font-arabic), ui-sans-serif, system-ui, sans-serif;
   --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
 
   --text-xs: 0.8125rem;
@@ -62,6 +62,26 @@
   --spacing-touch-workspace: 52px;
 }
 
+:root {
+  --font-arabic: "Cairo";
+}
+
+html[data-ar-font="plex"] {
+  --font-arabic: "IBM Plex Sans Arabic";
+}
+
+html[data-ar-font="noto"] {
+  --font-arabic: "Noto Sans Arabic";
+}
+
+html[data-ar-font="tajawal"] {
+  --font-arabic: "Tajawal";
+}
+
+html[data-ar-font="almarai"] {
+  --font-arabic: "Almarai";
+}
+
 @layer base {
   html {
     font-family: var(--font-sans);
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 73828ef..924618b 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -28,6 +28,7 @@ import type {
   UnitsSystem,
 } from '@/db/schema';
 import { authClient } from '@/lib/auth-client';
+import { ArabicFontPicker } from '@/modules/preferences/components/ArabicFontPicker';
 import {
   CURRENCIES,
   DELETE_CONFIRMATION_WORDS,
@@ -50,6 +51,7 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
   const tAuth = useTranslations('accounts.auth');
   const tErrors = useTranslations('errors');
   const tUi = useTranslations('ui');
+  const tPreferences = useTranslations('preferences');
   const { toast } = useToast();
 
   // Profile form state
@@ -478,6 +480,14 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
         </Card>
       </Section>
 
+      <Section
+        id="profile-arabic-font"
+        title={tPreferences('title')}
+        description={tPreferences('help')}
+      >
+        <ArabicFontPicker />
+      </Section>
+
       <Section
         id="profile-password"
         title={t('passwordTitle')}
diff --git a/projects/sanad/product/src/modules/preferences/components/ArabicFontPicker.tsx b/projects/sanad/product/src/modules/preferences/components/ArabicFontPicker.tsx
new file mode 100644
index 0000000..37db883
--- /dev/null
+++ b/projects/sanad/product/src/modules/preferences/components/ArabicFontPicker.tsx
@@ -0,0 +1,183 @@
+'use client';
+
+import {
+  useState,
+  useSyncExternalStore,
+  type ChangeEvent,
+} from 'react';
+import { useTranslations } from 'next-intl';
+import { useRouter } from 'next/navigation';
+import { Badge, Card, Notice } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import {
+  ARABIC_FONTS,
+  DEFAULT_ARABIC_FONT,
+  parseArabicFont,
+  type ArabicFontId,
+} from '../fonts';
+
+function subscribeToArabicFont(onStoreChange: () => void): () => void {
+  const observer = new MutationObserver(onStoreChange);
+  observer.observe(document.documentElement, {
+    attributes: true,
+    attributeFilter: ['data-ar-font'],
+  });
+  return () => observer.disconnect();
+}
+
+function getArabicFontSnapshot(): ArabicFontId {
+  return parseArabicFont(
+    document.documentElement.getAttribute('data-ar-font'),
+  );
+}
+
+function getArabicFontServerSnapshot(): ArabicFontId {
+  return DEFAULT_ARABIC_FONT;
+}
+
+export function ArabicFontPicker() {
+  const t = useTranslations('preferences');
+  const router = useRouter();
+  const documentFont = useSyncExternalStore(
+    subscribeToArabicFont,
+    getArabicFontSnapshot,
+    getArabicFontServerSnapshot,
+  );
+  const [pendingSelection, setPendingSelection] =
+    useState<ArabicFontId | null>(null);
+  const [saving, setSaving] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+  const selected = pendingSelection ?? documentFont;
+  const selectedFont =
+    ARABIC_FONTS.find((font) => font.id === selected) ?? ARABIC_FONTS[0];
+
+  const handleSelect = async (nextFont: ArabicFontId) => {
+    if (saving || nextFont === selected) {
+      return;
+    }
+
+    const previous = selected;
+    setError(null);
+    setSaving(true);
+    setPendingSelection(nextFont);
+
+    try {
+      const response = await fetch('/api/preferences/arabic-font', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+        },
+        body: JSON.stringify({ font: nextFont }),
+      });
+
+      if (!response.ok) {
+        throw new Error('Could not save font preference');
+      }
+
+      document.documentElement.setAttribute('data-ar-font', nextFont);
+      router.refresh();
+    } catch {
+      setPendingSelection(previous);
+      setError(t('saveError'));
+    } finally {
+      setSaving(false);
+    }
+  };
+
+  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
+    void handleSelect(parseArabicFont(event.target.value));
+  };
+
+  return (
+    <Card padding="lg" className="flex flex-col gap-5">
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+
+      <fieldset
+        className="min-w-0 border-0 p-0 text-start"
+        aria-busy={saving}
+      >
+        <legend className="sr-only">{t('title')}</legend>
+        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+          {ARABIC_FONTS.map((font) => {
+            const isChecked = selected === font.id;
+            const inputId = `arabic-font-${font.id}`;
+
+            return (
+              <label
+                key={font.id}
+                htmlFor={inputId}
+                className={cn(
+                  'relative flex min-h-11 items-start gap-3 rounded-card border p-4 transition-colors duration-150',
+                  'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
+                  saving ? 'cursor-wait' : 'cursor-pointer',
+                  isChecked
+                    ? 'border-primary bg-primary-soft'
+                    : 'border-line bg-card hover:border-primary/60',
+                )}
+              >
+                <input
+                  id={inputId}
+                  type="radio"
+                  name="arabic-font"
+                  value={font.id}
+                  checked={isChecked}
+                  disabled={saving}
+                  onChange={handleChange}
+                  className="sr-only"
+                />
+                <span
+                  aria-hidden="true"
+                  className={cn(
+                    'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-card transition-colors duration-150',
+                    isChecked ? 'border-primary' : 'border-line',
+                  )}
+                >
+                  <span
+                    className={cn(
+                      'h-2.5 w-2.5 rounded-full bg-primary transition-transform duration-150',
+                      isChecked ? 'scale-100' : 'scale-0',
+                    )}
+                  />
+                </span>
+
+                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
+                  <span
+                    className="min-w-0 break-words text-base font-medium leading-snug text-ink"
+                    style={{ fontFamily: `"${font.cssFamily}", sans-serif` }}
+                  >
+                    {font.label}
+                  </span>
+                  {font.id === DEFAULT_ARABIC_FONT ? (
+                    <Badge tone="primary">{t('defaultMark')}</Badge>
+                  ) : null}
+                </span>
+              </label>
+            );
+          })}
+        </div>
+      </fieldset>
+
+      <div className="flex flex-col gap-2 text-start">
+        <p
+          data-testid="arabic-font-preview"
+          lang="ar"
+          dir="rtl"
+          style={
+            pendingSelection
+              ? {
+                  fontFamily: `"IBM Plex Sans", "${selectedFont.cssFamily}", ui-sans-serif, system-ui, sans-serif`,
+                }
+              : undefined
+          }
+          className="break-words rounded-control border border-line bg-page p-4 text-base leading-[1.8] text-ink"
+        >
+          {t('preview')}
+        </p>
+      </div>
+    </Card>
+  );
+}
diff --git a/projects/sanad/product/src/modules/preferences/fonts.ts b/projects/sanad/product/src/modules/preferences/fonts.ts
new file mode 100644
index 0000000..38ea3fb
--- /dev/null
+++ b/projects/sanad/product/src/modules/preferences/fonts.ts
@@ -0,0 +1,44 @@
+export const ARABIC_FONTS = [
+  {
+    id: 'cairo',
+    label: 'Cairo',
+    cssFamily: 'Cairo',
+  },
+  {
+    id: 'plex',
+    label: 'IBM Plex Sans Arabic',
+    cssFamily: 'IBM Plex Sans Arabic',
+  },
+  {
+    id: 'noto',
+    label: 'Noto Sans Arabic',
+    cssFamily: 'Noto Sans Arabic',
+  },
+  {
+    id: 'tajawal',
+    label: 'Tajawal',
+    cssFamily: 'Tajawal',
+  },
+  {
+    id: 'almarai',
+    label: 'Almarai',
+    cssFamily: 'Almarai',
+  },
+] as const;
+
+export type ArabicFontId = (typeof ARABIC_FONTS)[number]['id'];
+
+export type ArabicFontOption = (typeof ARABIC_FONTS)[number];
+
+export const DEFAULT_ARABIC_FONT: ArabicFontId = 'cairo';
+
+export const ARABIC_FONT_COOKIE = 'sanad_ar_font';
+
+export function parseArabicFont(value: unknown): ArabicFontId {
+  if (typeof value !== 'string') {
+    return DEFAULT_ARABIC_FONT;
+  }
+
+  const match = ARABIC_FONTS.find((font) => font.id === value);
+  return match ? match.id : DEFAULT_ARABIC_FONT;
+}
diff --git a/projects/sanad/product/tests/e2e/font-choice.spec.ts b/projects/sanad/product/tests/e2e/font-choice.spec.ts
new file mode 100644
index 0000000..67f190a
--- /dev/null
+++ b/projects/sanad/product/tests/e2e/font-choice.spec.ts
@@ -0,0 +1,53 @@
+import { expect, test } from '@playwright/test';
+import { signUp } from './helpers';
+
+test('a signed-in user picks Tajawal and the choice persists after reload', async ({
+  page,
+}) => {
+  await signUp(page, { locale: 'en' });
+  await page.goto('/en/profile');
+
+  const html = page.locator('html');
+  const preview = page.getByTestId('arabic-font-preview');
+  const tajawalRadio = page.locator(
+    'input[name="arabic-font"][value="tajawal"]',
+  );
+
+  // Without the cookie, Cairo is the default.
+  await expect(html).toHaveAttribute('data-ar-font', 'cairo');
+  await expect(preview).toBeVisible();
+  await expect(preview).toContainText('أهلاً بك في سند');
+
+  const initialFontFamily = await preview.evaluate(
+    (element) => getComputedStyle(element).fontFamily,
+  );
+  expect(initialFontFamily).toContain('IBM Plex Sans');
+  expect(initialFontFamily).toContain('Cairo');
+
+  await page
+    .locator('label', { has: tajawalRadio })
+    .click();
+
+  await expect(html).toHaveAttribute('data-ar-font', 'tajawal');
+  await expect(tajawalRadio).toBeChecked();
+
+  const updatedFontFamily = await preview.evaluate(
+    (element) => getComputedStyle(element).fontFamily,
+  );
+  expect(updatedFontFamily).toMatch(/^"?IBM Plex Sans"?, "?Tajawal"?/);
+
+  // The choice stays after a full reload.
+  await page.reload();
+  await expect(html).toHaveAttribute('data-ar-font', 'tajawal');
+  await expect(tajawalRadio).toBeChecked();
+
+  const reloadedFontFamily = await preview.evaluate(
+    (element) => getComputedStyle(element).fontFamily,
+  );
+  expect(reloadedFontFamily).toMatch(/^"?IBM Plex Sans"?, "?Tajawal"?/);
+
+  // Without the cookie again, the page falls back to Cairo.
+  await page.context().clearCookies({ name: 'sanad_ar_font' });
+  await page.reload();
+  await expect(html).toHaveAttribute('data-ar-font', 'cairo');
+});
diff --git a/projects/sanad/product/tests/unit/preferences/fonts.test.ts b/projects/sanad/product/tests/unit/preferences/fonts.test.ts
new file mode 100644
index 0000000..281116f
--- /dev/null
+++ b/projects/sanad/product/tests/unit/preferences/fonts.test.ts
@@ -0,0 +1,58 @@
+import { describe, expect, it } from 'vitest';
+import {
+  ARABIC_FONTS,
+  ARABIC_FONT_COOKIE,
+  DEFAULT_ARABIC_FONT,
+  parseArabicFont,
+} from '@/modules/preferences/fonts';
+
+describe('parseArabicFont', () => {
+  it('accepts each of the five font ids', () => {
+    for (const font of ARABIC_FONTS) {
+      expect(parseArabicFont(font.id)).toBe(font.id);
+    }
+
+    expect(parseArabicFont('cairo')).toBe('cairo');
+    expect(parseArabicFont('plex')).toBe('plex');
+    expect(parseArabicFont('noto')).toBe('noto');
+    expect(parseArabicFont('tajawal')).toBe('tajawal');
+    expect(parseArabicFont('almarai')).toBe('almarai');
+  });
+
+  it('falls back to cairo for anything else', () => {
+    const invalidValues: unknown[] = [
+      undefined,
+      null,
+      '',
+      'CAIRO',
+      ' cairo',
+      'cairo ',
+      'comic',
+      1,
+      { id: 'cairo' },
+    ];
+
+    for (const value of invalidValues) {
+      expect(parseArabicFont(value)).toBe('cairo');
+    }
+  });
+
+  it('exports the expected font metadata and cookie name', () => {
+    expect(ARABIC_FONTS.map((font) => font.id)).toEqual([
+      'cairo',
+      'plex',
+      'noto',
+      'tajawal',
+      'almarai',
+    ]);
+    expect(ARABIC_FONTS.map((font) => font.cssFamily)).toEqual([
+      'Cairo',
+      'IBM Plex Sans Arabic',
+      'Noto Sans Arabic',
+      'Tajawal',
+      'Almarai',
+    ]);
+    expect(DEFAULT_ARABIC_FONT).toBe('cairo');
+    expect(ARABIC_FONT_COOKIE).toBe('sanad_ar_font');
+  });
+});
````
