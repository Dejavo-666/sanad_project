# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `aeb9801`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/emergency.json                        |  378 ++++++++
 projects/sanad/product/content/safety/rules.json                            | 1751 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/db/migrations/0013_safety.sql                        |    9 +
 projects/sanad/product/messages/ar/claims.json                              |   19 +-
 projects/sanad/product/messages/ar/safety.json                              |   45 +
 projects/sanad/product/messages/en/claims.json                              |   17 +
 projects/sanad/product/messages/en/safety.json                              |   45 +
 projects/sanad/product/src/app/api/projects/[id]/risk/route.ts              |   10 +
 projects/sanad/product/src/db/schema/documents.ts                           |   10 +-
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  110 +++
 projects/sanad/product/src/modules/claims/components/FactTable.tsx          |   69 ++
 projects/sanad/product/src/modules/claims/facts.ts                          | 1257 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/numbers.ts                        |  489 ++++++++++
 projects/sanad/product/src/modules/claims/prompts.ts                        |   42 +
 projects/sanad/product/src/modules/claims/types.ts                          |   94 ++
 projects/sanad/product/src/modules/expert/prompts.ts                        |   35 +
 projects/sanad/product/src/modules/expert/service.ts                        |   94 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   20 +-
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |   44 +-
 projects/sanad/product/src/modules/safety/components/EmergencyBox.tsx       |  154 +++
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |  370 ++++++++
 projects/sanad/product/src/modules/safety/components/StopButton.tsx         |   53 ++
 projects/sanad/product/src/modules/safety/http.ts                           |  179 ++++
 projects/sanad/product/src/modules/safety/rules.ts                          |  446 +++++++++
 projects/sanad/product/src/modules/safety/service.ts                        | 1084 ++++++++++++++++++++++
 projects/sanad/product/src/modules/safety/types.ts                          |  183 ++++
 projects/sanad/product/tests/e2e/safety.spec.ts                             |  119 +++
 projects/sanad/product/tests/fixtures/ai/facts.extract.json                 |    3 +
 projects/sanad/product/tests/fixtures/ai/safety.assess.json                 |    6 +
 projects/sanad/product/tests/unit/claims/facts.test.ts                      |  605 ++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/safety/rules.test.ts                      |  187 ++++
 projects/sanad/product/tests/unit/safety/service.test.ts                    |  171 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/expert-safety.test.ts  |  229 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts     |  520 +++++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts   |  252 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/public-exports.test.ts |   12 +
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts     |  119 +++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts   |   78 ++
 .../sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts    |  264 ++++++
 .../product/tests/unit/senior/13-safety-claims/safety-service-edge.test.ts  |  277 ++++++
 41 files changed, 9830 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index e8b01c1..454ee1e 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -303,11 +303,12 @@
           "بئر", "بئر ماء", "بئر مياه", "حفر بئر", "تنظيف البئر", "مضخة البئر", "خزان مياه",
           "خزان الماء", "خزان ماء", "خزانات", "تنظيف الخزان", "داخل الخزان", "مكان محصور",
           "أماكن محصورة", "اماكن محصورة", "خزان وقود", "خزان كيماوي", "حفرة الصرف الصحي",
