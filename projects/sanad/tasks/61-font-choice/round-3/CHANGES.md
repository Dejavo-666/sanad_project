# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `2181d8a`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/preferences.json                         |   7 ++
 projects/sanad/product/messages/en/preferences.json                         |   7 ++
 projects/sanad/product/package-lock.json                                    |  40 ++++++++
 projects/sanad/product/package.json                                         |   4 +
 projects/sanad/product/src/app/[locale]/layout.tsx                          |  22 ++++-
 projects/sanad/product/src/app/api/preferences/arabic-font/route.ts         |  43 +++++++++
 projects/sanad/product/src/app/globals.css                                  |  22 ++++-
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  10 ++
 .../sanad/product/src/modules/preferences/components/ArabicFontPicker.tsx   | 183 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/preferences/fonts.ts                     |  44 +++++++++
 projects/sanad/product/tests/e2e/font-choice.spec.ts                        |  53 +++++++++++
 projects/sanad/product/tests/unit/preferences/arabic-font-route.test.ts     | 127 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/preferences/fonts.test.ts                 |  58 ++++++++++++
 13 files changed, 618 insertions(+), 2 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
index d8d8d90..2ba0eb9 100644
--- a/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
+++ b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
@@ -1,5 +1,6 @@
 import { NextResponse } from 'next/server';
 import { z } from 'zod';
+import { getEnv } from '@/lib/env';
 import {
   ARABIC_FONTS,
   ARABIC_FONT_COOKIE,
@@ -32,7 +33,10 @@ export const POST = apiRoute(
       maxAge: 60 * 60 * 24 * 365,
       sameSite: 'lax',
       httpOnly: true,
-      secure: process.env.NODE_ENV === 'production',
+      // Same rule as the sign-in cookies: browsers drop a Secure cookie set
+      // over plain HTTP (for example a phone opening the app by LAN address),
+      // so mark it Secure whenever the app is served over HTTPS.
+      secure: new URL(getEnv().APP_URL).protocol === 'https:',
     });
     return response;
   },
diff --git a/projects/sanad/product/tests/unit/preferences/arabic-font-route.test.ts b/projects/sanad/product/tests/unit/preferences/arabic-font-route.test.ts
new file mode 100644
index 0000000..cbcdb19
--- /dev/null
+++ b/projects/sanad/product/tests/unit/preferences/arabic-font-route.test.ts
@@ -0,0 +1,127 @@
+import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
+import type { SessionUser } from '@/server/auth';
+import { resetEnvForTests } from '@/lib/env';
+
+const getSessionUserFromHeaders = vi.fn<() => Promise<SessionUser | null>>();
+
+vi.mock('@/server/auth', () => ({
+  getSessionUserFromHeaders: () => getSessionUserFromHeaders(),
+  hasRequiredRole: (actual: string, required: string) => {
+    const order: Record<string, number> = { user: 0, reviewer: 1, admin: 2 };
+    return (order[actual] ?? -1) >= (order[required] ?? 99);
+  },
+}));
+
+const { POST } = await import('@/app/api/preferences/arabic-font/route');
+
+const SIGNED_IN_USER = {
+  id: 'user-1',
+  email: 'user@example.com',
+  name: 'User',
+  role: 'user',
+  locale: 'en',
+  profile: {},
+} as unknown as SessionUser;
+
+function postFont(appUrl: string, body: unknown): Promise<Response> {
+  return POST(
+    new Request(`${appUrl}/api/preferences/arabic-font`, {
+      method: 'POST',
+      headers: {
+        'Content-Type': 'application/json',
+        Origin: new URL(appUrl).origin,
+      },
+      body: JSON.stringify(body),
+    }),
+  );
+}
+
+describe('POST /api/preferences/arabic-font', () => {
+  const originalAppUrl = process.env.APP_URL;
+
+  beforeEach(() => {
+    getSessionUserFromHeaders.mockReset();
+    process.env.APP_URL = 'http://localhost:3000';
+    resetEnvForTests();
+  });
+
+  afterEach(() => {
+    if (originalAppUrl === undefined) {
+      delete process.env.APP_URL;
+    } else {
+      process.env.APP_URL = originalAppUrl;
+    }
+    resetEnvForTests();
+  });
+
+  it('rejects a request without a signed-in user with 401 and sets no cookie', async () => {
+    getSessionUserFromHeaders.mockResolvedValue(null);
+
+    const response = await postFont('http://localhost:3000', { font: 'tajawal' });
+
+    expect(response.status).toBe(401);
+    expect(response.headers.get('set-cookie')).toBeNull();
+  });
+
+  it.each([
+    { font: 'comic' },
+    { font: 'CAIRO' },
+    { font: ' cairo' },
+    { font: 1 },
+    {},
+    { font: 'tajawal', extra: 'x' },
+  ])('rejects %j with 400 and sets no cookie', async (body) => {
+    getSessionUserFromHeaders.mockResolvedValue(SIGNED_IN_USER);
+
+    const response = await postFont('http://localhost:3000', body);
+
+    expect(response.status).toBe(400);
+    expect(response.headers.get('set-cookie')).toBeNull();
+  });
+
+  it('sets the font cookie for a signed-in user and returns the font', async () => {
+    getSessionUserFromHeaders.mockResolvedValue(SIGNED_IN_USER);
+
+    const response = await postFont('http://localhost:3000', { font: 'tajawal' });
+
+    expect(response.status).toBe(200);
+    expect(await response.json()).toEqual({ font: 'tajawal' });
+    const cookie = response.headers.get('set-cookie') ?? '';
+    expect(cookie).toMatch(/^sanad_ar_font=tajawal;/);
+    expect(cookie).toMatch(/Path=\//);
+    expect(cookie).toMatch(/Max-Age=31536000/);
+    expect(cookie).toMatch(/SameSite=lax/i);
+    expect(cookie).toMatch(/HttpOnly/);
+    // Over plain HTTP a Secure cookie would be dropped by the browser.
+    expect(cookie).not.toMatch(/Secure/);
+  });
+
+  it('marks the cookie Secure when the app is served over HTTPS', async () => {
+    process.env.APP_URL = 'https://sanad.example.com';
+    resetEnvForTests();
+    getSessionUserFromHeaders.mockResolvedValue(SIGNED_IN_USER);
+
+    const response = await postFont('https://sanad.example.com', { font: 'noto' });
+
+    expect(response.status).toBe(200);
+    expect(response.headers.get('set-cookie') ?? '').toMatch(/Secure/);
+  });
+
+  it('rejects a cross-site request with 403', async () => {
+    getSessionUserFromHeaders.mockResolvedValue(SIGNED_IN_USER);
+
+    const response = await POST(
+      new Request('http://localhost:3000/api/preferences/arabic-font', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          Origin: 'https://evil.example',
+        },
+        body: JSON.stringify({ font: 'tajawal' }),
+      }),
+    );
+
+    expect(response.status).toBe(403);
+    expect(response.headers.get('set-cookie')).toBeNull();
+  });
+});
````
