# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a3bbde7`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/guides.json                              |   79 ++
 projects/sanad/product/messages/en/guides.json                              |   79 ++
 .../product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx     |  219 ++++
 projects/sanad/product/src/app/api/projects/[id]/guides/route.ts            |   46 +
 projects/sanad/product/src/modules/claims/scan.ts                           |   35 +-
 projects/sanad/product/src/modules/guides/checks.ts                         | 2192 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/compose.ts                        |  245 ++++
 projects/sanad/product/src/modules/guides/jobs.ts                           |   13 +-
 projects/sanad/product/src/modules/guides/prompts.ts                        |  411 +++++++
 projects/sanad/product/src/modules/guides/reuse.ts                          |   62 +
 projects/sanad/product/src/modules/guides/service.ts                        | 2121 +++++++++++++++++++++++++++++++++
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
 projects/sanad/product/tests/unit/guides/checks.test.ts                     |  760 ++++++++++++
 projects/sanad/product/tests/unit/guides/guide-engine.test.ts               |  880 ++++++++++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/checks.edge.test.ts     |  517 +++++++++
 .../tests/unit/senior/14-guide-engine/normalization.regression.test.ts      |   90 ++
 .../product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts  |   57 +
 .../product/tests/unit/senior/14-guide-engine/repair.regression.test.ts     |   33 +
 .../sanad/product/tests/unit/senior/14-guide-engine/repair.round2.test.ts   |   27 +
 .../tests/unit/senior/14-guide-engine/safety-vague.regression.test.ts       |  242 ++++
 .../sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts   |  394 +++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/service.edge.test.ts    |  711 ++++++++++++
 33 files changed, 10867 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/guides/checks.ts b/projects/sanad/product/src/modules/guides/checks.ts
