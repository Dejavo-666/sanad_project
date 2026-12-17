# Finishing a project and remembering it

Depends on: 15-workspace

## Goal
A finished or abandoned project becomes a useful record. When a similar problem comes up later, the app brings back what was found, used and done.

## Files
`src/modules/records/{service,types,prompts,jobs,similar,export,user-data}.ts` and `components/*`, `src/modules/guides/components/slots/FinishPanel.tsx`, `src/modules/projects/components/sections/RecordSection.tsx`, `src/modules/projects/components/SimilarPanel.tsx` used on the new project page, `src/app/api/projects/[id]/{complete,export}/route.ts`, `src/app/api/records/similar/route.ts`, `messages/{en,ar}/records.json`, `tests/unit/records/*`, `tests/e2e/records.spec.ts`.

## Approach
1. `FinishPanel`, after the last step: final checklist, tests with expected results (passed, failed, not done), signs of wrong installation, maintenance advice, "after" photos. `high` and above: all checks must be answered; a failed test leads back to the problems section and the project cannot be marked as working. Where the guide names a professional inspection: "done by", name, date, or "not yet", which stays visible on the project.
2. `POST complete { outcome: 'solved'|'partly'|'not_solved'|'handed_to_professional', rating 1-5?, notes?, problems: [...], partsUsed: [...], toolsUsed: [...] }`. Lists are filled in beforehand from ticks, events and notes; the user corrects them. Also available as "End this project" at any point (abandoned). Photos can be marked before, during and after.
3. Job `records.summarise`: builds `summary` from stored data in code (category, manufacturer, model, engine code, components, symptoms, cause, solution, parts, tools, steps done, problems, outcome, dates). The lite model only writes two sentences and a list of symptoms. Serial numbers are not included. Embedding and search words from the summary. An edited record is indexed again.
4. `findSimilar(userId, { text, product?, categorySlug? })`: only this user's records, plus, separately, approved community solutions once task 26 provides them (an exported function list `similarProviders`, empty now). Score = 0.55 meaning + 0.25 words + 0.20 product match (exact model 1, same manufacturer and type 0.5). Show results of at least 0.55, at most 3. Same model and similar fault: "You repaired this before".
5. `SimilarPanel` on the new project page after the description, and in the project after identification: what the fault was, what solved it, parts with specifications, photos, date, outcome, rating. Label: "From your own records". Actions: open, "Start from this" (copies product, documents and guide into the new project; the product must be confirmed again as the same item, and facts keep their sources), "Not the same".
6. An earlier solution that did not work is also shown, as "This did not help last time".
7. The four sources are always kept apart and named: your records, verified community, general knowledge, manufacturer documents. The guide and assistant prompts receive the user's own record as "user history, unverified".
8. Records can be edited, removed from memory (`records.hidden`, keeps the project), exported and deleted. Export of one project: a ZIP file with `project.json`, a readable `project.html` (self-contained, right direction, sources) and the photos. Write the ZIP without a library: stored entries without compression, with CRC32 (`node:zlib` `crc32`), UTF-8 names. Documents are listed, not included.
9. Maintenance reminders: from the guide's maintenance list, the user can set a date; due ones are shown on the project list. No notifications.

10. `completionListeners: ((p: { projectId: string; userId: string; guideId: string | null; outcome: string }) => Promise<void>)[]`, exported and empty; `completeProject` calls each after saving. A listener error is logged and never fails the completion. Task 29 uses it to rank shared fixes.

## Interfaces
Provides `completeProject`, `findSimilar`, `similarProviders`, `completionListeners`, `getRecord(projectId)`. Uses events problem and solution, which task 17 adds at the same time: read them by type name and work without any.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: the same washing machine fault in other words, and in the other language, finds the earlier record; an unrelated one does not; another user's records never appear; a failed final test prevents "solved" for `high`; the ZIP opens with a standard tool (`python -m zipfile -t`) and contains Arabic file names correctly; hidden records are not suggested; a deleted project leaves no record.
- Browser test: finish a project, start a new one with the same problem, see "You repaired this before", start from it.

## Out of scope
Community sharing, notifications.
