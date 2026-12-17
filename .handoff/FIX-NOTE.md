Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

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
F1. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not treat a checklist item with status unanswered as answered for a high-risk solve (at tests/unit/senior/18-records-memory/completion.edge.test.ts:320:6): AssertionError: promise resolved "{ project: { …(15) }, …(2) }" instead of rejecting
F2. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not allow editing outcome to solved after a final test failed (at tests/unit/senior/18-records-memory/completion.edge.test.ts:349:6): AssertionError: promise resolved "{ …(7) }" instead of rejecting
F3. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > leaves the project unchanged when a completion carries an invalid maintenance date (at tests/unit/senior/18-records-memory/completion.edge.test.ts:381:32): AssertionError: expected 'completed' not to be 'completed' // Object.is equality
F4. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > removes a cleared maintenance reminder from the saved record summary (at tests/unit/senior/18-records-memory/completion.edge.test.ts:745:7): AssertionError: expected [ { …(3) } ] to deeply equal []
F5. test: tests/unit/senior/18-records-memory/similarity.edge.test.ts > senior records similarity edge cases > does not suggest a different fault on the same washing machine model (at tests/unit/senior/18-records-memory/similarity.edge.test.ts:193:60): AssertionError: expected [ Array(1) ] to not include 'c373577d-6f6e-44a2-9719-601ffb0e9bd3'
F6. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not accept an invented torque value from the AI summary (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:228:53): AssertionError: expected 'Tighten the filter cap to 12 Nm. The …' not to contain '12 Nm'
F7. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an AI refusal as the record summary (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:243:22): AssertionError: expected 'I am sorry, but I cannot help with th…' not to match /sorry|cannot|can't/i
F8. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an English AI summary for an Arabic record (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:266:22): AssertionError: expected 'The washing machine drain was fixed. …' not to contain 'The washing machine drain was fixed'

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | A high-risk final checklist item with `status: "unanswered"` (and no `checked` field) is treated as checked/answered, so the project can be marked `solved` with an unanswered check. | High-risk guide with checklist key `dry`; `completeProject` body `{ outcome: "solved", finalCheck: { checklist: [{ key: "dry", status: "unanswered" }], tests: [{ index: 0, status: "passed" }] } }` | Rejected with 409 `final_check_incomplete` (brief: "high and above: all checks must be answered"); record not saved. | `tests/unit/senior/18-records-memory/completion.edge.test.ts`: "does not treat a checklist item with status unanswered as answered for a high-risk solve" |
T2. | high | Editing a record's outcome to `solved` bypasses the failed-final-test rule and also changes the project outcome to `solved`. | Complete with `outcome: "partly"`, `finalCheck.tests: [{ index: 0, status: "failed" }]`; then `updateRecord(userId, projectId, { outcome: "solved" })` | Rejected with 409 `failed_final_test` (brief: "a failed test leads back to the problems section and the project cannot be marked as working"). | `tests/unit/senior/18-records-memory/completion.edge.test.ts`: "does not allow editing outcome to solved after a final test failed" |
T3. | high | The AI summary is accepted without checking for invented numeric specifications; `"12 Nm"` is stored and shown in the record although it appears nowhere in the stored project data. | Stored project has no torque value; AI returns `{ sentences: ["Tighten the filter cap to 12 Nm.", "The machine drains correctly."], symptoms: ["Water stays in the drum"] }` | The invented specification must not appear in the record summary (PLAN: no invented specifications; code enforces claim checking, not only the prompt). | `tests/unit/senior/18-records-memory/summary-job.edge.test.ts`: "does not accept an invented torque value from the AI summary" |
T4. | medium | A different fault on the same washing-machine model is suggested as a similar past repair ("You repaired this before") because generic `malfunction` + product concepts/words score above the threshold. | Stored record: `title: "Washing machine stopped working, will not drain water"`, model Bosch WAU28, solved. Query: `"Washing machine stopped working and will not spin"` with product `{ itemType: "Washing machine", manufacturer: "Bosch", model: "WAU28" }`, category `appliances` | The different fault must not be returned (brief: "an unrelated one does not"). | `tests/unit/senior/18-records-memory/similarity.edge.test.ts`: "does not suggest a different fault on the same washing machine model" |
T5. | medium | A completion rejected for an invalid maintenance date still commits the project update first, leaving the project `completed` with `outcome: "solved"` and no record saved. | `completeProject` with `{ outcome: "solved", maintenanceReminders: [{ itemKey: "maintenance-0", text: "Clean the filter every two months.", dueDate: "2026-02-30" }] }` | Request rejected with 400 and project left unchanged (`status` not `completed`, `outcome` null, no record). | `tests/unit/senior/18-records-memory/completion.edge.test.ts`: "leaves the project unchanged when a completion carries an invalid maintenance date" |
T6. | medium | An AI refusal message is stored as the record's summary sentence instead of falling back to the deterministic summary. | AI returns `{ sentences: ["I am sorry, but I cannot help with that."], symptoms: [] }` | Refusal not stored; record keeps the code-built fallback sentences (edge cases: AI refusal must be handled/fallback). | `tests/unit/senior/18-records-memory/summary-job.edge.test.ts`: "does not store an AI refusal as the record summary" |
T7. | medium | For an Arabic user/project, an English AI summary is stored verbatim in the record instead of falling back to the user's language. | Arabic profile with Arabic project title/goal; AI returns `{ sentences: ["The washing machine drain was fixed.", "No more water remains in the drum."], symptoms: ["Water remains in the drum"] }` | Stored sentences must be in the record language (Arabic fallback), not English (edge cases: AI answers in the wrong language). | `tests/unit/senior/18-records-memory/summary-job.edge.test.ts`: "does not store an English AI summary for an Arabic record" |
T8. | low | Clearing a maintenance reminder removes it from the reminders table but leaves the old entry inside the saved record summary's `maintenanceReminders`. | Complete with reminder `{ itemKey: "maintenance-0", dueDate: "2026-01-15" }`, then `setMaintenanceReminder(..., dueDate: null)` | Cleared reminder is absent from `getRecord(...).summary.maintenanceReminders` (record and reminders table stay consistent). | `tests/unit/senior/18-records-memory/completion.edge.test.ts`: "removes a cleared maintenance reminder from the saved record summary" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests. Do not delete the file to get the full checks: GitHub runs every check once more at the end of this attempt.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
