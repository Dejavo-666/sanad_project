# MISTAKES-CHECK

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` use role/test-id locators scoped to the page or open dialog, state polling with `expect.poll` and response/URL waits, and no `waitForTimeout`, `page.reload` or fixed short waits. Browser tests are listed for the joining builder because this worker's wf-check runs typecheck/lint/unit/build only. |
| M2 | avoided | New per-user limits use the atomic `onConflictDoUpdate` increment in `src/server/rate-limit.ts`; the ownership checks are read-only for user B and snapshot all owned tables; no read-then-write without a guard was added. |
| M3 | avoided | Final `wf-check` run 5 passed typecheck and lint; new tests in `tests/unit/authorization.test.ts`, `authorization-owned-cases.ts`, `log-privacy.test.ts` and `tests/e2e/security.spec.ts`/`accessibility.spec.ts` are included by `tsc --noEmit`. |
| M4 | avoided | The only new visible/assistive text is `workspace.step.photoAlt` added to both `messages/en/workspace.json` and `messages/ar/workspace.json`; no component hard-coded text was added. |
| M5 | avoided | Shared fixes were used centrally: log redaction in `src/server/log.ts`, CSP/static headers in `src/server/security-headers.ts`, page-language search in `src/modules/search/service.ts` and `photo-job.ts`, page enumeration in `tests/e2e/page-list.ts`, and ownership case generation in `tests/unit/authorization-owned-cases.ts`. |
| M6 | avoided | Final `wf-check` full run 5 passed typecheck, lint, all unit tests and build; browser tests are explicitly listed as not run here in REPORT.md under "Not tested here" and "For the joining builder". |
| M7 | n/a | This task changes no Arabic safety or search word-matching rule; the page-language search change only passes a locale code through. |
| M8 | n/a | No new word filter or text-normalisation function was added by this task; the existing normalisers were not changed. |
| M9 | n/a | No claim scanner, unit parser, range parser or number/unit matcher was changed in this task. |
| M10 | n/a | No guide token/rendering path for `{{fact:ID}}` or `{{check}}` was changed; only step photo attributes/alt and tests changed. |
| M11 | n/a | No safety rule or safety wording list was changed; emergency dialog work is accessibility coverage only. |
| M12 | avoided | Product changes stay in builder-1 files (`src/proxy.ts`, `next.config.ts`, `src/server/**`, `src/modules/search/**`, `src/modules/**/user-data.ts` and rate-limit call sites, `messages/**`, `docs/SECURITY.md`, `scripts/performance-data.ts`, builder-1 tests/helpers). `tests/unit/stubs/next-intl-setup.ts` is a unit-test isolation fix, not a senior test; builder-2, joining-builder and Gemini files were not edited. |
| M13 | avoided | REPORT.md lists the exact changed files and leaves browser tests and speed timings explicitly unclaimed; the route/ownership claims are backed by `tests/unit/authorization.test.ts` and `tests/unit/authorization-owned-cases.ts`, and the search-language claim by `tests/unit/search/page-language-route.test.ts`; wf-check run 5 passed. |
| M14 | avoided | No check was skipped or weakened: `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts` and `tests/unit/authorization.test.ts` contain no `.skip`, `eslint-disable` or `@ts-ignore`, and the 250 KB first-load limit and axe rule sets are unchanged; wf-check run 5 passed. |
| M15 | avoided | `tests/e2e/security.spec.ts` verifies actual header values, CSP header on dotted unknown pages, PDF/audio/upload responses, script-injection-as-text and suggestion-frame styling/link behaviour; `tests/e2e/accessibility.spec.ts` uses real axe rules and keyboard/focus/overflow/motion assertions, not shape-only checks. |
| M16 | n/a | No Arabic refusal/phrase matcher test family was added or changed in this task. |
| M17 | avoided | Final `wf-check` lint reports passed with no new warnings compared with main; unused imports/variables from new tests were removed. |
| M18 | n/a | No visible Arabic number/unit layout was changed; `photoAlt` is an unnumbered assistive label. |
| M19 | avoided | `tests/e2e/security.spec.ts` and `accessibility.spec.ts` both sweep every page in English and Arabic and run under the phone/tablet/desktop Playwright projects; pressed parts and keyboard/200% checks loop both languages. |
| M20 | avoided | `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` contain no `test.skip` or conditional skip; `tests/e2e/hardening-env.ts` throws when the test server never becomes healthy, so missing tooling fails visibly. |
| M21 | avoided | `tests/e2e/hardening-seed.ts` and `tests/unit/authorization-fixtures.ts` use realistic multi-sentence first-person problem text (washing-machine E18, dripping tap) and meaningful markers; word checks are not one-phrase asserts. |
| M22 | n/a | No new manual/source link was added; the suggestion-frame fixture uses the stored Google search links already in the seeded manual answer. |
| M23 | n/a | No lesson, example or translated content text was edited in this task. |
| M24 | avoided | Large helpers were split (`authorization-owned-cases.ts`, `hardening-env.ts`, `hardening-seed.ts`, `accessibility-helpers.ts`, `accessibility-keyboard.ts`, `page-list.ts`); `scripts/performance-data.ts` is 283 lines; new catches either log with a reason or rethrow. |
| M25 | avoided | Actions go through existing routes/services: search requests use `/api/search` and `/api/search/photo` with `src/modules/search/service.ts`, rate limits call `enforceRateLimit`, and tests call route handlers directly. |
| M26 | avoided | `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts` and `tests/e2e/accessibility-keyboard.ts` contain no `page.reload`, `waitForTimeout` or `goto(page.url())`; waits are on visible states, network responses and `expect.poll` pending-save checks. |
| M27 | n/a | No research fact or external source citation was added; `docs/SECURITY.md` contains no source links. |
| M28 | avoided | `tests/e2e/hardening-seed.ts` seeds first-person data with model and symptom ("My Bosch WAN28281GB shows E18 and stops with water in the drum. I checked the hose and want to clean the drain pump filter."), and the kitchen tap steps use a dripping-after-closing symptom. |
| M29 | n/a | No learner-facing safety or lesson text was changed; emergency/stop UI behaviour was only covered by tests. |
| M30 | n/a | No quiz content or lesson file was changed in this task. |
| R1 | n/a | No Arabic word matching or safety text normalisation was changed by this task. |
| R2 | n/a | No Arabic phrase matcher was added or edited. |
| R3 | n/a | No diagram rendering or diagram label layout was changed. |
| R4 | n/a | No measurement/diagram marker placement code was changed. |
| R5 | n/a | No negation handling or fault matching rule was changed. |
| R6 | n/a | No quoted-name/value removal helper was changed. |
| R7 | n/a | No safety word-window matcher was widened or edited. |
| R8 | n/a | No crop-coefficient or factual data table was edited. |
| R9 | avoided | New rate-limit checks run before AI work or transactions: `src/modules/assistant/service.ts` enforces before `withLock`/`db.transaction`, `src/modules/identification/service.ts` and `src/modules/farm/service.ts` before `enqueueJob`, and `src/modules/guides/service.ts` before `executeGuideGeneration`; no AI call was moved into a transaction or row lock. |
| R10 | n/a | No safety matcher skip rule was narrowed or added. |
| R11 | n/a | No language-paired safety word rule was modified. |
| R12 | n/a | No code-built prompt number block or allowed-number list was changed. |
| R13 | avoided | The page-language rule was propagated to both API routes (`/api/search`, `/api/search/photo`), the photo job payload/prompts, the search service, all three client request call sites and the search page; `tests/unit/search/page-language-route.test.ts` covers it. |
| R14 | n/a | No exempt-safe-sentence regex was added or changed. |
| R15 | n/a | No negation look-back rule was modified. |
| R16 | avoided | `tests/e2e/accessibility-keyboard.ts` asserts the done-when checkbox and zero pending-save indicator with `expect.poll` after keyboard interaction with no reload; `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` contain no `page.reload` and wait on UI state or responses. |
| R17 | avoided | Targeted checks were used while editing and the full suite was run once at the end: wf-check run 5 passed typecheck, lint, unit tests and build; the checked files include `tests/unit/authorization.test.ts` and `tests/e2e/security.spec.ts`. |
| R18 | avoided | Screen code and real gates were read before writing browser tests: `tests/e2e/page-list.ts` derives every page from `page.tsx` files, `tests/e2e/accessibility-keyboard.ts` follows sign-in, project creation, guide step and dialog focus flows, and `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` use the real routes and shared hardening seed. |
| R19 | n/a | No safety hand-off exemption regex was modified. |
| R20 | avoided | Every instruction area was covered: headers/start env in `src/server/security-headers.ts` and `src/proxy.ts`; authorization/ownership/cross-origin in `tests/unit/authorization.test.ts`; limits/logs/job table in `docs/SECURITY.md`, `tests/unit/job-limits.test.ts` and `tests/unit/log-privacy.test.ts`; accessibility in `tests/e2e/accessibility.spec.ts`; speed in `tests/unit/performance.test.ts` and `scripts/performance-data.ts`; page-language search in `tests/unit/search/page-language-route.test.ts`; and the dotted-page matcher in `tests/e2e/page-list.ts`. |
| R21 | n/a | No professional-name exception pattern was changed. |
| R22 | avoided | No client component was given a server-data React key; the only client-message change is the namespace list in `src/i18n/client-messages.ts`; hardening contexts are browser test contexts, not React keys. |
| R23 | avoided | `tests/e2e/hardening-seed.ts` uses the existing lesson slug `auto-tyre-sidewall-and-pressure`, whose content files exist, rather than an unwritten lesson. |
| R24 | n/a | No safety-rule exception was added for an example. |
| R25 | n/a | No accepted-word list for a required safety concept was changed. |
| R26 | n/a | No safety trigger word list was changed in this task. |
| R27 | n/a | No safety rule exception/blanking behaviour was changed. |
| R28 | n/a | No user-facing safety sentence was shortened or rewritten. |
| R29 | n/a | No verb/object safety word rule was changed. |
| R30 | n/a | No practical task content or marking rubric was changed. |
| R31 | n/a | No new source URL was added or cited. |
| R32 | n/a | No AI translation retry/error behaviour was changed; only locale selection for search was passed. |
| R33 | n/a | No range/minus number parsing was changed. |
| R34 | n/a | No feddan/acre translation or unit conversion was changed. |
| R35 | n/a | No new counted Arabic UI message was added; `photoAlt` has no plural count. |
| R36 | n/a | No country/city filtered list browser check was added; ownership privacy is checked directly with a second user's marker. |
| R37 | avoided | Every new per-user rate-limit key is deleted in its module user-data hook (`src/modules/projects/user-data.ts`, `guides/user-data.ts`, `records/user-data.ts`, `farm/user-data.ts`, `skills/user-data.ts`) and seeded/checked in `tests/unit/accounts/account-lifecycle.test.ts`. |
| R38 | n/a | No content file wording was changed by find-and-replace. |
| R39 | n/a | No content-matching regex was tightened in this task. |
| R40 | n/a | No reviewer commits or workflow actions are part of this builder run. |
| R41 | n/a | No quiz options were written or edited. |
| R42 | n/a | No lesson content folder count test was added. |
| R43 | n/a | No quiz answer/lesson text relationship was changed. |
| R44 | n/a | No quiz option plausibility content was written. |
| R45 | n/a | No quiz answer positions were changed or tested. |
| R46 | n/a | No lesson step wording about working alone was edited. |
| R47 | n/a | Reviewer queue/detail privacy screens were not changed; only the authorization registry covers reviewer routes. |
| R48 | avoided | No public interface was widened; `src/server/http.ts` gives `apiRoute` responses a private/no-store default and `tests/unit/authorization.test.ts` asserts every foreign-user owned-record response contains neither the owner marker nor the owner id (separate response shape, not category filtering). |
| R49 | n/a | No ICU message with a `zero` branch was added. |
| R50 | avoided | No Drizzle index or schema change was added without a matching migration; no schema/migration files were changed and `tests/unit/performance.test.ts` shows fixed query counts. |
| R51 | n/a | No zoomable viewer overlay/caption layout was changed. |
| R52 | n/a | No content rule was tested with an impossible shape. |
| R53 | n/a | No picture deduplication key logic was changed. |
| R54 | n/a | No visible number formatting or `Intl.NumberFormat` locale choice was changed. |
| R55 | n/a | No SQL prefilter/Javascript matching normalisation was changed; search locale only changes language selection. |
| R56 | avoided | No sentence was assembled from translated fragments: the new UI text is one complete message `workspace.step.photoAlt` in `messages/en/workspace.json` and `messages/ar/workspace.json` used once in `src/modules/guides/components/StepWorkspace.tsx`. |
| R57 | avoided | `tests/e2e/page-list.ts` derives pages from the filesystem; no fixed module/page count test was added. |
| R58 | n/a | No syllabus/practicals content was changed. |
| R59 | n/a | No Arabic leather/rubber seal vocabulary was edited. |
| R60 | n/a | No academy module quiz-count test was added. |
| R61 | n/a | No electrical/gas practical wording was changed. |
| R62 | n/a | No cable-gland Arabic terminology was changed. |
| R63 | n/a | No farm chemical storage guidance was written or changed. |
| R64 | n/a | No lesson picture brief was written or edited. |
| R65 | n/a | No quiz wrong option was authored. |
| R66 | n/a | No plant/crop lesson wording was changed. |
| R67 | n/a | No farm tool Arabic terminology was changed. |
| R68 | n/a | No Arabic lesson list was edited. |
| R69 | n/a | No paged lesson-list filter test was added. |
| R70 | n/a | No form component was newly nested; browser keyboard tests exercise the existing non-nested forms. |
| R71 | n/a | No plural badge/counter component was added or changed. |
| R72 | n/a | No woodworking finish/solvent content was written or changed. |
| R73 | n/a | No "test on scrap" safety line was edited. |
| R74 | n/a | No concealed-hinge content was changed. |
| R75 | n/a | No bonded-wheel expiry content was changed. |
| R76 | n/a | No item-count claim was written in content. |
| R77 | n/a | No Arabic gas/electrical practical wording was changed. |
| R78 | avoided | `tests/e2e/page-list.ts`, `hardening-seed.ts` and `authorization.test.ts` derive lists from files; the lesson lookup uses an existing content file and no fixed academy counts. |
| R79 | n/a | No moderation queue item closing/content settlement logic was changed. |
| R80 | n/a | No moderation action UI for content without a display slot was changed. |
| R81 | n/a | No new form fields were added; browser tests locate fields by name/test id. |
| R82 | avoided | The search/photo language fix tells the AI prompts the page locale in `src/modules/search/photo-job.ts` (and `src/modules/search/photo-prompts.ts`/identification prompts take the locale), with the route/service test covering page-vs-profile language. |
| R83 | n/a | No repeated-word counting feature was changed. |
| R84 | avoided | Product code only has the brief-specified build/Vitest skip in `src/instrumentation.ts`; the test-worker data-folder isolation is in `tests/unit/stubs/next-intl-setup.ts`, not product code. |
| R85 | n/a | No state-refused moderation action was added or changed. |
| R86 | n/a | No two-action race test was added. |
| R87 | n/a | No moderation request/state action was changed. |
| R88 | avoided | No migration file was edited or added; `db/migrations/0066_studio_plans_links.sql` remains the newest migration and `tests/unit/db/migrations.test.ts` checks the full applied list and refuses modified applied migrations. |
| R89 | n/a | No new AI job test with a hand-made AI object was added; job registry coverage is `tests/unit/job-limits.test.ts`. |
| R90 | avoided | `.first()` selectors in `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` target page-level h1, document card or upload card elements; dialog and menu checks use `dialog[open]` and `tests/e2e/accessibility-keyboard.ts` scopes focus to `dialog[open]`, never `.first()` inside a closed dialog. |
| R91 | n/a | No hidden post/guide visibility lifecycle was changed. |
| R92 | n/a | No allowed-state action list was changed. |
| R93 | n/a | No visibility-changing feature message was changed. |
