# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `7c62913`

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
 projects/sanad/product/src/modules/claims/scan.ts                         | 1245 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/units.ts                        | 1009 +++++++++++++++++++++
 projects/sanad/product/src/modules/expert/components/AnswerCard.tsx       |  365 ++++++++
 projects/sanad/product/src/modules/expert/components/Composer.tsx         |  490 ++++++++++
 projects/sanad/product/src/modules/expert/components/ConversationList.tsx |  188 ++++
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx  |  610 +++++++++++++
 projects/sanad/product/src/modules/expert/components/MessageList.tsx      |  155 ++++
 projects/sanad/product/src/modules/expert/components/SpeakButton.tsx      |  333 +++++++
 projects/sanad/product/src/modules/expert/components/VoiceButton.tsx      |  459 ++++++++++
 projects/sanad/product/src/modules/expert/http.ts                         |  245 +++++
 projects/sanad/product/src/modules/expert/jobs.ts                         |   18 +-
 projects/sanad/product/src/modules/expert/prompts.ts                      |  244 +++++
 projects/sanad/product/src/modules/expert/service.ts                      | 1768 +++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/expert/types.ts                        |  302 +++++++
 projects/sanad/product/src/modules/expert/user-data.ts                    |    9 +-
 projects/sanad/product/tests/e2e/expert.spec.ts                           |  168 ++++
 projects/sanad/product/tests/fixtures/ai/expert.answer.json               |   37 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts      |   78 +-
 projects/sanad/product/tests/unit/claims/scan.test.ts                     |  329 +++++++
 projects/sanad/product/tests/unit/claims/units.test.ts                    |   92 ++
 projects/sanad/product/tests/unit/expert/http.test.ts                     |  311 +++++++
 projects/sanad/product/tests/unit/expert/service.test.ts                  |  882 ++++++++++++++++++
 36 files changed, 9767 insertions(+), 5 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 316bd19..d508fb3 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -242,7 +242,7 @@ const ELECTRICAL_CONTEXT_RE = new RegExp(
 );
 
 const TEMPERATURE_CONTEXT_RE = new RegExp(
-  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية)(?:$|[^\\p{L}])`,
+  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|cool(?:s|ed|ing|er)?|coolant|radiator|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية|يبرد|تبرد)(?:$|[^\\p{L}])`,
   'u',
 );
 
@@ -251,13 +251,50 @@ const ANGLE_CONTEXT_RE = new RegExp(
   'u',
 );
 
+// An angle noun right after the number: "90° angle", "45° elbow", "٩٠° باتجاه عقارب الساعة".
+const ANGLE_AFTER_RE = new RegExp(
+  `^[\\s)]*(?:angles?|bends?|elbows?|turns?|rotations?|clockwise|counterclockwise|anticlockwise|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|انحناء|كوع|دوران)|باتجاه|عكس)(?:$|[^\\p{L}])`,
+  'u',
+);
+
+// Clause breaks: an angle word before one of these belongs to another instruction.
+const CLAUSE_BREAK_RE =
+  /[.!?;,،؛:\n]|\s(?:and|then|until|before|after|while|when|so|but|ثم|حتى|قبل|بعد|عندما|لكن)\s|\sو/gu;
+
+// A bare degree sign is read as an angle only when an angle word is in the same
+// instruction just before the number, or an angle noun follows it, and no
+// temperature word is near. Values over 360 are never treated as angles.
+function looksLikeAngle(
+  norm: string,
+  start: number,
+  end: number,
+  values: readonly number[],
+): boolean {
+  if (values.some((v) => v < 0 || v > 360)) {
+    return false;
+  }
+  if (TEMPERATURE_CONTEXT_RE.test(extractWindowContext(norm, start, end))) {
+    return false;
+  }
+  let left = norm.slice(Math.max(0, start - 48), start).toLowerCase();
+  let cut = 0;
+  for (const m of left.matchAll(CLAUSE_BREAK_RE)) {
+    cut = (m.index ?? 0) + m[0].length;
+  }
+  left = left.slice(cut);
+  if (ANGLE_CONTEXT_RE.test(left)) {
+    return true;
+  }
+  return ANGLE_AFTER_RE.test(norm.slice(end, end + 24).toLowerCase());
+}
+
 // Unitless temperatures named by a word before the number:
 // "درجة حرارة ١٨٠", "على حرارة ١٨٠", "a temperature of 180".
 const TEMPERATURE_LEAD_WORD = `(?:${AR_PREFIX}(?:درجة|درجه)\\s+${AR_PREFIX}(?:حرارة|حراره)|${AR_PREFIX}(?:حرارة|حراره)|temperatures?|temps?)`;
 const TEMPERATURE_LEAD_CONNECTOR =
