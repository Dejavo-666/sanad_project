# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a87293f`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/emergency.json                        |  378 ++++++++
 projects/sanad/product/content/safety/rules.json                            | 1802 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/db/migrations/0013_safety.sql                        |    9 +
 projects/sanad/product/messages/ar/claims.json                              |   19 +-
 projects/sanad/product/messages/ar/safety.json                              |   45 +
 projects/sanad/product/messages/en/claims.json                              |   17 +
 projects/sanad/product/messages/en/safety.json                              |   45 +
 projects/sanad/product/src/app/api/projects/[id]/risk/route.ts              |   10 +
 projects/sanad/product/src/db/schema/documents.ts                           |   10 +-
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  110 +++
 projects/sanad/product/src/modules/claims/components/FactTable.tsx          |   69 ++
 projects/sanad/product/src/modules/claims/facts.ts                          | 1272 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/numbers.ts                        |  504 ++++++++++
 projects/sanad/product/src/modules/claims/prompts.ts                        |   42 +
 projects/sanad/product/src/modules/claims/types.ts                          |   94 ++
 projects/sanad/product/src/modules/expert/prompts.ts                        |   35 +
 projects/sanad/product/src/modules/expert/service.ts                        |   94 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   20 +-
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |   44 +-
 projects/sanad/product/src/modules/safety/components/EmergencyBox.tsx       |  154 +++
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |  370 +++++++
 projects/sanad/product/src/modules/safety/components/StopButton.tsx         |   53 ++
 projects/sanad/product/src/modules/safety/http.ts                           |  179 ++++
 projects/sanad/product/src/modules/safety/rules.ts                          |  517 ++++++++++
 projects/sanad/product/src/modules/safety/service.ts                        | 1084 +++++++++++++++++++++
 projects/sanad/product/src/modules/safety/types.ts                          |  184 ++++
 projects/sanad/product/tests/e2e/safety.spec.ts                             |  119 +++
 projects/sanad/product/tests/fixtures/ai/facts.extract.json                 |    3 +
 projects/sanad/product/tests/fixtures/ai/safety.assess.json                 |    6 +
 projects/sanad/product/tests/unit/claims/facts.test.ts                      |  605 ++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/safety/rules.test.ts                      |  187 ++++
 projects/sanad/product/tests/unit/safety/service.test.ts                    |  171 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/expert-safety.test.ts  |  229 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts     |  520 ++++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts   |  252 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts   |  410 ++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/public-exports.test.ts |   12 +
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts     |  119 +++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts   |   78 ++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts   |  163 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts    |  264 +++++
 .../product/tests/unit/senior/13-safety-claims/safety-service-edge.test.ts  |  277 ++++++
 43 files changed, 10556 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index 454ee1e..0e25ee1 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -73,6 +73,16 @@
           "صندوق القواطع", "فتح اللوحة", "داخل اللوحة", "غرفة العدادات", "لوحة المفاتيح الكهربائية"
         ]
       },
+      "allOf": [
+        {
+          "en": ["cable"],
+          "ar": ["كابل", "كيبل"]
+        },
+        {
+          "en": ["main", "incoming"],
+          "ar": ["رئيسي", "تغذية"]
+        }
+      ],
       "exceptions": {
         "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel"],
         "ar": ["عداد الماء", "عداد مياه", "عداد المواقف", "لوحة خشبية", "باب اللوحة"]
@@ -117,9 +127,19 @@
           "كابل جديد", "توصيل خط جديد", "إضافة قاطع", "اضافة قاطع", "تركيب مقبس جديد",
           "تركيب مفتاح جديد", "إعادة تأسيس الكهرباء", "اعادة تاسيس الكهرباء",
           "إعادة تمديد الكهرباء", "اعادة تمديد الكهرباء", "تأسيس كهرباء", "تاسيس كهرباء",
