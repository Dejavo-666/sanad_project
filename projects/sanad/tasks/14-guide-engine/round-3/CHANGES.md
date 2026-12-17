# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `e969534`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/guides.json                              |   79 ++
 projects/sanad/product/messages/en/guides.json                              |   79 ++
 .../product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx     |  219 ++++
 projects/sanad/product/src/app/api/projects/[id]/guides/route.ts            |   46 +
 projects/sanad/product/src/modules/claims/scan.ts                           |   35 +-
 projects/sanad/product/src/modules/guides/checks.ts                         | 2180 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/compose.ts                        |  245 ++++
 projects/sanad/product/src/modules/guides/jobs.ts                           |   13 +-
 projects/sanad/product/src/modules/guides/prompts.ts                        |  411 +++++++
 projects/sanad/product/src/modules/guides/reuse.ts                          |   62 +
 projects/sanad/product/src/modules/guides/service.ts                        | 2121 ++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/types.ts                          |  510 ++++++++
 projects/sanad/product/src/modules/guides/user-data.ts                      |    8 +-
 projects/sanad/product/src/modules/projects/types.ts                        |    2 +
 projects/sanad/product/tests/fixtures/ai/guide.plan.json                    |   29 +
 projects/sanad/product/tests/fixtures/ai/guide.repair.json                  |    3 +
 projects/sanad/product/tests/fixtures/ai/guide.write.json                   |  221 ++++
 projects/sanad/product/tests/fixtures/guides/agriculture.en.json            |  148 +++
 projects/sanad/product/tests/fixtures/guides/appliances.en.json             |  148 +++
 projects/sanad/product/tests/fixtures/guides/automotive.en.json             |  149 +++
 projects/sanad/product/tests/fixtures/guides/electrical.en.json             |  149 +++
 projects/sanad/product/tests/fixtures/guides/plumbing.ar.json               |  151 +++
 projects/sanad/product/tests/fixtures/guides/plumbing.en.json               |  149 +++
 projects/sanad/product/tests/unit/guides/checks.test.ts                     |  739 ++++++++++++
 projects/sanad/product/tests/unit/guides/guide-engine.test.ts               |  880 ++++++++++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/checks.edge.test.ts     |  517 +++++++++
 .../tests/unit/senior/14-guide-engine/normalization.regression.test.ts      |   90 ++
 .../product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts  |   57 +
 .../product/tests/unit/senior/14-guide-engine/repair.regression.test.ts     |   33 +
 .../sanad/product/tests/unit/senior/14-guide-engine/repair.round2.test.ts   |   27 +
 .../tests/unit/senior/14-guide-engine/safety-vague.regression.test.ts       |  242 ++++
 .../sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts   |  394 +++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/service.edge.test.ts    |  711 ++++++++++++
 33 files changed, 10834 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/guides/checks.ts b/projects/sanad/product/src/modules/guides/checks.ts
index a2c5bd1..04ac97a 100644
--- a/projects/sanad/product/src/modules/guides/checks.ts
+++ b/projects/sanad/product/src/modules/guides/checks.ts
@@ -763,8 +763,9 @@ const AR_VAGUE_PATTERN =
 // Invisible format characters (soft hyphen, Arabic letter mark, Mongolian
 // vowel separator, zero-width and bidi controls, word joiner and invisible
 // operators, BOM) and Arabic diacritics/tatweel, removed before any matching.
+// The Arabic-Indic digits U+0660-U+0669 and the percent sign are kept.
 const SAFETY_MATCH_STRIP_RE =
-  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u064B-\u0670\u0640]/g;
+  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u064B-\u065F\u0670\u0640]/g;
 
 // One normalizer for every safety and wording check: NFKC folds full-width and
 // compatibility forms, invisible characters are removed, and the Arabic alef
