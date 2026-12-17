# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `02d1941`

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
 projects/sanad/product/src/modules/claims/scan.ts                         | 1145 +++++++++++++++++++++++++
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
 projects/sanad/product/tests/unit/claims/scan.test.ts                     |  229 +++++
 projects/sanad/product/tests/unit/claims/units.test.ts                    |   92 ++
 projects/sanad/product/tests/unit/expert/http.test.ts                     |  311 +++++++
 projects/sanad/product/tests/unit/expert/service.test.ts                  |  815 ++++++++++++++++++
 36 files changed, 9432 insertions(+), 5 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/expert.json b/projects/sanad/product/messages/ar/expert.json
index c7d6dc0..7b0bb54 100644
--- a/projects/sanad/product/messages/ar/expert.json
+++ b/projects/sanad/product/messages/ar/expert.json
@@ -38,7 +38,6 @@
   },
   "answer": {
     "nextStep": "الخطوة التالية",
-    "explanation": "الشرح",
     "identifiedHeading": "ما يبدو عليه الشيء",
     "askForHeading": "تفاصيل مفيدة لإرسالها الآن",
     "sendPhoto": "التقط أو ارفع صورة",
diff --git a/projects/sanad/product/messages/en/expert.json b/projects/sanad/product/messages/en/expert.json
index 8293d6b..568d7ac 100644
--- a/projects/sanad/product/messages/en/expert.json
+++ b/projects/sanad/product/messages/en/expert.json
@@ -38,7 +38,6 @@
   },
   "answer": {
     "nextStep": "Next step",
-    "explanation": "Explanation",
     "identifiedHeading": "What this appears to be",
     "askForHeading": "Helpful details to send next",
     "sendPhoto": "Take or upload photo",
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 12d2726..50932f3 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -220,6 +220,16 @@ const CHEMICAL_PPM_CONTEXT_RE = new RegExp(
   'u',
 );
 
+const ELECTRICAL_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:volts?|voltage|battery|batteries|power|supply|adapter|charger|motor|circuit|outlet|socket|mains|breaker|fuse|wire|cable|dc|ac|panel|inverter|solar|relay|switch|coil|heater|pump|lamp|led|terminal|multimeter|electrical|electric|${AR_PREFIX}(?:فولت|جهد|بطارية|بطاريات|كهرباء|كهربائي|كهربائية|طاقة|محول|شاحن|محرك|موتور|دائرة|مقبس|بريز|قاطع|فيوز|سلك|كابل|كيبل|لوحة|إنفرتر|شمسي|شمسية|مرحل|مفتاح|ملف|سخان|مضخة|مصباح|أفوميتر|ملتيميتر))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const TEMPERATURE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ)(?:$|[^\\p{L}])`,
+  'u',
+);
+
 type PatternRule = {
   regex: RegExp;
   kind: ClaimKind;
@@ -338,7 +348,7 @@ function buildPatternRules(): PatternRule[] {
     kind: 'torque',
     priority: 90,
     regex: new RegExp(
-      `${NUM_OR_RANGE}\\s*(n\\s*[·.*-]\\s*m|nm|kgf\\s*[·.*-]\\s*m|kgfm|kg\\s*[·.-]\\s*m|ft\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*ft|in\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*in|newton[-\\s]?met(?:er|re)s?|foot[-\\s]?pounds?|inch[-\\s]?pounds?|نيوتن\\s*[·.-]?\\s*متر|ن\\s*[·.]\\s*م|كجم\\s*[·.]?\\s*متر|كغ\\s*[·.]\\s*م|قدم\\s*-?\\s*رطل|رطل\\s*-?\\s*قدم|بوصة\\s*رطل|إنش\\s*رطل)`,
+      `${NUM_OR_RANGE}\\s*(n\\s*[·.*-]\\s*m|n\\s+m|nm|kgf\\s*[·.*-]\\s*m|kgf\\s+m|kgfm|kg\\s*[·.-]\\s*m|ft\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*ft|in\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*in|newton[-\\s]?met(?:er|re)s?|foot[-\\s]?pounds?|inch[-\\s]?pounds?|نيوتن\\s*[·.-]?\\s*متر|ن\\s*[·.]\\s*م|كجم\\s*[·.]?\\s*متر|كغ\\s*[·.]\\s*م|قدم\\s*-?\\s*رطل|رطل\\s*-?\\s*قدم|بوصة\\s*رطل|إنش\\s*رطل)`,
       'giu',
     ),
     resolve: (match, norm) => {
@@ -438,6 +448,29 @@ function buildPatternRules(): PatternRule[] {
     },
   });
 
+  // Electrical: lowercase 'v' (e.g. "12v battery", "230v mains") when an electrical word is near
+  rules.push({
+    kind: 'electrical',
+    priority: 82,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*(v)(?!-[0-9])`, 'gu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!ELECTRICAL_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'V');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'V', ...parsed };
+    },
+  });
+
   // Electrical: cable gauge like "14 gauge wire" / "gauge 14"
   rules.push({
     kind: 'electrical',
@@ -461,12 +494,12 @@ function buildPatternRules(): PatternRule[] {
     },
   });
 
