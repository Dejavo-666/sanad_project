# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `1a730b4`

## Files changed by this task so far

```
 projects/sanad/product/package-lock.json           | 20 ++++++++++----------
 projects/sanad/product/package.json                |  2 +-
 projects/sanad/product/src/app/[locale]/layout.tsx |  6 +++---
 projects/sanad/product/src/app/globals.css         |  2 +-
 4 files changed, 15 insertions(+), 15 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/package-lock.json b/projects/sanad/product/package-lock.json
index fc4083e..dd01f04 100644
--- a/projects/sanad/product/package-lock.json
+++ b/projects/sanad/product/package-lock.json
@@ -10,9 +10,9 @@
       "dependencies": {
         "@electric-sql/pglite": "0.6.3",
         "@electric-sql/pglite-pgvector": "0.1.3",
+        "@fontsource/cairo": "5.3.1",
         "@fontsource/ibm-plex-mono": "5.3.2",
         "@fontsource/ibm-plex-sans": "5.3.1",
-        "@fontsource/ibm-plex-sans-arabic": "5.3.1",
         "@google/genai": "3.9.0",
         "better-auth": "1.7.30",
         "drizzle-orm": "0.45.4",
@@ -1104,6 +1104,15 @@
         "node": "^18.18.0 || ^20.9.0 || >=21.1.0"
       }
     },
+    "node_modules/@fontsource/cairo": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/cairo/-/cairo-5.3.1.tgz",
+      "integrity": "sha512-cjV/QYOluvnLPCMma+gsMsHvNCnz++q9sEZrJlm0BMKT0JY+2MMr6AaaWOufVQxKxLQD4oXwvxEg/g2gGPilRg==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
     "node_modules/@fontsource/ibm-plex-mono": {
       "version": "5.3.2",
       "resolved": "https://registry.npmjs.org/@fontsource/ibm-plex-mono/-/ibm-plex-mono-5.3.2.tgz",
@@ -1122,15 +1131,6 @@
         "url": "https://github.com/sponsors/ayuhito"
       }
     },
-    "node_modules/@fontsource/ibm-plex-sans-arabic": {
-      "version": "5.3.1",
-      "resolved": "https://registry.npmjs.org/@fontsource/ibm-plex-sans-arabic/-/ibm-plex-sans-arabic-5.3.1.tgz",
-      "integrity": "sha512-MGCFBnmbHH3AAsJCVVQE6MteuXGHhTub4RiRkgWog/Gqso7U1tGVQfH7Y6QgxKaF5am/b3i4g1wMvA/OpKuafw==",
-      "license": "OFL-1.1",
-      "funding": {
-        "url": "https://github.com/sponsors/ayuhito"
-      }
-    },
     "node_modules/@formatjs/fast-memoize": {
       "version": "3.1.8",
       "resolved": "https://registry.npmjs.org/@formatjs/fast-memoize/-/fast-memoize-3.1.8.tgz",
diff --git a/projects/sanad/product/package.json b/projects/sanad/product/package.json
index 29c00e2..42faa08 100644
--- a/projects/sanad/product/package.json
+++ b/projects/sanad/product/package.json
@@ -19,9 +19,9 @@
   "dependencies": {
     "@electric-sql/pglite": "0.6.3",
     "@electric-sql/pglite-pgvector": "0.1.3",
+    "@fontsource/cairo": "5.3.1",
     "@fontsource/ibm-plex-mono": "5.3.2",
     "@fontsource/ibm-plex-sans": "5.3.1",
-    "@fontsource/ibm-plex-sans-arabic": "5.3.1",
     "@google/genai": "3.9.0",
     "better-auth": "1.7.30",
     "drizzle-orm": "0.45.4",
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index 2e8f16a..0126afd 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -1,9 +1,9 @@
 import '@fontsource/ibm-plex-sans/400.css';
 import '@fontsource/ibm-plex-sans/500.css';
 import '@fontsource/ibm-plex-sans/600.css';
-import '@fontsource/ibm-plex-sans-arabic/400.css';
-import '@fontsource/ibm-plex-sans-arabic/500.css';
-import '@fontsource/ibm-plex-sans-arabic/600.css';
+import '@fontsource/cairo/400.css';
+import '@fontsource/cairo/500.css';
+import '@fontsource/cairo/600.css';
 import '@fontsource/ibm-plex-mono/400.css';
 import '../globals.css';
 
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index cf8102c..38c5e57 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -34,7 +34,7 @@
   --color-info-soft: #e4edf7;
 
   /* Typography */
-  --font-sans: "IBM Plex Sans", "IBM Plex Sans Arabic", ui-sans-serif, system-ui, sans-serif;
+  --font-sans: "IBM Plex Sans", "Cairo", ui-sans-serif, system-ui, sans-serif;
   --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
 
   --text-xs: 0.8125rem;
````
