# Logbook — task 28-hardening (joining builder)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/playwright.config.ts | Changed | Restored full Playwright config: all specs, phone/tablet/desktop projects, server on `-H 127.0.0.1` | Full browser checks; joining brief |
| 2 | projects/sanad/product/tests/e2e/full.spec.ts | Created (earlier attempt this round) | Six numbered journey tests (1–6, Arabic for 1 and 6, phone; desktop 1 and 4), nine-menu/console/scripted-AI assertions | Builder note 11 |
| 3 | projects/sanad/product/tests/e2e/journey-steps.ts | Created (earlier attempt this round) | Shared journey steps used by `journeys.spec.ts` and `full.spec.ts` | Joining point 3 |
| 4 | projects/sanad/product/tests/e2e/journeys.spec.ts | Changed (earlier attempt this round) | Uses shared `runJourney` instead of duplicating steps | Joining point 3 |
| 5 | projects/sanad/product/tests/e2e/full-helpers.ts | Created (earlier attempt this round) | Menu, console/scripted-AI, safety-stop, quiz and sign-in helpers | Builder note 11 |
| 6 | projects/sanad/product/tests/e2e/full-repair.ts | Created (earlier attempt this round) | Repair journey helper (photo, two questions, manual, guide, workspace, record) | Builder note 11 |
| 7 | projects/sanad/product/tests/e2e/full-learning.ts | Created (earlier attempt); Changed this continuation | Learning journey; now closes learner page before test server restart and creates a fresh page after health to avoid `ERR_CONNECTION_REFUSED` console errors | Run 1 F2 fix |
| 8 | projects/sanad/product/tests/e2e/smoke.spec.ts | Changed | Added real broken-`.env` production server test; health JSON expectation | Joining; start-up settings check |
| 9 | projects/sanad/product/tests/e2e/security.spec.ts | Changed | Manifest/icons headers, localhost/network probe, richer CSP diagnostics | Joining; manifest/loopback checks |
| 10 | projects/sanad/product/tests/e2e/hardening-env.ts | Changed | Records CSP violation source/sample/line/column | Diagnose CSP violations |
| 11 | projects/sanad/product/tests/e2e/skills-helpers.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 12 | projects/sanad/product/tests/e2e/lesson-editor.spec.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 13 | projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 14 | projects/sanad/product/src/lib/zod.ts | Created | Shared Zod entry with `z.config({ jitless: true })` | Remove CSP-blocked Zod JIT eval |
| 15 | projects/sanad/product/src/lib/diagram-spec.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 16 | projects/sanad/product/src/modules/projects/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 17 | projects/sanad/product/src/modules/records/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 18 | projects/sanad/product/src/modules/identification/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 19 | projects/sanad/product/src/modules/manual-search/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 20 | projects/sanad/product/src/modules/guides/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 21 | projects/sanad/product/src/modules/documents/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 22 | projects/sanad/product/src/modules/assistant/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 23 | projects/sanad/product/src/modules/expert/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 24 | projects/sanad/product/src/modules/skills/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 25 | projects/sanad/product/src/modules/farm/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 26 | projects/sanad/product/src/modules/regions/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 27 | projects/sanad/product/src/modules/visuals/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 28 | projects/sanad/product/src/modules/studio/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 29 | projects/sanad/product/src/modules/lesson-editor/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 30 | projects/sanad/product/src/modules/academy/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 31 | projects/sanad/product/src/modules/academy/types-practicals.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 32 | projects/sanad/product/src/modules/search/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 33 | projects/sanad/product/src/modules/plans/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 34 | projects/sanad/product/src/modules/accounts/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 35 | projects/sanad/product/src/modules/moderation/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 36 | projects/sanad/product/src/modules/fixes/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 37 | projects/sanad/product/src/modules/community/schemas.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 38 | projects/sanad/product/src/components/ui/button.tsx | Changed | High-contrast disabled classes (`bg-muted`/`text-muted`) | Axe contrast in loading/disabled states |
| 39 | projects/sanad/product/src/app/globals.css | Changed | `overflow-wrap: anywhere` on `html` | Long user text at 200% text |
| 40 | projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx | Changed | Search wrapper `min-w-0 flex-1` instead of `min-w-[12rem]` | 200% text phone overflow |
| 41 | projects/sanad/product/next.config.ts | Changed | `htmlLimitedBots: /.*/` | Localized `<title>` in initial HTML; axe title |
| 42 | projects/sanad/product/tests/e2e/concise-reporter.mjs | Deleted (earlier attempt; listed in DELETE.txt then removed) | Removed temporary debug reporter | Cleanup |
| 43 | projects/sanad/product/tests/unit/zz-debug-seed.test.ts | Deleted (earlier attempt; listed in DELETE.txt then removed) | Removed leftover debug seed test | Cleanup |
| 44 | projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx | Changed (earlier attempt this round) | Heading levels for editor sections (h2/h3) | Axe/heading findings from browser runs |
| 45 | projects/sanad/product/src/modules/documents/components/DocumentCard.tsx | Changed (earlier attempt this round) | Card heading level (h2) | Heading-order findings from browser runs |
| 46 | projects/sanad/product/src/components/ui/dialog.tsx | Changed (earlier attempt this round) | Focus trap/return and scrollable body tab stop fixes | Accessibility dialog findings |
| 47 | projects/sanad/product/src/components/ui/section.tsx | Changed (earlier attempt this round) | Configurable heading level and generated accessible heading id | Heading-order findings |
| 48 | projects/sanad/product/src/modules/community/profile.ts | Changed (this continuation) | Added `getCommunitySetupState` (profile/rules readiness) | Avoid expected 409 console errors in share flow (run 1 F3) |
| 49 | projects/sanad/product/src/modules/community/service.ts | Changed (this continuation) | Re-exports `getCommunitySetupState` and its type | Share page setup check |
| 50 | projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx | Changed (this continuation) | Loads community setup state and passes it to `ShareForm` | Avoid expected 409 console errors (run 1 F3) |
| 51 | projects/sanad/product/src/modules/community/components/ShareForm.tsx | Changed (this continuation) | Accepts setup props, checks setup before POST, keeps 409 fallback; uses selected-photos helper | Run 1 F3; stay under 400 lines |
| 52 | projects/sanad/product/src/modules/community/components/share-form-utils.ts | Changed (this continuation) | Added `selectedSharePhotos` helper moved from `ShareForm` | Keep component under 400 lines |
| 53 | projects/sanad/product/src/modules/admin/components/UsageCharts.tsx | Changed (this continuation) | Scrollable table wrapper gets `role="region"`, label and `tabIndex={0}` | Fix run 4 phone axe `scrollable-region-focusable` on `/en/admin/usage` |
| 54 | projects/sanad/product/src/modules/farm/components/FarmLayout.tsx | Changed (this continuation) | Scrollable drawing wrapper gets `role="region"`, label and `tabIndex={0}` | Same phone axe pattern on horizontally scrollable farm drawing |
| 55 | .handoff/QUICK-TESTS.txt | Created/updated | Temporary quick-check list; left empty before final hand-off | Worker check workflow |
| 56 | .handoff/REPORT.md | Created | Joining builder report, checks, remaining failure and owner try list | Required hand-off |
| 57 | .handoff/LOGBOOK.md | Created | This logbook | Required hand-off |
| 58 | .handoff/MISTAKES-CHECK.md | Updated | Whole-task answers with current proof paths and check results | Required hand-off and mistakes gate |
