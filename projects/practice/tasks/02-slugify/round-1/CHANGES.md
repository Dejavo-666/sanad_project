# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5519aff`

## Files changed by this task so far

```
 projects/practice/product/slugify.mjs      | 19 +++++++++++++++++++
 projects/practice/product/slugify.test.mjs | 42 ++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 61 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/practice/product/slugify.mjs b/projects/practice/product/slugify.mjs
new file mode 100644
index 0000000..3a2a972
--- /dev/null
+++ b/projects/practice/product/slugify.mjs
@@ -0,0 +1,19 @@
+/**
+ * Convert a title or phrase into a URL-friendly slug.
+ *
+ * @param {string} text
+ * @returns {string}
+ */
+export function slugify(text) {
+  if (typeof text !== "string") {
+    const received = text === null ? "null" : typeof text;
+    throw new TypeError(`slugify expects a string, received ${received}`);
+  }
+
+  return text
+    .normalize("NFKD")
+    .replace(/\p{M}+/gu, "")
+    .toLowerCase()
+    .replace(/[^\p{L}\p{N}]+/gu, "-")
+    .replace(/^-+|-+$/g, "");
+}
diff --git a/projects/practice/product/slugify.test.mjs b/projects/practice/product/slugify.test.mjs
new file mode 100644
index 0000000..afc128e
--- /dev/null
+++ b/projects/practice/product/slugify.test.mjs
@@ -0,0 +1,42 @@
+import { describe, it } from "node:test";
+import assert from "node:assert/strict";
+import { slugify } from "./slugify.mjs";
+
+describe("slugify", () => {
+  it("converts a title with punctuation and mixed case", () => {
+    assert.equal(slugify("Hello, World!"), "hello-world");
+  });
+
+  it("strips diacritics and trims surrounding whitespace", () => {
+    assert.equal(slugify("  Crème  Brûlée  "), "creme-brulee");
+  });
+
+  it("collapses runs of hyphens and underscores into a single hyphen", () => {
+    assert.equal(slugify("A--B__C"), "a-b-c");
+  });
+
+  it("keeps digits alongside letters", () => {
+    assert.equal(slugify("2026 Plan"), "2026-plan");
+  });
+
+  it("preserves non-Latin letters such as Arabic", () => {
+    assert.equal(slugify("مرحبا بالعالم"), "مرحبا-بالعالم");
+  });
+
+  it("returns an empty string when input is empty or has no letters or numbers", () => {
+    assert.equal(slugify(""), "");
+    assert.equal(slugify("!!!"), "");
+    assert.equal(slugify("   "), "");
+    assert.equal(slugify("---"), "");
+  });
+
+  it("handles pre-decomposed combining marks", () => {
+    assert.equal(slugify("Cafe\u0301"), "cafe");
+  });
+
+  it("throws TypeError for non-string inputs", () => {
+    assert.throws(() => slugify(123), TypeError);
+    assert.throws(() => slugify(null), TypeError);
+    assert.throws(() => slugify(undefined), TypeError);
+  });
+});
````
