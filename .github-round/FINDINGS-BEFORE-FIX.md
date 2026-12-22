# Senior tester findings, 27-studio-plans, round 1

## Summary

The plans file, atomic counters, refunds, periods, group invitations/consent, most cabinet and lesson actions, and normal admin service paths mostly hold up: 44 of the 54 new tests pass. Ten tests fail on real gaps: studio risk checks do not read titles/objectives or the content as one text, a lesson value present in a chosen source document is still rejected, a fix edit rejects a kept manufacturer link, piece actions ignore the version guard, a piece report resolution un-hides an administrator-hidden piece, a draft/checking round hides the old published version, the fixes list report count is 0, and the owner group panel omits progress dates. Several brief-required UI controls and screens are also missing or partial.

## Problems found

| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | Fails: `POST /api/admin/content/[id]` with `action: 'edit'` ignores the `version` sent by the client and creates version 3 even when the piece is at `latestVersion: 2` (instead of 409 and no new version), so a stale editor can overwrite newer work. | Piece in `review` at `latestVersion: 2` with empty `studio_versions`; reviewer posts `{action:'edit', version:1, content: pair}`. | 409 conflict and no new version: section 9 says every action names the version it is about and is one conditional update (`where status = … and latest_version = …`). | tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts: "rejects a stale piece edit instead of creating another version" |
| 2 | medium | Fails: the report route runs `markStudioReportLookedAt` before checking that the report belongs to the `[id]` in the URL, so a mismatched request returns 404 for one piece but resolves another piece's report. | Report on piece B; reviewer posts `/api/admin/content/<piece A>/reports/<report B>`. | 404 and report B still `open`; a failed request must not mutate state. | tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts: "does not resolve another piece report before returning 404 for a mismatched id" |
| 3 | high | Fails: `runStudioChecks` evaluates rules only over body strings and omits the title/objectives, so a piece titled "Replace the gas water heater burner" with a neutral body gets `safetyLevel: 'low'` instead of `professional_only`. | Tool guide with `title: {en:'Replace the gas water heater burner', ar:'استبدل شعلة سخان الغاز'}` and neutral desk content. | `safetyLevel: 'professional_only'`: section 9 says risk comes from the app's own rules over the whole content; safety rules must not be lowered. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "raises the risk from a dangerous title even when the body is neutral" |
| 4 | high | Fails: `runStudioChecks` runs `evaluateRules` separately on each string, so words in different fields cannot satisfy an `allOf` rule; "add / extra" in one field plus "socket" in another only reaches `caution` from the single-word rule, not `professional_only`. | Tool guide with intro `Add an extra wall bracket before you start.` and another text field ending `Check the socket on the wall with the power off.` | `safetyLevel: 'professional_only'`: section 9 says rules apply over the whole content, and the new-circuits rule requires `add`/`extra` with `socket`. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "reads safety rules over the whole content, not one string at a time" |
| 5 | medium | Fails: for `kind: 'lesson'`, `checkLessonContent` runs its own claim check with no allowed numbers, so `230 V` is rejected even though the chosen document says `power supply 230 V, 50 Hz`. | Clean lesson with intro sentence `The unit is connected to a 230 V supply.` and `documentTexts: ['Installation label: power supply 230 V, 50 Hz.']`. | No error for `230 V`: section 9 says critical numbers are allowed when one of the chosen documents has the value. | tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: "allows a critical value in a lesson when a chosen source document states it" |
| 6 | medium | Fails: editing a shared fix that keeps a link on a known manufacturer domain is rejected with `fix_check_failed` (`privacy`), even though the same content came from the fix library's own privacy check that keeps manufacturer links. | Manufacturer domain `acme-taps.example`; fix goal contains `https://acme-taps.example/manual.pdf`; reviewer edits only `overview.howItWorks`. | Save succeeds as version 2: section 10 says edits run the fix's own privacy checks again, and task 29's privacy check preserves allowed manufacturer domains. | tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts: "allows editing a fix that keeps a link to a manufacturer domain" |
| 7 | medium | Fails: `listAdminFixes` returns `reportCount: 0` for a fix with three open reports even though `reportedOnly` includes it and `getAdminFix` reports 3; the content list's fixes report count is wrong. | Hidden fix with three `open` reports from three reporters; call `listAdminFixes({reportedOnly:true,status:'hidden'},{db})`. | `reportCount: 3`: section 10 lists shared fixes with reports; the list count must match the three reports shown in detail. | tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts: "changes fix status and trust, and lists reports without reporter names" |
| 8 | high | Fails: after version 1 is published and a second version is saved to `review`, `retryPiece` sets the piece to `draft` and `getPublishedPieceBySlug` returns null; the old published version disappears while the new round is being written (and after a failed job). | Published piece version 1, saved version 2 in review, then `retryPiece`; read `/library/<slug>` content. | Still returns version 1 until version 2 is published: section 9 says the published version stays visible until the new one is published. | tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts: "keeps showing the published version while a new round is draft or checking" |
| 9 | high | Fails: resolving the last reader report on a piece restores a piece that an administrator hid, because `markStudioReportLookedAt` changes any `hidden` piece with a `publishedVersion` back to `published`. | Published piece reported once by a reader, then `hidePiece` by a reviewer; reviewer marks the report looked at. | Piece stays `hidden`: section 9's hide action is a reviewer decision and section 11 only restores a piece hidden by reports. | tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts: "does not un-hide a piece that an administrator hid when a report is looked at" |
| 10 | medium | Fails: the owner group panel renders only the member name, course title and task title; it never renders the completion/approval dates returned by `getGroupProgress`. | Group member with `finishedCourses[0].completedAt = 2026-03-05...` and `approvedPracticalTasks[0].approvedAt = 2027-04-07...`. | Rendered owner panel shows both dates: section 8 says the owner sees finished courses (title and date) and approved practical tasks (title and date). | tests/unit/senior/27-studio-plans/ui.edge.test.ts: "shows the completion and approval dates for members to the owner" |