-  '(?:of|to|at|is|=|:|around|about|between|from|on|على|إلى|الى|عند|بين|من|حوالي|حوالى|نحو|تبلغ|هي)';
+  '(?:of|to|at|is|are|be|should|must|needs?|has|have|reach(?:es)?|stays?|remains?|kept|set|over|above|below|under|least|most|max(?:imum)?|min(?:imum)?|approx(?:imately)?|roughly|exactly|not|exceed|=|:|~|≈|<|>|≤|≥|around|about|between|from|on|على|إلى|الى|عند|بين|من|حوالي|حوالى|نحو|تبلغ|هي|المطلوبة|المطلوبه|المناسبة|المناسبه|المثالية|المثاليه|الداخلية|الداخليه|القصوى|الدنيا|يجب|أن|ان|تكون|يكون|تصل|يصل|تبقى|لا|تتجاوز|تزيد|تقل|عن|أقل|اقل|أعلى|اعلى|أكثر|اكثر|فوق|تحت|تقريبا|بحدود)';
 const NOT_TEMPERATURE_FOLLOWER =
-  '(?:%|٪|percent|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|times|steps?|دقيقة|دقيقه|دقائق|ساعة|ساعه|ساعات|ثانية|ثانيه|ثوان|ثواني|يوم|يوما|أيام|ايام|أسبوع|اسبوع|أسابيع|شهر|أشهر|مرة|مره|مرات|بالمئة|بالمائة|في\\s*المئة)';
+  '(?:%|٪|percent|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|times|steps?|دقيقة|دقيقه|دقائق|ساعة|ساعه|ساعات|ثانية|ثانيه|ثوان|ثواني|يوم|يوما|أيام|ايام|أسبوع|اسبوع|أسابيع|شهر|أشهر|مرة|مره|مرات|بالمئة|بالمائة|في\\s*المئة|points?|readings?|places?|locations?|spots?|sensors?|zones?|probes?|people|persons?|نقاط|نقطة|قراءات|قراءة|أماكن|اماكن|مواضع|حساسات|أشخاص|اشخاص)';
 
 type PatternRule = {
   regex: RegExp;
@@ -565,15 +602,21 @@ function buildPatternRules(): PatternRule[] {
       if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
         return null;
       }
-      const ctx = extractWindowContext(norm, start, end);
-      if (ANGLE_CONTEXT_RE.test(ctx) && !TEMPERATURE_CONTEXT_RE.test(ctx)) {
-        // "Turn the knob 90°" is an angle, not a temperature.
-        return null;
-      }
       const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
       if (!parsed) {
         return null;
       }
+      if (
+        looksLikeAngle(
+          norm,
+          start,
+          end,
+          parsed.quantities.map((q) => q.value),
+        )
+      ) {
+        // "Turn the knob 90°" is an angle, not a temperature.
+        return null;
+      }
       return { normStart: start, normEnd: end, unit: '°C', ...parsed };
     },
   });