index 04ac97a..7c7834e 100644
--- a/projects/sanad/product/src/modules/guides/checks.ts
+++ b/projects/sanad/product/src/modules/guides/checks.ts
@@ -1184,7 +1184,18 @@ const AR_HANDS_ON_WORDS = new Set<string>([
 // "افصل/فصل" (disconnect) is isolation only for power, water, gas or a whole
 // device ("افصل الكهرباء", "افصل الفرن"), a pronoun ("افصله") or no object;
 // for anything else (a regulator, valve, pipe or gas line) it is hands-on.
-const AR_DISCONNECT_WORDS = new Set(['افصل', 'افصلي', 'افصلوا', 'فصل']);
+const AR_DISCONNECT_WORDS = new Set([
+  'افصل', 'افصلي', 'افصلوا', 'فصل',
+  'افصله', 'افصلها', 'افصليه', 'افصليها', 'افصلوه', 'افصلوها',
+]);
+// A pipe, hose, line, wire or regulator anywhere later in the clause makes
+// "افصل" hands-on ("افصل الجهاز عن خط الغاز"), even after a device word.
+const AR_DISCONNECT_PART_WORDS =
+  '(?:ال)?(?:انبوب|انابيب|خرطوم|خراطيم|خط|وصلة|وصله|وصلات|سلك|اسلاك|كابل|منظم)';
+const AR_DISCONNECT_PART_RE = new RegExp(
+  String.raw`(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}])`,
+  'u',
+);
 const AR_DISCONNECT_OBJECTS =
   '(?:ال)?(?:كهرباء|تيار|طاقة|مقبس|قابس|ماء|مياه|غاز|امداد|مصدر|جهاز|فرن|سخان|مضخة|الة|غسالة|ثلاجة|ميكروويف|مايكروويف|مكيف|مروحة|قاطع|مفتاح)';
 // Matched on the words after the verb.
@@ -1238,7 +1249,8 @@ function arabicClauseHasHandsOn(clause: string): boolean {
     const candidates = arabicWordCandidates(words[index]!);
     const next = words[index + 1] ?? '';
     if (candidates.some((candidate) => AR_DISCONNECT_WORDS.has(candidate))) {
-      if (next && !AR_DISCONNECT_ISOLATION_RE.test(words.slice(index + 1).join(' '))) {
+      const rest = words.slice(index + 1).join(' ');
+      if (next && (!AR_DISCONNECT_ISOLATION_RE.test(rest) || AR_DISCONNECT_PART_RE.test(rest))) {
         return true;
       }
       continue;
@@ -1291,7 +1303,7 @@ const ISOLATION_STEP_RE = new RegExp(
     String.raw`|cut\s+(?:off\s+)?(?:the\s+)?(?:power|electricity|gas|water|fuel)(?:\s+supply)?(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)` +
     String.raw`|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|trip\s+the\s+breaker|switch\s+off\s+the\s+breaker|lock\s*(?:out)?|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|depressuri[sz]e|relieve\s+(?:the\s+)?pressure|release\s+(?:the\s+)?pressure|drain\s+(?:the\s+)?(?:water|tank|system)|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?(?:ignition\s+)?key|discharge\s+(?:the\s+)?capacitors?|let\s+(?:the\s+)?(?:engine|tank)\s+cool)\b` +
     String.raw`|(?:[اأ]طفئ|[اأ]غلق\s+(?:[اأ]قرب\s+)?(?:ال)?(?:صمام|محبس|مفتاح|قاطع|مدخل|مصدر|اسطوانة|[اأ]سطوانة|ماء|مياه|[اإ]مداد|الماء|المياه|الامداد|[اإ]لامداد)` +
-    String.raw`|افصل(?:(?:ي|و)?(?:ه|ها)(?![\p{L}])|(?:ي|وا)?(?=\s+${AR_DISCONNECT_OBJECTS}(?![\p{L}])|\s+(?:قبل|ثم)\s|\s*(?:[.,،؛!؟\n]|$)))` +
+    String.raw`|افصل(?:(?:ي|و)?(?:ه|ها)(?![\p{L}])|(?:ي|وا)?(?=\s+${AR_DISCONNECT_OBJECTS}(?![\p{L}])|\s+(?:قبل|ثم)\s|\s*(?:[.,،؛!؟\n]|$)))(?![^.!?؟;:,،؛\n]*(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}]))` +
     String.raw`|ا?قطع(?:ي|وا)?\s+(?:ال)?(?:كهرباء|تيار|ماء|مياه|غاز|امداد|طاقة)|(?:انزع|ازل|اسحب)(?:ي|وا)?\s+(?:ال)?مفتاح` +
     String.raw`|اعزل|(?<![\p{L}])[وف]?عزل\s+(?:[\p{L}]+\s+){0,3}?(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)` +
     String.raw`|اقفل\s+(?:ال)?(?:قاطع|مفتاح|صمام|محبس|مدخل)|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|خفف\s+(?:ال)?ضغط|فرغ\s+(?:ال)?(?:ماء|خزان)|ارفع\s+(?:ال)?مركبة|شغل\s+فرامل\s+اليد))`,
diff --git a/projects/sanad/product/tests/unit/guides/checks.test.ts b/projects/sanad/product/tests/unit/guides/checks.test.ts
index 44aebaf..224d3ca 100644
--- a/projects/sanad/product/tests/unit/guides/checks.test.ts
+++ b/projects/sanad/product/tests/unit/guides/checks.test.ts
@@ -687,6 +687,27 @@ describe('guide checks after review round 2', () => {
     }
   });
 
+  it('treats Arabic disconnection from a gas line, pipe or hose as hands-on', () => {
+    for (const instruction of [
+      'افصل الجهاز عن خط الغاز.',
+      'افصل السخان عن أنبوب الغاز.',
+      'افصل الفرن عن خرطوم الغاز.',
+      'افصله عن أنبوب الغاز.',
+      'أطفئ الطباخ وافصله عن وصلة الغاز.',
+    ]) {
+      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).toContain('target');
+    }
+    for (const instruction of [
+      'افصل الكهرباء من القاطع الرئيسي.',
+      'افصلي الكهرباء من القاطع.',
+      'افصل الفرن عن الكهرباء.',
+      'افصل الجهاز عن الكهرباء قبل تنظيفه.',
+      'أطفئ الجهاز وافصله ثم انتظر.',
+    ]) {
+      expect(professionalOnly('make_safe', instruction, 'ar'), instruction).not.toContain('target');
+    }
+  });
+
   it('exempts people, flames and flammable things only when the phrase ends there', () => {
     for (const instruction of [
       'Take the flame failure device out of the burner.',
````
