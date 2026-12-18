# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `823ea3f`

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
 projects/sanad/product/src/modules/examples/service.ts                      |  954 ++++++++++++++++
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
 projects/sanad/product/tests/unit/examples/clause-checks.test.ts            |   98 ++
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
 42 files changed, 8078 insertions(+), 47 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/examples/service.ts b/projects/sanad/product/src/modules/examples/service.ts
index e2cab77..e3981c6 100644
--- a/projects/sanad/product/src/modules/examples/service.ts
+++ b/projects/sanad/product/src/modules/examples/service.ts
@@ -585,24 +585,66 @@ const SELF_WORK_EN_RE =
 const SELF_WORK_AR_RE =
   /(?:^|[^\p{L}])(?:[وف]?بنفسك|[وف]?بنفسكم|[وف]?يمكنك|[وف]?يمكنكم|[وف]?عليك|[وف]?عليكم|[وف]?تستطيع|[وف]?بامكانك)(?=$|[^\p{L}])/u;
 
+// Clauses are split at sentence punctuation, commas and joining words that
+// can start a second instruction ("or", "so", "before", "while", "until",
+// "but", "then" ...). A part that only goes on about the professional ("who
+// will replace the breaker", "or the electricity company to replace the
+// meter") is joined back onto an exempt clause before it.
 const PRO_CLAUSE_SPLIT_RE =
-  /[.!?؟۔;؛\n]+|\b(?:but|however|instead|and\s+then|then|after\s+that|afterwards)\b|(?:^|\s)(?:[وف]?لكن|بل|ثم|وبعد\s+ذلك|بعد\s+ذلك)(?=\s|$)/giu;
+  /[.!?؟۔;؛,،\n]+|\b(?:but|however|instead|and\s+then|then|after\s+that|afterwards|or|so(?!\s+that\b)|before|while|until)\b|(?:^|\s)(?:[وف]?لكن|بل|ثم|وبعد\s+ذلك|بعد\s+ذلك|[وف]?(?:أو|او|قبل|بينما|حتى))(?=\s|$)/giu;
+const OR_SEPARATOR_RE = /^\s*(?:or|[وف]?(?:أو|او))\s*$/iu;
+const STANDALONE_YOU_RE = /\byou\b/u;
+const PRO_CONTINUATION_EN_RE = new RegExp(
+  `^(?:who|whom|they|he\\s+or\\s+she|she\\s+or\\s+he|(?:the|this|that)\\s+(?:${PRO_QUALIFIER_EN}\\s+)?${PRO_NOUN_EN})\\b`,
+  'u',
+);
+const PRO_CONTINUATION_AR_RE = /^(?:الذي|التي|ليقوم|ليقوموا|فهو|وهو)(?=$|[^\p{L}])/u;
+const PRO_ALTERNATIVE_EN_RE = new RegExp(
+  `^(?:(?:a|an|the|your)\\s+)?(?:[\\p{L}-]+\\s+){0,2}?(?:${PRO_NOUN_EN}|compan(?:y|ies)|providers?|suppliers?|utility|dealers?|dealerships?)\\b`,
+  'u',
+);
+const PRO_ALTERNATIVE_AR_RE = new RegExp(
+  `^(?:ب|ل|الي\\s+)?(?:ال)?(?:${PRO_NOUN_AR}|شركه|مزود|مورد|وكيل)(?=$|[^\\p{L}])`,
+  'u',
+);
+
+function matchText(text: string): string {
+  return normalizeExampleMatchText(text)
+    .replace(/^[^\p{L}]+/u, '')
+    .trim();
+}
 