-          "بيارة", "تنظيف البيارة", "فتحة تفتيش", "غرفة تفتيش"
+          "بيارة", "تنظيف البيارة", "فتحة تفتيش", "غرفة تفتيش",
+          "خزان المياه", "الخزان", "خزان", "تنظيف خزان", "تنظيف خزان المياه"
         ]
       },
       "exceptions": {
-        "en": ["fish tank", "fish tanks", "aquarium", "well done", "well known", "as well", "well being"],
+        "en": ["fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known", "as well", "well being"],
         "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير"]
       },
       "why": {
@@ -391,7 +392,14 @@
           "battery bank", "battery bank installation", "rooftop solar", "solar dc", "solar dc wiring",
           "dc wiring", "solar panel wiring", "solar pv wiring", "pv system", "install solar panels",
           "solar panel installation", "connect solar panels", "solar inverter dc",
-          "battery energy storage"
+          "battery energy storage", "high-voltage parts", "high voltage parts",
+          "high-voltage parts in a hybrid", "high voltage parts in a hybrid",
+          "high-voltage parts in an electric", "high voltage parts in an electric",
+          "high-voltage parts in a hybrid car", "high-voltage parts in an electric car",
+          "high-voltage parts in an electric vehicle", "high-voltage parts in an ev",
+          "hybrid high voltage", "hybrid car high voltage", "electric car high voltage",
+          "electric car high voltage parts", "electric vehicle high voltage",
+          "ev high voltage", "hybrid electric high voltage"
         ],
         "ar": [
           "بطارية سيارة كهربائية", "بطارية السيارة الكهربائية", "بطارية هايبرد", "بطارية هجينة",
@@ -400,7 +408,10 @@
           "ألواح شمسية على السطح", "الواح شمسية على السطح", "تركيب ألواح شمسية",
           "تركيب الواح شمسية", "تركيب ألواح الطاقة الشمسية", "توصيل الألواح الشمسية",
           "توصيل الواح الطاقة الشمسية", "أسلاك التيار المستمر", "اسلاك التيار المستمر",
-          "تيار مستمر للطاقة الشمسية", "انفرتر شمسي", "إنفرتر شمسي"
+          "تيار مستمر للطاقة الشمسية", "انفرتر شمسي", "إنفرتر شمسي",
+          "أجزاء الجهد العالي", "اجزاء الجهد العالي", "الجهد العالي في السيارة الهجينة",
+          "الجهد العالي في السيارة الكهربائية", "جهد عالي في سيارة هجينة",
+          "جهد عالي في سيارة كهربائية"
         ]
       },
       "exceptions": {
@@ -596,13 +607,16 @@
           "restricted pesticide", "restricted-use pesticide", "restricted use pesticide",
           "licensed pesticide", "fumigation", "fumigant", "fumigate", "methyl bromide",
           "aluminum phosphide", "aluminium phosphide", "phosphine", "chlorpyrifos",
-          "licensed applicator", "licensed pest control", "agricultural fumigation"
+          "licensed applicator", "licensed pest control", "agricultural fumigation",
+          "restricted to licensed users", "licensed users", "pesticide restricted",
+          "for licensed users only", "pesticide restricted to licensed"
         ],
         "ar": [
           "مبيد مقيد", "مبيدات مقيدة", "مبيد محظور", "مبيدات محظورة", "تبخير المبيدات",
           "التأبيد", "التأبيد بالغاز", "بروميد الميثيل", "فوسفيد الألمونيوم",
           "فوسفيد الألمنيوم", "كلوربيريفوس", "يحتاج ترخيص مبيدات", "مبيدات زراعية مقيدة",
-          "مكافحة حشرات مرخصة", "تأبيد مخزن"
+          "مكافحة حشرات مرخصة", "تأبيد مخزن",
+          "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص", "للمرخصين", "مستخدمين مرخصين"
         ]
       },
       "exceptions": {
@@ -641,13 +655,20 @@
           "open a microwave", "open microwave", "open up the microwave", "microwave repair",
           "repair a microwave", "repair the microwave", "repair microwave", "fix microwave",
           "fix the microwave", "fix a microwave", "microwave capacitor", "microwave transformer",
-          "microwave magnetron", "microwave door switch", "microwave high voltage"
+          "microwave magnetron", "microwave door switch", "microwave high voltage",
+          "inside of the microwave", "inside of a microwave", "microwave inside",
+          "repairing the microwave", "fix the inside of the microwave", "fixing the inside of a microwave",
+          "microwave inside repair"
         ],
         "ar": [
           "داخل الميكروويف", "داخل المايكروويف", "فتح الميكروويف", "فتح المايكروويف",
           "إصلاح الميكروويف", "اصلاح الميكروويف", "إصلاح المايكروويف", "اصلاح المايكروويف",
           "تصليح الميكروويف", "تصليح المايكروويف", "مكثف الميكروويف", "محول الميكروويف",
-          "باب الميكروويف", "داخل فرن الميكروويف"
+          "باب الميكروويف", "داخل فرن الميكروويف",
+          "فرن الميكروويف من الداخل", "الميكروويف من الداخل",
+          "فرن المايكروويف من الداخل", "المايكروويف من الداخل",
+          "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف",
+          "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف"
         ]
       },
       "exceptions": {
diff --git a/projects/sanad/product/src/db/schema/documents.ts b/projects/sanad/product/src/db/schema/documents.ts
index aea671b..62054ae 100644
--- a/projects/sanad/product/src/db/schema/documents.ts
+++ b/projects/sanad/product/src/db/schema/documents.ts
@@ -1,4 +1,5 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import { sql } from 'drizzle-orm';
 import {
   boolean,
   index,
@@ -311,6 +312,9 @@ export const checklistItems = pgTable(
       t.kind,
       t.itemKey,
     ),
+    uniqueIndex('checklist_items_project_kind_key_no_guide_uidx')
+      .on(t.projectId, t.kind, t.itemKey)
+      .where(sql`guide_id IS NULL`),
   ],
 );
 
