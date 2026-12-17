Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 4

### What the task is for
A finished or abandoned project becomes a useful record. When a similar problem comes up later, the app brings back what was found, used and done.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0018_records.sql
- projects/sanad/product/messages/ar/records.json
- projects/sanad/product/messages/en/records.json
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx
- projects/sanad/product/src/app/api/projects/[id]/complete/route.ts
- projects/sanad/product/src/app/api/projects/[id]/export/route.ts
- projects/sanad/product/src/app/api/projects/[id]/maintenance/route.ts
- projects/sanad/product/src/app/api/projects/[id]/photos/route.ts
- projects/sanad/product/src/app/api/projects/[id]/record/route.ts
- projects/sanad/product/src/app/api/projects/[id]/start-from/route.ts
- projects/sanad/product/src/app/api/records/similar/route.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/projects.ts
- projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx
- projects/sanad/product/src/modules/guides/prompts.ts
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx
- projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx
- projects/sanad/product/src/modules/projects/components/sections/RecordSection.tsx
- projects/sanad/product/src/modules/projects/service.ts
- projects/sanad/product/src/modules/projects/types.ts
- projects/sanad/product/src/modules/records/components/FinishClient.tsx
- projects/sanad/product/src/modules/records/components/RecordClient.tsx
- projects/sanad/product/src/modules/records/export.ts
- projects/sanad/product/src/modules/records/http.ts
- projects/sanad/product/src/modules/records/jobs.ts
- projects/sanad/product/src/modules/records/prompts.ts
- projects/sanad/product/src/modules/records/service.ts
- projects/sanad/product/src/modules/records/similar.ts
- projects/sanad/product/src/modules/records/types.ts
- projects/sanad/product/src/modules/records/user-data.ts
- projects/sanad/product/tests/e2e/records.spec.ts
- projects/sanad/product/tests/fixtures/ai/records.summarise.json
- projects/sanad/product/tests/unit/db/migrations.test.ts
- projects/sanad/product/tests/unit/db/schema.test.ts
- projects/sanad/product/tests/unit/records/export.test.ts
- projects/sanad/product/tests/unit/records/helpers.ts
- projects/sanad/product/tests/unit/records/routes.test.ts
- projects/sanad/product/tests/unit/records/service.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/18-records-memory/fix-a3.test.ts > senior records memory fix checks, attempt 3 > replaces an English refusal written with a typographic apostrophe (at tests/unit/senior/18-records-memory/fix-a3.test.ts:144:22): AssertionError: expected 'I’m unable to help with that. Check t…' not to contain 'unable to help'
F2. test: tests/unit/senior/18-records-memory/fix-a3.test.ts > senior records memory fix checks, attempt 3 > replaces an Arabic refusal with an attached conjunction prefix (at tests/unit/senior/18-records-memory/fix-a3.test.ts:177:22): AssertionError: expected 'فأعتذر، لا أملك معلومات كافية عن هذا …' not to contain 'فأعتذر'
F3. test: tests/unit/senior/18-records-memory/fix-a3.test.ts > senior records memory fix checks, attempt 3 > replaces an Arabic refusal that uses an attached pronoun on تقديم (at tests/unit/senior/18-records-memory/fix-a3.test.ts:210:22): AssertionError: expected 'لا أستطيع تقديمه. المشكلة تحتاج إلى ف…' not to contain 'لا أستطيع تقديمه'

From the senior tester (T = tester finding; its tests are in its folder):

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests. Do not delete the file to get the full checks: GitHub runs every check once more at the end of this attempt.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