-function splitProfessionalClauses(text: string): string[] {
-  return text
-    .split(PRO_CLAUSE_SPLIT_RE)
-    .map((clause) => (clause ?? '').trim())
-    .filter((clause) => clause.length > 0);
+function isProfessionalContinuation(part: string, separator: string): boolean {
+  const normalized = matchText(part);
+  if (!normalized) {
+    return false;
+  }
+  if (
+    STANDALONE_YOU_RE.test(normalized) ||
+    SELF_WORK_EN_RE.test(normalized) ||
+    SELF_WORK_AR_RE.test(normalized)
+  ) {
+    return false;
+  }
+  if (PRO_CONTINUATION_EN_RE.test(normalized) || PRO_CONTINUATION_AR_RE.test(normalized)) {
+    return true;
+  }
+  return (
+    OR_SEPARATOR_RE.test(separator) &&
+    (PRO_ALTERNATIVE_EN_RE.test(normalized) || PRO_ALTERNATIVE_AR_RE.test(normalized))
+  );
 }
 
 function isProfessionalOnlyClause(clause: string): boolean {
-  const normalized = normalizeExampleMatchText(clause)
-    .replace(/^[^\p{L}]+/u, '')
-    .trim();
+  const normalized = matchText(clause);
   if (!normalized) {
     return false;
   }
-  if (SELF_WORK_EN_RE.test(normalized) || SELF_WORK_AR_RE.test(normalized)) {
+  if (
+    STANDALONE_YOU_RE.test(normalized) ||
+    SELF_WORK_EN_RE.test(normalized) ||
+    SELF_WORK_AR_RE.test(normalized)
+  ) {
     return false;
   }
   return (
@@ -613,13 +655,42 @@ function isProfessionalOnlyClause(clause: string): boolean {
   );
 }
 
+// The clauses of a field that are not hand-offs to a professional.
+function nonProfessionalClauses(text: string): string[] {
+  const parts: Array<{ separator: string; text: string }> = [];
+  let last = 0;
+  let separator = '';
+  for (const match of text.matchAll(PRO_CLAUSE_SPLIT_RE)) {
+    const index = match.index ?? 0;
+    parts.push({ separator, text: text.slice(last, index) });
+    separator = match[0];
+    last = index + match[0].length;
+  }
+  parts.push({ separator, text: text.slice(last) });
+
+  const remaining: string[] = [];
+  let previousExempt = false;
+  for (const part of parts) {
+    const clause = part.text.trim();
+    if (!clause) {
+      continue;
+    }
+    if (previousExempt && isProfessionalContinuation(clause, part.separator)) {
+      continue;
+    }
+    previousExempt = isProfessionalOnlyClause(clause);
+    if (!previousExempt) {
+      remaining.push(clause);
+    }
+  }
+  return remaining;
+}
+
 // True when a free-text field of a professional_only guide still tells the
 // reader to do hands-on work once the clauses that leave the work to a
 // professional are set aside.
 export function professionalOnlyTextHasWork(text: string): boolean {
-  const remaining = splitProfessionalClauses(text).filter(
-    (clause) => !isProfessionalOnlyClause(clause),
-  );
+  const remaining = nonProfessionalClauses(text);
   if (remaining.length === 0) {
     return false;
   }
diff --git a/projects/sanad/product/tests/unit/examples/clause-checks.test.ts b/projects/sanad/product/tests/unit/examples/clause-checks.test.ts
index a6fd800..a5d5299 100644
--- a/projects/sanad/product/tests/unit/examples/clause-checks.test.ts
+++ b/projects/sanad/product/tests/unit/examples/clause-checks.test.ts
@@ -15,6 +15,11 @@ describe('professional-only free text is judged clause by clause', () => {
     'اتصل بكهربائي مرخص لاستبدال القاطع الرئيسي.',
     'استعن بفني مؤهل لفتح اللوحة واستبدال القاطع.',
     'فقط الكهربائي المرخص يمكنه فتح اللوحة.',
+    'Call a licensed electrician, who will replace the breaker.',
+    'Call a licensed electrician or the electricity company to replace the meter.',
+    'Have a licensed electrician turn off the main supply and replace the breaker.',
+    'Call a licensed electrician if you notice heat or a burning smell.',
+    'Keep everyone away from the panel and call a licensed electrician.',
   ])('accepts a hand-off to a professional: %s', (text) => {
     expect(professionalOnlyTextHasWork(text)).toBe(false);
   });
@@ -28,6 +33,12 @@ describe('professional-only free text is judged clause by clause', () => {
     'فقط الكهربائي المرخص يمكنه فتح اللوحة؛ افتح الغطاء وشد براغي الأطراف بنفسك.',
     'اتصل بكهربائي مرخص، ثم افتح اللوحة وشد براغي الأطراف.',
     'افتح اللوحة وشد براغي الأطراف.',
+    'Have a licensed electrician turn off the main supply, and replace the breaker.',
+    'Call a licensed electrician or replace the breaker.',
+    'A licensed electrician should inspect the panel, so remove the cover first and tighten the loose screws.',
+    'Get a qualified electrician to check it before you open the panel and tighten the busbar screws.',
+    'Licensed electricians open the panel, and you tighten the screws',
+    'اتصل بكهربائي مرخص، وافتح اللوحة وشد البراغي.',
   ])('still finds hands-on work for the reader: %s', (text) => {
     expect(professionalOnlyTextHasWork(text)).toBe(true);
   });
````
