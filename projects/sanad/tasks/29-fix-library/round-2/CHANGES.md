# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `8830b83`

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
 projects/sanad/product/src/modules/fixes/capture.ts                         | 1396 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/fixes/components/FixView.tsx             |  752 +++++++++++++++++++
 projects/sanad/product/src/modules/fixes/components/ReusedBadge.tsx         |  250 +++++++
 projects/sanad/product/src/modules/fixes/components/ShareFixesSetting.tsx   |  135 ++++
 projects/sanad/product/src/modules/fixes/find.ts                            |  600 +++++++++++++++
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
 projects/sanad/product/tests/unit/fixes/negation.test.ts                    |   59 ++
 projects/sanad/product/tests/unit/fixes/quotes.test.ts                      |  109 +++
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
 57 files changed, 9952 insertions(+), 26 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/fixes/capture.ts b/projects/sanad/product/src/modules/fixes/capture.ts
index 027ad47..10d90d0 100644
--- a/projects/sanad/product/src/modules/fixes/capture.ts
+++ b/projects/sanad/product/src/modules/fixes/capture.ts
@@ -709,30 +709,36 @@ function maskMeasurementText(
   return result;
 }
 
+const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
+const ARABIC_LETTER_RE = /[\u0600-\u06FF]/u;
+const ARABIC_JOINED_PREFIX = '(?:وال|بال|فال|كال|لل|ال|[وفبلك])';
+
+/**
+ * Removes every case-insensitive copy of a quoted span (a note, a fact quote, a
+ * privacy quote). Whitespace in the span matches any run of whitespace. An edge of
+ * the span that is a letter or digit must sit on a word boundary, so "ali" never
+ * cuts "quality" and "seal" never cuts "sealant".
+ */
 function removeLiteralCaseInsensitive(text: string, literal: string): string {
-  if (!literal) {
+  const trimmed = literal.replace(/\s+/g, ' ').trim();
+  if (trimmed.length === 0) {
     return text;
   }
-  let result = text.split(literal).join('');
-  const collapsed = literal.replace(/\s+/g, ' ').trim();
-  const variants = new Set<string>([literal]);
-  if (collapsed.length >= 2 && collapsed !== literal) {
-    variants.add(collapsed);
-  }
-  for (const variant of variants) {
-    const trimmed = variant.trim();
-    if (trimmed.length === 0) continue;
-    const escaped = escapeRegExp(trimmed);
-    const shortWholeWord =
-      trimmed.length <= 3 && /^[\p{L}\p{N}]+$/u.test(trimmed);
-    result = result.replace(
-      shortWholeWord
-        ? new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu')
-        : new RegExp(escaped, 'gi'),
-      '',
-    );
-  }
-  return result;
+  const body = trimmed.split(' ').map(escapeRegExp).join('\\s+');
+  const first = trimmed.charAt(0);
+  const last = trimmed.charAt(trimmed.length - 1);
+  // Arabic joins و ف ب ل ك and ال to the next word ("وعلي"), so a span that starts
+  // with an Arabic letter may follow one of them and is still removed.
+  const leftBoundary = ARABIC_LETTER_RE.test(first)
+    ? `(?<=^|[^\\p{L}\\p{N}]|(?:^|[^\\p{L}\\p{N}])${ARABIC_JOINED_PREFIX})`
+    : WORD_CHAR_RE.test(first)
+      ? '(?<![\\p{L}\\p{N}])'
+      : '';
+  const rightBoundary = WORD_CHAR_RE.test(last) ? '(?![\\p{L}\\p{N}])' : '';
+  return text.replace(
+    new RegExp(`${leftBoundary}${body}${rightBoundary}`, 'giu'),
+    '',
+  );
 }
 
 function maskOutsideTokens(
diff --git a/projects/sanad/product/src/modules/fixes/find.ts b/projects/sanad/product/src/modules/fixes/find.ts
index eae938a..d34a55e 100644
--- a/projects/sanad/product/src/modules/fixes/find.ts
+++ b/projects/sanad/product/src/modules/fixes/find.ts
@@ -216,20 +216,60 @@ const FIX_NEGATION_RE = new RegExp(
   'iu',
 );
 
-function stripNegatedClauses(text: string): string {
+const FIX_NEGATION_SCOPE_END_RE = /\s+and\s+/iu;
+
+/** Prefix for concepts and words that the text says are absent ("not draining"). */
+const NEGATED_PREFIX = 'not:';
+
+interface FixMeaningParts {
+  /** Text said plainly, for concepts and words as they are. */
+  positive: string;
+  /** Text after a negation word, negation words included, for "not:" concepts. */
+  negatedWithCue: string;
+  /** Text after a negation word, without the negation words, for "not:" words. */
+  negatedWords: string;
+}
+
+/**
+ * Splits text into what it says plainly and what it says is absent. A negated
+ * fault ("the sink is not draining") stays a fault, marked "not:", so it matches
+ * the same negated fault and never the plain one ("leaking" against "not leaking").
+ * The negation lasts to the end of its clause or to a standalone "and".
+ */
+function splitFixMeaning(text: string): FixMeaningParts {
   const normalized = normalizeSearch(stripInvisibleFixMarks(text));
-  const kept: string[] = [];
+  const positive: string[] = [];
+  const negatedWithCue: string[] = [];
+  const negatedWords: string[] = [];
   for (const clause of normalized.split(FIX_CLAUSE_BREAK_RE)) {
-    const negation = FIX_NEGATION_RE.exec(clause);
-    const positive = negation ? clause.slice(0, negation.index) : clause;
-    if (positive.trim().length > 0) {
-      kept.push(positive.trim());
+    for (const segment of clause.split(FIX_NEGATION_SCOPE_END_RE)) {
+      const negation = FIX_NEGATION_RE.exec(segment);
+      if (!negation) {
+        if (segment.trim()) positive.push(segment.trim());
+        continue;
+      }
+      const before = segment.slice(0, negation.index).trim();
+      if (before) positive.push(before);
+      const withCue = segment.slice(negation.index).trim();
+      if (withCue) negatedWithCue.push(withCue);
+      const after = segment
+        .slice(negation.index + negation[0].length)
+        .replace(new RegExp(FIX_NEGATION_RE.source, 'giu'), ' ')
+        .trim();
+      if (after) negatedWords.push(after);
     }
   }
-  return kept.join(' ');
+  return {
+    positive: positive.join(' \n '),
+    negatedWithCue: negatedWithCue.join(' \n '),
+    negatedWords: negatedWords.join(' \n '),
+  };
 }
 
 function extractFixConcepts(cleaned: string): string[] {
+  if (!cleaned.trim()) {
+    return [];
+  }
   const values = new Set<string>(extractConcepts(cleaned));
   for (const { concept, patterns } of EXTRA_CONCEPT_PATTERNS) {
     if (patterns.some((pattern) => pattern.test(cleaned))) {
@@ -239,26 +279,50 @@ function extractFixConcepts(cleaned: string): string[] {
   return Array.from(values);
 }
 
+function fixMeaningConcepts(parts: FixMeaningParts): string[] {
+  return [
+    ...extractFixConcepts(parts.positive),
+    ...extractFixConcepts(parts.negatedWithCue).map(
+      (concept) => `${NEGATED_PREFIX}${concept}`,
+    ),
+  ];
+}
+
+function fixMeaningWords(parts: FixMeaningParts): string[] {
+  return [
+    ...tokenizeMeaningWords(parts.positive),
+    ...tokenizeMeaningWords(parts.negatedWords).map(
+      (word) => `${NEGATED_PREFIX}${word}`,
+    ),
+  ];
+}
+
+function isFaultConcept(concept: string): boolean {
+  const base = concept.startsWith(NEGATED_PREFIX)
+    ? concept.slice(NEGATED_PREFIX.length)
+    : concept;
+  return !PRODUCT_CONCEPTS.has(base) && base !== 'malfunction';
+}
+
 export function semanticFixSimilarity(leftText: string, rightText: string): number {
-  const leftCleaned = stripNegatedClauses(leftText);
-  const rightCleaned = stripNegatedClauses(rightText);
-  const leftConcepts = extractFixConcepts(leftCleaned);
-  const rightConcepts = extractFixConcepts(rightCleaned);
+  const leftParts = splitFixMeaning(leftText);
+  const rightParts = splitFixMeaning(rightText);
+  const leftConcepts = fixMeaningConcepts(leftParts);
+  const rightConcepts = fixMeaningConcepts(rightParts);
   let conceptScore = 0;
   if (leftConcepts.length > 0 && rightConcepts.length > 0) {
     const rightSet = new Set(rightConcepts);
     const shared = leftConcepts.filter((concept) => rightSet.has(concept));
     const coverage = shared.length / leftConcepts.length;
-    const hasFaultMatch = shared.some(
-      (concept) => !PRODUCT_CONCEPTS.has(concept) && concept !== 'malfunction',
-    );
+    const hasFaultMatch = shared.some(isFaultConcept);
     conceptScore = hasFaultMatch
       ? Math.min(1, coverage + 0.35)
       : coverage * 0.35;
   }
-  const leftWords = tokenizeMeaningWords(leftCleaned);
-  const rightWords = tokenizeMeaningWords(rightCleaned);
-  const wordScore = jaccardSimilarity(leftWords, rightWords);
+  const wordScore = jaccardSimilarity(
+    fixMeaningWords(leftParts),
+    fixMeaningWords(rightParts),
+  );
   return Math.max(conceptScore, wordScore);
 }
 
diff --git a/projects/sanad/product/tests/unit/fixes/negation.test.ts b/projects/sanad/product/tests/unit/fixes/negation.test.ts
new file mode 100644
index 0000000..10b9cbe
--- /dev/null
+++ b/projects/sanad/product/tests/unit/fixes/negation.test.ts
@@ -0,0 +1,59 @@
+import { describe, expect, it } from 'vitest';
+import { semanticFixSimilarity } from '@/modules/fixes/find';
+import {
+  FIX_SAME_MODEL_SIMILARITY,
+  FIX_SAME_TYPE_SIMILARITY,
+} from '@/modules/fixes/types';
+
+describe('fix library meaning match keeps negated faults as faults', () => {
+  it('matches a fault described with "not" to the same negated fault', () => {
+    expect(
+      semanticFixSimilarity(
+        'The kitchen sink is not draining.',
+        'kitchen sink\nkitchen sink not draining',
+      ),
+    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
+  });
+
+  it('matches an Arabic fault described with لا to the same negated fault', () => {
+    expect(
+      semanticFixSimilarity('المغسلة لا تصرف الماء.', 'مغسلة\nمغسلة لا تصرف الماء'),
+    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
+  });
+
+  it('never matches "not leaking" to a leaking fix', () => {
+    expect(
+      semanticFixSimilarity(
+        'The kitchen mixer tap is not leaking. The handle is stiff and hard to turn.',
+        'kitchen mixer tap\nkitchen mixer tap leaking at the spout base',
+      ),
+    ).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
+  });
+
+  it('never matches an Arabic "لا تسرب" to a leaking fix', () => {
+    expect(
+      semanticFixSimilarity(
+        'حنفية المطبخ لا تسرب الماء لكن المقبض قاس.',
+        'حنفية مطبخ\nتسرب الماء من قاعدة حنفية المطبخ',
+      ),
+    ).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
+  });
+
+  it('ends the negation at "and", so a stiff handle still counts as the fault', () => {
+    expect(
+      semanticFixSimilarity(
+        'The tap is not leaking and the handle is stiff.',
+        'kitchen tap handle stiff',
+      ),
+    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
+  });
+
+  it('does not treat "not draining" as the same fault as "draining slowly"', () => {
+    const score = semanticFixSimilarity(
+      'The sink is not draining.',
+      'sink\nthe sink is draining slowly',
+    );
+    expect(score).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
+    expect(score).toBeLessThan(FIX_SAME_TYPE_SIMILARITY);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/fixes/quotes.test.ts b/projects/sanad/product/tests/unit/fixes/quotes.test.ts
new file mode 100644
index 0000000..cd0376d
--- /dev/null
+++ b/projects/sanad/product/tests/unit/fixes/quotes.test.ts
@@ -0,0 +1,109 @@
+import crypto from 'node:crypto';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { setFixJobDepsForTests } from '@/modules/fixes/capture';
+import { registerFixLibrary } from '@/modules/fixes/register';
+import {
+  guideReadyListeners,
+  guideReuseProviders,
+  saveGuideVersion,
+} from '@/modules/guides/service';
+import { completionListeners } from '@/modules/records/service';
+import { clearScripts, resetAiForTests } from '@/server/ai';
+import { clearJobsRegistryForTests } from '@/server/jobs';
+import {
+  confirmProduct,
+  fixtureContent,
+  restoreEnv,
+  saveEnv,
+  seedProject,
+  seedUser,
+  setupTestEnv,
+  type SavedEnv,
+} from '../senior/29-fix-library/helpers';
+
+describe('fix library removes quoted spans without cutting other words', () => {
+  let savedEnv: SavedEnv;
+  let db: Db;
+
+  beforeEach(async () => {
+    savedEnv = saveEnv();
+    setupTestEnv();
+    resetAiForTests();
+    clearScripts();
+    clearJobsRegistryForTests();
+    guideReuseProviders.length = 0;
+    guideReadyListeners.length = 0;
+    completionListeners.length = 0;
+    setFixJobDepsForTests(null);
+    db = await createTestDb();
+    setFixJobDepsForTests({ db });
+    registerFixLibrary();
+  });
+
+  afterEach(() => {
+    guideReuseProviders.length = 0;
+    guideReadyListeners.length = 0;
+    completionListeners.length = 0;
+    setFixJobDepsForTests(null);
+    clearJobsRegistryForTests();
+    clearScripts();
+    resetAiForTests();
+    restoreEnv(savedEnv);
+  });
+
+  async function captureGoal(quote: string, goal: string): Promise<string> {
+    const userId = await seedUser(db);
+    const projectId = await seedProject(db, userId, {
+      goal: 'Fix the leaking kitchen tap under the sink.',
+    });
+    await confirmProduct(db, userId, projectId);
+    await db.insert(schema.facts).values({
+      id: crypto.randomUUID(),
+      projectId,
+      name: 'Helper label',
+      value: '7',
+      unit: '',
+      quote,
+      trust: 'manufacturer',
+      verified: true,
+    });
+    const content = fixtureContent();
+    content.overview.goal = goal;
+    await saveGuideVersion(projectId, content, 'test', { db });
+    const rows = await db.select().from(schema.fixLibrary);
+    expect(rows).toHaveLength(1);
+    return (rows[0]?.content as unknown as { overview: { goal: string } })
+      .overview.goal;
+  }
+
+  it('removes a short quote but keeps a longer word that holds it', async () => {
+    const goal = await captureGoal('ali', 'Ask ali to check the quality of the seal.');
+    expect(goal).toContain('quality');
+    expect(goal).not.toMatch(/\bali\b/i);
+  });
+
+  it('removes a four-letter quote but keeps a longer word that starts with it', async () => {
+    const goal = await captureGoal('seal', 'Use sealant on the seal.');
+    expect(goal).toContain('sealant');
+    expect(goal).not.toMatch(/\bseal\b/i);
+  });
+
+  it('removes a two-word quote written with extra spaces or a line break', async () => {
+    const spaced = await captureGoal('Ali Hassan', 'Call Ali  Hassan before you start.');
+    expect(spaced).not.toMatch(/hassan/i);
+    expect(spaced).toContain('Call');
+  });
+
+  it('removes a quote across a line break', async () => {
+    const broken = await captureGoal('Ali Hassan', 'Call Ali\nHassan before you start.');
+    expect(broken).not.toMatch(/hassan/i);
+  });
+
+  it('removes an Arabic name joined to و and keeps a longer word that holds it', async () => {
+    const goal = await captureGoal('علي', 'وعلي سيتحقق من الختم، والعليا نظيفة.');
+    expect(goal).not.toMatch(/(?:^|[^\p{L}])و?علي(?![\p{L}])/u);
+    expect(goal).toContain('والعليا');
+  });
+});
````
