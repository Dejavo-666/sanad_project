# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a861420`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/claims.json                            |   17 +
 projects/sanad/product/messages/ar/expert.json                            |  123 +++
 projects/sanad/product/messages/en/claims.json                            |   17 +
 projects/sanad/product/messages/en/expert.json                            |  123 +++
 projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx        |   70 ++
 projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx             |   52 ++
 projects/sanad/product/src/app/api/conversations/[id]/messages/route.ts   |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/project/route.ts    |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/retry/route.ts      |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/route.ts            |    9 +
 projects/sanad/product/src/app/api/conversations/route.ts                 |    7 +
 projects/sanad/product/src/app/api/voice/speak/route.ts                   |    3 +
 projects/sanad/product/src/app/api/voice/transcribe/route.ts              |    3 +
 projects/sanad/product/src/config/nav.ts                                  |    2 +-
 projects/sanad/product/src/modules/claims/scan.ts                         | 1202 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/units.ts                        | 1009 ++++++++++++++++++++++
 projects/sanad/product/src/modules/expert/components/AnswerCard.tsx       |  365 ++++++++
 projects/sanad/product/src/modules/expert/components/Composer.tsx         |  490 +++++++++++
 projects/sanad/product/src/modules/expert/components/ConversationList.tsx |  188 ++++
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx  |  610 +++++++++++++
 projects/sanad/product/src/modules/expert/components/MessageList.tsx      |  155 ++++
 projects/sanad/product/src/modules/expert/components/SpeakButton.tsx      |  333 ++++++++
 projects/sanad/product/src/modules/expert/components/VoiceButton.tsx      |  459 ++++++++++
 projects/sanad/product/src/modules/expert/http.ts                         |  245 ++++++
 projects/sanad/product/src/modules/expert/jobs.ts                         |   18 +-
 projects/sanad/product/src/modules/expert/prompts.ts                      |  244 ++++++
 projects/sanad/product/src/modules/expert/service.ts                      | 1700 +++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/expert/types.ts                        |  302 +++++++
 projects/sanad/product/src/modules/expert/user-data.ts                    |    9 +-
 projects/sanad/product/tests/e2e/expert.spec.ts                           |  168 ++++
 projects/sanad/product/tests/fixtures/ai/expert.answer.json               |   37 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts      |   78 +-
 projects/sanad/product/tests/unit/claims/scan.test.ts                     |  286 +++++++
 projects/sanad/product/tests/unit/claims/units.test.ts                    |   92 ++
 projects/sanad/product/tests/unit/expert/http.test.ts                     |  311 +++++++
 projects/sanad/product/tests/unit/expert/service.test.ts                  |  815 ++++++++++++++++++
 36 files changed, 9546 insertions(+), 5 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 50932f3..316bd19 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -59,6 +59,9 @@ function buildIndexedNormalized(text: string): IndexedNormalized {
       mapped = '.';
     } else if (ch === '−' || ch === '–' || ch === '—') {
       mapped = '-';
+    } else if (ch === 'º' || ch === '˚') {
+      // Masculine ordinal and ring-above are often typed instead of the degree sign.
+      mapped = '°';
     }
 
     chars.push(mapped);
@@ -101,12 +104,23 @@ function overlapsAny(start: number, end: number, spans: readonly Span[]): boolea
   return false;
 }
 
