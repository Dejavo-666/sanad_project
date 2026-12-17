# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `7e17f02`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0018_records.sql                       |   25 +
 projects/sanad/product/messages/ar/records.json                             |  211 +++
 projects/sanad/product/messages/en/records.json                             |  211 +++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        |   22 +-
 projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx             |   37 +-
 projects/sanad/product/src/app/api/projects/[id]/complete/route.ts          |    3 +
 projects/sanad/product/src/app/api/projects/[id]/export/route.ts            |    3 +
 projects/sanad/product/src/app/api/projects/[id]/maintenance/route.ts       |    7 +
 projects/sanad/product/src/app/api/projects/[id]/photos/route.ts            |    3 +
 projects/sanad/product/src/app/api/projects/[id]/record/route.ts            |    9 +
 projects/sanad/product/src/app/api/projects/[id]/start-from/route.ts        |    3 +
 projects/sanad/product/src/app/api/records/similar/route.ts                 |    3 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/db/schema/projects.ts                            |   36 +
 projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx  |  173 +-
 projects/sanad/product/src/modules/guides/prompts.ts                        |   15 +
 projects/sanad/product/src/modules/guides/service.ts                        |   47 +
 projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx   |    8 +
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |  433 +++++
 .../product/src/modules/projects/components/sections/RecordSection.tsx      |   85 +-
 projects/sanad/product/src/modules/projects/service.ts                      |    3 +
 projects/sanad/product/src/modules/projects/types.ts                        |    3 +
 projects/sanad/product/src/modules/records/components/FinishClient.tsx      |  935 ++++++++++
 projects/sanad/product/src/modules/records/components/RecordClient.tsx      | 1074 +++++++++++
 projects/sanad/product/src/modules/records/export.ts                        |  761 ++++++++
 projects/sanad/product/src/modules/records/http.ts                          |  281 +++
 projects/sanad/product/src/modules/records/jobs.ts                          |   11 +-
 projects/sanad/product/src/modules/records/prompts.ts                       |  150 ++
 projects/sanad/product/src/modules/records/service.ts                       | 3359 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/records/similar.ts                       | 1396 +++++++++++++++
 projects/sanad/product/src/modules/records/types.ts                         |  587 ++++++
 projects/sanad/product/src/modules/records/user-data.ts                     |    8 +-
 projects/sanad/product/tests/e2e/records.spec.ts                            |  164 ++
 projects/sanad/product/tests/fixtures/ai/records.summarise.json             |    9 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |    2 +-
 projects/sanad/product/tests/unit/records/export.test.ts                    |  230 +++
 projects/sanad/product/tests/unit/records/helpers.ts                        |  195 ++
 projects/sanad/product/tests/unit/records/refusal.test.ts                   |  151 ++
 projects/sanad/product/tests/unit/records/routes.test.ts                    |  350 ++++
 projects/sanad/product/tests/unit/records/service.test.ts                   |  723 ++++++++
 .../product/tests/unit/senior/18-records-memory/completion.edge.test.ts     |  747 ++++++++
 .../sanad/product/tests/unit/senior/18-records-memory/export.edge.test.ts   |  382 ++++
 projects/sanad/product/tests/unit/senior/18-records-memory/fix-a2.test.ts   |  295 +++
 projects/sanad/product/tests/unit/senior/18-records-memory/fix-a3.test.ts   |  213 +++
 projects/sanad/product/tests/unit/senior/18-records-memory/fix-a4.test.ts   |  183 ++
 .../product/tests/unit/senior/18-records-memory/http-privacy.edge.test.ts   |  582 ++++++
 .../product/tests/unit/senior/18-records-memory/similarity.edge.test.ts     |  491 +++++
 .../product/tests/unit/senior/18-records-memory/summary-job.edge.test.ts    |  327 ++++
 49 files changed, 14928 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/records/service.ts b/projects/sanad/product/src/modules/records/service.ts
index 26c5fa2..4e47899 100644
--- a/projects/sanad/product/src/modules/records/service.ts
+++ b/projects/sanad/product/src/modules/records/service.ts
@@ -45,6 +45,7 @@ import {
   logEvent as logProjectEvent,
 } from '@/modules/projects/service';
 import type { ProjectDetailView } from '@/modules/projects/types';