-  // 5. Temperature (always critical — including food & plant care)
+  // 5a. Temperature with explicit scale symbol or name (always critical — including food & plant care)
   rules.push({
     kind: 'temperature',
     priority: 90,
     regex: new RegExp(
-      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(°\\s*[CF]|℃|℉|deg(?:rees?)?\\s*[CF]|(?:degrees?\\s+)?(?:celsius|fahrenheit)|°\\s*[مف]|[مف]°|درجة\\s*مئوية|درجه\\s*مئويه|درجة\\s*سيلسيوس|درجة\\s*فهرنهايت|مئوية|سيلسيوس|فهرنهايت)`,
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(°\\s*[CF]|℃|℉|deg(?:rees?)?\\s*[CF]|(?:degrees?\\s+)?(?:celsius|fahrenheit)|°\\s*[مف]|[مف]°|درجات\\s*مئوية|درجة\\s*مئوية|درجه\\s*مئويه|درجة\\s*سيلسيوس|درجة\\s*فهرنهايت|مئوية|سيلسيوس|فهرنهايت)`,
       'giu',
     ),
     resolve: (match, norm) => {
@@ -489,6 +522,81 @@ function buildPatternRules(): PatternRule[] {
     },
   });
 
+  // 5b. Temperature with bare degree sign (e.g. "اخبز على حرارة 180°.")
+  rules.push({
+    kind: 'temperature',
+    priority: 84,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})°?(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*°`,
+      'gu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
+  // 5c. Temperature with bare degrees/deg/درجة/درجات when a temperature word is near
+  rules.push({
+    kind: 'temperature',
+    priority: 82,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(degrees?|deg|درجات|درجة|درجه)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
+  // 5d. Temperature with capital C/F (e.g. "Set the iron to 350 C.") when a temperature word is near
+  rules.push({
+    kind: 'temperature',
+    priority: 82,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(C|F)(?!-[0-9])`,
+      'gu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const canonicalUnit = match[3] === 'F' ? '°F' : '°C';
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
   // 6. Fastener threads: M8, M10x1.25, M12×1.75 (case-sensitive M)
   rules.push({
     kind: 'fastener',
diff --git a/projects/sanad/product/src/modules/claims/units.ts b/projects/sanad/product/src/modules/claims/units.ts
index 0283b20..2faac74 100644
--- a/projects/sanad/product/src/modules/claims/units.ts
+++ b/projects/sanad/product/src/modules/claims/units.ts
@@ -703,7 +703,11 @@ const UNIT_SPECS: readonly UnitSpec[] = [
     fromBase: (c: number) => c,
     aliases: [
       '°c',
+      '°',
       '℃',
+      'deg',
+      'degree',
+      'degrees',
       'deg c',
       'degc',
       'degrees c',
@@ -712,7 +716,11 @@ const UNIT_SPECS: readonly UnitSpec[] = [
       'degrees celsius',
       '°م',
       'م°',
+      'درجة',
+      'درجه',
+      'درجات',
       'درجة مئوية',
+      'درجات مئوية',
       'درجه مئويه',
       'مئوية',
       'سيلسيوس',
@@ -862,6 +870,12 @@ function lookupUnitSpec(rawUnit: string): UnitSpec | null {
   if (trimmed === 'K') {
     return SPEC_BY_CANONICAL.get('K') ?? null;
   }
+  if (trimmed === 'C') {
+    return SPEC_BY_CANONICAL.get('°C') ?? null;
+  }
+  if (trimmed === 'F') {
+    return SPEC_BY_CANONICAL.get('°F') ?? null;
+  }
 
   const key = cleanUnitKey(trimmed);
   return SPEC_BY_ALIAS.get(key) ?? null;
diff --git a/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx b/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx
index 858f072..6720306 100644
--- a/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx
+++ b/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx
@@ -77,7 +77,7 @@ export type AnswerCardProps = {
   onRequestMeasurement?: (item: ExpertAskFor) => void;
   onRequestText?: (item: ExpertAskFor) => void;
   onSendFollowUp?: (question: string) => void;
-  onMakeProject?: (suggestion: ExpertSuggestProject) => void;
+  onMakeProject?: (suggestion: ExpertSuggestProject | null) => void;
   className?: string;
 };
 
@@ -157,7 +157,7 @@ export function AnswerCard({
           data-testid="answer-next-step"
           className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-4 text-start"
         >
-          <p className="text-xs font-semibold uppercase tracking-wide text-action">
+          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
             {t('answer.nextStep')}
           </p>
           <RichText
@@ -317,7 +317,7 @@ export function AnswerCard({
               <span>{t('answer.openLinkedProject')}</span>
             </LinkButton>
           </div>
-        ) : answer.suggestProject && onMakeProject ? (
+        ) : onMakeProject ? (
           <div
             data-testid="suggest-project-box"
             className="flex flex-col gap-3 rounded-control border border-primary/30 bg-primary-soft p-3.5 sm:flex-row sm:items-center sm:justify-between"
@@ -326,9 +326,11 @@ export function AnswerCard({
               <p className="text-sm font-semibold text-ink">
                 {t('answer.makeProjectHeading')}
               </p>
-              <p className="mt-0.5 text-sm text-muted">
-                {answer.suggestProject.title}
-              </p>
+              {answer.suggestProject ? (
+                <p className="mt-0.5 text-sm text-muted">
+                  {answer.suggestProject.title}
+                </p>
+              ) : null}
               <p className="mt-0.5 text-xs text-muted">
                 {t('answer.makeProjectDescription')}
               </p>
@@ -339,9 +341,7 @@ export function AnswerCard({
               loading={makingProject}
               disabled={busy || makingProject}
               onClick={() => {
-                if (answer.suggestProject) {
-                  onMakeProject(answer.suggestProject);
-                }
+                onMakeProject(answer.suggestProject);
               }}
               data-testid="make-project-button"
             >
diff --git a/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx b/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
index 161d84b..b85211e 100644
--- a/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
+++ b/projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
@@ -332,7 +332,9 @@ export function ExpertWorkspace({
     }
   };
 
-  const handleMakeProject = async (suggestion: ExpertSuggestProject) => {
+  const handleMakeProject = async (
+    suggestion: ExpertSuggestProject | null,
+  ) => {
     if (!conversationId || makingProject) {
       return;
     }
@@ -347,11 +349,15 @@ export function ExpertWorkspace({
             'Content-Type': 'application/json',
             'x-locale': locale,
           },
-          body: JSON.stringify({
-            title: suggestion.title,
-            kind: suggestion.kind,
-            categorySlug: suggestion.categorySlug,
-          }),
+          body: JSON.stringify(
+            suggestion
+              ? {
+                  title: suggestion.title,
+                  kind: suggestion.kind,
+                  categorySlug: suggestion.categorySlug,
+                }
+              : {},
+          ),
         },
       );
 
diff --git a/projects/sanad/product/src/modules/expert/components/MessageList.tsx b/projects/sanad/product/src/modules/expert/components/MessageList.tsx
index 9a2d1c5..483cf6c 100644
--- a/projects/sanad/product/src/modules/expert/components/MessageList.tsx
+++ b/projects/sanad/product/src/modules/expert/components/MessageList.tsx
@@ -26,7 +26,7 @@ export type MessageListProps = {
   onRequestMeasurement?: (item: ExpertAskFor) => void;
   onRequestText?: (item: ExpertAskFor) => void;
   onSendFollowUp?: (question: string) => void;
-  onMakeProject?: (suggestion: ExpertSuggestProject) => void;
+  onMakeProject?: (suggestion: ExpertSuggestProject | null) => void;
   className?: string;
 };
 
diff --git a/projects/sanad/product/src/modules/expert/components/SpeakButton.tsx b/projects/sanad/product/src/modules/expert/components/SpeakButton.tsx
index 538035f..2e228c7 100644
--- a/projects/sanad/product/src/modules/expert/components/SpeakButton.tsx
+++ b/projects/sanad/product/src/modules/expert/components/SpeakButton.tsx
@@ -29,6 +29,26 @@ function findBrowserVoice(locale: LocaleCode): SpeechSynthesisVoice | null {
   return exact ?? null;
 }
 
+function trimToSentenceLimit(text: string, maxChars: number): string {
+  if (text.length <= maxChars) {
+    return text;
+  }
+  const slice = text.slice(0, maxChars);
+  const sentenceMatch = /^([\s\S]*[.!?؟。])(?:\s|$)/.exec(slice);
+  if (
+    sentenceMatch &&
+    sentenceMatch[1] &&
+    sentenceMatch[1].length >= Math.floor(maxChars * 0.5)
+  ) {
+    return sentenceMatch[1].trim();
+  }
+  const lastSpace = slice.lastIndexOf(' ');
+  if (lastSpace >= Math.floor(maxChars * 0.7)) {
+    return slice.slice(0, lastSpace).trim();
+  }
+  return slice.trim();
+}
+
 export function SpeakButton({ text, locale, className }: SpeakButtonProps) {
   const t = useTranslations('expert.speak');
   const tClaims = useTranslations('claims');
@@ -43,13 +63,13 @@ export function SpeakButton({ text, locale, className }: SpeakButtonProps) {
   const mountedRef = useRef(true);
 
   const prepareText = useCallback((): string => {
-    return text
+    const cleaned = text
       .replace(/\{\{check\}\}/g, tClaims('checkManualSpoken'))
       .replace(/\*\*/g, '')
       .replace(/^\s*-\s+/gm, '')
       .replace(/\s+/g, ' ')
-      .trim()
-      .slice(0, MAX_SPEAK_TEXT_CHARS);
+      .trim();
+    return trimToSentenceLimit(cleaned, MAX_SPEAK_TEXT_CHARS);
   }, [text, tClaims]);
 
   const stopAll = useCallback(() => {
diff --git a/projects/sanad/product/src/modules/expert/service.ts b/projects/sanad/product/src/modules/expert/service.ts
index 8e3989a..af3d490 100644
--- a/projects/sanad/product/src/modules/expert/service.ts
+++ b/projects/sanad/product/src/modules/expert/service.ts
@@ -806,6 +806,40 @@ export async function retryMessage(
     throw new AppError('not_found', 404);
   }
 
+  const [existingReply] = await db
+    .select({ id: messages.id })
+    .from(messages)
+    .where(
+      and(
+        eq(messages.conversationId, conversationId),
+        eq(messages.role, 'assistant'),
+        sql`${messages.content}->>'inReplyToMessageId' = ${messageId}`,
+      ),
+    )
+    .limit(1);
+
+  if (existingReply) {
+    throw new AppError('conflict', 409, { detail: 'already_answered' });
+  }
+
+  const [latestJobForMsg] = await db
+    .select({ status: jobs.status })
+    .from(jobs)
+    .where(
+      and(
+        eq(jobs.userId, userId),
+        eq(jobs.type, EXPERT_ANSWER_JOB_TYPE),
+        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
+        sql`${jobs.payload}->>'messageId' = ${messageId}`,
+      ),
+    )
+    .orderBy(desc(jobs.createdAt), desc(jobs.updatedAt))
+    .limit(1);
+
+  if (!latestJobForMsg || latestJobForMsg.status !== 'failed') {
+    throw new AppError('conflict', 409, { detail: 'message_not_failed' });
+  }
+
   await enforceRateLimit(
     getExpertMessageRateLimitKey(userId),
     EXPERT_MESSAGE_RATE_LIMIT,
diff --git a/projects/sanad/product/tests/e2e/expert.spec.ts b/projects/sanad/product/tests/e2e/expert.spec.ts
index 6edf4b3..1c80d51 100644
--- a/projects/sanad/product/tests/e2e/expert.spec.ts
+++ b/projects/sanad/product/tests/e2e/expert.spec.ts
@@ -62,6 +62,28 @@ async function runExpertFlow(page: Page, texts: ExpertFlowTexts) {
   );
   await expectAccessibleAndNoOverflow(page);
 
+  // Create the conversation first and open its thread page so sending keeps
+  // the mounted workspace alive and the waiting state is not raced by a redirect.
+  const origin = new URL(page.url()).origin;
+  const createRes = await page.request.post('/api/conversations', {
+    data: {},
+    headers: { origin },
+  });
+  expect(createRes.status()).toBe(201);
+  const created = (await createRes.json()) as {
+    conversation: { id: string };
+  };
+  const conversationId = created.conversation.id;
+  expect(conversationId).toMatch(
+    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
+  );
+
+  await page.goto(`/${locale}/expert/${conversationId}`);
+  const conversationUrlPattern = new RegExp(
+    `/${locale}/expert/${conversationId}$`,
+  );
+  await expect(page).toHaveURL(conversationUrlPattern);
+
   // Attach a photo and type a question.
   const photo = await createSmallJpeg(240, 180, { r: 11, g: 85, b: 99 });
   await page.getByTestId('upload-file-input').setInputFiles([
@@ -73,7 +95,7 @@ async function runExpertFlow(page: Page, texts: ExpertFlowTexts) {
 
   await page.getByTestId('expert-message-input').fill(texts.question);
 
-  // Hold the first job poll in "thinking" state so we reliably test reloading
+  // Hold the job poll in "thinking" state so we reliably test reloading
   // during the wait and still receiving the completed answer after reload.
   await page.route('**/api/jobs/*', async (route) => {
     const url = new URL(route.request().url());
@@ -98,9 +120,6 @@ async function runExpertFlow(page: Page, texts: ExpertFlowTexts) {
   );
   await page.getByTestId('expert-send-button').click();
 
-  const conversationUrlPattern = new RegExp(
-    `/${locale}/expert/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
-  );
   await expect(page).toHaveURL(conversationUrlPattern, { timeout: 15_000 });
   await expect(page.getByTestId('expert-waiting')).toBeVisible({
     timeout: 15_000,
diff --git a/projects/sanad/product/tests/unit/claims/scan.test.ts b/projects/sanad/product/tests/unit/claims/scan.test.ts
index 1edadf0..0337569 100644
--- a/projects/sanad/product/tests/unit/claims/scan.test.ts
+++ b/projects/sanad/product/tests/unit/claims/scan.test.ts
@@ -16,7 +16,7 @@ type SentenceCase = {
 };
 
 const SENTENCE_CORPUS: readonly SentenceCase[] = [
-  // --- English critical cases (22) ---
+  // --- English critical cases (29) ---
   { lang: 'en', text: 'M8 bolt at 25 Nm', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
   { lang: 'en', text: '25 N·m (18 ft-lb)', expectHit: true, expectedKinds: ['torque', 'torque'], expectedCount: 2 },
   { lang: 'en', text: 'use a 13 mm socket', expectHit: true, expectedKinds: ['fastener'], expectedCount: 1 },
@@ -39,12 +39,21 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Fill the engine with 4.2 litres of oil and 550 g of R134a refrigerant.', expectHit: true, expectedKinds: ['fluid', 'fluid'], expectedCount: 2 },
   { lang: 'en', text: 'Mix 5 ml per litre of water, or 2 kg per dunum.', expectHit: true, expectedKinds: ['chemical', 'chemical'], expectedCount: 2 },
   { lang: 'en', text: 'Bake the sourdough at 220 °C and keep seedlings at 68 °F.', expectHit: true, expectedKinds: ['temperature', 'temperature'], expectedCount: 2 },
-
-  // --- English non-critical cases (12) ---
+  { lang: 'en', text: 'Bake at 180 degrees.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Set the iron to 350 C.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Preheat the oven to 350 F.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Keep soil temperature around 22 deg for germination.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Roast at 200° until cooked through.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'en', text: 'Tighten wheel lug nuts to 110 N m.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
+  { lang: 'en', text: 'Test the 12v battery and 230v mains supply.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
+
+  // --- English non-critical cases (14) ---
   { lang: 'en', text: 'wait 10 minutes', expectHit: false },
   { lang: 'en', text: '2 people', expectHit: false },
   { lang: 'en', text: 'step 3', expectHit: false },
   { lang: 'en', text: '20 m of pipe', expectHit: false },
+  { lang: 'en', text: 'turn 90 degrees', expectHit: false },
+  { lang: 'en', text: 'Rotate the lever 45 deg clockwise.', expectHit: false },
   { lang: 'en', text: 'Let the sealant cure for 24 hours before testing.', expectHit: false },
   { lang: 'en', text: 'A replacement washer usually costs 3 JOD or $5.', expectHit: false },
   { lang: 'en', text: 'Remove the 4 screws holding the rear panel.', expectHit: false },
@@ -54,7 +63,7 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'en', text: 'Check step 2 and repeat 3 times with a clean cloth.', expectHit: false },
   { lang: 'en', text: 'Leave a 2 m clearance from the fence when planting.', expectHit: false },
 
-  // --- Arabic critical cases (22) ---
+  // --- Arabic critical cases (26) ---
   { lang: 'ar', text: 'شد البرغي بعزم ٢٥ نيوتن متر', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
   { lang: 'ar', text: 'استخدم برغي M8 بعزم 25 نيوتن متر.', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
   { lang: 'ar', text: 'اضبط ضغط الهواء على ٢.٢ بار.', expectHit: true, expectedKinds: ['pressure'] },
@@ -77,12 +86,18 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'الجرعة الموصى بها ٢ كغ لكل دونم أو ٢٠ كغ لكل هكتار.', expectHit: true, expectedKinds: ['chemical', 'chemical'], expectedCount: 2 },
   { lang: 'ar', text: 'اضبط الفرن على ١٨٠ درجة مئوية لخبز العجين.', expectHit: true, expectedKinds: ['temperature'] },
   { lang: 'ar', text: 'احفظ الشتلات عند حرارة ٢٢ درجة مئوية.', expectHit: true, expectedKinds: ['temperature'] },
+  { lang: 'ar', text: 'اضبط الفرن على ١٨٠ درجة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'اخبز على حرارة 180°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'حافظ على حرارة التربة عند ٢٢ درجة للإنبات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
+  { lang: 'ar', text: 'سخّن الماء إلى ٨٠ درجة قبل الخلط.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
 
-  // --- Arabic non-critical cases (12) ---
+  // --- Arabic non-critical cases (14) ---
   { lang: 'ar', text: 'انتظر ١٠ دقائق قبل التشغيل.', expectHit: false },
   { lang: 'ar', text: 'يحتاج العمل إلى شخصين أو ٢ أشخاص.', expectHit: false },
   { lang: 'ar', text: 'الخطوة ٣: افحص الغطاء الخارجي.', expectHit: false },
   { lang: 'ar', text: 'ستحتاج ٢٠ متر من الأنبوب للخط الرئيسي.', expectHit: false },
+  { lang: 'ar', text: 'زاوية ٩٠ درجة', expectHit: false },
+  { lang: 'ar', text: 'أدر الصمام ٤٥ درجة باتجاه عقارب الساعة.', expectHit: false },
   { lang: 'ar', text: 'اترك السيليكون يجف لمدة ٢٤ ساعة.', expectHit: false },
   { lang: 'ar', text: 'سعر القطعة تقريباً ١٥ دينار.', expectHit: false },
   { lang: 'ar', text: 'فك ٤ براغي في الغطاء الخلفي.', expectHit: false },
@@ -93,7 +108,7 @@ const SENTENCE_CORPUS: readonly SentenceCase[] = [
   { lang: 'ar', text: 'اقطع مسافة ١٥ متر من السلك ثم افحص الطرفين.', expectHit: false },
 ];
 
-describe('scanClaims corpus (68 English & Arabic sentences)', () => {
+describe('scanClaims corpus (83 English & Arabic sentences)', () => {
   it('contains at least 60 sentences with half in Arabic', () => {
     expect(SENTENCE_CORPUS.length).toBeGreaterThanOrEqual(60);
     const arCount = SENTENCE_CORPUS.filter((c) => c.lang === 'ar').length;
@@ -192,4 +207,23 @@ describe('scanClaims allowed values, conversions, ranges, and masking', () => {
     expect(scanClaims('Use a 13 mm socket and torque to 20-25 Nm.', allowed)).toEqual([]);
     expect(scanClaims('Torque to 35 Nm.', allowed)).toHaveLength(1);
   });
+
+  it('allows converted temperatures when user gave bare Arabic degrees or C/F in context, without allowing angles', () => {
+    const ovenAllowed = extractAllowedNumbers(
+      'اضبط الفرن على ١٨٠ درجة.',
+      'user',
+    );
+    expect(scanClaims('Preheat the oven to 356 °F.', ovenAllowed)).toEqual([]);
+    expect(scanClaims('Bake at 180 degrees.', ovenAllowed)).toEqual([]);
+    expect(scanClaims('اخبز على حرارة 180°.', ovenAllowed)).toEqual([]);
+    expect(scanClaims('Preheat the oven to 400 °F.', ovenAllowed)).toHaveLength(1);
+
+    const ironAllowed = extractAllowedNumbers('Set the iron to 350 C.', 'user');
+    expect(scanClaims('Heat the soldering iron to 662 °F.', ironAllowed)).toEqual([]);
+    expect(scanClaims('Set the iron to 400 C.', ironAllowed)).toHaveLength(1);
+
+    // Angle phrases must not register as allowed temperatures.
+    expect(extractAllowedNumbers('turn 90 degrees', 'user')).toEqual([]);
+    expect(extractAllowedNumbers('زاوية ٩٠ درجة', 'user')).toEqual([]);
+  });
 });
diff --git a/projects/sanad/product/tests/unit/claims/units.test.ts b/projects/sanad/product/tests/unit/claims/units.test.ts
index f61f6d0..74505ed 100644
--- a/projects/sanad/product/tests/unit/claims/units.test.ts
+++ b/projects/sanad/product/tests/unit/claims/units.test.ts
@@ -24,6 +24,10 @@ describe('claims units', () => {
     expect(normalizeUnit('مم²')).toBe('mm²');
     expect(normalizeUnit('ملم')).toBe('mm');
     expect(normalizeUnit('درجة مئوية')).toBe('°C');
+    expect(normalizeUnit('درجة')).toBe('°C');
+    expect(normalizeUnit('°')).toBe('°C');
+    expect(normalizeUnit('C')).toBe('°C');
+    expect(normalizeUnit('F')).toBe('°F');
     expect(normalizeUnit('فهرنهايت')).toBe('°F');
     expect(normalizeUnit('غرام لكل دونم')).toBe('g/dunum');
     expect(normalizeUnit('unknown-unit')).toBeNull();
@@ -69,6 +73,12 @@ describe('claims units', () => {
     expect(
       sameValue({ value: 0, unit: '°C' }, { value: 32, unit: '°F' }),
     ).toBe(true);
+    expect(
+      sameValue({ value: 180, unit: 'درجة' }, { value: 356, unit: '°F' }),
+    ).toBe(true);
+    expect(
+      sameValue({ value: 350, unit: 'C' }, { value: 662, unit: 'F' }),
+    ).toBe(true);
     expect(
       sameValue({ value: 2, unit: 'kg/dunum' }, { value: 20, unit: 'kg/ha' }),
     ).toBe(true);
diff --git a/projects/sanad/product/tests/unit/expert/service.test.ts b/projects/sanad/product/tests/unit/expert/service.test.ts
index 71bec69..fcd9627 100644
--- a/projects/sanad/product/tests/unit/expert/service.test.ts
+++ b/projects/sanad/product/tests/unit/expert/service.test.ts
@@ -804,6 +804,11 @@ describe('expert service, claim checking, isolation, and voice', () => {
     expect(doneDetail.failedJob).toBeNull();
     expect(doneDetail.messages.some((m) => m.role === 'assistant')).toBe(true);
 
+    // Retrying a message that already has an answer returns 409 conflict.
+    await expect(
+      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
+    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
+
     // Ensure runPendingJobsForTests finds zero remaining queued jobs.
     expect(await runPendingJobsForTests({ db })).toBe(0);
   });
````