## Brief items not covered by the code

- Section 9 review actions "edit; hide": `/admin/content/[id]` has no edit control or edit form for a piece; only the API `action: 'edit'` exists (and it ignores the version).
- Section 10 shared fixes "Compare and restore as above": the fix detail page (`/admin/content/fix/[id]`) has restore buttons but no compare view or compare action link; `compareSharedFixVersions` is only reachable from an API request.
- Section 10 "mark as still correct (a new date)" / "the date can be chosen": no date input or date picker is rendered for lessons or pieces; the UI always sends the default 12-month date.
- Section 10 content list "20 on a page": no previous/next controls are rendered on `/admin/content` or `/admin/users`. On `/admin/content` the waiting tab loads only the first 50 lessons ordered by `updatedAt` and filters reports/outdated in memory, so older waiting lessons never appear and the tab ignores the kind/field/status/reported filters.
- Section 12 usage page: the SVG bars (`role="img"` + summary text) exist only for cost by day; by purpose and by model are tables only, and the page shows only total/running/finished projects instead of the returned project state counts.

## Report claims that do not hold

- "the new screens are covered by unit tests and browser tests on phone, tablet and desktop": the admin hub, users, usage, domains, sources and settings screens have no browser tests; browser tests 1 and 3 explicitly skip tablet; only the Arabic limit/plans flow runs on tablet.
- "the owner progress view containing only display name, finished courses and approved practical tasks": the service returns the dates, but the owner panel does not show the required course/task dates (finding 10).

## Questions for the supervisor

- Section 2 says `lesson_contents.outdated_after = null` means `published_at` plus 12 months, but `lesson_contents` has no `published_at`; should the 12-month default count from `created_at` (what the code does) or from publication/review?
- Section 8 "finished courses": should modules passed by the course test (`testedOutModules` in the skills profile) count as finished courses for the group owner, or only `finishedModules`?
- Section 8 account export "own invites": should this include invites addressed to the user's email but created by another owner, or only invites the user created (the code exports `created_by = user` only)?