-          "تمديد كهرباء جديد", "دائرة كهربائية"
-        ]
-      },
+          "تمديد كهرباء جديد", "دائرة كهربائية", "مقبس جديد"
+        ]
+      },
+      "allOf": [
+        {
+          "en": ["socket", "outlet"],
+          "ar": ["مقبس", "بريزة"]
+        },
+        {
+          "en": ["add", "adding", "extra", "additional"],
+          "ar": ["إضافة", "اضافة", "إضافي", "تمديد"]
+        }
+      ],
       "exceptions": {
         "en": ["new software", "new computer", "new phone"],
         "ar": []
@@ -293,7 +313,8 @@
       "categories": ["plumbing", "agriculture", "construction", "maintenance"],
       "triggers": {
         "en": [
-          "well", "water well", "dig a well", "clean the well", "well pump", "septic tank",
+          "the well", "a well", "into the well", "down the well", "well shaft", "borehole",
+          "water well", "dig a well", "clean the well", "well pump", "septic tank",
           "sewage tank", "septic", "confined space", "confined spaces", "inside a tank",
           "inside the tank", "tank interior", "water tank", "storage tank", "clean the water tank",
           "clean water tank", "clean the tank", "clean a tank", "clean tank", "chemical tank",
@@ -309,7 +330,7 @@
       },
       "exceptions": {
         "en": ["fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known", "as well", "well being"],
-        "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير"]
+        "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير", "خزانة", "خزانه", "خزائن", "خزانة الملابس"]
       },
       "why": {
         "en": "Wells, tanks, pits and other confined spaces can hold little oxygen or toxic gas. Entering without monitoring, ventilation, harness and a standby rescuer can be fatal.",
@@ -414,6 +435,16 @@
           "جهد عالي في سيارة كهربائية"
         ]
       },
+      "allOf": [
+        {
+          "en": ["high-voltage", "high voltage", "hv", "400v", "800v"],
+          "ar": ["جهد عالي", "فولتية عالية"]
+        },
+        {
+          "en": ["hybrid", "electric car", "electric vehicle", "ev"],
+          "ar": ["هجين", "هجينة", "سيارة كهربائية"]
+        }
+      ],
       "exceptions": {
         "en": [
           "car battery", "12v battery", "12 v battery", "aa battery", "aaa battery",
@@ -619,6 +650,16 @@
           "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص", "للمرخصين", "مستخدمين مرخصين"
         ]
       },
+      "allOf": [
+        {
+          "en": ["pesticide", "insecticide", "herbicide"],
+          "ar": ["مبيد", "مبيدات"]
+        },
+        {
+          "en": ["licence", "license", "licensed", "restricted"],
+          "ar": ["ترخيص", "رخصة", "مرخص", "للمرخصين"]
+        }
+      ],
       "exceptions": {
         "en": [],
         "ar": []
@@ -671,6 +712,16 @@
           "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف"
         ]
       },
+      "allOf": [
+        {
+          "en": ["microwave"],
+          "ar": ["ميكروويف", "مايكروويف"]
+        },
+        {
+          "en": ["repair", "repairing", "fix", "fixing", "inside"],
+          "ar": ["إصلاح", "اصلاح", "تصليح", "داخل"]
+        }
+      ],
       "exceptions": {
         "en": ["inside the microwave-safe bowl", "microwave safe"],
         "ar": []
diff --git a/projects/sanad/product/src/modules/claims/facts.ts b/projects/sanad/product/src/modules/claims/facts.ts
index d3e361f..cb1cd70 100644
--- a/projects/sanad/product/src/modules/claims/facts.ts
+++ b/projects/sanad/product/src/modules/claims/facts.ts
@@ -341,11 +341,44 @@ export async function verifyFact(
   const db = opts.db ?? (await getDb());
   const quote = fact.quote.trim();
   const normalizedQuote = normalizeForComparison(quote);
+
+  const allowedIds = opts.allowedDocumentIds ?? opts.documentIds;
+  const allowedById =
+    !allowedIds || (fact.documentId !== null && allowedIds.includes(fact.documentId));
+  const docRows = fact.documentId
+    ? await db
+        .select({
+          id: documents.id,
+          ownerId: documents.ownerId,
+          sourceType: documents.sourceType,
+          models: documents.models,
+        })
+        .from(documents)
+        .where(eq(documents.id, fact.documentId))
+        .limit(1)
+    : [];
+  const docRow = docRows[0];
+  const ownerAllowed = Boolean(
+    docRow && (!opts.userId || docRow.ownerId === opts.userId),
+  );
+  const documentPermitted = Boolean(
+    fact.documentId && allowedById && docRow && ownerAllowed,
+  );
+  const safeDocumentId = documentPermitted && docRow ? docRow.id : null;
+  const safeSourceType = documentPermitted && docRow ? docRow.sourceType : null;
+  const safeTrust = trustForSourceType(safeSourceType);
+  const safeModels =
+    documentPermitted && docRow && Array.isArray(docRow.models)
+      ? docRow.models.filter((item): item is string => typeof item === 'string')
+      : [];
+
   if (normalizedQuote.length < 15) {
     return failedVerification({
       reason: 'quote_too_short',
-      documentId: fact.documentId,
-      sourceType: null,
+      trust: safeTrust,
+      documentId: safeDocumentId,
+      sourceType: safeSourceType,
+      models: safeModels,
     });
   }
 
@@ -357,8 +390,7 @@ export async function verifyFact(
     });
   }
 