+import { normalizeSafetyText } from '@/modules/safety/rules';
 import { getRisk } from '@/modules/safety/service';
 import {
   aiStatus,
@@ -1143,20 +1144,40 @@ function deriveFallbackSentences(input: {
   return [first.slice(0, 500), second.slice(0, 500)];
 }
 
+// Arabic patterns are written in the form `normalizeSafetyText` produces:
+// harakat, tatweel and hidden marks removed, أ إ آ ٱ → ا, ى → ي, ة → ه.
+// A word ending in ة changes it to ت before an attached pronoun
+// (مساعدة → مساعدته، مساعدتك), so those forms are listed with every pronoun.
+const ARABIC_PRONOUN_SUFFIX = '(?:كما|كم|كن|ك|ها|هم|هن|ه|ي|نا)';
+const ARABIC_REFUSAL_OBJECT = [
+  '(?:ال)?مساعده',
+  `مساعدت${ARABIC_PRONOUN_SUFFIX}`,
+  '(?:ال)?اجابه',
+  `اجابت${ARABIC_PRONOUN_SUFFIX}`,
+  `(?:ال)?تقديم${ARABIC_PRONOUN_SUFFIX}?`,
+  `اساعد${ARABIC_PRONOUN_SUFFIX}?`,
+  'فعل (?:ذلك|هذا)',
+].join('|');
+
 const AI_REFUSAL_PATTERNS: readonly RegExp[] = [
   /\b(?:i(?:['\u2019]m| am)\s+)?sorry\b/i,
   /\bi(?:\s+am|['\u2019]m)?\s+(?:cannot|can['\u2019]t|can not|unable to|not able to)\b/i,
   /\bas an ai(?:\s+(?:language\s+)?model)?\b/i,
   /\bi(?:['\u2019]m| am)\s+(?:an?\s+)?(?:ai|assistant|language model)\b/i,
-  /(?<![\p{L}\p{M}])(?:ف|و)?(?:عذرًا|عذراً|عذرا|آسف|اسف|أعتذر|اعتذر)(?![\p{L}\p{M}])/u,
-  /لا\s*(?:أستطيع|استطيع|يمكنني)\s*(?:المساعدة|مساعدة|تقديم|الإجابة|الاجابة|فعل ذلك)(?:ه|ها|هم|هن|كما|كم|كن)?(?![\p{L}\p{M}])/u,
+  /(?<![\p{L}\p{M}])(?:ف|و)?(?:عذرا|اسف|اسفه|متاسف|متاسفه|اعتذر|نعتذر)(?![\p{L}\p{M}])/u,
+  new RegExp(
+    `(?<![\\p{L}\\p{M}])لا ?(?:استطيع|يمكنني|اقدر) ?(?:علي )?(?:ان )?(?:${ARABIC_REFUSAL_OBJECT})(?![\\p{L}\\p{M}])`,
+    'u',
+  ),
 ];
 
-function containsAiRefusal(text: string): boolean {
+/** Exported for tests only. */
+export function containsAiRefusal(text: string): boolean {
   if (!text) {
     return false;
   }
-  return AI_REFUSAL_PATTERNS.some((pattern) => pattern.test(text));
+  const normalized = normalizeSafetyText(text);
+  return AI_REFUSAL_PATTERNS.some((pattern) => pattern.test(normalized));
 }
 
 function matchesLocaleLanguage(text: string, locale: LocaleCode): boolean {
@@ -1482,7 +1503,6 @@ function buildSummaryFromContext(
       : existing && Array.isArray(existing.problems)
         ? existing.problems
         : uniqueStrings(eventData.problems);
-  const problemsFromInput = problems;
 
   const guideTools = guideContent?.tools ?? [];
   const guideMaterials = guideContent?.materials ?? [];
diff --git a/projects/sanad/product/tests/unit/records/refusal.test.ts b/projects/sanad/product/tests/unit/records/refusal.test.ts
new file mode 100644
index 0000000..cd30f38
--- /dev/null
+++ b/projects/sanad/product/tests/unit/records/refusal.test.ts
@@ -0,0 +1,151 @@
+import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import {
+  completeProject,
+  completionListeners,
+  containsAiRefusal,
+  getRecord,
+  registerRecordJobs,
+  setRecordsJobDepsForTests,
+  similarProviders,
+} from '@/modules/records/service';
+import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
+import { clearJobsRegistryForTests, runPendingJobsForTests } from '@/server/jobs';
+import { addGuide, seedProject, seedUser } from './helpers';
+
+const TEST_SECRET = 'sanad-records-refusal-secret-0123456789abcdef';
+const TITLE = 'إصلاح مصفاة الغسالة';
+
+// Arabic AI refusals that must never be saved as a record summary. Each one
+// tests one form: an attached pronoun after ة→ت, the verb form, harakat,
+// tatweel and a hidden right-to-left mark.
+const REFUSALS = [
+  'لا أستطيع مساعدته.',
+  'لا يمكنني مساعدتك في هذا.',
+  'لا أستطيع أن أساعدك.',
+  'لا أستطيعُ تقديمَ ذلك.',
+  'لا أستـطيع مساعدتكم.',
+  'لا أستطيع\u200f مساعدتك.',
+];
+
+// Ordinary repair sentences that look close to a refusal but are not one.
+const KEPT = [
+  'نظفت المصفاة في الأسفل.',
+  'قدمت المساعدة للجار في تركيب المصفاة.',
+];
+
+describe('AI refusal check for record summaries', () => {
+  const pronouns = ['ك', 'ه', 'ها', 'هم', 'هن', 'كم', 'كما', 'كن', 'ي', 'نا'];
+
+  it.each(pronouns)('finds مساعدت + %s, إجابت + it and أساعد + it', (pronoun) => {
+    expect(containsAiRefusal(`لا أستطيع مساعدت${pronoun}.`)).toBe(true);
+    expect(containsAiRefusal(`لا يمكنني إجابت${pronoun}.`)).toBe(true);
+    expect(containsAiRefusal(`لا أستطيع أن أساعد${pronoun}.`)).toBe(true);
+    expect(containsAiRefusal(`لا أقدر على تقديم${pronoun}.`)).toBe(true);
+  });
+
+  it.each([...REFUSALS, 'لا يمكنني الإجابة.', 'عذراً، لا أعرف.', 'وآسفة.', 'I\u2019m sorry.'])(
+    'treats %j as a refusal',
+    (text) => {
+      expect(containsAiRefusal(text)).toBe(true);
+    },
+  );
+
+  it.each([...KEPT, 'للأسف انكسر البرغي.', 'لا أستطيع تحريك البرغي بيدي.', ''])(
+    'does not treat %j as a refusal',
+    (text) => {
+      expect(containsAiRefusal(text)).toBe(false);
+    },
+  );
+});
+
+describe('record summary falls back when the AI refuses in Arabic', () => {
+  const originalEnv = {
+    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
+    APP_URL: process.env.APP_URL,
+    AI_PROVIDER: process.env.AI_PROVIDER,
+    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
+    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
+  };
+
+  let db: Db;
+
+  function setEnv(): void {
+    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
+    process.env.APP_URL = 'http://localhost:3000';
+    process.env.AI_PROVIDER = 'scripted';
+    process.env.ALLOW_TEST_AI = '1';
+    delete process.env.GEMINI_API_KEY;
+    resetEnvForTests();
+  }
+
+  beforeAll(async () => {
+    setEnv();
+    db = await createTestDb();
+  });
+
+  beforeEach(async () => {
+    setEnv();
+    resetAiForTests();
+    clearScripts();
+    clearJobsRegistryForTests();
+    setRecordsJobDepsForTests(null);
+    completionListeners.length = 0;
+    similarProviders.length = 0;
+    registerRecordJobs();
+    await db.delete(schema.jobs);
+  });
+
+  afterEach(() => {
+    completionListeners.length = 0;
+    similarProviders.length = 0;
+    setRecordsJobDepsForTests(null);
+    clearJobsRegistryForTests();
+    clearScripts();
+    resetAiForTests();
+  });
+
+  afterAll(() => {
+    for (const [key, value] of Object.entries(originalEnv)) {
+      if (value === undefined) delete process.env[key];
+      else process.env[key] = value;
+    }
+    resetEnvForTests();
+  });
+
+  async function summaryFor(firstSentence: string): Promise<string> {
+    const userId = await seedUser(db, 'ar');
+    const projectId = await seedProject(db, userId, {
+      goal: 'الغسالة لا تصرف الماء.',
+      title: TITLE,
+      categorySlug: 'appliances',
+    });
+    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
+    await completeProject(
+      userId,
+      projectId,
+      { outcome: 'solved', notes: 'نظفت المصفاة.', problems: ['الماء يبقى في الحلة'] },
+      { db },
+    );
+    registerScript('records.summarise', () => ({
+      sentences: [firstSentence, 'المشكلة تحتاج إلى فني.'],
+      symptoms: [],
+    }));
+    await runPendingJobsForTests({ db });
+    const record = await getRecord(userId, projectId, { db });
+    return record!.summary.sentences.join(' ');
+  }
+
+  it.each(REFUSALS)('replaces %j with the code-built summary', async (refusal) => {
+    const text = await summaryFor(refusal);
+    expect(text).not.toContain(refusal);
+    expect(text).toContain(TITLE);
+  });
+
+  it.each(KEPT)('keeps %j', async (sentence) => {
+    const text = await summaryFor(sentence);
+    expect(text).toContain(sentence);
+  });
+});
````