## Tests written

- tests/unit/senior/27-studio-plans/helpers.ts: shared seeding, test-environment and fixture helpers.
- tests/unit/senior/27-studio-plans/plans-limits.edge.test.ts: 10 tests; plans-file rejection edges, 25/23-hour and Amman periods, 25 concurrent requests, invalid amounts, duplicate job periods, multi-metric refunds, unknown plans/admin unlimited, storage/documents totals, member counting with expired/revoked/used invites.
- tests/unit/senior/27-studio-plans/groups-invites.edge.test.ts: 11 tests; code alphabet/hash/email normalisation, invalid-code equivalence, lower-case code and consent, two-owner race for one email, full-group join, owner/member join conflicts, progress field privacy, per-limit group entitlement and downgrade fallback, export without hashes, join rate limit, group name rules.
- tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts: 6 tests; title and split-content safety rules, sourced value in lesson/tool guide, raw codes, automatic-publish decisions.
- tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts: 7 tests; published-version visibility during retry, three-report hiding and restoration, admin-hide vs report resolution, restore/compare/trust reset, return reasons and version conflict, risk raising, five-box approval and audit.
- tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts: 6 tests; fix edit/version/restore/compare, manufacturer-link privacy, rejected non-editable/contact/code/safety/claim edits, fix actions and report listing, lesson approval/still-correct dates/audit, lesson hold/release and role checks.
- tests/unit/senior/27-studio-plans/admin-services.edge.test.ts: 7 tests; user wildcard search/pagination/privacy, role/plan guards/audits, sharing pause/resume without profile, manufacturer domain normalisation/refresh, document-source confirm flow, AI usage report buckets/outcomes/masked/budget, default-font cache and settings.
- tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts: 4 tests; stale piece edit guard, report route target mismatch, settings POST transaction/audits/roles, admin-only role route.
- tests/unit/senior/27-studio-plans/ui.edge.test.ts: 3 tests; owner progress dates, no member email in owner panel, Arabic limit notice digits/time/link.

## Check results

Run 2 (product as at 2026-12-22 18:15:20 UTC):
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1)
- `npm run build`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
- `RESULT: FAILED`

Failing tests (all mine; no failures outside my tests):
- admin-routes.edge.test.ts "rejects a stale piece edit instead of creating another version": AssertionError: expected 200 to be 409 // Object.is equality
- admin-routes.edge.test.ts "does not resolve another piece report before returning 404 for a mismatched id": AssertionError: expected 'resolved' to be 'open' // Object.is equality
- studio-checks.edge.test.ts "raises the risk from a dangerous title even when the body is neutral": AssertionError: expected 'low' to be 'professional_only' // Object.is equality
- studio-checks.edge.test.ts "reads safety rules over the whole content, not one string at a time": AssertionError: expected 'caution' to be 'professional_only' // Object.is equality
- studio-checks.edge.test.ts "allows a critical value in a lesson when a chosen source document states it": AssertionError: expected [ { severity: 'error', … } ] to deeply equal []
- studio-fixes-lessons.edge.test.ts "allows editing a fix that keeps a link to a manufacturer domain": AppError: bad_request
- studio-fixes-lessons.edge.test.ts "changes fix status and trust, and lists reports without reporter names": AssertionError: expected { …(15) } to match object { …(3) }
- studio-publishing.edge.test.ts "keeps showing the published version while a new round is draft or checking": AssertionError: expected null not to be null
- studio-publishing.edge.test.ts "does not un-hide a piece that an administrator hid when a report is looked at": AssertionError: expected 'published' to be 'hidden' // Object.is equality
- ui.edge.test.ts "shows the completion and approval dates for members to the owner": AssertionError: expected '   Your group  People you invite use …' to contain '2026'