@@ -637,7 +680,7 @@ function buildPatternRules(): PatternRule[] {
     kind: 'temperature',
     priority: 80,
     regex: new RegExp(
-      `(?<![\\p{L}])(${TEMPERATURE_LEAD_WORD}\\s*(?:${TEMPERATURE_LEAD_CONNECTOR}\\s*){0,2})(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?(?!\\s*${NOT_TEMPERATURE_FOLLOWER})(?!${RANGE_SEP}-?${SINGLE_NUM}\\s*${NOT_TEMPERATURE_FOLLOWER})`,
+      `(?<![\\p{L}])(${TEMPERATURE_LEAD_WORD}\\s*(?:${TEMPERATURE_LEAD_CONNECTOR}\\s*){0,4})(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?(?!\\s*${NOT_TEMPERATURE_FOLLOWER})(?!${RANGE_SEP}-?${SINGLE_NUM}\\s*${NOT_TEMPERATURE_FOLLOWER})`,
       'giu',
     ),
     resolve: (match, norm) => {
diff --git a/projects/sanad/product/src/modules/expert/service.ts b/projects/sanad/product/src/modules/expert/service.ts
index af3d490..3a6874a 100644
--- a/projects/sanad/product/src/modules/expert/service.ts
+++ b/projects/sanad/product/src/modules/expert/service.ts
@@ -97,6 +97,49 @@ export type ExpertServiceOptions = {
   aiStatusOverride?: AiStatus;
 };
 
+// One unfinished answer per conversation. The check for an active answer and
+// the insert of the new job must not interleave between two requests sent at
+// the same moment, so they run one after another per conversation. The map
+// lives on globalThis so every route bundle of this server process shares it.
+const GLOBAL_CONVERSATION_LOCKS_KEY = '__sanadExpertConversationLocks__' as const;
+
+type GlobalWithConversationLocks = typeof globalThis & {
+  [GLOBAL_CONVERSATION_LOCKS_KEY]?: Map<string, Promise<void>>;
+};
+
+function getConversationLocks(): Map<string, Promise<void>> {
+  const store = globalThis as GlobalWithConversationLocks;
+  let locks = store[GLOBAL_CONVERSATION_LOCKS_KEY];
+  if (!locks) {
+    locks = new Map<string, Promise<void>>();
+    store[GLOBAL_CONVERSATION_LOCKS_KEY] = locks;
+  }
+  return locks;
+}
+
+async function withConversationLock<T>(
+  conversationId: string,
+  fn: () => Promise<T>,
+): Promise<T> {
+  const locks = getConversationLocks();
+  const previous = locks.get(conversationId) ?? Promise.resolve();
+  let release: () => void = () => {};
+  const current = new Promise<void>((resolve) => {
+    release = resolve;
+  });
+  const tail = previous.then(() => current);
+  locks.set(conversationId, tail);
+  await previous;
+  try {
+    return await fn();
+  } finally {
+    release();
+    if (locks.get(conversationId) === tail) {
+      locks.delete(conversationId);
+    }
+  }
+}
+
 const CHECK_MANUAL_SPOKEN: Record<LocaleCode, string> = {
   en: 'check the manual',
   ar: 'راجع الدليل',
@@ -666,16 +709,29 @@ export async function deleteConversation(
   return { deleted: true, id: conversationId };
 }
 
+type SendMessageInput = {
+  text: string;
+  uploadIds?: readonly string[];
+  stepKey?: string | null;
+  locale: LocaleCode;
+};
+
 export async function sendMessage(
   userId: string,
   conversationId: string,
-  input: {
-    text: string;
-    uploadIds?: readonly string[];
-    stepKey?: string | null;
-    locale: LocaleCode;
-  },
+  input: SendMessageInput,
   opts: ExpertServiceOptions = {},
+): Promise<{ message: UserConversationMessageView; jobId: string }> {
+  return withConversationLock(conversationId, () =>
+    sendMessageLocked(userId, conversationId, input, opts),
+  );
+}
+
+async function sendMessageLocked(
+  userId: string,
+  conversationId: string,
+  input: SendMessageInput,
+  opts: ExpertServiceOptions,
 ): Promise<{ message: UserConversationMessageView; jobId: string }> {
   const db = opts.db ?? (await getDb());
   const conv = await requireOwnedConversation(db, userId, conversationId);
@@ -779,6 +835,18 @@ export async function retryMessage(
   messageId: string,
   locale: LocaleCode,
   opts: ExpertServiceOptions = {},
+): Promise<{ jobId: string }> {
+  return withConversationLock(conversationId, () =>
+    retryMessageLocked(userId, conversationId, messageId, locale, opts),
+  );
+}
+
+async function retryMessageLocked(
+  userId: string,
+  conversationId: string,
+  messageId: string,
+  locale: LocaleCode,
+  opts: ExpertServiceOptions,
 ): Promise<{ jobId: string }> {
   const db = opts.db ?? (await getDb());
   const conv = await requireOwnedConversation(db, userId, conversationId);
diff --git a/projects/sanad/product/tests/unit/claims/scan.test.ts b/projects/sanad/product/tests/unit/claims/scan.test.ts
index 1710b63..2ec9f26 100644
--- a/projects/sanad/product/tests/unit/claims/scan.test.ts
+++ b/projects/sanad/product/tests/unit/claims/scan.test.ts
@@ -52,6 +52,9 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Heat the oil to 180ºC before frying.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'en', text: 'Bake for 20 minutes at a temperature of 180.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'en', text: 'Store milk below 4 degrees and incubate eggs at 37.5 degrees.', expectHit: true, expectedKinds: ['temperature', 'temperature'], expectedCount: 2 },
+  { lang: 'en', text: 'Turn off the power and let the element cool to 40°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'The coolant temperature should be 90 to 105.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'The temperature must not exceed 60.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
 
   // --- English non-critical cases (17) ---
   { lang: 'en', text: 'wait 10 minutes', expectHit: false },
@@ -71,6 +74,8 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Stand at least 3 meters back from the spray.', expectHit: false },
   { lang: 'en', text: 'Check step 2 and repeat 3 times with a clean cloth.', expectHit: false },
   { lang: 'en', text: 'Leave a 2 m clearance from the fence when planting.', expectHit: false },
+  { lang: 'en', text: 'Use a 45° elbow on the drain.', expectHit: false },
+  { lang: 'en', text: 'Check the temperature at 2 points.', expectHit: false },
 
   // --- Arabic critical cases (33) ---
   { lang: 'ar', text: 'شد البرغي بعزم ٢٥ نيوتن متر', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
@@ -106,6 +111,9 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'اخبز على حرارة ٢٠٠ لمدة ٣٠ دقيقة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'ar', text: 'اقلِ البطاطا في الزيت على ١٧٠ درجة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
   { lang: 'ar', text: 'احفظ الحليب تحت ٤ درجات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'أدر المقبض ٩٠° ثم انتظر حتى تصل إلى ٤٠°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'درجة الحرارة المطلوبة ٣٧٫٥ للتفقيس.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'درجة الحرارة يجب أن تكون ٢٥.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
 
   // --- Arabic non-critical cases (16) ---
   { lang: 'ar', text: 'انتظر ١٠ دقائق قبل التشغيل.', expectHit: false },
@@ -124,9 +132,11 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'ابتعد مسافة ٣ متر عن مصدر الرش.', expectHit: false },
   { lang: 'ar', text: 'كرّر الخطوة ٢ ثلاث مرات بقطعة قماش نظيفة.', expectHit: false },
   { lang: 'ar', text: 'اقطع مسافة ١٥ متر من السلك ثم افحص الطرفين.', expectHit: false },
+  { lang: 'ar', text: 'ركب كوع ٤٥° على التصريف.', expectHit: false },
+  { lang: 'ar', text: 'افحص درجة الحرارة في ٣ نقاط.', expectHit: false },
 ];
 
-describe('scanClaims corpus (101 English & Arabic sentences)', () => {
+describe('scanClaims corpus (111 English & Arabic sentences)', () => {
   it('contains at least 60 sentences with half in Arabic', () => {
     expect(SENTENCE_CORPUS.length).toBeGreaterThanOrEqual(60);
     const arCount = SENTENCE_CORPUS.filter((c) => c.lang === 'ar').length;
@@ -238,6 +248,39 @@ describe('scanClaims allowed values, conversions, ranges, and masking', () => {
     expect(extractAllowedNumbers('Turn the knob 90°.', 'user')).toEqual([]);
   });
 
+  it('reads a bare degree sign as an angle only when the angle word belongs to that number', () => {
+    // An angle word in an earlier instruction does not hide a later temperature.
+    const later = 'Turn the knob 90° and wait until it reaches 40°.';
+    const laterHits = scanClaims(later, []);
+    expect(laterHits).toHaveLength(1);
+    expect(maskClaims(later, laterHits)).toBe('Turn the knob 90° and wait until it reaches {{check}}.');
+    expect(scanClaims('After you turn it off, wait until it reaches 40°.', [])).toHaveLength(1);
+    expect(scanClaims('Turn off the power and let the element cool to 40°.', [])).toHaveLength(1);
+    // A value above a full turn is never an angle.
+    expect(scanClaims('Turn the dial to 450°.', [])).toHaveLength(1);
+    // Real angles stay unmasked.
+    expect(scanClaims('Rotate the steering wheel all the way by 180°.', [])).toEqual([]);
+    expect(scanClaims('أدر المقبض ٩٠° باتجاه عقارب الساعة.', [])).toEqual([]);
+  });
+
+  it('flags a temperature word followed by "should be", "must not exceed" and Arabic equivalents', () => {
+    for (const text of [
+      'The temperature must not exceed 60.',
+      'Keep the temperature at least 5 above freezing.',
+      'الحرارة لا تتجاوز ٨٥.',
+      'يجب ألا تتجاوز درجة الحرارة ٦٠.',
+    ]) {
+      const hits = scanClaims(text, []);
+      expect(hits).toHaveLength(1);
+      expect(hits[0]?.kind).toBe('temperature');
+    }
+    const range = 'The coolant temperature should be 90 to 105.';
+    expect(maskClaims(range, scanClaims(range, []))).toBe('The coolant temperature should be {{check}}.');
+    // Counts and times after a temperature word stay ordinary text.
+    expect(scanClaims('The temperature should be checked every 2 hours.', [])).toEqual([]);
+    expect(scanClaims('Take the temperature reading 3 times.', [])).toEqual([]);
+  });
+
   it('ignores numbers inside {{fact:...}} and {{check}} tokens', () => {
     const text =
       'Tighten the bolt to {{fact:torque-1}} (verified) or {{check}} from the manual.';
diff --git a/projects/sanad/product/tests/unit/expert/service.test.ts b/projects/sanad/product/tests/unit/expert/service.test.ts
index fcd9627..bb5d712 100644
--- a/projects/sanad/product/tests/unit/expert/service.test.ts
+++ b/projects/sanad/product/tests/unit/expert/service.test.ts
@@ -425,6 +425,73 @@ describe('expert service, claim checking, isolation, and voice', () => {
     expect(second.jobId).not.toBe(first.jobId);
   });
 
+  it('lets only one of two messages sent at the same moment start an answer', async () => {
+    const conv = await createConversation(userA, {}, { db });
+
+    const results = await Promise.allSettled([
+      sendMessage(userA, conv.id, { text: 'Question one', locale: 'en' }, { db, storage }),
+      sendMessage(userA, conv.id, { text: 'Question two', locale: 'en' }, { db, storage }),
+    ]);
+
+    const fulfilled = results.filter((r) => r.status === 'fulfilled');
+    const rejected = results.filter(
+      (r): r is PromiseRejectedResult => r.status === 'rejected',
+    );
+    expect(fulfilled).toHaveLength(1);
+    expect(rejected).toHaveLength(1);
+    expect(rejected[0]?.reason).toMatchObject({ code: 'conflict', status: 409 });
+
+    const activeJobs = await db
+      .select()
+      .from(schema.jobs)
+      .where(eq(schema.jobs.type, EXPERT_ANSWER_JOB_TYPE));
+    expect(activeJobs).toHaveLength(1);
+    const userMessages = await db
+      .select()
+      .from(schema.messages)
+      .where(eq(schema.messages.conversationId, conv.id));
+    expect(userMessages).toHaveLength(1);
+  });
+
+  it('refuses a retry unless the last answer job failed, and a retry racing a new message starts one answer', async () => {
+    const conv = await createConversation(userA, {}, { db });
+    const sent = await sendMessage(
+      userA,
+      conv.id,
+      { text: 'Why does my fan rattle?', locale: 'en' },
+      { db, storage },
+    );
+
+    // The job ended without failing and without an answer: nothing to retry.
+    await db
+      .update(schema.jobs)
+      .set({ status: 'done', progress: 100 })
+      .where(eq(schema.jobs.id, sent.jobId));
+    await expect(
+      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
+    ).rejects.toMatchObject({
+      code: 'conflict',
+      status: 409,
+      details: { detail: 'message_not_failed' },
+    });
+
+    // After a failure, a retry and a new message at the same moment start only one answer.
+    await db
+      .update(schema.jobs)
+      .set({ status: 'failed', errorCode: 'ai_failed' })
+      .where(eq(schema.jobs.id, sent.jobId));
+    const results = await Promise.allSettled([
+      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
+      sendMessage(userA, conv.id, { text: 'Another question', locale: 'en' }, { db, storage }),
+    ]);
+    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
+    const activeJobs = await db
+      .select()
+      .from(schema.jobs)
+      .where(eq(schema.jobs.status, 'queued'));
+    expect(activeJobs).toHaveLength(1);
+  });
+
   it('enforces 30 messages/hour rate limit, 4000-char limit, and 6-file limit', async () => {
     const conv = await createConversation(userA, {}, { db });
 
````
