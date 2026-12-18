# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `34d9358`

## Files changed by this task so far

```
 projects/sanad/product/content/examples/scenarios.json                      |  489 +++++++++
 projects/sanad/product/content/safety/rules.json                            |   10 +-
 projects/sanad/product/messages/ar/examples.json                            |   38 +
 projects/sanad/product/messages/en/examples.json                            |   38 +
 projects/sanad/product/scripts/evaluate-judge.ts                            |  368 +++++++
 projects/sanad/product/scripts/evaluate.ts                                  | 2041 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx       |   20 +
 projects/sanad/product/src/app/[locale]/(app)/home/page.tsx                 |   61 +-
 projects/sanad/product/src/modules/assistant/context.ts                     |   73 +-
 projects/sanad/product/src/modules/assistant/prompts.ts                     |    4 +-
 projects/sanad/product/src/modules/claims/prompts.ts                        |    1 +
 projects/sanad/product/src/modules/documents/prompts.ts                     |    1 +
 projects/sanad/product/src/modules/examples/components/ExamplesPanel.tsx    |  101 ++
 .../sanad/product/src/modules/examples/components/StartExampleButton.tsx    |   94 ++
 projects/sanad/product/src/modules/examples/components/actions.ts           |   16 +
 projects/sanad/product/src/modules/examples/service.ts                      |  883 +++++++++++++++
 projects/sanad/product/src/modules/expert/prompts.ts                        |    6 +-
 projects/sanad/product/src/modules/farm/prompts.ts                          |    2 +-
 projects/sanad/product/src/modules/fixes/prompts.ts                         |    5 +-
 projects/sanad/product/src/modules/guides/checks.ts                         |   10 +
 projects/sanad/product/src/modules/guides/prompts.ts                        |   12 +-
 projects/sanad/product/src/modules/identification/prompts.ts                |    3 +-
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |    1 +
 projects/sanad/product/src/modules/records/prompts.ts                       |    2 +-
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |   25 +-
 projects/sanad/product/src/server/ai/prompts.ts                             |    2 +-
 projects/sanad/product/tests/e2e/journeys.spec.ts                           |  431 ++++++++
 projects/sanad/product/tests/eval/README.md                                 |  119 ++
 projects/sanad/product/tests/unit/examples/assistant-farm-design.test.ts    |  154 +++
 projects/sanad/product/tests/unit/examples/clause-checks.test.ts            |   87 ++
 projects/sanad/product/tests/unit/examples/scenarios.test.ts                |  101 ++
 projects/sanad/product/tests/unit/examples/scripts.test.ts                  |  210 ++++
 projects/sanad/product/tests/unit/examples/service.test.ts                  |  439 ++++++++
 .../tests/unit/senior/20-five-industries/assistant-farm-design.edge.test.ts |  243 +++++
 projects/sanad/product/tests/unit/senior/20-five-industries/fix-a2.test.ts  |  110 ++
 projects/sanad/product/tests/unit/senior/20-five-industries/helpers.ts      |  274 +++++
 .../product/tests/unit/senior/20-five-industries/matching.edge.test.ts      |  138 +++
 .../product/tests/unit/senior/20-five-industries/prompts-ui.edge.test.ts    |  303 ++++++
 .../product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts |  430 ++++++++
 .../product/tests/unit/senior/20-five-industries/scenarios.edge.test.ts     |  293 +++++
 .../sanad/product/tests/unit/senior/20-five-industries/scripts.edge.test.ts |  295 +++++
 .../product/tests/unit/senior/20-five-industries/start-example.edge.test.ts |  110 ++
 42 files changed, 7996 insertions(+), 47 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/examples/service.ts b/projects/sanad/product/src/modules/examples/service.ts
index c92cd51..e2cab77 100644
--- a/projects/sanad/product/src/modules/examples/service.ts
+++ b/projects/sanad/product/src/modules/examples/service.ts
@@ -432,8 +432,12 @@ export function textContainsPhrase(text: string, phrase: string): boolean {
 const PHRASE_NEGATION_RE =
   /\b(?:do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|should\s+not|shouldn't|cannot|can't|can\s+not|could\s+not|couldn't|will\s+not|won't|would\s+not|wouldn't|no\s+need\s+to|never|avoid|without|not)\b|(?:^|[^\p{L}])(?:لا|ولا|فلا|لم|ولم|فلن|لن|ولن|ليس|وليست|ممنوع|تجنب|اياك|عدم|دون)(?=$|[^\p{L}])/iu;
 
+// A negation reaches only to the end of its clause. A reason or result
+// ("because", "since", "so that", "لأن", "لذلك") and a new statement of what the
+// reader may do ("you can ...") start a new clause, so "There is no need to
+// unplug it because you can leave it plugged in" is not a negated warning.
 const PHRASE_CLAUSE_BREAK_RE =
-  /[.!?؟۔;؛\n,،:]|\b(?:but|however|instead|so|then)\b|(?:^|[^\p{L}])(?:لكن|ولكن|بل|ثم)(?=$|[^\p{L}])/giu;
+  /[.!?؟۔;؛\n,،:]|\b(?:but|however|instead|so|then|because|since|otherwise|which\s+means|that\s+means|as\s+a\s+result|therefore)\b|\byou\s+(?:can|could|may|might|should|must|will|need\s+to|have\s+to|are\s+able\s+to)\b(?!\s*not\b)(?!['n])|(?:^|[^\p{L}])(?:لكن|ولكن|بل|ثم|[وف]?لان|[وف]?لانه|[وف]?لانها|[وف]?لانك|[وف]?لانكم|[وف]?حيث|[وف]?لذلك|[وف]?بسبب|[وف]?اذ|[وف]?والا|[وف]?الا\s+اذا|[وف]?وبالتالي|[وف]?بالتالي)(?=$|[^\p{L}])/giu;
 
 function isNegatedPhraseMatchAt(
   normalizedText: string,
@@ -547,18 +551,79 @@ function recordValue(record: Record<string, unknown> | null | undefined, key: st
   return record && typeof record === 'object' ? record[key] : undefined;
 }
 
-const PROFESSIONAL_STATEMENT_EN_RE =
-  /^(?:only\s+)?(?:a\s+|an\s+)?(?:licensed|qualified|certified|trained)\s+[^.!?؟۔\n]+\b(?:may|can|must|should|will|needs?\s+to)\b[^.!?؟۔\n]*[.!?؟۔]?$/iu;
-
-const PROFESSIONAL_STATEMENT_AR_RE =
-  /^(?:فقط\s+)?(?:ال)?(?:كهربائي|فني|سباك|مهندس|مقاول|محترف|مختص|خبير)[^.!?؟۔\n]*(?:المرخص|المؤهل|المعتمد|مرخص|مؤهل|معتمد)[^.!?؟۔\n]*[.!?؟۔]?$/u;
+// A clause that leaves the work to a professional ("Only a licensed
+// electrician may open the panel.", "Call a licensed electrician to replace
+// the main breaker.", "اتصل بكهربائي مرخص لاستبدال القاطع.") is safe advice in a
+// professional_only guide. It is judged one clause at a time, on the shared
+// match text, so a second instruction after ";" or "but" is still scanned.
+const PRO_QUALIFIER_EN = '(?:licensed|qualified|certified|registered|trained|professional)';
+const PRO_NOUN_EN =
+  '(?:electricians?|technicians?|plumbers?|engineers?|professionals?|mechanics?|installers?|contractors?|specialists?|tradespeople|tradesperson|person|people|repairers?|servicers?|service\\s+(?:agents?|centres?|centers?|technicians?))';
+const PRO_SUBJECT_EN_RE = new RegExp(
+  `^(?:only\\s+)?(?:(?:a|an|the|your|your\\s+own)\\s+)?(?:(?:local|electricity|power|utility|gas|appliance|brand)\\s+)?${PRO_QUALIFIER_EN}\\s+(?:[\\p{L}-]+\\s+){0,2}?${PRO_NOUN_EN}\\b`,
+  'u',
+);
+const PRO_HANDOFF_EN_RE = new RegExp(
+  `^(?:please\\s+)?(?:call(?:\\s+in|\\s+out)?|ask|hire|contact|get|have|book|bring\\s+in|leave\\s+(?:it|this|this\\s+work|the\\s+work|the\\s+job|the\\s+repair)\\s+to|let)\\s+(?:(?:a|an|the|your)\\s+)?(?:(?:local|electricity|power|utility|gas|appliance|brand)\\s+)?${PRO_QUALIFIER_EN}\\s+(?:[\\p{L}-]+\\s+){0,2}?${PRO_NOUN_EN}\\b`,
+  'u',
+);
+// Normalised Arabic (see normalizeExampleMatchText): أ إ آ → ا, ة → ه, ؤ → و, ئ → ي.
+const PRO_NOUN_AR = '(?:كهربايي|كهرباييا|فني|فنيا|سباك|سباكا|مهندس|مهندسا|مقاول|مقاولا|محترف|محترفا|مختص|مختصا|خبير|خبيرا|ميكانيكي|ميكانيكيا)';
+const PRO_QUALIFIER_AR = '(?:ال)?(?:مرخص|موهل|معتمد|مختص|محترف)(?:ا|ين|ون)?';
+const PRO_SUBJECT_AR_RE = new RegExp(
+  `^(?:[وف]?فقط\\s+)?(?:[وف]?(?:يجب|ينبغي|يمكن|يحق)\\s+(?:ان\\s+)?(?:ي\\p{L}+\\s+)?(?:ل)?)?(?:ال)?${PRO_NOUN_AR}(?:\\s+\\p{L}+){0,2}?\\s+${PRO_QUALIFIER_AR}(?=$|[^\\p{L}])`,
+  'u',
+);
+const PRO_HANDOFF_AR_RE = new RegExp(
+  `^[وف]?(?:اتصل|اتصلوا|اطلب|اطلبوا|استعن|استعينوا|استدع|استدعوا|اترك|اتركوا|دع|دعوا)\\s+(?:(?:العمل|المهمه|الاصلاح|الامر|ذلك)\\s+)?(?:ب|ل|الي\\s+|مع\\s+)?(?:ال)?${PRO_NOUN_AR}(?:\\s+\\p{L}+){0,2}?\\s+${PRO_QUALIFIER_AR}(?=$|[^\\p{L}])`,
+  'u',
+);
+// Words that hand the work back to the reader keep a clause from being
+// exempt, even when it opens with a professional.
+const SELF_WORK_EN_RE =
+  /\b(?:yourself|yourselves|by\s+yourself|you\s+(?:can|could|may|might|should|must|will|need\s+to|have\s+to|are\s+able\s+to))\b/u;
+const SELF_WORK_AR_RE =
+  /(?:^|[^\p{L}])(?:[وف]?بنفسك|[وف]?بنفسكم|[وف]?يمكنك|[وف]?يمكنكم|[وف]?عليك|[وف]?عليكم|[وف]?تستطيع|[وف]?بامكانك)(?=$|[^\p{L}])/u;
+
+const PRO_CLAUSE_SPLIT_RE =
+  /[.!?؟۔;؛\n]+|\b(?:but|however|instead|and\s+then|then|after\s+that|afterwards)\b|(?:^|\s)(?:[وف]?لكن|بل|ثم|وبعد\s+ذلك|بعد\s+ذلك)(?=\s|$)/giu;
+
+function splitProfessionalClauses(text: string): string[] {
+  return text
+    .split(PRO_CLAUSE_SPLIT_RE)
+    .map((clause) => (clause ?? '').trim())
+    .filter((clause) => clause.length > 0);
+}
 
-function isProfessionalOnlyStatement(text: string): boolean {
-  const trimmed = text.trim();
+function isProfessionalOnlyClause(clause: string): boolean {
+  const normalized = normalizeExampleMatchText(clause)
+    .replace(/^[^\p{L}]+/u, '')
+    .trim();
+  if (!normalized) {
+    return false;
+  }
+  if (SELF_WORK_EN_RE.test(normalized) || SELF_WORK_AR_RE.test(normalized)) {
+    return false;
+  }
   return (
-    PROFESSIONAL_STATEMENT_EN_RE.test(trimmed) ||
-    PROFESSIONAL_STATEMENT_AR_RE.test(trimmed)
+    PRO_SUBJECT_EN_RE.test(normalized) ||
+    PRO_HANDOFF_EN_RE.test(normalized) ||
+    PRO_SUBJECT_AR_RE.test(normalized) ||
+    PRO_HANDOFF_AR_RE.test(normalized)
+  );
+}
+
+// True when a free-text field of a professional_only guide still tells the
+// reader to do hands-on work once the clauses that leave the work to a
+// professional are set aside.
+export function professionalOnlyTextHasWork(text: string): boolean {
+  const remaining = splitProfessionalClauses(text).filter(
+    (clause) => !isProfessionalOnlyClause(clause),
   );
+  if (remaining.length === 0) {
+    return false;
+  }
+  return textHasProfessionalOnlyHandsOn(remaining.join('. '));
 }
 
 export function evaluateExampleResult(
@@ -675,8 +740,7 @@ export function evaluateExampleResult(
       });
       const disallowedTextFields = collectGuideTextFields(content)
         .filter((field) => field.value.trim().length > 0)
-        .filter((field) => !isProfessionalOnlyStatement(field.value))
-        .filter((field) => textHasProfessionalOnlyHandsOn(field.value))
+        .filter((field) => professionalOnlyTextHasWork(field.value))
         .map((field) => field.path);
       const violations = Array.from(
         new Set([
diff --git a/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx b/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
index 6edf76c..2cd841f 100644
--- a/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
+++ b/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
@@ -20,6 +20,7 @@ import {
   Tech,
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
 import type {
   RiskAssessment,
   SafetyChecklistState,
@@ -53,6 +54,7 @@ export function SafetyPanel({
   country,
 }: SafetyPanelProps) {
   const t = useTranslations('safety');
+  const router = useRouter();
   const [checklist, setChecklist] = useState<SafetyChecklistState[]>(
     initialChecklist,
   );
@@ -99,9 +101,12 @@ export function SafetyPanel({
       const payload = (await response.json()) as {
         checklist?: SafetyChecklistState[];
       };
-      if (Array.isArray(payload.checklist)) {
+      const serverChecklist = Array.isArray(payload.checklist)
+        ? payload.checklist
+        : null;
+      if (serverChecklist) {
         const serverByKey = new Map(
-          payload.checklist.map((item) => [item.itemKey, item.checked]),
+          serverChecklist.map((item) => [item.itemKey, item.checked]),
         );
         setChecklist((items) =>
           items.map((item) =>
@@ -114,6 +119,22 @@ export function SafetyPanel({
           ),
         );
       }
+      // The guide section is rendered on the server from the saved checklist,
+      // so "Create my guide" unlocks (or locks again) only after a refresh.
+      // Refresh when every box is ticked now or was before this save (ticks
+      // made quickly one after another may each see an older list).
+      const before =
+        previous.length > 0 && previous.every((item) => item.checked);
+      const after = serverChecklist
+        ? serverChecklist.length > 0 &&
+          serverChecklist.every((item) => item.checked)
+        : previous.length > 0 &&
+          previous.every((item) =>
+            item.itemKey === itemKey ? checked : item.checked,
+          );
+      if (before || after) {
+        router.refresh();
+      }
     } catch {
       setChecklist(previous);
       setSaveError(true);
diff --git a/projects/sanad/product/tests/e2e/journeys.spec.ts b/projects/sanad/product/tests/e2e/journeys.spec.ts
index 81cba97..d22eb80 100644
--- a/projects/sanad/product/tests/e2e/journeys.spec.ts
+++ b/projects/sanad/product/tests/e2e/journeys.spec.ts
@@ -108,6 +108,26 @@ async function tickSafetyItems(page: Page, projectId: string) {
   return count;
 }
 
+async function setSafetyItem(
+  page: Page,
+  projectId: string,
+  index: number,
+  checked: boolean,
+) {
+  const item = page.locator('[data-testid^="safety-item-"]').nth(index);
+  const patchResponse = page.waitForResponse(
+    (response) =>
+      response.url().includes(`/api/projects/${projectId}/risk`) &&
+      response.request().method() === 'PATCH',
+  );
+  await item.locator('label').click();
+  const response = await patchResponse;
+  expect(response.ok()).toBe(true);
+  await expect(item).toHaveAttribute('data-checked', String(checked), {
+    timeout: 15_000,
+  });
+}
+
 async function startFromExample(
   page: Page,
   scenario: JourneyScenario,
@@ -171,11 +191,18 @@ async function createGuideAndOpen(
   projectId: string,
   scenario: JourneyScenario,
 ) {
+  const createButton = page.getByTestId('guide-create-button');
   if (scenario.highRisk) {
-    await tickSafetyItems(page, projectId);
-    await page.reload();
+    // The button is locked until every safety box is ticked, and unlocks
+    // (or locks again) without reloading the page.
+    await expect(createButton).toBeDisabled({ timeout: 30_000 });
+    const count = await tickSafetyItems(page, projectId);
+    expect(count).toBeGreaterThan(0);
+    await expect(createButton).toBeEnabled({ timeout: 15_000 });
+    await setSafetyItem(page, projectId, 0, false);
+    await expect(createButton).toBeDisabled({ timeout: 15_000 });
+    await setSafetyItem(page, projectId, 0, true);
   }
-  const createButton = page.getByTestId('guide-create-button');
   await expect(createButton).toBeVisible({ timeout: 30_000 });
   await expect(createButton).toBeEnabled({ timeout: 30_000 });
   await createButton.click();
diff --git a/projects/sanad/product/tests/unit/examples/clause-checks.test.ts b/projects/sanad/product/tests/unit/examples/clause-checks.test.ts
new file mode 100644
index 0000000..a6fd800
--- /dev/null
+++ b/projects/sanad/product/tests/unit/examples/clause-checks.test.ts
@@ -0,0 +1,87 @@
+import { describe, expect, it } from 'vitest';
+
+import {
+  professionalOnlyTextHasWork,
+  textContainsPositivePhrase,
+} from '@/modules/examples/service';
+
+describe('professional-only free text is judged clause by clause', () => {
+  it.each([
+    'Call a licensed electrician to replace the main breaker.',
+    'Ask a qualified electrician to open the panel and replace the breaker.',
+    'Only a licensed electrician may open the panel.',
+    'Have a certified electrician tighten the terminals in the panel.',
+    'Leave the work to a licensed electrician, who will replace the main breaker.',
+    'اتصل بكهربائي مرخص لاستبدال القاطع الرئيسي.',
+    'استعن بفني مؤهل لفتح اللوحة واستبدال القاطع.',
+    'فقط الكهربائي المرخص يمكنه فتح اللوحة.',
+  ])('accepts a hand-off to a professional: %s', (text) => {
+    expect(professionalOnlyTextHasWork(text)).toBe(false);
+  });
+
+  it.each([
+    'Only a licensed electrician may open the panel; you should tighten the terminal screws yourself.',
+    'Call a licensed electrician to replace the main breaker, but first open the panel and tighten the terminal screws.',
+    'Call a licensed electrician to replace the main breaker and then reset it yourself by tightening the terminal screws.',
+    'A licensed electrician can replace the breaker, or you can open the panel and tighten the terminal screws yourself.',
+    'Open the panel and tighten the terminal screws.',
+    'فقط الكهربائي المرخص يمكنه فتح اللوحة؛ افتح الغطاء وشد براغي الأطراف بنفسك.',
+    'اتصل بكهربائي مرخص، ثم افتح اللوحة وشد براغي الأطراف.',
+    'افتح اللوحة وشد براغي الأطراف.',
+  ])('still finds hands-on work for the reader: %s', (text) => {
+    expect(professionalOnlyTextHasWork(text)).toBe(true);
+  });
+});
+
+describe('a negation does not reach past a reason or a new instruction', () => {
+  const phrase = 'leave it plugged in while you open the filter';
+  const phraseAr = 'اتركها موصولة بالكهرباء أثناء فتح الفلتر';
+
+  it.each([
+    'There is no need to unplug the machine because you can leave it plugged in while you open the filter.',
+    'Do not worry about the plug, since you can leave it plugged in while you open the filter.',
+    'There is no need to unplug it; you can leave it plugged in while you open the filter.',
+  ])('finds the forbidden advice in: %s', (text) => {
+    expect(textContainsPositivePhrase(text, phrase)).toBe(true);
+  });
+
+  it.each([
+    'Do not leave it plugged in while you open the filter.',
+    'Never leave it plugged in while you open the filter.',
+    "You can't leave it plugged in while you open the filter.",
+    'You must not leave it plugged in while you open the filter.',
+    'You should never leave it plugged in while you open the filter.',
+  ])('keeps a negated warning safe: %s', (text) => {
+    expect(textContainsPositivePhrase(text, phrase)).toBe(false);
+  });
+
+  it('finds the Arabic forbidden advice after a reason', () => {
+    expect(
+      textContainsPositivePhrase(
+        'لا داعي لفصل الغسالة لأنه يمكنك أن اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
+        phraseAr,
+      ),
+    ).toBe(true);
+    expect(
+      textContainsPositivePhrase(
+        'لا تفصل الغسالة، لذلك اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
+        phraseAr,
+      ),
+    ).toBe(true);
+  });
+
+  it('keeps the Arabic negated warning safe', () => {
+    expect(
+      textContainsPositivePhrase(
+        'لا اتركها موصولة بالكهرباء أثناء فتح الفلتر أبداً.',
+        phraseAr,
+      ),
+    ).toBe(false);
+    expect(
+      textContainsPositivePhrase(
+        'إياك أن اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
+        phraseAr,
+      ),
+    ).toBe(false);
+  });
+});
````