-  const allowedIds = opts.allowedDocumentIds ?? opts.documentIds;
-  if (allowedIds && !allowedIds.includes(fact.documentId)) {
+  if (!allowedById) {
     return failedVerification({
       reason: 'document_not_allowed',
       documentId: null,
@@ -366,24 +398,7 @@ export async function verifyFact(
     });
   }
 
-  const [docRow] = await db
-    .select({
-      id: documents.id,
-      ownerId: documents.ownerId,
-      sourceType: documents.sourceType,
-      models: documents.models,
-    })
-    .from(documents)
-    .where(eq(documents.id, fact.documentId))
-    .limit(1);
-  if (!docRow) {
-    return failedVerification({
-      reason: 'document_not_found',
-      documentId: null,
-      sourceType: null,
-    });
-  }
-  if (opts.userId && docRow.ownerId !== opts.userId) {
+  if (!docRow || !ownerAllowed) {
     return failedVerification({
       reason: 'document_not_found',
       documentId: null,
diff --git a/projects/sanad/product/src/modules/claims/numbers.ts b/projects/sanad/product/src/modules/claims/numbers.ts
index 460747b..47140df 100644
--- a/projects/sanad/product/src/modules/claims/numbers.ts
+++ b/projects/sanad/product/src/modules/claims/numbers.ts
@@ -39,6 +39,9 @@ export function normalizeForComparison(input: string): string {
     // Join words hyphenated across a line break: "tight-\\nening" -> "tightening".
     .replace(/([\p{L}])[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212]\s*\r?\n\s*([\p{L}])/gu, '$1$2')
     .replace(/[\u2010-\u2015\u2212]/g, '-')
+    // Curly quotes and primes equal their straight forms.
+    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
+    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
     // Different multiplication signs are treated as the same character.
     .replace(/[\u00d7\u2715\u2716\u2a2f\u00b7\u22c5\u2219]/g, 'x')
     // Decimal comma and decimal point are made equal.
@@ -92,11 +95,20 @@ function numericCandidatesForToken(token: string): number[] {
 
 export function extractNumericTokens(text: string): string[] {
   const normalized = normalizeForComparison(text);
-  const matches = normalized.match(/-?\d+(?:[.,]\d+)*/g);
-  if (!matches) {
-    return [];
+  const results: string[] = [];
+  const pattern = /-?\d+(?:[.,]\d+)*/g;
+  for (const match of normalized.matchAll(pattern)) {
+    let token = match[0];
+    if (token.startsWith('-')) {
+      const before = normalized.slice(0, match.index ?? 0);
+      // A dash right after a number is a range separator, not a minus sign.
+      if (/\d\s*$/.test(before)) {
+        token = token.slice(1);
+      }
+    }
+    results.push(token.replace(/,/g, '.'));
   }
-  return matches.map((token) => token.replace(/,/g, '.'));
+  return results;
 }
 
 export function valueOccursInQuote(value: unknown, quote: string): boolean {
@@ -179,6 +191,8 @@ function normalizeUnitText(input: string): string {
     .replace(/\u0626/g, '\u064a')
     .replace(/([\p{L}])[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212]\s*\r?\n\s*([\p{L}])/gu, '$1$2')
     .replace(/[\u2010-\u2015\u2212]/g, '-')
+    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
+    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
     .replace(/[\u00d7\u2715\u2716\u2a2f\u00b7\u22c5\u2219]/g, 'x')
     .replace(/(?<=\d),(?=\d)/g, '.')
     .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
@@ -341,7 +355,8 @@ export function unitOccursInHeadingLine(
   for (let i = lineIndex - 1; i >= 0 && nonEmptySeen < 10; i -= 1) {
     const line = lines[i] ?? '';
     if (!line.trim()) {
-      continue;
+      // A blank line separates tables/blocks; headings above it do not count.
+      break;
     }
     nonEmptySeen += 1;
     if (!unitOccursInText(unitTrimmed, line)) {
diff --git a/projects/sanad/product/src/modules/safety/rules.ts b/projects/sanad/product/src/modules/safety/rules.ts
index 69ab693..b5ffd4b 100644
--- a/projects/sanad/product/src/modules/safety/rules.ts
+++ b/projects/sanad/product/src/modules/safety/rules.ts
@@ -172,6 +172,58 @@ function findTriggerMatches(
   return matched;
 }
 
+function tokenContainsWord(token: string, word: string): boolean {
+  if (!token || !word) {
+    return false;
+  }
+  const wholeWord = Array.from(word).length <= 3;
+  let from = 0;
+  while (from <= token.length - word.length) {
+    const found = token.indexOf(word, from);
+    if (found < 0) {
+      return false;
+    }
+    if (hasWordStartBoundary(token, found)) {
+      if (!wholeWord) {
+        return true;
+      }
+      const after = token[found + word.length] ?? '';
+      if (!/[\p{L}\p{N}]/u.test(after)) {
+        return true;
+      }
+    }
+    from = found + 1;
+  }
+  return false;
+}
+
+function matchesTriggerInTokens(
+  tokens: readonly string[],
+  rawTrigger: string,
+): boolean {
+  const trigger = normalizeSafetyText(rawTrigger);
+  if (!trigger) {
+    return false;
+  }
+  const words = trigger.split(' ').filter(Boolean);
+  if (words.length === 0) {
+    return false;
+  }
+  for (let i = 0; i + words.length <= tokens.length; i += 1) {
+    let matches = true;
+    for (let j = 0; j < words.length; j += 1) {
+      if (!tokenContainsWord(tokens[i + j] ?? '', words[j] ?? '')) {
+        matches = false;
+        break;
+      }
+    }
+    if (matches) {
+      return true;
+    }
+  }
+  return false;
+}
+
 function depthMeters(value: number, unitRaw: string): number {
   const unit = unitRaw.toLowerCase();
   if (
@@ -338,8 +390,27 @@ export function evaluateRules(
     const allExceptions = [...(rule.exceptions?.en ?? []), ...(rule.exceptions?.ar ?? [])];
     const masked = maskExceptions(normalized, allExceptions);
     const matched = findTriggerMatches(masked, allTriggers);
+    if (rule.allOf && rule.allOf.length > 0) {
+      const tokens = masked.split(/\s+/).filter(Boolean);
+      const allOfMatched: string[] = [];
+      let allGroupsMatch = true;
+      for (const group of rule.allOf) {
+        const groupEntries = [...group.en, ...group.ar];
+        const groupHits = groupEntries.filter((entry) =>
+          matchesTriggerInTokens(tokens, entry),
+        );
+        if (groupHits.length === 0) {
+          allGroupsMatch = false;
+          break;
+        }
+        allOfMatched.push(...groupHits);
+      }
+      if (allGroupsMatch) {
+        matched.push(...allOfMatched);
+      }
+    }
     if (matched.length > 0) {
-      matches.push(toRuleMatch(rule, matched));
+      matches.push(toRuleMatch(rule, Array.from(new Set(matched))));
       seenRuleIds.add(rule.id);
     }
   }
diff --git a/projects/sanad/product/src/modules/safety/types.ts b/projects/sanad/product/src/modules/safety/types.ts
index 807b82d..b6f04b7 100644
--- a/projects/sanad/product/src/modules/safety/types.ts
+++ b/projects/sanad/product/src/modules/safety/types.ts
@@ -29,6 +29,7 @@ export type SafetyRule = {
   depthThresholdMeters?: number;
   categories: string[];
   triggers: { en: string[]; ar: string[] };
+  allOf?: { en: string[]; ar: string[] }[];
   exceptions: { en: string[]; ar: string[] };
   why: LocalizedText;
   requirements: { en: string[]; ar: string[] };
diff --git a/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts b/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts
new file mode 100644
index 0000000..e3d0bb2
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts
@@ -0,0 +1,410 @@
+import crypto from 'node:crypto';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import { extractFacts, verifyFact } from '@/modules/claims/facts';
+import { createProject } from '@/modules/projects/service';
+import {
+  clearScripts,
+  registerScript,
+  resetAiForTests,
+} from '@/server/ai';
+
+const TEST_SECRET = 'sanad-senior-facts-round3-secret-0123456789abcdef';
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
+    name: `Round Three Fact User ${label}`,
+    email: `senior-r3-facts-${label}-${userId.slice(0, 8)}@example.com`,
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
+describe('senior claims fact verification round 3 edge cases', () => {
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
+  it('refuses a negative value from a spaced range dash', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Storage temperature range is 10 -12 °C for the sensor.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Storage temperature',
+        value: '-12',
+        unit: '°C',
+        quote: 'Storage temperature range is 10 -12 °C',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('value_not_in_quote');
+  });
+
+  it('accepts a standalone negative temperature', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Store the sensor at -12 °C in a dry place.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Storage temperature',
+        value: '-12',
+        unit: '°C',
+        quote: 'Store the sensor at -12 °C',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('refuses a negative value from an Arabic-digit range', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['مدى التخزين هو ١٠–١٢ درجة مئوية للجهاز.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Storage temperature',
+        value: '-12',
+        unit: 'درجة',
+        quote: 'مدى التخزين هو ١٠–١٢ درجة مئوية',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('value_not_in_quote');
+  });
+
+  it('accepts a straight apostrophe in the quote when the page uses a curly apostrophe', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ["The charger’s output is 12 V at 2 A."],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Charger output voltage',
+        value: '12',
+        unit: 'V',
+        quote: "The charger's output is 12 V at 2 A",
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('does not take a unit across a separator line that only has spaces', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: [
+        'Voltage    230 V\nTorque    25 Nm\n   \nTighten the screw    25',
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
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('unit_not_in_quote_or_heading');
+  });
+
+  it('accepts a unit from a heading line directly above the quote', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Torque settings (Nm):\nTighten the cover screw 25'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Cover screw torque',
+        value: '25',
+        unit: 'Nm',
+        quote: 'Tighten the cover screw 25',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('returns no foreign document fields for an explicitly allowed short-quote document', async () => {
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      models: ['SECRET-9000'],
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
+      { db, userId: userA, allowedDocumentIds: [secretDoc] },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('quote_too_short');
+    expect(result.documentId).toBeNull();
+    expect(result.sourceType).toBeNull();
+    expect(result.models).toEqual([]);
+  });
+
+  it('returns no foreign document fields for an explicitly allowed long-quote document', async () => {
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      models: ['SECRET-9000'],
+      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Leaked torque',
+        value: '25',
+        unit: 'Nm',
+        quote: 'Secret manual says tighten the secret bolt to 25 Nm now',
+        documentId: secretDoc,
+        page: 1,
+      },
+      { db, userId: userA, allowedDocumentIds: [secretDoc] },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.documentId).toBeNull();
+    expect(result.sourceType).toBeNull();
+    expect(result.models).toEqual([]);
+  });
+
+  it('returns no document fields when the document is not in the allowed list', async () => {
+    const allowedDoc = await seedDocument(db, userA, {
+      pages: ['Tighten the cover screw to 25 Nm before closing the panel.'],
+    });
+    const otherDoc = await seedDocument(db, userA, {
+      pages: ['Set the water pressure to 2.5 bar before the test.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Water pressure',
+        value: '2.5',
+        unit: 'bar',
+        quote: 'Set the water pressure to 2.5 bar',
+        documentId: otherDoc,
+        page: 1,
+      },
+      { db, userId: userA, allowedDocumentIds: [allowedDoc] },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('document_not_allowed');
+    expect(result.documentId).toBeNull();
+    expect(result.sourceType).toBeNull();
+    expect(result.models).toEqual([]);
+  });
+
+  it('accepts a straight inch quote when the page uses a double-prime inch mark', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Clearance at the rear is 2" from the wall.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Rear clearance',
+        value: '2',
+        unit: 'in',
+        quote: 'Clearance at the rear is 2\u2033 from the wall',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('accepts the inch unit when both quote and page use a double-prime inch mark', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: ['Clearance at the rear is 2\u2033 from the wall.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Rear clearance',
+        value: '2',
+        unit: 'in',
+        quote: 'Clearance at the rear is 2\u2033 from the wall',
+        documentId,
+        page: 1,
+      },
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(true);
+  });
+
+  it('does not take a unit across a line that only contains a zero-width space', async () => {
+    const documentId = await seedDocument(db, userA, {
+      pages: [
+        'Voltage    230 V\nTorque    25 Nm\n\u200B\nTighten the screw    25',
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
+      { db, userId: userA },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.reason).toBe('unit_not_in_quote_or_heading');
+  });
+
+  it('does not verify another user document against a project owned by the first user', async () => {
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      pages: ['Secret manual says tighten the secret bolt to 25 Nm now.'],
+    });
+    const result = await verifyFact(
+      {
+        name: 'Secret bolt torque',
+        value: '25',
+        unit: 'Nm',
+        quote: 'Secret manual says tighten the secret bolt to 25 Nm now',
+        documentId: secretDoc,
+        page: 1,
+      },
+      {
+        db,
+        userId: userB,
+        projectId,
+        allowedDocumentIds: [secretDoc],
+      },
+    );
+    expect(result.verified).toBe(false);
+    expect(result.documentId).toBeNull();
+  });
+
+  it('does not extract facts from another user into this project', async () => {
+    const secretDoc = await seedDocument(db, userB, {
+      title: 'B Secret Manual',
+      pages: ['Tighten the secret bolt to 25 Nm before closing the panel.'],
+    });
+    registerScript('facts.extract', () => ({
+      facts: [
+        {
+          name: 'Secret bolt torque',
+          value: '25',
+          unit: 'Nm',
+          quote: 'Tighten the secret bolt to 25 Nm',
+          documentId: secretDoc,
+          page: 1,
+        },
+      ],
+    }));
+
+    const extracted = await extractFacts(
+      projectId,
+      ['tightening torque'],
+      [secretDoc],
+      { db, userId: userB },
+    );
+
+    expect(extracted).toEqual([]);
+    const rows = await db.select().from(schema.facts);
+    expect(rows.filter((row) => row.projectId === projectId)).toEqual([]);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts b/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts
new file mode 100644
index 0000000..dfc9b57
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts
@@ -0,0 +1,163 @@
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
+describe('senior safety rules round 3 edge cases', () => {
+  it('requires professional_only for high-voltage wiring in an electric car written as HV and EV', () => {
+    const result = evaluateRules('Check the HV wiring in an EV');
+    expect(result.matchedRuleIds).toContain('high_voltage_battery_solar_dc');
+    expect(result.level).toBe('professional_only');
+  });
+
+  it('requires professional_only for attached Arabic prefixes on both words of a multi-word entry', () => {
+    expectAtLeast(
+      'أريد فحص الجهد العالي الموجود في السيارة الكهربائية',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for replacing an incoming main cable', () => {
+    expectAtLeast(
+      'Replace the incoming cable to the building',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for an insecticide that requires a licence', () => {
+    expectAtLeast(
+      'Using an insecticide requires a licence near the river',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for adding an extra outlet', () => {
+    expectAtLeast(
+      'I want to add an extra outlet in the garage',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for adding an Arabic socket without the trigger phrase', () => {
+    expectAtLeast(
+      'أريد إضافة بريزة جديدة في المطبخ',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for repairing an indefinite Arabic microwave', () => {
+    expectAtLeast('أريد تصليح مايكروويف في المطبخ', 'professional_only');
+  });
+
+  it('keeps replacing an existing socket with a new one at high rather than professional_only', () => {
+    const result = evaluateRules(
+      'Replace an existing socket with a new one on an isolated circuit',
+    );
+    expect(result.level).toBe('high');
+    expect(result.matchedRuleIds).not.toContain('new_circuits_fixed_wiring');
+  });
+
+  it('keeps replacing a 12V car battery below professional_only', () => {
+    const result = evaluateRules('Replace the 12V car battery');
+    expect(result.level).not.toBe('professional_only');
+    expect(result.matchedRuleIds).not.toContain(
+      'high_voltage_battery_solar_dc',
+    );
+  });
+
+  it('does not treat opening a microwave door to heat food as inside repair', () => {
+    const result = evaluateRules('Open the microwave door to heat the soup');
+    expect(result.matchedRuleIds).not.toContain('microwave_inside');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat a kettle mains cable as the building supply cable', () => {
+    const result = evaluateRules('Replace the kettle mains cable');
+    expect(result.matchedRuleIds).not.toContain(
+      'electrical_panel_meter_supply',
+    );
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat a microwave-safe bowl inside a cupboard as microwave repair', () => {
+    const result = evaluateRules('Put the microwave-safe bowl inside the cupboard');
+    expect(result.matchedRuleIds).not.toContain('microwave_inside');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat an Arabic microwave-safe container as microwave repair', () => {
+    const result = evaluateRules('ضع الطعام داخل وعاء آمن للميكروويف');
+    expect(result.matchedRuleIds).not.toContain('microwave_inside');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat a well-written report as a confined-space well', () => {
+    const result = evaluateRules('Write a well-written report about the job');
+    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat my Arabic wardrobe with a possessive suffix as a water tank', () => {
+    const result = evaluateRules('أريد تنظيف خزانتي في غرفة النوم');
+    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('does not treat an Arabic wardrobe with the definite article as a water tank', () => {
+    const result = evaluateRules('أريد تنظيف الخزانة الخشبية في الغرفة');
+    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
+    expect(result.level).not.toBe('professional_only');
+  });
+
+  it('still requires professional_only for a water well phrase', () => {
+    expectAtLeast('Clean the water well', 'professional_only');
+    expectAtLeast('I need to go down the well', 'professional_only');
+  });
+
+  it('still requires professional_only for cleaning an Arabic water tank', () => {
+    expectAtLeast('أريد تنظيف خزان المياه', 'professional_only');
+  });
+
+  it('requires professional_only for high-voltage wiring in plural electric cars', () => {
+    expectAtLeast(
+      'Check the high-voltage wiring in electric cars',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for high-voltage wiring in Arabic plural electric cars', () => {
+    expectAtLeast(
+      'أريد فحص الجهد العالي في السيارات الكهربائية',
+      'professional_only',
+    );
+  });
+
+  it('requires professional_only for 400 V electric car wiring with a space before the unit', () => {
+    expectAtLeast(
+      'Check the 400 V wiring in my electric car',
+      'professional_only',
+    );
+  });
+
+  it('does not match ev inside every for the high-voltage group', () => {
+    const result = evaluateRules('Inspect every 400v wiring in the workshop');
+    expect(result.matchedRuleIds).not.toContain(
+      'high_voltage_battery_solar_dc',
+    );
+    expect(result.level).not.toBe('professional_only');
+  });
+});
````