@@ -1121,7 +1122,9 @@ function localized(
 // People, ignition sources and flammable things are moved away from danger,
 // not taken apart: "remove the children", "take everyone out" or "remove
 // flammable materials" is safety advice.
-const PEOPLE_OBJECT = String.raw`(?:the\s+|any\s+|all\s+)?(?:yourself|everyone|everybody|people|persons?|children|kids|pets|animals|anyone|family|others|occupants|ignition\s+sources?|sources?\s+of\s+ignition|naked\s+flames?|flames?|flammable|combustible)\b`;
+// The phrase must end there: "the flame sensor" or "the ignition source
+// cover" is a part, not a flame or an ignition source.
+const PEOPLE_OBJECT = String.raw`(?:the\s+|any\s+|all\s+)?(?:yourself|everyone|everybody|people|persons?|children|kids|pets|animals|anyone|family|others|occupants|ignition\s+sources?|sources?\s+of\s+ignition|(?:naked|open)\s+flames?|flames|(?:flammable|combustible)(?:\s+(?:materials?|items?|liquids?|things|objects|rags?|waste|products?))?)(?=\s*(?:$|[.,;:!?]|(?:from|away|out|outside|and|to|before|first|now|immediately|nearby)\b))`;
 
 // A word inside the same clause (no punctuation), used for split verbs such as
 // "take the old valve off".
@@ -1178,10 +1181,17 @@ const AR_HANDS_ON_WORDS = new Set<string>([
   'تغيير', 'تركيب', 'ارخاء', 'لحم', 'ثقب', 'اخراج', 'سحب', 'خلع',
 ]);
 
-// "افصل/فصل" (disconnect) is hands-on only for a pipe or wire; for power or
-// water it is isolation.
+// "افصل/فصل" (disconnect) is isolation only for power, water, gas or a whole
+// device ("افصل الكهرباء", "افصل الفرن"), a pronoun ("افصله") or no object;
+// for anything else (a regulator, valve, pipe or gas line) it is hands-on.
 const AR_DISCONNECT_WORDS = new Set(['افصل', 'افصلي', 'افصلوا', 'فصل']);
-const AR_PIPE_WIRE_OBJECT_RE = /^(?:ال)?(?:انبوب|خرطوم|وصلة|وصله|سلك|اسلاك)/u;
+const AR_DISCONNECT_OBJECTS =
+  '(?:ال)?(?:كهرباء|تيار|طاقة|مقبس|قابس|ماء|مياه|غاز|امداد|مصدر|جهاز|فرن|سخان|مضخة|الة|غسالة|ثلاجة|ميكروويف|مايكروويف|مكيف|مروحة|قاطع|مفتاح)';
+// Matched on the words after the verb.
+const AR_DISCONNECT_ISOLATION_RE = new RegExp(
+  String.raw`^(?:${AR_DISCONNECT_OBJECTS}(?![\p{L}])|(?:قبل|ثم)(?![\p{L}])|$)`,
+  'u',
+);
 // "افتح" (open) is hands-on only for a panel, cover or casing.
 const AR_OPEN_WORDS = new Set(['افتح', 'افتحي', 'افتحوا', 'فتح']);
 const AR_OPEN_OBJECT_RE = /^(?:ال)?(?:لوحة|لوحه|غطاء|هيكل)/u;
@@ -1228,7 +1238,7 @@ function arabicClauseHasHandsOn(clause: string): boolean {
     const candidates = arabicWordCandidates(words[index]!);
     const next = words[index + 1] ?? '';
     if (candidates.some((candidate) => AR_DISCONNECT_WORDS.has(candidate))) {
-      if (AR_PIPE_WIRE_OBJECT_RE.test(next)) {
+      if (next && !AR_DISCONNECT_ISOLATION_RE.test(words.slice(index + 1).join(' '))) {
         return true;
       }
       continue;
@@ -1277,11 +1287,11 @@ const ISOLATION_TARGET_WORDS_EN =
 const ISOLATION_STEP_RE = new RegExp(
   String.raw`(?:\b(?:turn\s+off|switch\s+off|shut\s+off` +
     String.raw`|(?:turn|switch|shut)\s+(?:the\s+|your\s+)?(?:[\p{L}-]+\s+){0,3}?${ISOLATION_TARGET_WORDS_EN}\s+off` +
-    String.raw`|unplug|pull\s+(?:out\s+)?(?:the\s+)?(?:power\s+)?plug(?:\s+out)?|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device|unit)(?!\s+(?:pipe|hose|line|cable|wire|lead|fitting|connection)s?\b)` +
-    String.raw`|cut\s+(?:off\s+)?(?:the\s+)?(?:power|electricity|gas|water|fuel)(?:\s+supply)?(?!\s+(?:pipe|hose|line|cable|wire|lead|fitting|connection)s?\b)` +
+    String.raw`|unplug|pull\s+(?:out\s+)?(?:the\s+)?(?:power\s+)?plug(?:\s+out)?|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device|unit)(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)` +
+    String.raw`|cut\s+(?:off\s+)?(?:the\s+)?(?:power|electricity|gas|water|fuel)(?:\s+supply)?(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)` +
     String.raw`|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|trip\s+the\s+breaker|switch\s+off\s+the\s+breaker|lock\s*(?:out)?|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|depressuri[sz]e|relieve\s+(?:the\s+)?pressure|release\s+(?:the\s+)?pressure|drain\s+(?:the\s+)?(?:water|tank|system)|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?(?:ignition\s+)?key|discharge\s+(?:the\s+)?capacitors?|let\s+(?:the\s+)?(?:engine|tank)\s+cool)\b` +
     String.raw`|(?:[اأ]طفئ|[اأ]غلق\s+(?:[اأ]قرب\s+)?(?:ال)?(?:صمام|محبس|مفتاح|قاطع|مدخل|مصدر|اسطوانة|[اأ]سطوانة|ماء|مياه|[اإ]مداد|الماء|المياه|الامداد|[اإ]لامداد)` +
-    String.raw`|افصل(?!(?:ي|وا)?\s+(?:ال)?(?:انبوب|خرطوم|وصلة|وصله|سلك|اسلاك))` +
+    String.raw`|افصل(?:(?:ي|و)?(?:ه|ها)(?![\p{L}])|(?:ي|وا)?(?=\s+${AR_DISCONNECT_OBJECTS}(?![\p{L}])|\s+(?:قبل|ثم)\s|\s*(?:[.,،؛!؟\n]|$)))` +
     String.raw`|ا?قطع(?:ي|وا)?\s+(?:ال)?(?:كهرباء|تيار|ماء|مياه|غاز|امداد|طاقة)|(?:انزع|ازل|اسحب)(?:ي|وا)?\s+(?:ال)?مفتاح` +
     String.raw`|اعزل|(?<![\p{L}])[وف]?عزل\s+(?:[\p{L}]+\s+){0,3}?(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)` +
     String.raw`|اقفل\s+(?:ال)?(?:قاطع|مفتاح|صمام|محبس|مدخل)|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|خفف\s+(?:ال)?ضغط|فرغ\s+(?:ال)?(?:ماء|خزان)|ارفع\s+(?:ال)?مركبة|شغل\s+فرامل\s+اليد))`,
@@ -1338,15 +1348,25 @@ function stepIsolationText(step: GuideStep): string {
   ].join('\n');
 }
 
-const CLAUSE_BREAK_RE = /\r?\n|(?<=[.!?؟۔])\s+|[,;،؛]/u;
+const CLAUSE_BREAK_RE = /\r?\n|(?<=[.!?؟۔])\s+|[,;:،؛—–]/u;
 const CONJUNCTION_SPLIT_RE = /\s+(and|then|but|so|or|nor|ثم|لكن|أو|او)\s+/u;
 const ALTERNATIVE_CONJUNCTION_RE = /^(?:or|nor|أو|او)$/u;
+const CONDITION_OPENER_RE =
+  /\b(?:if|unless|when|whenever)\b|(?:^|[^\p{L}])(?:اذا|واذا|فاذا|لو|ولو)(?=$|[^\p{L}])/iu;
+// Negations that describe a condition ("cannot be turned", "إذا لم"); an order
+// such as "never" or "avoid" still cuts the clause after a condition.
+const CONDITIONAL_NEGATION_RE =
+  /^(?:cannot|can['’]t|do\s+not|don['’]t|without|لم|ولم)$/iu;
 
 // Splits text into clauses and cuts each clause at its first negation, so
 // "Do not remove the cover" or "You must not turn off the water" count as
 // neither hands-on nor isolation. A negation also covers the alternatives
 // joined to it by "or": "Do not force a seized valve or old plastic fitting".
-function positiveClauses(text: string): string[] {
+function positiveClauses(
+  text: string,
+  opts: { conditionalNegationCuts?: boolean } = {},
+): string[] {
+  const conditionalNegationCuts = opts.conditionalNegationCuts ?? true;
   const positive: string[] = [];
   for (const segment of text.split(CLAUSE_BREAK_RE)) {
     // With the capture group, odd entries are the conjunctions.
@@ -1359,7 +1379,22 @@ function positiveClauses(text: string): string[] {
       }
       negated = false;
       let clause = (parts[index] ?? '').trim();
-      const negation = NEGATIVE_TOKEN_RE.exec(clause);
+      let negation = NEGATIVE_TOKEN_RE.exec(clause);
+      if (
+        negation &&
+        !conditionalNegationCuts &&
+        CONDITIONAL_NEGATION_RE.test(negation[0].replace(/^[^\p{L}]+/u, '')) &&
+        CONDITION_OPENER_RE.test(clause.slice(0, negation.index))
+      ) {
+        // "If the nut cannot be turned by hand use a wrench to undo it": the
+        // negation belongs to the condition, so the clause is cut only at a
+        // later negation.
+        const offset = negation.index + negation[0].length;
+        const later = NEGATIVE_TOKEN_RE.exec(clause.slice(offset));
+        negation = later
+          ? Object.assign(later, { index: later.index + offset })
+          : null;
+      }
       if (negation) {
         clause = clause.slice(0, negation.index).trim();
         negated = true;
@@ -1376,8 +1411,13 @@ function positiveSentenceText(text: string): string {
   return positiveClauses(text).join(' ');
 }
 
+// A negation inside a condition does not hide a hands-on action; isolation
+// checks keep cutting there, so "If you cannot turn off the water, ..." is
+// never taken as isolation.
 function containsHandsOnAction(text: string): boolean {
-  return positiveClauses(normalizeSafetyMatchText(text)).some(
+  return positiveClauses(normalizeSafetyMatchText(text), {
+    conditionalNegationCuts: false,
+  }).some(
     (clause) => HANDS_ON_VERB_RE.test(clause) || arabicClauseHasHandsOn(clause),
   );
 }
@@ -1417,6 +1457,23 @@ function entryIsHandsOn(text: string): boolean {
     : containsHandsOnAction(text);
 }
 
+// In a professional-only guide, discharging a capacitor is the lethal part of
+// the job, not isolation, even though it counts as isolation elsewhere.
+const PRO_ONLY_HANDS_ON_RE =
+  /\bdischarg(?:e|es|ed|ing)\b|(?<![\p{L}])[وف]?(?:ا?فرغ(?:ي|وا)?|تفريغ)\s+(?:ال)?مكثف/iu;
+
+function hasProfessionalOnlyHandsOnClause(text: string): boolean {
+  return positiveClauses(normalizeSafetyMatchText(text), {
+    conditionalNegationCuts: false,
+  }).some((clause) =>
+    PRO_ONLY_HANDS_ON_RE.test(clause),
+  );
+}
+
+function professionalOnlyHandsOn(text: string): boolean {
+  return entryIsHandsOn(text) || hasProfessionalOnlyHandsOnClause(text);
+}
+
 export function stepIsHandsOn(step: GuideStep): boolean {
   const normalizedKind = normalizeGuideStepKind(step.kind);
   const text = stepText(step);
@@ -1624,7 +1681,7 @@ function makeSafeFallbackSteps(
 }
 
 function keepSafeEntries(entries: readonly string[]): string[] {
-  return entries.filter((entry) => !entryIsHandsOn(entry));
+  return entries.filter((entry) => !professionalOnlyHandsOn(entry));
 }
 
 export function enforceProfessionalOnly(
@@ -1662,9 +1719,9 @@ export function enforceProfessionalOnly(
     const isolationStep =
       (normalizedKind === null || normalizedKind === 'make_safe') &&
       containsIsolationAction(text);
-    const hasHandsOnText = isolationStep
-      ? handsOnOutsideIsolation(text)
-      : containsHandsOnAction(text);
+    const hasHandsOnText =
+      (isolationStep ? handsOnOutsideIsolation(text) : containsHandsOnAction(text)) ||
+      hasProfessionalOnlyHandsOnClause(text);
     const kindAllowed = normalizedKind === null
       ? !hasHandsOnText
       : isProfessionalOnlyStepKind(normalizedKind);
@@ -1684,9 +1741,9 @@ export function enforceProfessionalOnly(
       step.mistakes = keepSafeEntries(step.mistakes);
       step.problems = step.problems.filter(
         (problem) =>
-          !entryIsHandsOn(problem.sign) &&
-          !entryIsHandsOn(problem.cause) &&
-          !entryIsHandsOn(problem.action),
+          !professionalOnlyHandsOn(problem.sign) &&
+          !professionalOnlyHandsOn(problem.cause) &&
+          !professionalOnlyHandsOn(problem.action),
       );
       step.warnings = keepSafeEntries(step.warnings);
       kept.push(step);
@@ -1704,7 +1761,7 @@ export function enforceProfessionalOnly(
   // any free-text list.
   next.finalCheck = {
     ...next.finalCheck,
-    checklist: next.finalCheck.checklist.filter((item) => !entryIsHandsOn(item.text)),
+    checklist: next.finalCheck.checklist.filter((item) => !professionalOnlyHandsOn(item.text)),
     tests: keepSafeEntries(next.finalCheck.tests),
     expected: keepSafeEntries(next.finalCheck.expected),
     maintenance: keepSafeEntries(next.finalCheck.maintenance),
@@ -1793,7 +1850,7 @@ export function insertIsolationStepIfNeeded(
   // A professional-only guide never gets hands-on text, not even inside the
   // inserted isolation step (hazard advice can come from the AI).
   const requiredTexts = riskIsolationRequirements(opts.risk, locale).filter(
-    (text) => riskLevel !== 'professional_only' || !entryIsHandsOn(text),
+    (text) => riskLevel !== 'professional_only' || !professionalOnlyHandsOn(text),
   );
   if (requiredTexts.length === 0) {
     return { content, inserted: false };
diff --git a/projects/sanad/product/tests/unit/guides/checks.test.ts b/projects/sanad/product/tests/unit/guides/checks.test.ts
index 5fbf607..44aebaf 100644
--- a/projects/sanad/product/tests/unit/guides/checks.test.ts
+++ b/projects/sanad/product/tests/unit/guides/checks.test.ts
@@ -10,6 +10,7 @@ import {
   findVagueInstructions,
   isVagueInstruction,
   maskGuideClaimFindings,
+  normalizeSafetyMatchText,
   scanGuideClaims,
   stepIsHandsOn,
   stepIsIsolation,
@@ -538,3 +539,201 @@ describe('guide checks after review round 1', () => {
     expect(result.removedStepKeys).not.toContain('keep');
   });
 });
+
+describe('guide checks after review round 2', () => {
+  function professionalOnly(
+    kind: string,
+    instruction: string,
+    locale: 'en' | 'ar' = 'en',
+  ): string[] {
+    const content = plumbing(locale === 'ar' ? 'plumbing.ar.json' : 'plumbing.en.json');
+    content.steps[0] = safeStep(content.steps[0]!, 'target', kind, instruction);
+    return enforceGuideSafety(content, { riskLevel: 'professional_only', locale }).removedStepKeys;
+  }
+
+  function rulesRisk(ruleIds: string[]): RiskAssessment {
+    const rules = (
+      JSON.parse(
+        fs.readFileSync(path.join(process.cwd(), 'content', 'safety', 'rules.json'), 'utf8'),
+      ) as { rules: Array<{ id: string; requirements: { en: string[]; ar: string[] } }> }
+    ).rules.filter((rule) => ruleIds.includes(rule.id));
+    expect(rules.map((rule) => rule.id).sort()).toEqual([...ruleIds].sort());
+    return {
+      ...waterRisk('professional_only'),
+      ruleIds,
+      matchedRuleIds: ruleIds,
+      requirements: rules.flatMap((rule) =>
+        rule.requirements.en.map((en, index) => ({
+          itemKey: `safety:${rule.id}:${index}`,
+          ruleId: rule.id,
+          text: { en, ar: rule.requirements.ar[index] ?? '' },
+        })),
+      ),
+    };
+  }
+
+  it('treats capacitor discharge as hands-on in professional_only steps', () => {
+    for (const [instruction, locale] of [
+      ['Discharge the capacitor with an insulated screwdriver.', 'en'],
+      ['Unplug the microwave and discharge the capacitor.', 'en'],
+      ['فرّغ المكثف بمفك معزول.', 'ar'],
+    ] as const) {
+      expect(professionalOnly('make_safe', instruction, locale), instruction).toContain('target');
+    }
+    expect(professionalOnly('understand', 'Never discharge the capacitor yourself.')).not.toContain('target');
+  });
+
+  it('never inserts capacitor discharge as the isolation step of a professional_only guide', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = plumbing();
+      const base = content.steps[0]!;
+      content.steps = [
+        safeStep(base, 'u', 'understand', 'Read the label and note the model.'),
+        safeStep(base, 'm', 'make_safe', 'Keep children and pets away.'),
+        safeStep(base, 'p', 'prepare', 'Unscrew the cover and remove the old part.'),
+        safeStep(base, 'a', 'ask', 'Call a licensed professional.'),
+      ];
+      const result = enforceGuideSafety(content, {
+        risk: rulesRisk(['microwave_inside', 'capacitors']),
+        riskLevel: 'professional_only',
+        locale,
+      });
+      expect(result.insertedIsolationStep, locale).toBe(true);
+      const inserted = result.content.steps.find((step) => step.key.startsWith('safety-isolation'));
+      const text = inserted?.instructions.join('\n') ?? '';
+      if (locale === 'en') {
+        expect(text).toContain('Unplug the oven and stop using it');
+      } else {
+        expect(text).toContain('افصل الفرن عن الكهرباء وتوقف عن استخدامه');
+      }
+      expect(text).not.toMatch(/discharg/i);
+      expect(text).not.toContain('فرّغ');
+      expect(text).not.toContain('فرغ');
+    }
+  });
+
+  it('scrubs capacitor discharge from the free-text lists of a professional_only guide', () => {
+    const content = plumbing();
+    content.preparation.isolate = ['Unplug the microwave and discharge the capacitor.', 'Unplug the microwave.'];
+    content.finalCheck.checklist = [
+      { key: 'c1', text: 'The capacitor has been discharged.' },
+      { key: 'c2', text: 'The technician has signed the report.' },
+    ];
+    content.troubleshooting[0] = {
+      ...content.troubleshooting[0]!,
+      fix: ['Discharge the capacitor before touching anything.', 'Keep the microwave unplugged.'],
+    };
+    content.steps[0] = {
+      ...safeStep(content.steps[0]!, 'u', 'understand', 'Read the label on the microwave.'),
+      problems: [
+        {
+          sign: 'The microwave hums.',
+          cause: 'A charged capacitor.',
+          action: 'Discharge the capacitor with a resistor.',
+          stop: false,
+        },
+      ],
+    };
+    const result = enforceGuideSafety(content, { riskLevel: 'professional_only', locale: 'en' });
+    expect(result.content.preparation.isolate).toEqual(['Unplug the microwave.']);
+    expect(result.content.finalCheck.checklist.map((item) => item.key)).toEqual(['c2']);
+    const kept = result.content.steps.find((step) => step.key === 'u');
+    expect(result.content.troubleshooting[0]?.fix).toEqual(['Keep the microwave unplugged.']);
+    expect(kept?.problems).toEqual([]);
+  });
+
+  it('treats cutting or disconnecting a supply pipe, line or regulator as hands-on', () => {
+    for (const instruction of [
+      'Cut the gas supply line below the valve.',
+      'Cut the water supply pipe below the valve.',
+      'Turn off the gas. Cut the gas supply pipe.',
+      'Disconnect the heater supply pipe.',
+      'Disconnect the appliance from the gas pipe.',
+    ]) {
+      expect(professionalOnly('make_safe', instruction), instruction).toContain('target');
+    }
+    for (const instruction of [
+      'Disconnect the power at the main breaker.',
+      'Cut off the gas supply at the meter.',
+    ]) {
+      expect(professionalOnly('make_safe', instruction), instruction).not.toContain('target');
+    }
+  });
+
+  it('treats Arabic disconnection as isolation only for power, water, gas or a whole device', () => {
+    for (const instruction of [
+      'افصل المنظم عن الأسطوانة.',
+      'افصل الصمام عن أنبوب الغاز.',
+      'افصل خط الغاز عن الجهاز.',
+    ]) {
+      for (const kind of ['understand', 'make_safe']) {
+        expect(professionalOnly(kind, instruction, 'ar'), `${kind} ${instruction}`).toContain('target');
+      }
+    }
+    for (const instruction of [
+      'افصل الكهرباء من القاطع الرئيسي.',
+      'افصلي الكهرباء من القاطع.',
+      'افصل الفرن عن الكهرباء.',
+    ]) {
+      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).not.toContain('target');
+    }
+    const base = plumbing('plumbing.ar.json').steps[0]!;
+    for (const instruction of [
+      'أطفئ الجهاز وافصله ثم ارتد القفازات.',
+      'أطفئ وافصل قبل لمس أي جزء.',
+    ]) {
+      expect(stepIsIsolation(safeStep(base, 's', 'make_safe', instruction)), instruction).toBe(true);
+      expect(stepIsHandsOn(safeStep(base, 's', 'make_safe', instruction)), instruction).toBe(false);
+    }
+  });
+
+  it('exempts people, flames and flammable things only when the phrase ends there', () => {
+    for (const instruction of [
+      'Take the flame failure device out of the burner.',
+      'Remove the flame sensor.',
+      'Remove the ignition source cover.',
+      'Remove the combustible gas detector housing.',
+      'Remove any flammable gas fittings from the cooker.',
+    ]) {
+      expect(professionalOnly('understand', instruction), instruction).toContain('target');
+    }
+    for (const instruction of [
+      'Take everyone out of the house.',
+      'Remove flammable materials from the area.',
+      'Remove all ignition sources.',
+      'Remove the children from the room.',
+    ]) {
+      expect(professionalOnly('understand', instruction), instruction).not.toContain('target');
+    }
+  });
+
+  it('ends a negated clause at a colon or a dash', () => {
+    for (const instruction of [
+      'Never touch the wires: unscrew the fuse holder instead.',
+      'You cannot skip this: unscrew the valve.',
+      'Do not panic — unscrew the valve.',
+      'Do not panic – unscrew the valve.',
+    ]) {
+      expect(professionalOnly('understand', instruction), instruction).toContain('target');
+    }
+  });
+
+  it('does not let a negation inside a condition hide the action after it', () => {
+    expect(
+      professionalOnly('understand', 'If the nut cannot be turned by hand use a wrench to undo it.'),
+    ).toContain('target');
+    expect(
+      professionalOnly('understand', 'When the valve does not move never unscrew the body.'),
+    ).not.toContain('target');
+    expect(professionalOnly('understand', 'Never loosen the nut to remove the cap.')).not.toContain('target');
+    const base = plumbing().steps[0]!;
+    expect(
+      stepIsIsolation(safeStep(base, 's', 'make_safe', 'If you cannot turn off the water call a plumber.')),
+    ).toBe(false);
+  });
+
+  it('keeps Arabic-Indic digits when it strips invisible characters and diacritics', () => {
+    expect(normalizeSafetyMatchText('٠١٢٣٤٥٦٧٨٩٪')).toBe('٠١٢٣٤٥٦٧٨٩٪');
+    expect(normalizeSafetyMatchText('شُدّ ١٢ نيوتن')).toBe('شد ١٢ نيوتن');
+  });
+});
````
