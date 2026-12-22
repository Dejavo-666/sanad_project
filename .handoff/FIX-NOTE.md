# THE BUILD FAILED ITS CHECKS: YOU FIX IT (the owner's rule, 20 December 2026)
The worker built this task once and does not get a second try. Your tests from the build's run are in your folder; the problems below come from the automatic checks and from your own findings. Fix the product's code so that every real problem is gone.

### What the task is for
Administrators grow the knowledge base under control, people with the reviewer role approve it, and the app is ready for paid plans, without taking payments yet.

### What the build changed (files)
- projects/sanad/product/content/plan-texts.ar.json
- projects/sanad/product/content/plan-texts.en.json
- projects/sanad/product/content/plans.json
- projects/sanad/product/db/migrations/0027_studio_plans.sql
- projects/sanad/product/db/migrations/0029_fix_library.sql
- projects/sanad/product/db/migrations/0064_academy_full_reports.sql
- projects/sanad/product/messages/ar/admin.json
- projects/sanad/product/messages/ar/documents.json
- projects/sanad/product/messages/ar/manualsearch.json
- projects/sanad/product/messages/ar/plans.json
- projects/sanad/product/messages/ar/studio.json
- projects/sanad/product/messages/en/admin.json
- projects/sanad/product/messages/en/documents.json
- projects/sanad/product/messages/en/manualsearch.json
- projects/sanad/product/messages/en/plans.json
- projects/sanad/product/messages/en/studio.json
- projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx
- projects/sanad/product/src/app/[locale]/layout.tsx
- projects/sanad/product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts
- projects/sanad/product/src/app/api/admin/content/[id]/route.ts
- projects/sanad/product/src/app/api/admin/content/cost/route.ts
- projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
- projects/sanad/product/src/app/api/admin/content/fixes/route.ts
- projects/sanad/product/src/app/api/admin/content/lessons/[id]/route.ts
- projects/sanad/product/src/app/api/admin/content/lessons/route.ts
- projects/sanad/product/src/app/api/admin/content/route.ts
- projects/sanad/product/src/app/api/admin/domains/[domain]/route.ts
- projects/sanad/product/src/app/api/admin/domains/route.ts
- projects/sanad/product/src/app/api/admin/overview/route.ts
- projects/sanad/product/src/app/api/admin/plans/route.ts
- projects/sanad/product/src/app/api/admin/settings/route.ts
- projects/sanad/product/src/app/api/admin/sources/[id]/route.ts
- projects/sanad/product/src/app/api/admin/sources/route.ts
- projects/sanad/product/src/app/api/admin/usage/route.ts
- projects/sanad/product/src/app/api/admin/users/[id]/plan/route.ts
- projects/sanad/product/src/app/api/admin/users/[id]/role/route.ts
- projects/sanad/product/src/app/api/admin/users/[id]/sharing/route.ts
- projects/sanad/product/src/app/api/admin/users/route.ts
- projects/sanad/product/src/app/api/plans/group/invites/[id]/route.ts
- projects/sanad/product/src/app/api/plans/group/invites/route.ts
- projects/sanad/product/src/app/api/plans/group/join/preview/route.ts
- projects/sanad/product/src/app/api/plans/group/join/route.ts
- projects/sanad/product/src/app/api/plans/group/leave/route.ts
- projects/sanad/product/src/app/api/plans/group/members/[id]/route.ts
- projects/sanad/product/src/app/api/plans/group/route.ts
- projects/sanad/product/src/app/api/plans/route.ts
- projects/sanad/product/src/app/api/reports/route.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > rejects a stale piece edit instead of creating another version (at tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:141:29): AssertionError: expected 200 to be 409 // Object.is equality
F2. test: tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > does not resolve another piece report before returning 404 for a mismatched id (at tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:196:25): AssertionError: expected 'resolved' to be 'open' // Object.is equality
F3. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > raises the risk from a dangerous title even when the body is neutral (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:116:32): AssertionError: expected 'low' to be 'professional_only' // Object.is equality
F4. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > reads safety rules over the whole content, not one string at a time (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:127:32): AssertionError: expected 'caution' to be 'professional_only' // Object.is equality
F5. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > allows a critical value in a lesson when a chosen source document states it (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:152:7): AssertionError: expected [ { severity: 'error', …(4) } ] to deeply equal []
F6. test: tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > allows editing a fix that keeps a link to a manufacturer domain (at src/modules/studio/fixes-versions.ts:47:13): AppError: bad_request
F7. test: tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > changes fix status and trust, and lists reports without reporter names (at tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts:171:27): AssertionError: expected { …(15) } to match object { …(3) }
F8. test: tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > keeps showing the published version while a new round is draft or checking (at tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:85:28): AssertionError: expected null not to be null
F9. test: tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > does not un-hide a piece that an administrator hid when a report is looked at (at tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:169:25): AssertionError: expected 'published' to be 'hidden' // Object.is equality
F10. test: tests/unit/senior/27-studio-plans/ui.edge.test.ts > senior plans and group screens > shows the completion and approval dates for members to the owner (at tests/unit/senior/27-studio-plans/ui.edge.test.ts:126:18): AssertionError: expected '   Your group  People you invite use …' to contain '2026'

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | Fails: `POST /api/admin/content/[id]` with `action: 'edit'` ignores the `version` sent by the client and creates version 3 even when the piece is at `latestVersion: 2` (instead of 409 and no new version), so a stale editor can overwrite newer work. | Piece in `review` at `latestVersion: 2` with empty `studio_versions`; reviewer posts `{action:'edit', version:1, content: pair}`. | 409 conflict and no new version: section 9 says every action names the version it is about and is one conditional update (`where status = … and latest_version = …`). | tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts: "rejects a stale piece edit instead of creating another version" |
T2. | medium | Fails: the report route runs `markStudioReportLookedAt` before checking that the report belongs to the `[id]` in the URL, so a mismatched request returns 404 for one piece but resolves another piece's report. | Report on piece B; reviewer posts `/api/admin/content/<piece A>/reports/<report B>`. | 404 and report B still `open`; a failed request must not mutate state. | tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts: "does not resolve another piece report before returning 404 for a mismatched id" |
T3. | high | Fails: `runStudioChecks` evaluates rules only over body strings and omits the title/objectives, so a piece titled "Replace the gas water heater burner" with a neutral body gets `safetyLevel: 'low'` instead of `professional_only`. | Tool guide with `title: {en:'Replace the gas water heater burner', ar:'استبدل شعلة سخان الغاز'}` and neutral desk content. | `safetyLevel: 'professional_only'`: section 9 says risk comes from the app's own rules over the whole content; safety rules must not be lowered. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "raises the risk from a dangerous title even when the body is neutral" |
T4. | high | Fails: `runStudioChecks` runs `evaluateRules` separately on each string, so words in different fields cannot satisfy an `allOf` rule; "add / extra" in one field plus "socket" in another only reaches `caution` from the single-word rule, not `professional_only`. | Tool guide with intro `Add an extra wall bracket before you start.` and another text field ending `Check the socket on the wall with the power off.` | `safetyLevel: 'professional_only'`: section 9 says rules apply over the whole content, and the new-circuits rule requires `add`/`extra` with `socket`. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "reads safety rules over the whole content, not one string at a time" |
T5. | medium | Fails: for `kind: 'lesson'`, `checkLessonContent` runs its own claim check with no allowed numbers, so `230 V` is rejected even though the chosen document says `power supply 230 V, 50 Hz`. | Clean lesson with intro sentence `The unit is connected to a 230 V supply.` and `documentTexts: ['Installation label: power supply 230 V, 50 Hz.']`. | No error for `230 V`: section 9 says critical numbers are allowed when one of the chosen documents has the value. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "allows a critical value in a lesson when a chosen source document states it" |
T6. | medium | Fails: editing a shared fix that keeps a link on a known manufacturer domain is rejected with `fix_check_failed` (`privacy`), even though the same content came from the fix library's own privacy check that keeps manufacturer links. | Manufacturer domain `acme-taps.example`; fix goal contains `https://acme-taps.example/manual.pdf`; reviewer edits only `overview.howItWorks`. | Save succeeds as version 2: section 10 says edits run the fix's own privacy checks again, and task 29's privacy check preserves allowed manufacturer domains. | tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts: "allows editing a fix that keeps a link to a manufacturer domain" |
T7. | medium | Fails: `listAdminFixes` returns `reportCount: 0` for a fix with three open reports even though `reportedOnly` includes it and `getAdminFix` reports 3; the content list's fixes report count is wrong. | Hidden fix with three `open` reports from three reporters; call `listAdminFixes({reportedOnly:true,status:'hidden'},{db})`. | `reportCount: 3`: section 10 lists shared fixes with reports; the list count must match the three reports shown in detail. | tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts: "changes fix status and trust, and lists reports without reporter names" |
T8. | high | Fails: after version 1 is published and a second version is saved to `review`, `retryPiece` sets the piece to `draft` and `getPublishedPieceBySlug` returns null; the old published version disappears while the new round is being written (and after a failed job). | Published piece version 1, saved version 2 in review, then `retryPiece`; read `/library/<slug>` content. | Still returns version 1 until version 2 is published: section 9 says the published version stays visible until the new one is published. | tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts: "keeps showing the published version while a new round is draft or checking" |
T9. | high | Fails: resolving the last reader report on a piece restores a piece that an administrator hid, because `markStudioReportLookedAt` changes any `hidden` piece with a `publishedVersion` back to `published`. | Published piece reported once by a reader, then `hidePiece` by a reviewer; reviewer marks the report looked at. | Piece stays `hidden`: section 9's hide action is a reviewer decision and section 11 only restores a piece hidden by reports. | tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts: "does not un-hide a piece that an administrator hid when a report is looked at" |
T10. | medium | Fails: the owner group panel renders only the member name, course title and task title; it never renders the completion/approval dates returned by `getGroupProgress`. | Group member with `finishedCourses[0].completedAt = 2026-03-05...` and `approvedPracticalTasks[0].approvedAt = 2027-04-07...`. | Rendered owner panel shows both dates: section 8 says the owner sees finished courses (title and date) and approved practical tasks (title and date). | tests/unit/senior/27-studio-plans/ui.edge.test.ts: "shows the completion and approval dates for members to the owner" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work
1. Follow your rules above. Fix every problem above in the product's code; read only the files a problem points to and what they call.
2. Every place of a problem counts: search the whole product folder for the same code, pattern or text, and fix them all (or the one shared helper).
3. While you fix, test with the quick check (.handoff/QUICK-TESTS.txt, then wf-check). Before you hand back, run the FULL checks once (empty QUICK-TESTS.txt, then wf-check), fix what fails that is not a known failure, and copy the last full run's result lines into FINDINGS.md.
4. In FINDINGS.md, list every problem by its number (F1, T1, ...): fixed or not, and how.