+// Single-letter Arabic proclitics (and, with, so, like, for) are written
+// attached to the next word, including numbers: "و٢٥", "ب٢٥".
+const ARABIC_PROCLITIC_RE = /[وبفكل]/;
+
 function hasStartBoundary(text: string, index: number): boolean {
   if (index <= 0) {
     return true;
   }
   const prev = text[index - 1] ?? '';
-  return !WORD_CHAR_RE.test(prev);
+  if (!WORD_CHAR_RE.test(prev)) {
+    return true;
+  }
+  if (ARABIC_PROCLITIC_RE.test(prev) && /[0-9]/.test(text[index] ?? '')) {
+    const beforePrev = index >= 2 ? (text[index - 2] ?? '') : '';
+    return index < 2 || !WORD_CHAR_RE.test(beforePrev);
+  }
+  return false;
 }
 
 function hasEndBoundary(text: string, index: number): boolean {
@@ -169,7 +183,9 @@ type CandidateMatch = {
 // Number pattern supporting integers, decimals, thousands commas, and pipe/wrench fractions.
 const SINGLE_NUM =
   '(?:[0-9]+-[0-9]+\\/[0-9]+|[0-9]+\\/[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]+)?|[0-9]+(?:\\.[0-9]+)?)';
-const RANGE_SEP = '(?:\\s*(?:-|to|إلى|الى|حتى)\\s*|\\s+و\\s+)';
+// "20-25", "20 to 25", "between 20 and 25", "20 or 25", "٢٠ إلى ٢٥", "٢٠ و٢٥" (Arabic "and" is attached).
+const RANGE_SEP =
+  '(?:\\s*(?:-|to|إلى|الى|حتى)\\s*|\\s+(?:and|or|أو|او)\\s+|\\s+و\\s*)';
 const NUM_OR_RANGE = `(${SINGLE_NUM})(?:${RANGE_SEP}(${SINGLE_NUM}))?`;
 
 const AR_PREFIX = '(?:[وبفكل]?(?:ال)?|لل)?';
@@ -226,10 +242,23 @@ const ELECTRICAL_CONTEXT_RE = new RegExp(
 );
 
 const TEMPERATURE_CONTEXT_RE = new RegExp(
-  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ)(?:$|[^\\p{L}])`,
+  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية)(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const ANGLE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:angles?|angled|turn(?:s|ed|ing)?|rotat(?:e|ed|es|ing|ion)|twist(?:ed|ing)?|bend(?:ing)?|bent|tilt(?:ed|ing)?|incline|slope|pitch|clockwise|counterclockwise|anticlockwise|quarter[-\\s]?turn|elbow|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|زوايا|دوران|ميل|انحناء|ثني|كوع|عقارب)|أدر|ادر|يدار|لف|اثن|اثني)(?:$|[^\\p{L}])`,
   'u',
 );
 
+// Unitless temperatures named by a word before the number:
+// "درجة حرارة ١٨٠", "على حرارة ١٨٠", "a temperature of 180".
+const TEMPERATURE_LEAD_WORD = `(?:${AR_PREFIX}(?:درجة|درجه)\\s+${AR_PREFIX}(?:حرارة|حراره)|${AR_PREFIX}(?:حرارة|حراره)|temperatures?|temps?)`;
+const TEMPERATURE_LEAD_CONNECTOR =
+  '(?:of|to|at|is|=|:|around|about|between|from|on|على|إلى|الى|عند|بين|من|حوالي|حوالى|نحو|تبلغ|هي)';
+const NOT_TEMPERATURE_FOLLOWER =
+  '(?:%|٪|percent|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|times|steps?|دقيقة|دقيقه|دقائق|ساعة|ساعه|ساعات|ثانية|ثانيه|ثوان|ثواني|يوم|يوما|أيام|ايام|أسبوع|اسبوع|أسابيع|شهر|أشهر|مرة|مره|مرات|بالمئة|بالمائة|في\\s*المئة)';
+
 type PatternRule = {
   regex: RegExp;
   kind: ClaimKind;
@@ -536,6 +565,11 @@ function buildPatternRules(): PatternRule[] {
       if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
         return null;
       }
+      const ctx = extractWindowContext(norm, start, end);
+      if (ANGLE_CONTEXT_RE.test(ctx) && !TEMPERATURE_CONTEXT_RE.test(ctx)) {
+        // "Turn the knob 90°" is an angle, not a temperature.
+        return null;
+      }
       const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
       if (!parsed) {
         return null;
@@ -597,6 +631,29 @@ function buildPatternRules(): PatternRule[] {
     },
   });
 
+  // 5e. Temperature named before a bare number: "درجة حرارة ١٨٠", "a temperature of 180".
+  // Only the number (or range) is the hit; explicit-unit rules above win on overlap.
+  rules.push({
+    kind: 'temperature',
+    priority: 80,
+    regex: new RegExp(
+      `(?<![\\p{L}])(${TEMPERATURE_LEAD_WORD}\\s*(?:${TEMPERATURE_LEAD_CONNECTOR}\\s*){0,2})(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?(?!\\s*${NOT_TEMPERATURE_FOLLOWER})(?!${RANGE_SEP}-?${SINGLE_NUM}\\s*${NOT_TEMPERATURE_FOLLOWER})`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index + (match[1] ?? '').length;
+      const end = match.index + match[0].length;
+      if (!hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[2] ?? '', match[3], '°C');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
   // 6. Fastener threads: M8, M10x1.25, M12×1.75 (case-sensitive M)
   rules.push({
     kind: 'fastener',
diff --git a/projects/sanad/product/tests/unit/claims/scan.test.ts b/projects/sanad/product/tests/unit/claims/scan.test.ts
index 0337569..1710b63 100644
--- a/projects/sanad/product/tests/unit/claims/scan.test.ts
+++ b/projects/sanad/product/tests/unit/claims/scan.test.ts
@@ -16,7 +16,7 @@ type SentenceCase = {
 };
 
 const SENTENCE_CORPUS: readonly SentenceCase[] = [
-  // --- English critical cases (29) ---
+  // --- English critical cases (35) ---
   { lang: 'en', text: 'M8 bolt at 25 Nm', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
   { lang: 'en', text: '25 N·m (18 ft-lb)', expectHit: true, expectedKinds: ['torque', 'torque'], expectedCount: 2 },
   { lang: 'en', text: 'use a 13 mm socket', expectHit: true, expectedKinds: ['fastener'], expectedCount: 1 },
@@ -46,14 +46,23 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Roast at 200° until cooked through.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'en', text: 'Tighten wheel lug nuts to 110 N m.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
   { lang: 'en', text: 'Test the 12v battery and 230v mains supply.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
+  { lang: 'en', text: 'Torque the head bolts between 20 and 25 Nm.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
+  { lang: 'en', text: 'Inflate the tyre to 30 or 32 psi.', expectHit: true, expectedKinds: ['pressure'], expectedCount: 1 },
+  { lang: 'en', text: 'Keep the greenhouse between 18 and 24 degrees.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Heat the oil to 180ºC before frying.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Bake for 20 minutes at a temperature of 180.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Store milk below 4 degrees and incubate eggs at 37.5 degrees.', expectHit: true, expectedKinds: ['temperature', 'temperature'], expectedCount: 2 },
 
-  // --- English non-critical cases (14) ---
+  // --- English non-critical cases (17) ---
   { lang: 'en', text: 'wait 10 minutes', expectHit: false },
   { lang: 'en', text: '2 people', expectHit: false },
   { lang: 'en', text: 'step 3', expectHit: false },
   { lang: 'en', text: '20 m of pipe', expectHit: false },
   { lang: 'en', text: 'turn 90 degrees', expectHit: false },
   { lang: 'en', text: 'Rotate the lever 45 deg clockwise.', expectHit: false },
+  { lang: 'en', text: 'Turn the knob 90° and bend the pipe to a 45° angle.', expectHit: false },
+  { lang: 'en', text: 'Check the temperature 3 times a day for 2 weeks.', expectHit: false },
+  { lang: 'en', text: 'Use 1 or 2 layers of tape.', expectHit: false },
   { lang: 'en', text: 'Let the sealant cure for 24 hours before testing.', expectHit: false },
   { lang: 'en', text: 'A replacement washer usually costs 3 JOD or $5.', expectHit: false },
   { lang: 'en', text: 'Remove the 4 screws holding the rear panel.', expectHit: false },
@@ -63,7 +72,7 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Check step 2 and repeat 3 times with a clean cloth.', expectHit: false },
   { lang: 'en', text: 'Leave a 2 m clearance from the fence when planting.', expectHit: false },
 
-  // --- Arabic critical cases (26) ---
+  // --- Arabic critical cases (33) ---
   { lang: 'ar', text: 'شد البرغي بعزم ٢٥ نيوتن متر', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
   { lang: 'ar', text: 'استخدم برغي M8 بعزم 25 نيوتن متر.', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
   { lang: 'ar', text: 'اضبط ضغط الهواء على ٢.٢ بار.', expectHit: true, expectedKinds: ['pressure'] },
@@ -90,14 +99,23 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'اخبز على حرارة 180°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'ar', text: 'حافظ على حرارة التربة عند ٢٢ درجة للإنبات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'ar', text: 'سخّن الماء إلى ٨٠ درجة قبل الخلط.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'شد البراغي بعزم بين ٢٠ و٢٥ نيوتن متر.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
+  { lang: 'ar', text: 'اضبط ضغط الإطار على ٢ أو ٢.٢ بار.', expectHit: true, expectedKinds: ['pressure'], expectedCount: 1 },
+  { lang: 'ar', text: 'شد الصامولة ب٣٠ نيوتن متر.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
+  { lang: 'ar', text: 'اضبط الفرن على درجة حرارة ١٨٠.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'اخبز على حرارة ٢٠٠ لمدة ٣٠ دقيقة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'اقلِ البطاطا في الزيت على ١٧٠ درجة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'احفظ الحليب تحت ٤ درجات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
 
-  // --- Arabic non-critical cases (14) ---
+  // --- Arabic non-critical cases (16) ---
   { lang: 'ar', text: 'انتظر ١٠ دقائق قبل التشغيل.', expectHit: false },
   { lang: 'ar', text: 'يحتاج العمل إلى شخصين أو ٢ أشخاص.', expectHit: false },
   { lang: 'ar', text: 'الخطوة ٣: افحص الغطاء الخارجي.', expectHit: false },
   { lang: 'ar', text: 'ستحتاج ٢٠ متر من الأنبوب للخط الرئيسي.', expectHit: false },
   { lang: 'ar', text: 'زاوية ٩٠ درجة', expectHit: false },
   { lang: 'ar', text: 'أدر الصمام ٤٥ درجة باتجاه عقارب الساعة.', expectHit: false },
+  { lang: 'ar', text: 'أدر المقبض ٩٠° ثم اثنِ الأنبوب بزاوية ٤٥°.', expectHit: false },
+  { lang: 'ar', text: 'افحص درجة الحرارة ٣ مرات يومياً.', expectHit: false },
   { lang: 'ar', text: 'اترك السيليكون يجف لمدة ٢٤ ساعة.', expectHit: false },
   { lang: 'ar', text: 'سعر القطعة تقريباً ١٥ دينار.', expectHit: false },
   { lang: 'ar', text: 'فك ٤ براغي في الغطاء الخلفي.', expectHit: false },
@@ -108,7 +126,7 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'اقطع مسافة ١٥ متر من السلك ثم افحص الطرفين.', expectHit: false },
 ];
 
-describe('scanClaims corpus (83 English & Arabic sentences)', () => {
+describe('scanClaims corpus (101 English & Arabic sentences)', () => {
   it('contains at least 60 sentences with half in Arabic', () => {
     expect(SENTENCE_CORPUS.length).toBeGreaterThanOrEqual(60);
     const arCount = SENTENCE_CORPUS.filter((c) => c.lang === 'ar').length;
@@ -181,6 +199,45 @@ describe('scanClaims allowed values, conversions, ranges, and masking', () => {
     ).toEqual([]);
   });
 
+  it('treats "and", "or" and the attached Arabic "و" as range separators, so no end escapes', () => {
+    const onlyLow: AllowedNumber[] = [{ value: 20, unit: 'Nm', source: 'user' }];
+    const bothEnds: AllowedNumber[] = [
+      { value: 20, unit: 'Nm', source: 'user' },
+      { value: 25, unit: 'Nm', source: 'user' },
+    ];
+
+    for (const text of [
+      'Torque between 20 and 25 Nm.',
+      'Torque to 20 or 25 Nm.',
+      'شد بعزم بين ٢٠ و٢٥ نيوتن متر.',
+      'شد بعزم ٢٠ أو ٢٥ نيوتن متر.',
+    ]) {
+      const hits = scanClaims(text, onlyLow);
+      expect(hits).toHaveLength(1);
+      // The whole range is masked, not only its upper end.
+      expect(maskClaims(text, hits)).not.toMatch(/20|٢٠/);
+      expect(scanClaims(text, bothEnds)).toEqual([]);
+    }
+
+    // A user range written with "and" allows both ends.
+    const fromUser = extractAllowedNumbers('The label says between 20 and 25 Nm.', 'user');
+    expect(scanClaims('Torque to 20-25 Nm.', fromUser)).toEqual([]);
+  });
+
+  it('flags a number after a temperature word and leaves angles alone', () => {
+    const ar = 'اضبط الفرن على درجة حرارة ١٨٠.';
+    const arHits = scanClaims(ar, []);
+    expect(arHits).toHaveLength(1);
+    expect(arHits[0]?.kind).toBe('temperature');
+    expect(maskClaims(ar, arHits)).toBe('اضبط الفرن على درجة حرارة {{check}}.');
+    expect(scanClaims(ar, extractAllowedNumbers('الفرن على ٣٥٦ فهرنهايت', 'user'))).toEqual([]);
+
+    // A bare degree sign next to a temperature word stays critical even with "turn".
+    expect(scanClaims('Turn the oven to 180°.', [])).toHaveLength(1);
+    // Angles do not become allowed temperatures.
+    expect(extractAllowedNumbers('Turn the knob 90°.', 'user')).toEqual([]);
+  });
+
   it('ignores numbers inside {{fact:...}} and {{check}} tokens', () => {
     const text =
       'Tighten the bolt to {{fact:torque-1}} (verified) or {{check}} from the manual.';
````
