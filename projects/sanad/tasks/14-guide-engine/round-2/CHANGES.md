# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `594ed38`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/guides.json                              |   79 ++
 projects/sanad/product/messages/en/guides.json                              |   79 ++
 .../product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx     |  219 ++++
 projects/sanad/product/src/app/api/projects/[id]/guides/route.ts            |   46 +
 projects/sanad/product/src/modules/claims/scan.ts                           |   35 +-
 projects/sanad/product/src/modules/guides/checks.ts                         | 2123 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/compose.ts                        |  245 ++++
 projects/sanad/product/src/modules/guides/jobs.ts                           |   13 +-
 projects/sanad/product/src/modules/guides/prompts.ts                        |  411 +++++++
 projects/sanad/product/src/modules/guides/reuse.ts                          |   62 +
 projects/sanad/product/src/modules/guides/service.ts                        | 2121 ++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/types.ts                          |  510 +++++++++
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
 projects/sanad/product/tests/unit/guides/checks.test.ts                     |  540 +++++++++
 projects/sanad/product/tests/unit/guides/guide-engine.test.ts               |  880 +++++++++++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/checks.edge.test.ts     |  517 +++++++++
 .../tests/unit/senior/14-guide-engine/normalization.regression.test.ts      |   90 ++
 .../product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts  |   57 +
 .../product/tests/unit/senior/14-guide-engine/repair.regression.test.ts     |   33 +
 .../sanad/product/tests/unit/senior/14-guide-engine/repair.round2.test.ts   |   27 +
 .../tests/unit/senior/14-guide-engine/safety-vague.regression.test.ts       |  242 ++++
 .../sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts   |  394 +++++++
 .../sanad/product/tests/unit/senior/14-guide-engine/service.edge.test.ts    |  711 ++++++++++++
 33 files changed, 10578 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 2e0b865..9b7a9f9 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -175,7 +175,7 @@ function parseNumericExpression(raw: string): number | null {
 
   // Thousands-separated integer/decimal like 1,500 or 1,500.5, or a decimal
   // comma like 45,5 (the same quantity as 45.5).
-  const normalizedNum = /^-?[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?$/.test(cleaned)
+  const normalizedNum = /^-?[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\.[0-9]+)?$/.test(cleaned)
     ? cleaned.replace(/,/g, '')
     : /^-?[0-9]+,[0-9]+$/.test(cleaned)
       ? cleaned.replace(',', '.')
@@ -197,7 +197,7 @@ type CandidateMatch = {
 
 // Number pattern supporting integers, decimals, thousands commas, and pipe/wrench fractions.
 const SINGLE_NUM =
-  '(?:[0-9]+-[0-9]+\\/[0-9]+|[0-9]+\\/[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]+)?|[0-9]+,[0-9]+|[0-9]+(?:\\.[0-9]+)?)';
+  '(?:[0-9]+-[0-9]+\\/[0-9]+|[0-9]+\\/[0-9]+|[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\\.[0-9]+)?|[0-9]+,[0-9]+|[0-9]+(?:\\.[0-9]+)?)';
 // "20-25", "20 to 25", "between 20 and 25", "20 or 25", "٢٠ إلى ٢٥", "٢٠ و٢٥" (Arabic "and" is attached).
 const RANGE_SEP =
   '(?:\\s*(?:-|to|إلى|الى|حتى|±|\\+\\/-|\\+-)\\s*|\\s+(?:and|or|أو|او)\\s+|\\s+و\\s*)';
diff --git a/projects/sanad/product/src/modules/guides/checks.ts b/projects/sanad/product/src/modules/guides/checks.ts
index ac3e443..a2c5bd1 100644
--- a/projects/sanad/product/src/modules/guides/checks.ts
+++ b/projects/sanad/product/src/modules/guides/checks.ts
@@ -116,6 +116,12 @@ function parseGuidePath(path: string): PathSegment[] {
   return segments;
 }
 
+// The same field written as "steps.0.instructions.0" or
+// "steps[0].instructions[0]" has one canonical form.
+export function canonicalGuidePath(path: string): string {
+  return parseGuidePath(path).join('.');
+}
+
 const UNSAFE_PATH_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);
 
 function hasUnsafePathSegment(segments: readonly PathSegment[]): boolean {
@@ -749,21 +755,31 @@ export function sanitizeGuideReferences(
 }
 
 const EN_VAGUE_PATTERN =
-  /^(?:remove|take\s+(?:off|out)|pull\s+(?:out|off)|detach|disconnect|connect|attach|reconnect|loosen|tighten|unscrew|screw|open|close|cut|replace|install|turn|push|pull|lift|clean|wipe|check|test|use|put|place|mix|apply|add|set|adjust|unplug|plug|hold|move|shake|stir)\s+(?:(?:the|a|an|this|that|your|my|it)\s+)?[\p{L}\p{N}-]+(?:\s+[\p{L}\p{N}-]+){0,4}\.?$/iu;
+  /^(?:remove|take\s+(?:off|out)|pull\s+(?:out|off)|detach|disconnect|connect|attach|reconnect|loosen|tighten|unscrew|screw|open|close|cut|replace|install|turn|push|pull|lift|clean|wipe|check|test|use|put|place|mix|apply|add|set|adjust|unplug|plug|hold|move|shake|stir)\s+(?:(?:the|a|an|this|that|your|my|it)\s+)?[\p{L}\p{N}-]+(?:\s+[\p{L}\p{N}-]+){0,8}\.?$/iu;
 
 const AR_VAGUE_PATTERN =
-  /^(?:ازل|انزع|فك|اربط|اربطي|صل|وصل|افتح|اغلق|اقطع|استبدل|ابدل|ركب|نظف|افحص|اختبر|ضع|اسحب|ادفع|ارفع|استخدم|امزج|اضف|شد|ارخ|ادر|اقلب|اخرج|افصل|اشبك|صب|اسكب|جفف|امسح|حرك|ثبت)\s+(?:ال|الـ)?[\p{L}\p{N}]+(?:\s+[\p{L}\p{N}]+){0,4}\.?$/iu;
-
-function normalizeVagueText(text: string): string {
+  /^(?:(?:ازيلي|ازيلوا)|(?:ازل|انزع|فك|اربط|صل|وصل|افتح|اغلق|اقطع|استبدل|ابدل|ركب|نظف|افحص|اختبر|ضع|اسحب|ادفع|ارفع|استخدم|امزج|اضف|شد|ارخ|ادر|اقلب|اخرج|افصل|اشبك|صب|اسكب|جفف|امسح|حرك|ثبت)(?:ي|وا)?)\s+(?:ال|الـ)?[\p{L}\p{N}]+(?:\s+[\p{L}\p{N}]+){0,4}\.?$/iu;
+
+// Invisible format characters (soft hyphen, Arabic letter mark, Mongolian
+// vowel separator, zero-width and bidi controls, word joiner and invisible
+// operators, BOM) and Arabic diacritics/tatweel, removed before any matching.
+const SAFETY_MATCH_STRIP_RE =
+  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u064B-\u0670\u0640]/g;
+
+// One normalizer for every safety and wording check: NFKC folds full-width and
+// compatibility forms, invisible characters are removed, and the Arabic alef
+// forms are unified.
+export function normalizeSafetyMatchText(text: string): string {
   return text
     .normalize('NFKC')
-    .replace(
-      /[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF\u00AD]/g,
-      '',
-    )
+    .replace(SAFETY_MATCH_STRIP_RE, '')
     .replace(/[أإآٱ]/g, 'ا');
 }
 
+function normalizeVagueText(text: string): string {
+  return normalizeSafetyMatchText(text);
+}
+
 function splitSentences(text: string): string[] {
   return text
     .split(/(?<=[.!?؟۔])\s+|\r?\n+/u)
@@ -801,7 +817,7 @@ export function isVagueInstruction(text: string): boolean {
       return true;
     }
     if (
-      /^(?:صل|ازل|انزع|فك|اربط|افتح|اغلق|اقطع|استبدل|ركب|نظف|افحص|افصل)/u.test(
+      /^(?:ازيلي|ازيلوا|(?:صل|ازل|انزع|فك|اربط|افتح|اغلق|اقطع|استبدل|ركب|نظف|افحص|افصل)(?:ي|وا)?)/u.test(
         normalized,
       )
     ) {
@@ -1075,12 +1091,13 @@ export function applyRepairPatches(
   const next = deepClone(content);
   const appliedFields: string[] = [];
   for (const patch of patches) {
+    // Repair answers are untrusted AI output: only replace a field that
+    // already exists with a value of the same shape, never add a new field.
     const existing = getGuideValueAtPath(next, patch.path);
     const compatible = Array.isArray(patch.value)
-      ? existing === undefined ||
-        (Array.isArray(existing) &&
-          existing.every((item) => typeof item === 'string'))
-      : typeof existing === 'string' || existing === undefined;
+      ? Array.isArray(existing) &&
+        existing.every((item) => typeof item === 'string')
+      : typeof existing === 'string';
     if (!compatible) {
       continue;
     }
@@ -1101,38 +1118,205 @@ function localized(
   return locale === 'ar' ? ar : en;
 }
 
-const HANDS_ON_VERB_RE =
-  /\b(?:remov(?:e|es|ed|ing)|tak(?:e|es|ing|en)\s+(?:off|out|apart|down|away|up)|unscrew(?:s|ed|ing)?|unbolt(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|reconnect(?:s|ed|ing)?|connect(?:s|ed|ing)?|attach(?:es|ed|ing)?|detach(?:es|ed|ing)?|loosen(?:s|ed|ing)?|tighten(?:s|ed|ing)?|adjust(?:s|ed|ing)?|install(?:s|ed|ing)?|replac(?:e|es|ed|ing)|cut(?:s|ting)?|drill(?:s|ed|ing)?|dismantl(?:e|es|ed|ing)|disassembl(?:e|es|ed|ing)|solder(?:s|ed|ing)?|weld(?:s|ed|ing)?|wir(?:e|es|ed|ing)|splic(?:e|es|ed|ing)|strip(?:s|ping|ped)?|pry(?:ing)?|pried|fit(?:s|ting|ted)?|mount(?:s|ed|ing)?|assembl(?:e|es|ed|ing)|drain(?:s|ed|ing)?|flush(?:es|ed|ing)?|discharg(?:e|es|ed|ing)?|open(?:s|ing)?\s+(?:the\s+)?(?:panel|cover|case|casing|housing))\b/iu;
-
-const ARABIC_MATCH_MARKS_RE =
-  /[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF\u00AD]/g;
+// People, ignition sources and flammable things are moved away from danger,
+// not taken apart: "remove the children", "take everyone out" or "remove
+// flammable materials" is safety advice.
+const PEOPLE_OBJECT = String.raw`(?:the\s+|any\s+|all\s+)?(?:yourself|everyone|everybody|people|persons?|children|kids|pets|animals|anyone|family|others|occupants|ignition\s+sources?|sources?\s+of\s+ignition|naked\s+flames?|flames?|flammable|combustible)\b`;
+
+// A word inside the same clause (no punctuation), used for split verbs such as
+// "take the old valve off".
+const CLAUSE_WORD = String.raw`[\p{L}\p{N}'’-]+\s+`;
+
+const HANDS_ON_VERB_RE = new RegExp(
+  String.raw`\b(?:` +
+    String.raw`remov(?:e|es|ed|ing)(?!\s+${PEOPLE_OBJECT})` +
+    String.raw`|tak(?:e|es|ing|en)\s+(?:off|out|apart|down|away|up)\b` +
+    String.raw`|(?:tak(?:e|es|ing|en)|took)\s+(?!${PEOPLE_OBJECT})(?:${CLAUSE_WORD}){1,6}?(?:off|out|apart|down)\b` +
+    String.raw`|undo(?:es|ing|ne)?|unfasten(?:s|ed|ing)?|unclip(?:s|ped|ping)?|unhook(?:s|ed|ing)?` +
+    String.raw`|pull(?:s|ed|ing)?\s+(?!${PEOPLE_OBJECT})(?:${CLAUSE_WORD}){0,6}?(?:off|out|apart|free|away)\b` +
+    String.raw`|screw(?:s|ed|ing)?\s+(?:it\s+|them\s+)?(?:in|on|down|back|together)\b` +
+    String.raw`|unscrew(?:s|ed|ing)?|unbolt(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|reconnect(?:s|ed|ing)?|connect(?:s|ed|ing)?|attach(?:es|ed|ing)?|detach(?:es|ed|ing)?|loosen(?:s|ed|ing)?|tighten(?:s|ed|ing)?|adjust(?:s|ed|ing)?|install(?:s|ed|ing)?|replac(?:e|es|ed|ing)|cut(?:s|ting)?|drill(?:s|ed|ing)?|dismantl(?:e|es|ed|ing)|disassembl(?:e|es|ed|ing)|solder(?:s|ed|ing)?|weld(?:s|ed|ing)?|wir(?:e|es|ed|ing)|splic(?:e|es|ed|ing)|strip(?:s|ping|ped)?|pry(?:ing)?|pried|fit(?:s|ting|ted)?|mount(?:s|ed|ing)?|assembl(?:e|es|ed|ing)|drain(?:s|ed|ing)?|flush(?:es|ed|ing)?|discharg(?:e|es|ed|ing)?|open(?:s|ing)?\s+(?:the\s+)?(?:panel|cover|case|casing|housing)` +
+    String.raw`)\b`,
+  'iu',
+);
 
-function stripArabicMatchMarks(text: string): string {
-  return text.replace(ARABIC_MATCH_MARKS_RE, '');
+// Kept for callers that only need Arabic folding; it is the shared normalizer.
+function normalizeArabicMatchText(text: string): string {
+  return normalizeSafetyMatchText(text);
 }
 
-function normalizeArabicMatchText(text: string): string {
-  return stripArabicMatchMarks(text.normalize('NFKC')).replace(/[أإآٱ]/g, 'ا');
+// Arabic hands-on wording, matched as whole words after removing the
+// attached prefixes و/ف, then ب/ل, then ال. Imperatives (with feminine ي and
+// plural وا forms) and verbal nouns ("قم بإزالة ..."). "صف" is not listed:
+// "وصف" (description) would match it once و is removed.
+const AR_HANDS_ON_WORDS = new Set<string>([
+  // Imperatives.
+  'ازل', 'ازيلي', 'ازيلوا',
+  'انزع', 'انزعي', 'انزعوا',
+  'فك', 'فكي', 'فكوا',
+  'فكك', 'فككي', 'فككوا',
+  'اربط', 'اربطي', 'اربطوا',
+  'صل', 'صلي', 'صلوا',
+  'وصل', 'وصلي', 'وصلوا',
+  'اوصل', 'اوصلي', 'اوصلوا',
+  'اقطع', 'اقطعي', 'اقطعوا',
+  'قص', 'قصي', 'قصوا',
+  'استبدل', 'استبدلي', 'استبدلوا',
+  'ابدل', 'ابدلي', 'ابدلوا',
+  'ركب', 'ركبي', 'ركبوا',
+  'شد', 'شدي', 'شدوا',
+  'ارخ', 'ارخي', 'ارخوا',
+  'ادر', 'اديري', 'اديروا',
+  'اثقب', 'اثقبي', 'اثقبوا',
+  'اسحب', 'اسحبي', 'اسحبوا',
+  'اقتلع', 'اقتلعي', 'اقتلعوا',
+  'ازح', 'ازيحي', 'ازيحوا',
+  'افرغ', 'افرغي', 'افرغوا',
+  'اخلع', 'اخلعي', 'اخلعوا',
+  // Verbal nouns.
+  'ازالة', 'نزع', 'تفكيك', 'ربط', 'توصيل', 'قطع', 'استبدال', 'تبديل',
+  'تغيير', 'تركيب', 'ارخاء', 'لحم', 'ثقب', 'اخراج', 'سحب', 'خلع',
+]);
+
+// "افصل/فصل" (disconnect) is hands-on only for a pipe or wire; for power or
+// water it is isolation.
+const AR_DISCONNECT_WORDS = new Set(['افصل', 'افصلي', 'افصلوا', 'فصل']);
+const AR_PIPE_WIRE_OBJECT_RE = /^(?:ال)?(?:انبوب|خرطوم|وصلة|وصله|سلك|اسلاك)/u;
+// "افتح" (open) is hands-on only for a panel, cover or casing.
+const AR_OPEN_WORDS = new Set(['افتح', 'افتحي', 'افتحوا', 'فتح']);
+const AR_OPEN_OBJECT_RE = /^(?:ال)?(?:لوحة|لوحه|غطاء|هيكل)/u;
+// "اخرج" is both "take out" and "go out"; "اخرج من المنزل" is evacuation.
+const AR_TAKE_OUT_WORDS = new Set(['اخرج', 'اخرجي', 'اخرجوا']);
+const AR_EXIT_FOLLOWERS = new Set([
+  'من', 'الى', 'فورا', 'حالا', 'بسرعة', 'خارج', 'للخارج', 'بعيدا',
+]);
+// "غير" is "change" at the start of an instruction but "not/other" elsewhere.
+const AR_CHANGE_WORDS = new Set(['غير', 'غيري', 'غيروا']);
+const AR_CHANGE_OBJECT_RE = /^(?:ال|هذه$|هذا$|ذلك$|تلك$)/u;
+// "أزل المواد القابلة للاشتعال" (remove flammable materials) and "أزل
+// العوائق" are safety advice, not hands-on work.
+const AR_REMOVE_WORDS = new Set(['ازل', 'ازيلي', 'ازيلوا', 'ازالة']);
+const AR_SAFE_REMOVAL_OBJECTS = new Set([
+  'الاطفال', 'الناس', 'الاشخاص', 'الحيوانات', 'العوائق', 'مصادر',
+]);
+// "قطع الغيار" are spare parts, not cutting.
+const AR_CUT_WORDS = new Set(['قطع']);
+
+function arabicWordCandidates(word: string): string[] {
+  const stage1 = [word];
+  if (word.length > 2 && /^[وف]/u.test(word)) {
+    stage1.push(word.slice(1));
+  }
+  const stage2 = [...stage1];
+  for (const candidate of stage1) {
+    if (candidate.length > 2 && /^[بل]/u.test(candidate)) {
+      stage2.push(candidate.slice(1));
+    }
+  }
+  const stage3 = [...stage2];
+  for (const candidate of stage2) {
+    if (candidate.length > 3 && candidate.startsWith('ال')) {
+      stage3.push(candidate.slice(2));
+    }
+  }
+  return stage3;
 }
 
-const AR_HANDS_ON_VERB_RE =
-  /(?:ازل|انزع|فك|اربط|صل|وصل|اوصل|افتح\s+(?:ال)?(?:لوحة|غطاء|هيكل)|اقطع|استبدل|ابدل|غير\s+(?:ال|الق|هذه|ذلك)|ركب|شد|ارخ|ادر|فصل|اعد\s+توصيل|لحم|ثقب|قص|جفف|افرغ|صف|فكك|اخرج|اسحب|اقتلع|ازح|حرك)/u;
+function arabicClauseHasHandsOn(clause: string): boolean {
+  const words = clause.split(/[^\p{L}]+/u).filter((word) => word.length > 0);
+  for (let index = 0; index < words.length; index += 1) {
+    const candidates = arabicWordCandidates(words[index]!);
+    const next = words[index + 1] ?? '';
+    if (candidates.some((candidate) => AR_DISCONNECT_WORDS.has(candidate))) {
+      if (AR_PIPE_WIRE_OBJECT_RE.test(next)) {
+        return true;
+      }
+      continue;
+    }
+    if (candidates.some((candidate) => AR_OPEN_WORDS.has(candidate))) {
+      if (AR_OPEN_OBJECT_RE.test(next)) {
+        return true;
+      }
+      continue;
+    }
+    if (candidates.some((candidate) => AR_TAKE_OUT_WORDS.has(candidate))) {
+      if (next && !AR_EXIT_FOLLOWERS.has(next)) {
+        return true;
+      }
+      continue;
+    }
+    if (candidates.some((candidate) => AR_CHANGE_WORDS.has(candidate))) {
+      if (index === 0 && AR_CHANGE_OBJECT_RE.test(next)) {
+        return true;
+      }
+      continue;
+    }
+    if (candidates.some((candidate) => AR_CUT_WORDS.has(candidate)) && next === 'الغيار') {
+      continue;
+    }
+    if (
+      candidates.some((candidate) => AR_REMOVE_WORDS.has(candidate)) &&
+      (AR_SAFE_REMOVAL_OBJECTS.has(next) ||
+        (/^(?:ال)?مواد$/u.test(next) && (words[index + 2] ?? '').startsWith('القابلة')))
+    ) {
+      continue;
+    }
+    if (candidates.some((candidate) => AR_HANDS_ON_WORDS.has(candidate))) {
+      return true;
+    }
+  }
+  return false;
+}
 
 const NEGATIVE_TOKEN_RE =
-  /\b(?:do\s+not|don't|don’t|never|avoid|without)\b|(?:^|[^\p{L}])(?:لا|ولا|لم|ولم|لن|ولن|تجنب|اياك|إياك|ممنوع|عدم)(?=$|[^\p{L}])/iu;
+  /\b(?:do\s+not|don't|don’t|must\s+not|mustn['’]t|should\s+not|shouldn['’]t|cannot|can['’]t|no\s+need\s+to|never|avoid|without)\b|(?:^|[^\p{L}])(?:لا|ولا|لم|ولم|لن|ولن|تجنب|اياك|إياك|ممنوع|عدم)(?=$|[^\p{L}])/iu;
+
+const ISOLATION_TARGET_WORDS_EN =
+  '(?:water|power|electricity|gas|supply|mains|heater|appliance|pump|engine|breaker|circuit|stopcock)';
+
+const ISOLATION_STEP_RE = new RegExp(
+  String.raw`(?:\b(?:turn\s+off|switch\s+off|shut\s+off` +
+    String.raw`|(?:turn|switch|shut)\s+(?:the\s+|your\s+)?(?:[\p{L}-]+\s+){0,3}?${ISOLATION_TARGET_WORDS_EN}\s+off` +
+    String.raw`|unplug|pull\s+(?:out\s+)?(?:the\s+)?(?:power\s+)?plug(?:\s+out)?|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device|unit)(?!\s+(?:pipe|hose|line|cable|wire|lead|fitting|connection)s?\b)` +
+    String.raw`|cut\s+(?:off\s+)?(?:the\s+)?(?:power|electricity|gas|water|fuel)(?:\s+supply)?(?!\s+(?:pipe|hose|line|cable|wire|lead|fitting|connection)s?\b)` +
+    String.raw`|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|trip\s+the\s+breaker|switch\s+off\s+the\s+breaker|lock\s*(?:out)?|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|depressuri[sz]e|relieve\s+(?:the\s+)?pressure|release\s+(?:the\s+)?pressure|drain\s+(?:the\s+)?(?:water|tank|system)|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?(?:ignition\s+)?key|discharge\s+(?:the\s+)?capacitors?|let\s+(?:the\s+)?(?:engine|tank)\s+cool)\b` +
+    String.raw`|(?:[اأ]طفئ|[اأ]غلق\s+(?:[اأ]قرب\s+)?(?:ال)?(?:صمام|محبس|مفتاح|قاطع|مدخل|مصدر|اسطوانة|[اأ]سطوانة|ماء|مياه|[اإ]مداد|الماء|المياه|الامداد|[اإ]لامداد)` +
+    String.raw`|افصل(?!(?:ي|وا)?\s+(?:ال)?(?:انبوب|خرطوم|وصلة|وصله|سلك|اسلاك))` +
+    String.raw`|ا?قطع(?:ي|وا)?\s+(?:ال)?(?:كهرباء|تيار|ماء|مياه|غاز|امداد|طاقة)|(?:انزع|ازل|اسحب)(?:ي|وا)?\s+(?:ال)?مفتاح` +
+    String.raw`|اعزل|(?<![\p{L}])[وف]?عزل\s+(?:[\p{L}]+\s+){0,3}?(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)` +
+    String.raw`|اقفل\s+(?:ال)?(?:قاطع|مفتاح|صمام|محبس|مدخل)|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|خفف\s+(?:ال)?ضغط|فرغ\s+(?:ال)?(?:ماء|خزان)|ارفع\s+(?:ال)?مركبة|شغل\s+فرامل\s+اليد))`,
+  'iu',
+);
 
-const ISOLATION_STEP_RE =
-  /(?:\b(?:turn\s+off|switch\s+off|shut\s+off|unplug|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device|unit)|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|trip\s+the\s+breaker|switch\s+off\s+the\s+breaker|lock\s*(?:out)?|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|depressuri[sz]e|relieve\s+(?:the\s+)?pressure|release\s+(?:the\s+)?pressure|drain\s+(?:the\s+)?(?:water|tank|system)|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?key|let\s+(?:the\s+)?(?:engine|tank)\s+cool)\b|(?:[اأ]طفئ|[اأ]غلق\s+(?:[اأ]قرب\s+)?(?:ال)?(?:صمام|محبس|مفتاح|قاطع|مدخل|مصدر|اسطوانة|[اأ]سطوانة|ماء|مياه|[اإ]مداد|الماء|المياه|الامداد|[اإ]لامداد)|افصل|اعزل|عزل|اقفل\s+(?:ال)?(?:قاطع|مفتاح|صمام|محبس|مدخل)|[اأ]طفئ\s+(?:ال)?قاطع|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|خفف\s+(?:ال)?ضغط|فرغ\s+(?:ال)?(?:ماء|خزان)|ارفع\s+(?:ال)?مركبة|شغل\s+فرامل\s+اليد))/iu;
+const ISOLATION_STEP_GLOBAL_RE = new RegExp(ISOLATION_STEP_RE.source, 'giu');
 
 const ISOLATION_REQUIREMENT_RE =
   /(?:\b(?:unplug|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device)|switch\s+off|turn\s+off|shut\s+off|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|breaker|lock\s*or\s*tag|lockout|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|relieve\s+(?:the\s+)?(?:fuel\s+)?pressure|depressuri[sz]e|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?key|turn\s+the\s+heat\s+off|switch\s+off|let\s+(?:the\s+)?(?:engine|tank)\s+cool|close\s+(?:the\s+)?cold\s+water)\b|(?:[اأ]طفئ|[اأ]غلق|افصل|اعزل|عزل|القاطع|صمام\s*العزل|صمام|المفتاح\s*الرئيسي|[اأ]قرب\s+صمام|خفف\s+(?:ال)?ضغط|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|[اأ]غلق\s+(?:مدخل\s+)?(?:ال)?ماء|شغل\s+فرامل\s+اليد))/iu;
 
-const ISOLATION_TARGET_EN_RE =
-  /\b(?:isolat(?:e|ed|es|ing))\b[^.!?؟۔]{0,48}\b(?:water|supply|electricity|power|gas|energy|fuel|heater|appliance|circuit|pump|steam|system|mains|valve|breaker|pipe)\b|\b(?:water|supply|electricity|power|gas|energy|fuel|heater|appliance|circuit|pump|steam|system|mains|valve|breaker|pipe)\b[^.!?؟۔]{0,48}\bisolat(?:e|ed|es|ing)\b/iu;
+const ISOLATION_TARGET_NOUNS_EN =
+  '(?:water|supply|electricity|power|gas|energy|fuel|heater|appliance|circuit|pump|steam|system|mains|valve|breaker|pipe)';
+
+// A word between "isolate" and its target; a preposition means the target is
+// a place ("isolated from the area near the water heater"), not the object.
+const ISOLATION_GAP_WORD = String.raw`(?:(?!(?:from|near|away|around|beside|by|in|at|of)\s)[\p{L}-]+\s+)`;
+
+const ISOLATION_TARGET_EN_RE = new RegExp(
+  String.raw`\bisolat(?:e|es|ing)\s+(?:the\s+|your\s+)?${ISOLATION_GAP_WORD}{0,3}?${ISOLATION_TARGET_NOUNS_EN}\b` +
+    String.raw`|\b${ISOLATION_TARGET_NOUNS_EN}\s+(?:is|are|has\s+been|have\s+been|was)\s+(?:now\s+)?isolated\b`,
+  'iu',
+);
+
+const ISOLATION_TARGET_NOUNS_AR =
+  '(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)';
 
-const ISOLATION_TARGET_AR_RE =
-  /(?:عزل|معزول|معزولة|عزلت)[^.!?؟۔]{0,48}(?:الماء|المياه|الكهرباء|الطاقة|الغاز|المصدر|الامداد|الامداد|الصمام|الدائرة|القاطع|المضخة|السخان)|(?:الماء|المياه|الكهرباء|الطاقة|الغاز|المصدر|الامداد|الامداد|الصمام|الدائرة|القاطع|المضخة|السخان)[^.!?؟۔]{0,48}(?:عزل|معزول|معزولة)/u;
+const ISOLATION_TARGET_AR_RE = new RegExp(
+  String.raw`(?<![\p{L}])[وف]?(?:اعزل|عزل)(?:ي|وا)?\s+(?:[\p{L}]+\s+){0,3}?${ISOLATION_TARGET_NOUNS_AR}(?![\p{L}])` +
+    String.raw`|(?<![\p{L}])${ISOLATION_TARGET_NOUNS_AR}\s+(?:الان\s+)?(?:معزول|معزولة)(?![\p{L}])`,
+  'u',
+);
 
+// Each field is its own line, so a clause never runs from one field into the
+// next.
 function stepText(step: GuideStep): string {
   return [
     step.title,
@@ -1141,7 +1325,7 @@ function stepText(step: GuideStep): string {
     step.observe,
     step.doneWhen,
     ...step.warnings,
-  ].join(' ');
+  ].join('\n');
 }
 
 function stepIsolationText(step: GuideStep): string {
@@ -1151,65 +1335,97 @@ function stepIsolationText(step: GuideStep): string {
     ...step.instructions,
     step.observe,
     step.doneWhen,
-  ].join(' ');
+  ].join('\n');
 }
 
-function positiveSentenceText(text: string): string {
-  const clauses = text.split(
-    /\r?\n|(?<=[.!?؟۔])\s+|[,;،؛]|\s+(?:and|then|but|so|or)\s+|\s+(?:ثم|لكن|أو|او)\s+/u,
-  );
+const CLAUSE_BREAK_RE = /\r?\n|(?<=[.!?؟۔])\s+|[,;،؛]/u;
+const CONJUNCTION_SPLIT_RE = /\s+(and|then|but|so|or|nor|ثم|لكن|أو|او)\s+/u;
+const ALTERNATIVE_CONJUNCTION_RE = /^(?:or|nor|أو|او)$/u;
+
+// Splits text into clauses and cuts each clause at its first negation, so
+// "Do not remove the cover" or "You must not turn off the water" count as
+// neither hands-on nor isolation. A negation also covers the alternatives
+// joined to it by "or": "Do not force a seized valve or old plastic fitting".
+function positiveClauses(text: string): string[] {
   const positive: string[] = [];
-  for (const raw of clauses) {
-    let clause = raw.trim();
-    if (!clause) {
-      continue;
-    }
-    const negation = NEGATIVE_TOKEN_RE.exec(clause);
-    if (negation) {
-      clause = clause.slice(0, negation.index).trim();
-    }
-    if (clause.length > 0) {
-      positive.push(clause);
+  for (const segment of text.split(CLAUSE_BREAK_RE)) {
+    // With the capture group, odd entries are the conjunctions.
+    const parts = segment.split(CONJUNCTION_SPLIT_RE);
+    let negated = false;
+    for (let index = 0; index < parts.length; index += 2) {
+      const conjunction = index > 0 ? (parts[index - 1] ?? '') : '';
+      if (negated && ALTERNATIVE_CONJUNCTION_RE.test(conjunction)) {
+        continue;
+      }
+      negated = false;
+      let clause = (parts[index] ?? '').trim();
+      const negation = NEGATIVE_TOKEN_RE.exec(clause);
+      if (negation) {
+        clause = clause.slice(0, negation.index).trim();
+        negated = true;
+      }
+      if (clause.length > 0) {
+        positive.push(clause);
+      }
     }
   }
-  return positive.join(' ');
+  return positive;
+}
+
+function positiveSentenceText(text: string): string {
+  return positiveClauses(text).join(' ');
 }
 
 function containsHandsOnAction(text: string): boolean {
-  const positiveText = positiveSentenceText(text);
-  return (
-    HANDS_ON_VERB_RE.test(positiveText) ||
-    AR_HANDS_ON_VERB_RE.test(normalizeArabicMatchText(positiveText))
+  return positiveClauses(normalizeSafetyMatchText(text)).some(
+    (clause) => HANDS_ON_VERB_RE.test(clause) || arabicClauseHasHandsOn(clause),
   );
 }
 
 function containsIsolationAction(text: string): boolean {
-  const positiveText = positiveSentenceText(text);
-  return (
-    ISOLATION_STEP_RE.test(positiveText) ||
-    ISOLATION_STEP_RE.test(normalizeArabicMatchText(positiveText))
+  return positiveClauses(normalizeSafetyMatchText(text)).some((clause) =>
+    ISOLATION_STEP_RE.test(clause),
   );
 }
 
+// Removes a reason clause such as "before loosening fittings" or "قبل فك
+// الوصلات", stopping at the next comma or sentence end. "Before you start,
+// unscrew ..." is not a reason clause, so the action after the comma stays.
+// "after ..." is not removed: what comes after "after" is work done first.
 function withoutRationaleClauses(text: string): string {
   return text
-    .replace(/\b(?:before|prior\s+to|after)\b[^.!?؟۔]*/giu, ' ')
-    .replace(/(?:قبل|بعد)[^.!?؟۔]*/gu, ' ');
+    .replace(/\b(?:before|prior\s+to)\s+\p{L}+ing\b[^.!?؟۔,;،\n]*/giu, ' ')
+    .replace(/(?<![\p{L}])[وف]?قبل\s+[^.!?؟۔,;،\n]*/gu, ' ');
+}
+
+// True when the text holds a hands-on action other than its isolation
+// wording ("Disconnect the power", "افصل الكهرباء") and its reason clauses.
+function handsOnOutsideIsolation(text: string): boolean {
+  const normalized = normalizeSafetyMatchText(text);
+  const rest = withoutRationaleClauses(
+    normalized.replace(ISOLATION_STEP_GLOBAL_RE, ' '),
+  );
+  return containsHandsOnAction(rest);
+}
+
+// A free-text entry is hands-on when it holds a hands-on action; an isolation
+// instruction ("Turn off the gas at the meter.") is judged without its
+// isolation wording.
+function entryIsHandsOn(text: string): boolean {
+  return containsIsolationAction(text)
+    ? handsOnOutsideIsolation(text)
+    : containsHandsOnAction(text);
 }
 
 export function stepIsHandsOn(step: GuideStep): boolean {
   const normalizedKind = normalizeGuideStepKind(step.kind);
   const text = stepText(step);
-  const isolation = containsIsolationAction(text);
-  if (isolation && !containsHandsOnAction(withoutRationaleClauses(text))) {
-    return false;
+  if (containsIsolationAction(text)) {
+    return handsOnOutsideIsolation(text);
   }
   if (containsHandsOnAction(text)) {
     return true;
   }
-  if (isolation) {
-    return false;
-  }
   if (
     normalizedKind === 'make_safe' ||
     normalizedKind === 'understand' ||
@@ -1229,11 +1445,11 @@ export function stepIsIsolation(step: GuideStep): boolean {
     return true;
   }
   const normalizedKind = normalizeGuideStepKind(step.kind);
-  const positiveText = positiveSentenceText(text);
+  const positiveText = positiveSentenceText(normalizeSafetyMatchText(text));
   if (
     normalizedKind === 'make_safe' &&
     (ISOLATION_TARGET_EN_RE.test(positiveText) ||
-      ISOLATION_TARGET_AR_RE.test(normalizeArabicMatchText(positiveText)))
+      ISOLATION_TARGET_AR_RE.test(positiveText))
   ) {
     return true;
   }
@@ -1407,6 +1623,10 @@ function makeSafeFallbackSteps(
   ];
 }
 
+function keepSafeEntries(entries: readonly string[]): string[] {
+  return entries.filter((entry) => !entryIsHandsOn(entry));
+}
+
 export function enforceProfessionalOnly(
   content: GuideContent,
   opts: {
@@ -1436,14 +1656,21 @@ export function enforceProfessionalOnly(
 
   for (const step of next.steps) {
     const normalizedKind = normalizeGuideStepKind(step.kind);
-    const hasHandsOnText = containsHandsOnAction(stepText(step));
+    const text = stepText(step);
+    // A make-safe step is judged without its isolation wording and reason
+    // clause, so "Disconnect the power at the main breaker." stays.
+    const isolationStep =
+      (normalizedKind === null || normalizedKind === 'make_safe') &&
+      containsIsolationAction(text);
+    const hasHandsOnText = isolationStep
+      ? handsOnOutsideIsolation(text)
+      : containsHandsOnAction(text);
     const kindAllowed = normalizedKind === null
       ? !hasHandsOnText
       : isProfessionalOnlyStepKind(normalizedKind);
 
     if (kindAllowed && !hasHandsOnText) {
       if (!normalizedKind) {
-        const text = stepText(step);
         step.kind = /ask|call|professional|اسأل|اتصل|فني/iu.test(text)
           ? 'ask'
           : /safe|isolate|unplug|turn off|أمان|اعزل|افصل/iu.test(text)
@@ -1454,15 +1681,14 @@ export function enforceProfessionalOnly(
       } else {
         step.kind = normalizedKind;
       }
-      step.mistakes = step.mistakes.filter(
-        (entry) => !containsHandsOnAction(entry),
-      );
+      step.mistakes = keepSafeEntries(step.mistakes);
       step.problems = step.problems.filter(
         (problem) =>
-          !containsHandsOnAction(
-            `${problem.sign} ${problem.cause} ${problem.action}`,
-          ),
+          !entryIsHandsOn(problem.sign) &&
+          !entryIsHandsOn(problem.cause) &&
+          !entryIsHandsOn(problem.action),
       );
+      step.warnings = keepSafeEntries(step.warnings);
       kept.push(step);
     } else {
       removedStepKeys.push(step.key);
@@ -1471,9 +1697,30 @@ export function enforceProfessionalOnly(
   }
   next.troubleshooting = next.troubleshooting.map((item) => ({
     ...item,
-    diagnose: item.diagnose.filter((entry) => !containsHandsOnAction(entry)),
-    fix: item.fix.filter((entry) => !containsHandsOnAction(entry)),
+    diagnose: keepSafeEntries(item.diagnose),
+    fix: keepSafeEntries(item.fix),
   }));
+  // Professional-only guides never show the dangerous part step by step, in
+  // any free-text list.
+  next.finalCheck = {
+    ...next.finalCheck,
+    checklist: next.finalCheck.checklist.filter((item) => !entryIsHandsOn(item.text)),
+    tests: keepSafeEntries(next.finalCheck.tests),
+    expected: keepSafeEntries(next.finalCheck.expected),
+    maintenance: keepSafeEntries(next.finalCheck.maintenance),
+  };
+  next.preparation = {
+    workspace: keepSafeEntries(next.preparation.workspace),
+    inspect: keepSafeEntries(next.preparation.inspect),
+    isolate: keepSafeEntries(next.preparation.isolate),
+    precautions: keepSafeEntries(next.preparation.precautions),
+    checkBefore: keepSafeEntries(next.preparation.checkBefore),
+    unsuitableIf: keepSafeEntries(next.preparation.unsuitableIf),
+  };
+  next.emergency = {
+    ...next.emergency,
+    actions: keepSafeEntries(next.emergency.actions),
+  };
 
   let fallbackUsed = false;
   if (kept.length < GUIDE_MIN_STEPS) {
@@ -1543,7 +1790,11 @@ export function insertIsolationStepIfNeeded(
   if (riskLevel === 'low') {
     return { content, inserted: false };
   }
-  const requiredTexts = riskIsolationRequirements(opts.risk, locale);
+  // A professional-only guide never gets hands-on text, not even inside the
+  // inserted isolation step (hazard advice can come from the AI).
+  const requiredTexts = riskIsolationRequirements(opts.risk, locale).filter(
+    (text) => riskLevel !== 'professional_only' || !entryIsHandsOn(text),
+  );
   if (requiredTexts.length === 0) {
     return { content, inserted: false };
   }
diff --git a/projects/sanad/product/src/modules/guides/service.ts b/projects/sanad/product/src/modules/guides/service.ts
index 3226bff..582281f 100644
--- a/projects/sanad/product/src/modules/guides/service.ts
+++ b/projects/sanad/product/src/modules/guides/service.ts
@@ -66,6 +66,7 @@ import { logEvent } from '@/server/log';
 import {
   applyRepairPatches,
   buildGuideSources,
+  canonicalGuidePath,
   checkGuideReferences,
   collectGuideTextFields,
   enforceGuideSafety,
@@ -951,7 +952,13 @@ async function runCheckStage(input: CheckStageInput): Promise<CheckStageOutput>
       input.projectId,
     );
     repairAttempts = 1;
-    const patches = extractRepairPatches(rawRepair);
+    // Apply only patches for the fields that were sent for repair.
+    const sentPaths = new Set(
+      Array.from(issueMap.keys()).map((path) => canonicalGuidePath(path)),
+    );
+    const patches = extractRepairPatches(rawRepair).filter((patch) =>
+      sentPaths.has(canonicalGuidePath(patch.path)),
+    );
     const patched = applyRepairPatches(content, patches);
     content = patched.content;
     repairedFields = patched.appliedFields;
diff --git a/projects/sanad/product/tests/unit/guides/checks.test.ts b/projects/sanad/product/tests/unit/guides/checks.test.ts
index ae0d726..5fbf607 100644
--- a/projects/sanad/product/tests/unit/guides/checks.test.ts
+++ b/projects/sanad/product/tests/unit/guides/checks.test.ts
@@ -1,15 +1,25 @@
 import fs from 'node:fs';
 import path from 'node:path';
 import { describe, expect, it } from 'vitest';
+import { scanClaims } from '@/modules/claims/scan';
 import {
+  applyRepairPatches,
+  canonicalGuidePath,
   checkGuideReferences,
   enforceGuideSafety,
   findVagueInstructions,
   isVagueInstruction,
   maskGuideClaimFindings,
   scanGuideClaims,
+  stepIsHandsOn,
+  stepIsIsolation,
 } from '@/modules/guides/checks';
-import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
+import {
+  guideContentSchema,
+  type GuideContent,
+  type GuideStep,
+} from '@/modules/guides/types';
+import type { RiskAssessment } from '@/modules/safety/types';
 
 function loadContent(filePath: string): GuideContent {
   return guideContentSchema.parse(
@@ -178,3 +188,353 @@ describe('guide checks and fixtures', () => {
     expect(inserted.content.steps[0]?.instructions.join(' ')).toContain('isolation valve');
   });
 });
+
+function plumbing(name = 'plumbing.en.json'): GuideContent {
+  return loadContent(path.join(process.cwd(), 'tests', 'fixtures', 'guides', name));
+}
+
+function waterRisk(level: RiskAssessment['level'] = 'caution'): RiskAssessment {
+  return {
+    projectId: 'p1',
+    level,
+    ruleLevel: level,
+    aiLevel: 'low',
+    aiAvailable: true,
+    reasons: [],
+    hazards: [],
+    requirements: [
+      {
+        itemKey: 'safety:water_plumbing_caution:0',
+        ruleId: 'water_plumbing_caution',
+        text: {
+          en: 'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.',
+          ar: 'أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.',
+        },
+      },
+    ],
+    checklist: [],
+    missingInformation: [],
+    ruleIds: ['water_plumbing_caution'],
+    matchedRuleIds: ['water_plumbing_caution'],
+    professional: null,
+    assessedAt: '2026-12-16T00:00:00.000Z',
+  };
+}
+
+function safeStep(
+  base: GuideStep,
+  key: string,
+  kind: string,
+  instruction: string,
+  title = 'Step',
+): GuideStep {
+  return {
+    ...base,
+    key,
+    kind,
+    title,
+    goal: title,
+    toolKeys: [],
+    materialKeys: [],
+    instructions: [instruction],
+    observe: title,
+    doneWhen: title,
+    mistakes: [],
+    problems: [],
+    warnings: [],
+    factIds: [],
+  };
+}
+
+describe('guide checks after review round 1', () => {
+  it('reads a leading-zero decimal comma as a decimal, and 1,500 as thousands', () => {
+    const text = 'Tighten the retaining nut to 0,125 Nm before refitting the cover.';
+    expect(scanClaims(text, [{ value: 0.125, unit: 'Nm', source: 'user' }])).toEqual([]);
+    const invented = scanClaims(text, [{ value: 125, unit: 'Nm', source: 'user' }]);
+    expect(invented).toHaveLength(1);
+    expect(invented[0]?.start).toBe(text.indexOf('0,125'));
+    expect(
+      scanClaims('The heater draws 1,500 W at full power.', [
+        { value: 1500, unit: 'W', source: 'user' },
+      ]),
+    ).toEqual([]);
+  });
+
+  it('catches vague wording with long objects, invisible characters and Arabic feminine and plural forms', () => {
+    expect(isVagueInstruction('Remove the old gas pipe valve top cap.')).toBe(true);
+    expect(isVagueInstruction('Remove⁠ the old plastic tap cover.')).toBe(true);
+    expect(isVagueInstruction('Remove᠎ the cover.')).toBe(true);
+    expect(isVagueInstruction('أزيلي الغطاء.')).toBe(true);
+    expect(isVagueInstruction('أزيلوا الغطاء.')).toBe(true);
+    expect(isVagueInstruction('افتحي الغطاء.')).toBe(true);
+    expect(isVagueInstruction('ازل الغطاء.')).toBe(true);
+  });
+
+  it('applies repair patches only to existing fields of the same shape', () => {
+    const content = plumbing();
+    const result = applyRepairPatches(content, [
+      { path: 'overview.injectedField', value: 'injected' },
+      { path: 'steps[0].instructions', value: 'not an array' },
+      { path: 'overview.goal', value: ['not', 'a', 'string'] },
+      { path: 'steps[0].title', value: 'A clearer title' },
+    ]);
+    expect(result.appliedFields).toEqual(['steps[0].title']);
+    expect(Reflect.get(result.content.overview, 'injectedField')).toBeUndefined();
+    expect(result.content.overview.goal).toBe(content.overview.goal);
+    expect(result.content.steps[0]?.title).toBe('A clearer title');
+    expect(canonicalGuidePath('steps[0].instructions[1]')).toBe(
+      canonicalGuidePath('steps.0.instructions.1'),
+    );
+  });
+
+  it('keeps safe Arabic professional_only steps whose words only contain hands-on stems', () => {
+    const content = plumbing('plumbing.ar.json');
+    const base = content.steps[0]!;
+    content.steps = [
+      safeStep(base, 'ask', 'ask', 'اتصل بفني غاز مرخص واشرح المشكلة.', 'اسأل الفني'),
+      safeStep(base, 'understand', 'understand', 'اقرأ الملصق واكتب وصف المشكلة.', 'افهم المشكلة'),
+      safeStep(base, 'prep', 'prepare', 'جهز رقم الهاتف ونصف ساعة من وقتك.', 'جهز المعلومات'),
+      safeStep(base, 'safe', 'make_safe', 'أبعد الأطفال عن المكان.', 'اجعل المكان آمنا'),
+    ];
+    const result = enforceGuideSafety(content, {
+      riskLevel: 'professional_only',
+      locale: 'ar',
+    });
+    expect(result.removedStepKeys).toEqual([]);
+    expect(result.professionalOnlyFallback).toBe(false);
+  });
+
+  it('removes Arabic professional_only steps written with verbal nouns, prefixes or pipe disconnection', () => {
+    for (const instruction of [
+      'قم بإزالة غطاء صمام الغاز.',
+      'وفك الصامولة عن الأنبوب.',
+      'افصل الأنبوب عن الصمام.',
+      'افصلي الأنبوب عن الصمام.',
+      'افتحي غطاء الجهاز.',
+      'أزيلي الغطاء القديم.',
+    ]) {
+      const content = plumbing('plumbing.ar.json');
+      content.steps[0] = safeStep(content.steps[0]!, 'danger', 'understand', instruction);
+      const result = enforceGuideSafety(content, {
+        riskLevel: 'professional_only',
+        locale: 'ar',
+      });
+      expect(result.removedStepKeys, instruction).toContain('danger');
+    }
+  });
+
+  it('keeps make-safe isolation steps in professional_only guides in both languages', () => {
+    for (const [instruction, locale] of [
+      ['Disconnect the power at the main breaker.', 'en'],
+      ['Close the nearest isolation valve and open the tap to release pressure before loosening fittings.', 'en'],
+      ['Turn the water off at the isolation valve under the sink.', 'en'],
+      ['افصل الكهرباء من القاطع الرئيسي.', 'ar'],
+      ['أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.', 'ar'],
+    ] as const) {
+      const content = plumbing(locale === 'ar' ? 'plumbing.ar.json' : 'plumbing.en.json');
+      content.steps[0] = safeStep(content.steps[0]!, 'isolate', 'make_safe', instruction);
+      const result = enforceGuideSafety(content, {
+        riskLevel: 'professional_only',
+        locale,
+      });
+      expect(result.removedStepKeys, instruction).not.toContain('isolate');
+      expect(result.content.steps.some((step) => step.key === 'isolate'), instruction).toBe(true);
+    }
+  });
+
+  it('still removes a make-safe step that disconnects a pipe or adds hands-on work after isolating', () => {
+    for (const instruction of [
+      'Disconnect the supply pipe from the valve.',
+      'Turn off the water. Before you start, unscrew the valve body.',
+      'Turn off the gas, then take the regulator off the bottle.',
+      'Isolate the power after removing the cover.',
+    ]) {
+      const content = plumbing();
+      content.steps[0] = safeStep(content.steps[0]!, 'mixed', 'make_safe', instruction);
+      const result = enforceGuideSafety(content, {
+        riskLevel: 'professional_only',
+        locale: 'en',
+      });
+      expect(result.removedStepKeys, instruction).toContain('mixed');
+    }
+  });
+
+  it('treats an action after "Before you start," as hands-on', () => {
+    const base = plumbing().steps[0]!;
+    expect(
+      stepIsHandsOn(
+        safeStep(base, 's', 'make_safe', 'Turn off the water. Before you start, unscrew the valve body.'),
+      ),
+    ).toBe(true);
+    expect(
+      stepIsHandsOn(
+        safeStep(base, 's', 'make_safe', 'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.'),
+      ),
+    ).toBe(false);
+  });
+
+  it('recognises isolation wording only when the target is what is isolated', () => {
+    const base = plumbing().steps[0]!;
+    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'Isolate the water supply at the stopcock.'))).toBe(true);
+    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'The heater is now isolated.'))).toBe(true);
+    expect(
+      stepIsIsolation(
+        safeStep(base, 's', 'make_safe', 'Keep children and pets isolated from the work area near the water heater while you work.'),
+      ),
+    ).toBe(false);
+    expect(stepIsIsolation(safeStep(base, 's', 'make_safe', 'Turn the water off at the isolation valve under the sink.'))).toBe(true);
+    expect(stepIsIsolation(safeStep(base, 's', 'prepare', 'You must not turn off the water supply until the heater is cool.'))).toBe(false);
+    expect(stepIsIsolation(safeStep(base, 's', 'prepare', 'اعرف مكان صمام العزل.'))).toBe(false);
+  });
+
+  it('keeps negated warnings and evacuation advice in professional_only guides', () => {
+    for (const instruction of [
+      'You must not remove the gas valve cover; wait for the professional.',
+      "You shouldn't unscrew anything; call the gas engineer.",
+      'There is no need to take the valve off yourself.',
+      'Take everyone out of the house and call the emergency number.',
+      'اخرج من المنزل فورا واتصل بالطوارئ.',
+      'لا تفك أي شيء وانتظر الفني.',
+    ]) {
+      const content = plumbing();
+      content.steps[0] = safeStep(content.steps[0]!, 'keep', 'understand', instruction);
+      const result = enforceGuideSafety(content, {
+        riskLevel: 'professional_only',
+        locale: 'en',
+      });
+      expect(result.removedStepKeys, instruction).not.toContain('keep');
+    }
+  });
+
+  it('removes English hands-on verbs in every form from professional_only steps', () => {
+    for (const instruction of [
+      'Take the old gas valve off the gas pipe and set it aside.',
+      'Undo the compression nut on the gas pipe and pull the old valve off.',
+      'Rem​ove the old gas valve from the gas pipe.',
+      'Ｕｎｓｃｒｅｗ the old gas valve and set it aside.',
+      'Unclip the burner cover.',
+      'Screw it back in by hand.',
+    ]) {
+      const content = plumbing();
+      content.steps[0] = safeStep(content.steps[0]!, 'danger', 'understand', instruction);
+      const result = enforceGuideSafety(content, {
+        riskLevel: 'professional_only',
+        locale: 'en',
+      });
+      expect(result.removedStepKeys, instruction).toContain('danger');
+    }
+  });
+
+  it('does not reinsert or remove the isolation step on a second professional_only pass', () => {
+    const content = plumbing();
+    const base = content.steps[0]!;
+    content.steps = [
+      safeStep(base, 'u', 'understand', 'Read the label on the tap and note the model.'),
+      safeStep(base, 'm', 'make_safe', 'Keep children and pets away from the sink area.'),
+      safeStep(base, 'p', 'prepare', 'Place a towel and a bucket beside the sink.'),
+      safeStep(base, 'a', 'ask', 'Call a licensed plumber and describe the leak.'),
+    ];
+    const first = enforceGuideSafety(content, {
+      risk: waterRisk(),
+      riskLevel: 'professional_only',
+      locale: 'en',
+    });
+    expect(first.insertedIsolationStep).toBe(true);
+    const second = enforceGuideSafety(first.content, {
+      risk: waterRisk(),
+      riskLevel: 'professional_only',
+      locale: 'en',
+    });
+    expect(second.insertedIsolationStep).toBe(false);
+    expect(second.removedStepKeys).not.toContain('safety-isolation');
+    expect(second.content.steps.filter((step) => step.key.startsWith('safety-isolation'))).toHaveLength(1);
+  });
+
+  it('scrubs hands-on text from every free-text list of a professional_only guide but keeps isolation', () => {
+    const content = plumbing();
+    content.finalCheck.tests = ['Unscrew the gas pipe fitting and replace the valve.', 'Smell near the meter.'];
+    content.finalCheck.expected = ['Loosen the union nut slightly.', 'No smell of gas.'];
+    content.finalCheck.maintenance = ['Tighten the regulator every year.', 'Book a yearly gas safety check.'];
+    content.finalCheck.checklist = [
+      { key: 'c1', text: 'Disconnect the hose from the regulator.' },
+      { key: 'c2', text: 'The professional has signed the report.' },
+    ];
+    content.preparation.workspace = ['Remove the cooker from its housing.', 'Open the windows.'];
+    content.preparation.isolate = ['Turn off the gas at the meter.', 'Cut the gas pipe below the valve.'];
+    content.emergency.actions = ['Turn off the gas at the meter.', 'Unscrew the regulator.'];
+    content.steps[0] = {
+      ...safeStep(content.steps[0]!, 'u', 'understand', 'Read the label on the gas valve.'),
+      warnings: ['Turn off the gas at the meter if you smell gas.', 'Never smoke near the meter.'],
+    };
+    const result = enforceGuideSafety(content, {
+      riskLevel: 'professional_only',
+      locale: 'en',
+    });
+    const saved = result.content;
+    expect(saved.finalCheck.tests).toEqual(['Smell near the meter.']);
+    expect(saved.finalCheck.expected).toEqual(['No smell of gas.']);
+    expect(saved.finalCheck.maintenance).toEqual(['Book a yearly gas safety check.']);
+    expect(saved.finalCheck.checklist.map((item) => item.key)).toEqual(['c2']);
+    expect(saved.preparation.workspace).toEqual(['Open the windows.']);
+    expect(saved.preparation.isolate).toEqual(['Turn off the gas at the meter.']);
+    expect(saved.emergency.actions).toEqual(['Turn off the gas at the meter.']);
+    const kept = saved.steps.find((step) => step.key === 'u');
+    expect(kept?.warnings).toEqual([
+      'Turn off the gas at the meter if you smell gas.',
+      'Never smoke near the meter.',
+    ]);
+  });
+
+  it('inserts the isolation step only once for every safety rule, in both languages and levels', () => {
+    const rules = (
+      JSON.parse(
+        fs.readFileSync(path.join(process.cwd(), 'content', 'safety', 'rules.json'), 'utf8'),
+      ) as { rules: Array<{ id: string; requirements: { en: string[]; ar: string[] } }> }
+    ).rules;
+    for (const level of ['caution', 'professional_only'] as const) {
+      for (const locale of ['en', 'ar'] as const) {
+        for (const rule of rules) {
+          const risk: RiskAssessment = {
+            ...waterRisk(level),
+            ruleIds: [rule.id],
+            matchedRuleIds: [rule.id],
+            requirements: rule.requirements.en.map((en, index) => ({
+              itemKey: `safety:${rule.id}:${index}`,
+              ruleId: rule.id,
+              text: { en, ar: rule.requirements.ar[index] ?? '' },
+            })),
+          };
+          const content = plumbing();
+          const base = content.steps[0]!;
+          content.steps = [
+            safeStep(base, 'u', 'understand', 'Read the label and note the model.'),
+            safeStep(base, 'm', 'make_safe', 'Keep children and pets away.'),
+            safeStep(base, 'p', 'prepare', 'Unscrew the cover and remove the old part.'),
+            safeStep(base, 'a', 'ask', 'Call a licensed professional.'),
+          ];
+          const first = enforceGuideSafety(content, { risk, riskLevel: level, locale });
+          const second = enforceGuideSafety(first.content, { risk, riskLevel: level, locale });
+          const label = `${level} ${locale} ${rule.id}`;
+          expect(second.insertedIsolationStep, label).toBe(false);
+          expect(second.removedStepKeys, label).not.toContain('safety-isolation');
+          expect(
+            second.content.steps.filter((step) => step.key.startsWith('safety-isolation')).length,
+            label,
+          ).toBe(first.insertedIsolationStep ? 1 : 0);
+        }
+      }
+    }
+  });
+
+  it('keeps a negation across the alternatives joined by "or"', () => {
+    const content = plumbing();
+    content.steps[0] = safeStep(
+      content.steps[0]!,
+      'keep',
+      'understand',
+      'Do not force a seized valve or old plastic fitting; stop if it cracks or leaks.',
+    );
+    const result = enforceGuideSafety(content, { riskLevel: 'professional_only', locale: 'en' });
+    expect(result.removedStepKeys).not.toContain('keep');
+  });
+});
diff --git a/projects/sanad/product/tests/unit/guides/guide-engine.test.ts b/projects/sanad/product/tests/unit/guides/guide-engine.test.ts
index bdb3bab..e8c9ada 100644
--- a/projects/sanad/product/tests/unit/guides/guide-engine.test.ts
+++ b/projects/sanad/product/tests/unit/guides/guide-engine.test.ts
@@ -449,6 +449,40 @@ describe('guide engine', () => {
     expect((checks.repairedFields as string[])).toContain('steps[1].instructions[0]');
   });
 
+  it('applies repair patches only to the fields that were sent for repair', async () => {
+    const projectId = await seedProject(db, userId, {
+      goal: 'Replace the leaking kitchen tap cartridge',
+    });
+    await confirmProject(db, userId, projectId);
+    await assessWithLowAi(db, projectId);
+
+    const content = fixtureContent();
+    content.steps[1]!.instructions[0] =
+      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
+    const originalGoal = content.overview.goal;
+    registerScript('guide.plan', () => readPlanFixture());
+    registerContentWriteScript(content);
+    registerScript('guide.repair', () => ({
+      fields: [
+        {
+          // The same flagged field, written in the dotted form.
+          path: 'steps.1.instructions.0',
+          text: 'Turn the retaining nut clockwise by hand until it feels snug, then check for leaks.',
+        },
+        { path: 'overview.goal', text: 'Unscrew the gas pipe and remove the meter.' },
+        { path: 'overview.injectedField', text: 'injected' },
+      ],
+    }));
+
+    await generateGuide(userId, projectId, { db });
+    const active = await getActiveGuide(userId, projectId, { db });
+    expect(active?.content.steps[1]!.instructions[0]).toContain('feels snug');
+    expect(active?.content.overview.goal).toBe(originalGoal);
+    expect(Reflect.get(active?.content.overview ?? {}, 'injectedField')).toBeUndefined();
+    const checks = active?.checks as Record<string, unknown>;
+    expect(checks.repairedFields).toEqual(['steps.1.instructions.0']);
+  });
+
   it('catches a false fact id and removes it from the saved content', async () => {
     const projectId = await seedProject(db, userId, {
       goal: 'Replace the leaking kitchen tap cartridge',
````