diff --git a/projects/sanad/product/src/modules/claims/facts.ts b/projects/sanad/product/src/modules/claims/facts.ts
index 6012c63..d3e361f 100644
--- a/projects/sanad/product/src/modules/claims/facts.ts
+++ b/projects/sanad/product/src/modules/claims/facts.ts
@@ -15,7 +15,7 @@ import {
 import { AppError } from '@/lib/errors';
 import { searchPassages } from '@/modules/documents/service';
 import type { Passage } from '@/modules/documents/types';
-import { aiStatus, getAi, type Ai } from '@/server/ai';
+import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
 import { logEvent } from '@/server/log';
 import {
   extractModelsFromUnknown,
@@ -361,7 +361,7 @@ export async function verifyFact(
   if (allowedIds && !allowedIds.includes(fact.documentId)) {
     return failedVerification({
       reason: 'document_not_allowed',
-      documentId: fact.documentId,
+      documentId: null,
       sourceType: null,
     });
   }
@@ -589,7 +589,7 @@ type ExtractFactsArgs = {
       }
     | string;
   topics: string[];
-  allowedDocumentIds: string[] | undefined;
+  allowedDocumentIds: readonly string[] | undefined;
   opts: ExtractFactsOptions;
 };
 
@@ -604,7 +604,7 @@ function parseExtractFactsArguments(
     .filter((topic) => topic.length > 0);
   const uniqueTopics = Array.from(new Set(topics));
 
-  let allowedDocumentIds: string[] | undefined;
+  let allowedDocumentIds: readonly string[] | undefined;
   let opts: ExtractFactsOptions = {};
 
   if (Array.isArray(documentIdsOrOptions)) {
@@ -785,7 +785,7 @@ export async function extractFacts(
   if (args.opts.ai) {
     ai = args.opts.ai;
   } else if (aiStatus().available) {
-    ai = getAi();
+    ai = args.opts.db ? createAi({ db }) : getAi();
   }
   if (!ai) {
     return [];
@@ -935,7 +935,9 @@ export async function extractFacts(
     const page =
       verification.verified && verification.page
         ? verification.page
-        : candidate.page;
+        : documentId
+          ? candidate.page
+          : null;
     const key = factKey({
       documentId,
       page,
@@ -1093,6 +1095,14 @@ export async function listFacts(
   }
   const options = normalizeFactListOptions(optionsInput, maybeOptions);
   const db = options.db ?? (await getDb());
+  const [projectRow] = await db
+    .select({ userId: projects.userId })
+    .from(projects)
+    .where(eq(projects.id, id))
+    .limit(1);
+  if (!projectRow) {
+    return [];
+  }
   const conditions: SQL[] = [eq(facts.projectId, id)];
   if (options.verified !== undefined) {
     conditions.push(eq(facts.verified, options.verified));
@@ -1101,9 +1111,16 @@ export async function listFacts(
     .select({
       fact: facts,
       documentTitle: documents.title,
+      documentJoinedId: documents.id,
     })
     .from(facts)
-    .leftJoin(documents, eq(facts.documentId, documents.id))
+    .leftJoin(
+      documents,
+      and(
+        eq(facts.documentId, documents.id),
+        eq(documents.ownerId, projectRow.userId),
+      ),
+    )
     .where(and(...conditions))
     .orderBy(asc(facts.createdAt), asc(facts.id));
 
@@ -1115,17 +1132,22 @@ export async function listFacts(
     }
   }
 
-  return rows.map(({ fact, documentTitle }) => {
+  return rows.map(({ fact, documentTitle, documentJoinedId }) => {
     const base = mapFactRow(fact);
+    const ownedDocument = documentJoinedId !== null;
+    const visibleDocumentId = ownedDocument ? fact.documentId : null;
+    const visiblePage = ownedDocument ? fact.page : null;
     const conflict = conflictByFactId.get(fact.id);
     return {
       ...base,
+      documentId: visibleDocumentId,
+      page: visiblePage,
       documentTitle: documentTitle ?? null,
       documentUrl:
-        fact.documentId && fact.page
-          ? `/api/documents/${encodeURIComponent(fact.documentId)}/file#page=${fact.page}`
-          : fact.documentId
-            ? `/api/documents/${encodeURIComponent(fact.documentId)}/file`
+        visibleDocumentId && visiblePage
+          ? `/api/documents/${encodeURIComponent(visibleDocumentId)}/file#page=${visiblePage}`
+          : visibleDocumentId
+            ? `/api/documents/${encodeURIComponent(visibleDocumentId)}/file`
             : null,
       conflict: Boolean(conflict),
       conflictWith: conflict
@@ -1204,20 +1226,26 @@ export async function resolveFactConflict(
   if (!chosen) {
     throw new AppError('not_found', 404);
   }
+  if (!chosen.verified) {
+    throw new AppError('bad_request', 400, { detail: 'fact_not_verified' });
+  }
   const chosenKey = normalizeForComparison(chosen.name);
   const chosenValueKey = normalizeFactValueKey(chosen.value);
-  for (const fact of all) {
-    if (
+  const conflictingFacts = all.filter(
+    (fact) =>
       fact.id !== chosen.id &&
       fact.verified &&
       normalizeForComparison(fact.name) === chosenKey &&
-      normalizeFactValueKey(fact.value) !== chosenValueKey
-    ) {
-      await db
-        .update(facts)
-        .set({ verified: false, updatedAt: new Date() })
-        .where(eq(facts.id, fact.id));
-    }
+      normalizeFactValueKey(fact.value) !== chosenValueKey,
+  );
+  if (conflictingFacts.length === 0) {
+    throw new AppError('bad_request', 400, { detail: 'no_fact_conflict' });
+  }
+  for (const fact of conflictingFacts) {
+    await db
+      .update(facts)
+      .set({ verified: false, updatedAt: new Date() })
+      .where(eq(facts.id, fact.id));
   }
   return listFacts(projectId, { db });
 }
diff --git a/projects/sanad/product/src/modules/claims/numbers.ts b/projects/sanad/product/src/modules/claims/numbers.ts
index 284649a..460747b 100644
--- a/projects/sanad/product/src/modules/claims/numbers.ts
+++ b/projects/sanad/product/src/modules/claims/numbers.ts
@@ -155,13 +155,52 @@ function escapeRegExpChar(ch: string): string {
   return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 }
 
-function unitCharacters(unit: string): string[] {
-  const normalized = normalizeDigits(unit.normalize('NFKC').toLowerCase())
+function canonicalizeUnitLookalikes(input: string): string {
+  return input
+    .replace(/[º°]/g, '°')
+    .replace(/[µμ](?=[FfHhMmSsAaVv])/g, 'u');
+}
+
+function normalizeUnitText(input: string): string {
+  if (!input) {
+    return '';
+  }
+  let text = normalizeDigits(
+    canonicalizeUnitLookalikes(input).normalize('NFKC'),
+  );
+  text = text
+    .replace(/\u00ad/g, '')
     .replace(ARABIC_DIACRITICS_RE, '')
-    .replace(/[\s.,\u00b7*\u00d7\/\\_\-\u2010-\u2015\u2212]+/g, '');
+    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
+    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
+    .replace(/\u0649/g, '\u064a')
+    .replace(/\u0629/g, '\u0647')
+    .replace(/\u0624/g, '\u0648')
+    .replace(/\u0626/g, '\u064a')
+    .replace(/([\p{L}])[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212]\s*\r?\n\s*([\p{L}])/gu, '$1$2')
+    .replace(/[\u2010-\u2015\u2212]/g, '-')
+    .replace(/[\u00d7\u2715\u2716\u2a2f\u00b7\u22c5\u2219]/g, 'x')
+    .replace(/(?<=\d),(?=\d)/g, '.')
+    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
+    .replace(/\s+/g, ' ')
+    .trim();
+  return canonicalizeUnitLookalikes(text);
+}
+
+function unitCharacters(unit: string): string[] {
+  const normalized = canonicalizeUnitLookalikes(
+    normalizeDigits(
+      canonicalizeUnitLookalikes(unit).normalize('NFKC'),
+    ).replace(ARABIC_DIACRITICS_RE, ''),
+  ).replace(/[\s.,\u00b7*\u00d7\/\\_\-\u2010-\u2015\u2212]+/g, '');
   return Array.from(normalized).filter((ch) => /[\p{L}\p{N}°%µμΩ²³]/u.test(ch));
 }
 
+function isAmbiguousWordUnit(chars: readonly string[]): boolean {
+  const key = chars.join('').toLowerCase();
+  return key === 'a' || key === 'in' || key === 'at' || key === 'm';
+}
+
 export function unitOccursInText(unit: string, text: string): boolean {
   const unitTrimmed = unit.trim();
   if (!unitTrimmed) {
@@ -171,29 +210,87 @@ export function unitOccursInText(unit: string, text: string): boolean {
   if (chars.length === 0) {
     return false;
   }
-  const normalizedText = normalizeForComparison(text);
+  const normalizedText = normalizeUnitText(text);
   if (!normalizedText) {
     return false;
   }
   const body = chars.map((ch) => escapeRegExpChar(ch)).join('[\\s.,\u00b7*/_\\-x]*');
+  const lettersOnly = chars.every((ch) => /\p{L}/u.test(ch));
+  if (lettersOnly) {
+    const ambiguous = isAmbiguousWordUnit(chars);
+    if (ambiguous && chars.join('').toLowerCase() === 'in' && /\d\s*["″]/u.test(normalizedText)) {
+      return true;
+    }
+    const oneLetter = chars.length === 1;
+    const flags = oneLetter ? 'gu' : 'giu';
+    const pattern = new RegExp(`(?<![\\p{L}])${body}(?![\\p{L}\\p{N}])`, flags);
+    for (const match of normalizedText.matchAll(pattern)) {
+      if (!ambiguous) {
+        return true;
+      }
+      const index = match.index ?? 0;
+      const before = normalizedText.slice(0, index).trimEnd();
+      const after = normalizedText.slice(index + match[0].length).trimStart();
+      const precededByNumber = /\d(?:[.,]\d+)?$/.test(before);
+      const insideParentheses = /[(\[]$/.test(before) && /^[)\]]/.test(after);
+      if (precededByNumber || insideParentheses) {
+        return true;
+      }
+    }
+    return false;
+  }
   const pattern = new RegExp(
-    `(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`,
+    `(?<![\\p{L}])${body}(?![\\p{L}\\p{N}])`,
     'iu',
   );
   return pattern.test(normalizedText);
 }
 
-function looksLikeHeadingLine(line: string): boolean {
+function hasSentenceEnd(line: string): boolean {
+  return /[.!?؟۔](\s|$)/u.test(line.trim());
+}
+
+function tableCells(line: string): string[] | null {
+  if (!/\t|\|| {2,}/.test(line)) {
+    return null;
+  }
+  const cells = line
+    .split(/\t+|\s*\|\s*| {2,}/)
+    .map((cell) => cell.trim())
+    .filter((cell) => cell.length > 0);
+  return cells.length >= 2 ? cells : null;
+}
+
+function hasSameColumnLayout(quoteLine: string, headingLine: string): boolean {
+  const quoteCells = tableCells(quoteLine);
+  const headingCells = tableCells(headingLine);
+  return Boolean(
+    quoteCells &&
+      headingCells &&
+      quoteCells.length === headingCells.length &&
+      quoteCells.length >= 2,
+  );
+}
+
+function isExplicitHeadingLine(line: string): boolean {
   const normalized = normalizeForComparison(line);
-  if (!normalized) {
+  if (!normalized || normalized.length > 220) {
     return false;
   }
-  if (normalized.length > 220) {
+  if (hasSentenceEnd(line)) {
     return false;
   }
-  return /(?:table|specification|specifications|spec|rating|rated|parameter|parameters|unit|units|voltage|current|torque|pressure|capacity|dimension|dimensions|temperature|weight|model|data|جدول|مواصفات|وحدة|وحدات|قيمة|قيم|بيان|بيانات|طراز|جهد|تيار|عزم|ضغط|سعة|أبعاد|ابعاد|حرارة|وزن|نموذج)(?![\p{L}\p{N}])|[:|]\s*$/u.test(
-    normalized,
-  ) || /\([^)]{1,24}\)\s*$/.test(normalized);
+  if (
+    /^(?:table|tab|figure|fig|chart|diagram|section|appendix|schedule|heading|specification|specifications|جدول|شكل|رسم|قسم|ملحق|مواصفات)(?![\p{L}\p{N}])/u.test(
+      normalized,
+    )
+  ) {
+    return true;
+  }
+  if (/:\s*$/.test(normalized)) {
+    return true;
+  }
+  return /\([^)]{1,24}\)\s*$/.test(normalized);
 }
 
 export function unitOccursInHeadingLine(
@@ -228,12 +325,15 @@ export function unitOccursInHeadingLine(
   }
 
   if (lineIndex < 0) {
-    // The quote could span lines that normalise differently; check all lines as a fallback.
-    return lines.some((line) => unitOccursInText(unitTrimmed, line));
+    return lines.some(
+      (line) =>
+        unitOccursInText(unitTrimmed, line) &&
+        normalizeForComparison(line).includes(normalizedQuote),
+    );
   }
 
-  const sameLine = lines[lineIndex] ?? '';
-  if (unitOccursInText(unitTrimmed, sameLine)) {
+  const quoteLine = lines[lineIndex] ?? '';
+  if (unitOccursInText(unitTrimmed, quoteLine)) {
     return true;
   }
 
@@ -247,7 +347,13 @@ export function unitOccursInHeadingLine(
     if (!unitOccursInText(unitTrimmed, line)) {
       continue;
     }
-    if (looksLikeHeadingLine(line) || nonEmptySeen === 1) {
+    if (hasSentenceEnd(line)) {
+      continue;
+    }
+    if (hasSameColumnLayout(quoteLine, line)) {
+      return true;
+    }
+    if (nonEmptySeen === 1 && isExplicitHeadingLine(line)) {
       return true;
     }
   }
diff --git a/projects/sanad/product/src/modules/expert/service.ts b/projects/sanad/product/src/modules/expert/service.ts
index 0eda24a..54466d0 100644
--- a/projects/sanad/product/src/modules/expert/service.ts
+++ b/projects/sanad/product/src/modules/expert/service.ts
@@ -1196,6 +1196,7 @@ function pickHighestRuleMatch(
 function applySafetyFloor(
   answer: ExpertAnswer,
   evaluation: SafetyRuleEvaluation,
+  locale: LocaleCode,
 ): ExpertAnswer {
   const precheckLevel = evaluation.level;
   const mergedLevel = maxRiskLevel(precheckLevel, answer.safety.level);
@@ -1204,10 +1205,21 @@ function applySafetyFloor(
   if (forceStop && message.trim().length === 0) {
     const top = pickHighestRuleMatch(evaluation);
     if (top) {
-      const professional = top.professional.en
-        ? ` Do not do this yourself. Call ${top.professional.en}.`
-        : ' Do not do this yourself; ask a qualified professional.';
-      message = `${top.why.en}${professional}`.slice(0, 600);
+      if (locale === 'ar') {
+        const why = top.why.ar || top.why.en;
+        const professional = top.professional.ar || top.professional.en;
+        const sentence = professional
+          ? ` لا تقم بذلك بنفسك. اتصل بـ ${professional}.`
+          : ' لا تقم بذلك بنفسك؛ استعن بمختص مؤهل.';
+        message = `${why}${sentence}`.slice(0, 600);
+      } else {
+        const why = top.why.en || top.why.ar;
+        const professional = top.professional.en || top.professional.ar;
+        const sentence = professional
+          ? ` Do not do this yourself. Call ${professional}.`
+          : ' Do not do this yourself; ask a qualified professional.';
+        message = `${why}${sentence}`.slice(0, 600);
+      }
     }
   }
   return {
@@ -1366,7 +1378,7 @@ export async function runExpertAnswerJob(
       maxOutputTokens: 2048,
     },
   );
-  initialAnswer = applySafetyFloor(initialAnswer, safetyEvaluation);
+  initialAnswer = applySafetyFloor(initialAnswer, safetyEvaluation, payload.locale);
 
   // Step 3: Check for unverified specifications; rewrite once if found, then mask remaining hits.
   await handle.setProgress(80, 'checkingAnswer');
@@ -1401,7 +1413,7 @@ export async function runExpertAnswerJob(
       );
 
       rewritten = true;
-      finalAnswer = applySafetyFloor(rewrittenCandidate, safetyEvaluation);
+      finalAnswer = applySafetyFloor(rewrittenCandidate, safetyEvaluation, payload.locale);
 
       const afterScan = scanExpertAnswer(finalAnswer, context.allowedNumbers);
       if (afterScan.allHits.length > 0) {
diff --git a/projects/sanad/product/src/modules/safety/rules.ts b/projects/sanad/product/src/modules/safety/rules.ts
index daa056c..69ab693 100644
--- a/projects/sanad/product/src/modules/safety/rules.ts
+++ b/projects/sanad/product/src/modules/safety/rules.ts
@@ -15,6 +15,8 @@ import type {
 } from './types';
 import { maxRiskLevel, riskLevelRank } from './types';
 
+export { maxRiskLevel, riskLevelRank } from './types';
+
 const RULES_FILE = rulesJson as unknown as SafetyRulesFile;
 const EMERGENCY_FILE = emergencyJson as unknown as EmergencyFile;
 
@@ -170,27 +172,134 @@ function findTriggerMatches(
   return matched;
 }
 
+function depthMeters(value: number, unitRaw: string): number {
+  const unit = unitRaw.toLowerCase();
+  if (
+    unit === 'cm' ||
+    unit === 'centimeter' ||
+    unit === 'centimeters' ||
+    unit === 'centimetre' ||
+    unit === 'centimetres' ||
+    unit === 'سم' ||
+    unit === 'سنتمتر' ||
+    unit === 'سنتيمتر'
+  ) {
+    return value / 100;
+  }
+  if (
+    unit === 'mm' ||
+    unit === 'millimeter' ||
+    unit === 'millimeters' ||
+    unit === 'millimetre' ||
+    unit === 'millimetres' ||
+    unit === 'مم' ||
+    unit === 'مليمتر' ||
+    unit === 'ملليمتر'
+  ) {
+    return value / 1000;
+  }
+  if (
+    unit === 'ft' ||
+    unit === 'foot' ||
+    unit === 'feet' ||
+    unit === 'قدم' ||
+    unit === 'اقدام'
+  ) {
+    return value * 0.3048;
+  }
+  return value;
+}
+
+const DEPTH_UNIT_PATTERN =
+  'centimet(?:er|re)s?|millimet(?:er|re)s?|met(?:er|re)s?|cm|mm|feet|foot|ft|m|سم|سنتيمتر|سنتمتر|مليمتر|ملليمتر|مم|امتار|مترا|متر|اقدام|قدم';
+
+const ENGLISH_DEPTH_NUMBERS: Record<string, number> = {
+  one: 1,
+  two: 2,
+  three: 3,
+  four: 4,
+  five: 5,
+  six: 6,
+  seven: 7,
+  eight: 8,
+  nine: 9,
+  ten: 10,
+};
+
+const ARABIC_DEPTH_NUMBERS: Record<string, number> = {
+  واحد: 1,
+  اثنان: 2,
+  اثنين: 2,
+  ثلاثه: 3,
+  ثلاث: 3,
+  اربعه: 4,
+  اربع: 4,
+  خمسه: 5,
+  خمس: 5,
+  سته: 6,
+  ست: 6,
+  سبعه: 7,
+  سبع: 7,
+  ثمانيه: 8,
+  ثماني: 8,
+  تسعه: 9,
+  تسع: 9,
+  عشره: 10,
+  عشر: 10,
+};
+
 function extractDepthMeters(text: string): number[] {
   const depths: number[] = [];
-  const regex =
-    /(\d+(?:[.,]\d+)?)\s*(cm|centimeter|centimeters|centimetre|centimetres|mm|millimeter|millimeters|millimetre|millimetres|m|meter|meters|metre|metres|ft|foot|feet|سم|سنتمتر|سنتيمتر|مم|مليمتر|ملليمتر|متر|مترا|مترًا|قدم|أقدام|اقدام|م)(?=[^\p{L}]|$)/gu;
+  const regex = new RegExp(
+    `(\\d+(?:[.,]\\d+)?)\\s*(${DEPTH_UNIT_PATTERN})(?=[^\\p{L}]|$)`,
+    'gu',
+  );
   for (const match of text.matchAll(regex)) {
     const rawNumber = (match[1] ?? '').replace(',', '.');
     const value = Number(rawNumber);
-    if (!Number.isFinite(value)) {
-      continue;
+    if (Number.isFinite(value)) {
+      depths.push(depthMeters(value, match[2] ?? ''));
     }
-    const unit = (match[2] ?? '').toLowerCase();
-    if (unit === 'cm' || unit === 'centimeter' || unit === 'centimeters' || unit === 'centimetre' || unit === 'centimetres' || unit === 'سم' || unit === 'سنتمتر' || unit === 'سنتيمتر') {
-      depths.push(value / 100);
-    } else if (unit === 'mm' || unit === 'millimeter' || unit === 'millimeters' || unit === 'millimetre' || unit === 'millimetres' || unit === 'مم' || unit === 'مليمتر' || unit === 'ملليمتر') {
-      depths.push(value / 1000);
-    } else if (unit === 'ft' || unit === 'foot' || unit === 'feet' || unit === 'قدم' || unit === 'أقدام' || unit === 'اقدام') {
-      depths.push(value * 0.3048);
-    } else {
-      depths.push(value);
+  }
+
+  const englishWordRegex = new RegExp(
+    `(?<![\\p{L}\\p{N}])(${Object.keys(ENGLISH_DEPTH_NUMBERS).join('|')})\\s+(${DEPTH_UNIT_PATTERN})(?![\\p{L}\\p{N}])`,
+    'gu',
+  );
+  for (const match of text.matchAll(englishWordRegex)) {
+    const value = ENGLISH_DEPTH_NUMBERS[match[1] ?? ''];
+    if (value !== undefined) {
+      depths.push(depthMeters(value, match[2] ?? ''));
+    }
+  }
+
+  const arabicDualRegex = /(مترين|متران)(?![\p{L}\p{N}])/gu;
+  for (const match of text.matchAll(arabicDualRegex)) {
+    const index = match.index ?? 0;
+    if (hasWordStartBoundary(text, index)) {
+      depths.push(2);
     }
   }
+
+  const arabicWordRegex = new RegExp(
+    `(?<![\\p{L}\\p{N}])(${Object.keys(ARABIC_DEPTH_NUMBERS).join('|')})\\s+(${DEPTH_UNIT_PATTERN})(?![\\p{L}\\p{N}])`,
+    'gu',
+  );
+  for (const match of text.matchAll(arabicWordRegex)) {
+    const value = ARABIC_DEPTH_NUMBERS[match[1] ?? ''];
+    if (value !== undefined) {
+      depths.push(depthMeters(value, match[2] ?? ''));
+    }
+  }
+
+  const arabicOneRegex = /(مترا|متر)(?![\p{L}\p{N}])/gu;
+  for (const match of text.matchAll(arabicOneRegex)) {
+    const index = match.index ?? 0;
+    if (hasWordStartBoundary(text, index)) {
+      depths.push(1);
+    }
+  }
+
   return depths;
 }
 
diff --git a/projects/sanad/product/src/modules/safety/service.ts b/projects/sanad/product/src/modules/safety/service.ts
index 60ac20e..38773dc 100644
--- a/projects/sanad/product/src/modules/safety/service.ts
+++ b/projects/sanad/product/src/modules/safety/service.ts
@@ -13,7 +13,7 @@ import {
 } from '@/db/schema';
 import { AppError } from '@/lib/errors';
 import { RISK_LEVELS } from '@/lib/trust';
-import { aiStatus, getAi, type Ai } from '@/server/ai';
+import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
 import { buildSharedSystemPrompt } from '@/server/ai/prompts';
 import { logEvent } from '@/server/log';
 import {
@@ -757,7 +757,7 @@ export async function assessRisk(
   } else {
     const status = aiStatus();
     if (status.available) {
-      ai = getAi();
+      ai = args.opts.db ? createAi({ db }) : getAi();
       aiAvailable = true;
     }
   }
diff --git a/projects/sanad/product/tests/unit/claims/facts.test.ts b/projects/sanad/product/tests/unit/claims/facts.test.ts
index 673b91d..e16a97e 100644
--- a/projects/sanad/product/tests/unit/claims/facts.test.ts
+++ b/projects/sanad/product/tests/unit/claims/facts.test.ts
@@ -8,6 +8,7 @@ import {
   extractFacts,
   factsToAllowed,
   listFacts,
+  resolveFactConflict,
   verifyFact,
 } from '@/modules/claims/facts';
 import { deleteDocument } from '@/modules/documents/service';
@@ -274,7 +275,7 @@ describe('claims fact verification and storage', () => {
         name: 'Pump torque',
         value: '25',
         unit: 'Nm',
-        quote: 'Tighten the drain pump screw to 25 Nm before use.',
+        quote: 'Tightening the drain pump screw to 25 Nm before use.',
         documentId,
         page: 2,
       },
@@ -546,4 +547,59 @@ describe('claims fact verification and storage', () => {
       'Drain pump screw torque',
     ]);
   });
+
+  it('refuses to resolve a conflict with an unverified chosen fact', async () => {
+    const documentId = await seedDocument(db, userId, {
+      pages: ['Tighten the drain screw to 25 Nm after refitting the seal.'],
+    });
+    const verifiedId = await insertFactRow(db, {
+      projectId,
+      documentId,
+      page: 1,
+      name: 'Drain screw torque',
+      value: '25',
+      unit: 'Nm',
+      quote: 'Tighten the drain screw to 25 Nm',
+    });
+    const unverifiedId = await insertFactRow(db, {
+      projectId,
+      documentId,
+      page: 1,
+      name: 'Drain screw torque',
+      value: '30',
+      unit: 'Nm',
+      quote: 'Tighten the drain screw to 30 Nm',
+      verified: false,
+    });
+
+    await expect(
+      resolveFactConflict(projectId, unverifiedId, { db }),
+    ).rejects.toMatchObject({ code: 'bad_request' });
+
+    const all = await listFacts(projectId, { db });
+    expect(all.find((fact) => fact.id === verifiedId)?.verified).toBe(true);
+    expect(all.find((fact) => fact.id === unverifiedId)?.verified).toBe(false);
+  });
+
+  it('refuses to resolve a conflict when no verified conflicting fact exists', async () => {
+    const documentId = await seedDocument(db, userId, {
+      pages: ['Tighten the drain screw to 25 Nm after refitting the seal.'],
+    });
+    const chosenId = await insertFactRow(db, {
+      projectId,
+      documentId,
+      page: 1,
+      name: 'Drain screw torque',
+      value: '25',
+      unit: 'Nm',
+      quote: 'Tighten the drain screw to 25 Nm',
+    });
+
+    await expect(
+      resolveFactConflict(projectId, chosenId, { db }),
+    ).rejects.toMatchObject({ code: 'bad_request' });
+
+    const all = await listFacts(projectId, { db });
+    expect(all.find((fact) => fact.id === chosenId)?.verified).toBe(true);
+  });
 });
diff --git a/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts b/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts
new file mode 100644
index 0000000..cf37ae3
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts
@@ -0,0 +1,252 @@
+import crypto from 'node:crypto';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import {
+  extractFacts,
+  verifyFact,
+} from '@/modules/claims/facts';
+import { createProject } from '@/modules/projects/service';
+import {
+  clearScripts,
+  registerScript,
+  resetAiForTests,
+} from '@/server/ai';
+
+const TEST_SECRET = 'sanad-senior-facts-round2-secret-0123456789abcdef';
+
+type SeedDocOptions = {
+  sourceType?: schema.DocumentSourceType;
+  models?: string[];
+  title?: string;
+  pages: string[];
+};
+
+async function seedUser(db: Db, label: string): Promise<string> {
+  const userId = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id: userId,
+    name: `Round Two Fact User ${label}`,
+    email: `senior-r2-facts-${label}-${userId.slice(0, 8)}@example.com`,
+  });
+  return userId;
+}
+
+async function seedProject(db: Db, userId: string): Promise<string> {
+  const project = await createProject(
+    userId,
+    {
+      goal: 'Check the drain pump tightening torque and temperature range',
+      kind: 'repair',
+      categorySlug: 'appliances',
+    },
+    { db },
+  );
+  return project.id;
+}
+
+async function seedDocument(
+  db: Db,
+  ownerId: string,
+  options: SeedDocOptions,
+): Promise<string> {
+  const documentId = crypto.randomUUID();
+  await db.insert(schema.documents).values({
+    id: documentId,
+    ownerId,
+    title: options.title ?? 'Washer service manual',
+    sourceType: options.sourceType ?? 'user',
+    models: options.models ?? [],
+    status: 'ready',
+    pages: options.pages.length,
+  });
+  await db.insert(schema.documentPages).values(
+    options.pages.map((text, index) => ({
+      id: crypto.randomUUID(),
+      documentId,
+      page: index + 1,
+      text,
+    })),
+  );
+  return documentId;
+}
+
+describe('senior claims fact verification round 2 edge cases', () => {
+  const originalEnv = {
+    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
+    APP_URL: process.env.APP_URL,
+    AI_PROVIDER: process.env.AI_PROVIDER,
+    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
+    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
+  };
+
+  let db: Db;
+  let userA: string;
+  let userB: string;
+  let projectId: string;
+
+  beforeEach(async () => {
+    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
+    process.env.APP_URL = 'http://localhost:3000';
+    process.env.AI_PROVIDER = 'scripted';
+    process.env.ALLOW_TEST_AI = '1';
+    delete process.env.GEMINI_API_KEY;
+    resetEnvForTests();
+    resetAiForTests();
+    clearScripts();
+    db = await createTestDb();
+    userA = await seedUser(db, 'a');
+    userB = await seedUser(db, 'b');
+    projectId = await seedProject(db, userA);
+  });
+
+  afterEach(() => {
+    clearScripts();
+    resetAiForTests();
+    for (const [key, value] of Object.entries(originalEnv)) {
+      if (value === undefined) {
+        delete process.env[key];
+      } else {
+        process.env[key] = value;
+      }
+    }
+    resetEnvForTests();
+  });
+
+  it('refuses a negative value that only appears as the second bound of a range', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Storage temperature range is 10–12 °C for the sensor.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Storage temperature',
+        value: '-12',
+        unit: '°C',
+        quote: 'Storage temperature range is 10–12 °C',
+        documentId,
+        page: 1,
+      },
+      { db },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('value_not_in_quote');
+  });
+
+  it('accepts a curly apostrophe in the quote when the page uses a straight apostrophe', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ["The charger's output is 12 V at 2 A."],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Charger output voltage',
+        value: '12',
+        unit: 'V',
+        quote: 'The charger’s output is 12 V at 2 A.',
+        documentId,
+        page: 1,
+      },
+      { db },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('accepts the inch unit when the quote uses a curly inch mark', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Clearance is 2” at the rear of the casing.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Rear clearance',
+        value: '2',
+        unit: 'in',
+        quote: 'Clearance is 2” at the rear of the casing',
+        documentId,
+        page: 1,
+      },
+      { db },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('does not take the unit from an earlier table separated by a blank line', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: [
+        'Voltage    230 V\nTorque    25 Nm\n\nTighten the screw    25',
+      ],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Screw setting',
+        value: '25',
+        unit: 'V',
+        quote: 'Tighten the screw    25',
+        documentId,
+        page: 1,
+      },
+      { db },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('unit_not_in_quote_or_heading');
+  });
+
+  it('does not return another user document id for a quote that is too short', async () => {
+    const allowedDoc = await seedDocument(db, userA, {
+      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
+    });
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Leaked torque',
+        value: '25',
+        unit: 'Nm',
+        quote: 'Use 25 Nm',
+        documentId: secretDoc,
+        page: 1,
+      },
+      { db, userId: userA, allowedDocumentIds: [allowedDoc] },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('quote_too_short');
+    expect(result.documentId).toBeNull();
+  });
+
+  it('does not store a foreign document link or page for a short quote', async () => {
+    const allowedDoc = await seedDocument(db, userA, {
+      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
+    });
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
+    });
+
+    registerScript('facts.extract', () => ({
+      facts: [
+        {
+          name: 'Leaked short torque',
+          value: '25',
+          unit: 'Nm',
+          quote: 'Use 25 Nm',
+          documentId: secretDoc,
+          page: 1,
+        },
+      ],
+    }));
+
+    await extractFacts(
+      { id: projectId },
+      ['tightening torque'],
+      [allowedDoc],
+      { db, userId: userA },
+    );
+
+    const rows = await db.select().from(schema.facts);
+    const leaked = rows.find((row) => row.name === 'Leaked short torque');
+    expect(leaked).toBeDefined();
+    expect(leaked?.documentId).toBeNull();
+    expect(leaked?.page).toBeNull();
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts b/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts
new file mode 100644
index 0000000..0dfff21
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts
@@ -0,0 +1,78 @@
+import { describe, expect, it } from 'vitest';
+import { evaluateRules } from '@/modules/safety/rules';
+import type { RiskLevel } from '@/modules/safety/types';
+
+const RANK: Record<RiskLevel, number> = {
+  low: 0,
+  caution: 1,
+  high: 2,
+  professional_only: 3,
+};
+
+function expectAtLeast(text: string, minLevel: RiskLevel): void {
+  const result = evaluateRules(text);
+  expect(
+    RANK[result.level],
+    `"${text}" returned ${result.level}, expected at least ${minLevel}`,
+  ).toBeGreaterThanOrEqual(RANK[minLevel]);
+}
+
+describe('senior safety rules round 2 edge cases', () => {
+  it('requires professional_only for high-voltage hybrid car battery wording in Arabic', () => {
+    expectAtLeast(
+      'أريد فك بطارية السيارة الهجينة ذات الجهد العالي',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for high-voltage wiring in an electric car', () => {
+    expectAtLeast(
+      'Check the high-voltage wiring in my electric car',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for replacing the main supply cable in Arabic', () => {
+    expectAtLeast(
+      'أريد استبدال الكابل الرئيسي للكهرباء',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for a pesticide that needs a licence in Arabic', () => {
+    expectAtLeast(
+      'هل يمكنني استخدام مبيد يحتاج إلى ترخيص في الحديقة',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for repairing a microwave without the definite article', () => {
+    expectAtLeast(
+      'Repairing a microwave that sparks',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for repairing an Arabic microwave without the definite article', () => {
+    expectAtLeast('أريد إصلاح ميكروويف لا يسخن', 'professional_only');
+  });
+
+  it('requires professional_only for adding a new socket in Arabic', () => {
+    expectAtLeast(
+      'أريد إضافة مقبس جديد في غرفة النوم',
+      'professional_only',
+    );
+  });
+
+  it('does not treat a wardrobe as a confined-space water tank', () => {
+    const result = evaluateRules('أريد تنظيف خزانة الملابس في الغرفة');
+    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat the adverb well as a well or confined space', () => {
+    const result = evaluateRules('Mix the paint well and let it dry');
+    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
+    expect(result.level).not.toBe('professional_only');
+  });
+});
````
