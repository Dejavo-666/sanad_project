# MISTAKES-CHECK

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | `tests/e2e/security.spec.ts`, `accessibility.spec.ts`, `full.spec.ts`, `full-repair.ts`, `full-learning.ts`, `full-helpers.ts` and `journey-steps.ts` use role/test-id locators scoped to their page/form/dialog, state/response/expect.poll waits, and contain no `waitForTimeout`, `page.reload` or fixed short waits; full `wf-check` browser checks ran. |
| M2 | avoided | New per-user limits use the atomic `onConflictDoUpdate` increment in `src/server/rate-limit.ts`; backup/restore/doctor guard the data folder with `scripts/lib/lock-utils.ts`; `src/modules/projects/components/sections/risk.ts` uses React `cache` so SafetySection and GuideSection share one assessment; ownership tests are read-only for user B. |
| M3 | avoided | Full `wf-check` typecheck passed over all source and test files, including `tests/e2e/full.spec.ts`, `tests/unit/scripts/start.test.ts`, `tests/unit/authorization.test.ts` and `tests/unit/scripts/backup-restore.test.ts`. |
| M4 | avoided | No visible text was hard-coded in components: builder 1 added only `workspace.step.photoAlt` in both `messages/en/workspace.json` and `messages/ar/workspace.json`; joining changes are tests/config/CSS and existing message keys; `tests/unit/messages.test.ts` passes. |
| M5 | avoided | Shared helpers fixed each class once: `src/server/log.ts` redaction, `src/server/security-headers.ts` headers, `src/lib/zod.ts` for every client schema module, `src/components/ui/button.tsx` for every button variant, `src/app/globals.css` for long-word wrapping, `tests/e2e/journey-steps.ts` shared by `journeys.spec.ts` and `full.spec.ts`, `tests/e2e/page-list.ts` shared by security/accessibility. |
| M6 | avoided | `wf-check` was run with the full product; its last full result lines are copied in `REPORT.md` under Checks, covering typecheck, lint, all unit tests, build and browser tests on phone, tablet and desktop (`tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts`, `tests/e2e/full.spec.ts`). |
| M7 | n/a | This task changes no Arabic safety or search word-matching rule; `src/modules/search/service.ts` only receives a locale code. |
| M8 | n/a | No new word filter or text-normalisation helper was added; existing normalisers were not changed. |
| M9 | n/a | No claim scanner, unit parser, range parser or number/unit matcher was changed. |
| M10 | n/a | No guide `{{fact:ID}}`/`{{check}}` rendering path was changed; `photoAlt` is a plain attribute. |
| M11 | n/a | No safety rule or safety word list was changed; emergency UI work was accessibility coverage only. |
| M12 | avoided | Changes stay in task 28 allowed files: product UI/CSS/config, `docs/SECURITY.md` (builder 1), task 28 tests/helpers, and loopback `-H 127.0.0.1` additions to existing test server starts required by the loopback rule. No lesson/content files or other tasks' assertions were changed to pass; leftover debug test is listed in DELETE.txt. |
| M13 | avoided | `REPORT.md` lists exact areas changed and finite claims: security headers/CSP, authorization, limits/logs, accessibility, speed query counts, start/backup/restore/doctor, manifest/icons, docs and six journeys; unmeasured items are listed under Checks not run. |
| M14 | avoided | No check was skipped/weakened: `tests/e2e/security.spec.ts`, `accessibility.spec.ts`, `full.spec.ts` contain no `.only`, `eslint-disable` or `@ts-ignore`; the full Playwright project/test selection was restored (not narrowed), 250 KB script limit and axe rule sets are unchanged, and conditional viewport skips in `full.spec.ts` follow the brief's explicit phone/desktop scope. |
| M15 | avoided | `security.spec.ts` verifies actual header values, CSP on dotted unknown pages, upload/PDF/audio responses, script text and suggestion-frame styling/link behaviour; `accessibility.spec.ts` runs real axe rules, keyboard/focus/overflow/motion checks; `full.spec.ts` checks actual saved records, guide steps, safety stop and sharing outcomes. |
| M16 | n/a | No Arabic refusal/phrase matcher test family was added or changed in this task. |
| M17 | avoided | Full `wf-check` reports lint passed and "lint warnings compared with main: no new warnings"; unused debug test/reporter are listed for removal. |
| M18 | n/a | No visible Arabic number/unit layout was changed; `photoAlt` is an unnumbered assistive label. |
| M19 | avoided | `security.spec.ts` and `accessibility.spec.ts` sweep every page in both languages and run under phone/tablet/desktop projects; `full.spec.ts` covers journey 1 and 6 in Arabic and journeys on phone/desktop as specified. |
| M20 | avoided | No quiet skip: `hardening-env.ts` and `test` health waits throw when the server never becomes healthy; full.spec viewport skips are explicit `test.skip(..., reason)`; no tool-conditional skips; full suite ran. |
| M21 | avoided | `tests/e2e/hardening-seed.ts` and `full.spec.ts` use realistic first-person multi-sentence problems ("My Bosch WAN28281GB shows E18...", "My kitchen tap drips...", tyre sidewall details), and checks accept word variants/structured data rather than one exact phrase. |
| M22 | avoided | No unverified manual/source link was added; README uses the brief-provided https://nodejs.org page; local doc links are checked by `tests/unit/docs/documents.test.ts`; `wf-check` habit link check passed. |
| M23 | avoided | No content or translation was edited to pass a check; `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` remain heading placeholders; `tests/unit/docs/documents.test.ts` passes. |
| M24 | avoided | Large work split into small modules (`scripts/lib/*`, `tests/e2e/full-*.ts`, `journey-steps.ts`, `hardening-*`, `page-list.ts`); full habit check passed (only existing over-limit files noted); catches either log/rethrow or carry explicit `wf-ok` reason. |
| M25 | avoided | Buttons/actions use existing routes/services: start scripts run real npm/Next binary, backup/restore read same migrations, search uses `/api/search*`, full journeys drive the app UI and API routes, and `security.spec.ts` exercises real routes. |
| M26 | avoided | No browser test uses `page.reload`, `waitForTimeout`, `goto(page.url())` or retries to hide bugs; `security.spec.ts`, `accessibility.spec.ts`, `accessibility-keyboard.ts`, `full*.ts` wait on UI state/responses/expect.poll; habit check passed. |
| M27 | n/a | No research fact or external source citation was added; `docs/SECURITY.md` has no source links and README links only the brief's https://nodejs.org. |
| M28 | avoided | `tests/e2e/hardening-seed.ts`, `full-repair.ts` and `full.spec.ts` use first-person problems with model/symptom/context (Bosch WAN28281GB E18 water in drum, kitchen tap drip, Hyundai Elantra tyre 205/55 R16 91V). |
| M29 | n/a | No learner-facing lesson or safety wording was changed in this task. |
| M30 | n/a | No quiz content or lesson file was edited in this task; only existing quiz flows are tested. |
| R1 | n/a | No Arabic word matcher or `normalizeSafetyText` form list was changed by this task. |
| R2 | n/a | No Arabic phrase matcher beginning with لا/لم was added or changed. |
| R3 | n/a | No diagram SVG label/line rendering code was changed. |
| R4 | n/a | No measured-shape marker placement code was changed. |
| R5 | n/a | No negation/fault matching helper was changed. |
| R6 | avoided | `scripts/lib/start-steps.ts` replaces only the anchored `BETTER_AUTH_SECRET` line and preserves every other byte; `tests/unit/scripts/start.test.ts` proves existing key/comments/line endings stay byte for byte; no `split/join` literal removal was added. |
| R7 | n/a | No safety word-window matcher was widened or edited. |
| R8 | n/a | No crop-coefficient or factual table data was edited. |
| R9 | avoided | New rate-limit checks run before AI work/transactions (`src/modules/assistant/service.ts`, `identification/service.ts`, `guides/service.ts`, `records/service.ts`, `farm/service.ts`, `visuals/service.ts`, `skills/service-precheck.ts`); doctor model-list check is outside database access. |
| R10 | n/a | No safety matcher narrowing/skip rule was added. |
| R11 | n/a | No language-paired safety word rule was changed. |
| R12 | n/a | No code-built prompt number block or allowed-number list was changed. |
| R13 | avoided | Checked cross-part seams: `/api/health` returns `{ok:true,app:'sanad'}` matching launcher/doctor; `docs/SECURITY.md` exists; start scripts use shared env loader and loops only loopback; Zod wrapper covers both parts; page-language search fixed routes/job/UI; full joined browser run validates both parts together. |
| R14 | n/a | No "exempt this safe sentence" regex was added or changed. |
| R15 | n/a | No negation look-back rule was modified. |
| R16 | avoided | `tests/e2e/journey-steps.ts` and `accessibility-keyboard.ts` assert done/next state and zero pending save without reload; security/accessibility/full browser specs contain no reload and wait on states/responses. |
| R17 | avoided | Targeted quick checks were used while editing, then the full `wf-check` (typecheck, lint, all unit tests, build and all browser projects) was run at the end; result lines are in REPORT.md. |
| R18 | avoided | App code for real gates was read before browser tests: safety checkboxes/guide creation/workspace/dialog/share flows in `src/modules/...` are driven by `journey-steps.ts`, `full.spec.ts`, `security.spec.ts`, `accessibility.spec.ts`; `page-list.ts` derives all pages from files. |
| R19 | n/a | No professional hand-off safety exemption regex was changed. |
| R20 | avoided | Every instruction area is covered: headers/start env, authorization table/ownership/cross-origin, limits/logs/job table, start/backup/restore/doctor, accessibility, speed, manifest/icons, docs, six journeys, unused cleanup; full checks run. |
| R21 | n/a | No safety exception naming a utility/professional was added. |
| R22 | avoided | No client component key was built from server data to pick up props; the joining work did not add one, and `src/modules/projects/components/sections/IdentificationSection.tsx` keeps `key={project.id}` with data passed in. |
| R23 | avoided | `tests/e2e/hardening-seed.ts` uses existing lesson `auto-tyre-sidewall-and-pressure`; `tests/e2e/full-learning.ts` uses existing `auto-main-car-parts`; no test names an unwritten lesson. |
| R24 | n/a | No safety-rule exception for well/tank/lift examples was added. |
| R25 | n/a | No accepted-word list for a required safety concept was edited. |
| R26 | n/a | No safety trigger word list was changed. |
| R27 | n/a | No safety rule exception/blanking logic was changed. |
| R28 | n/a | No user-facing safety sentence was shortened from a source. |
| R29 | n/a | No verb/object safety word rule was changed. |
| R30 | n/a | No practical task content or marking rubric was edited. |
| R31 | avoided | No new source page was added; docs add no external source links and README uses only the brief's https://nodejs.org; the outside-link habit check passed. |
| R32 | n/a | No AI translation retry/save-on-failure flow was changed. |
| R33 | n/a | No range/minus number parser was changed. |
| R34 | n/a | No feddan/acre unit mapping or content was changed. |
| R35 | n/a | No new counted Arabic UI message was added; `photoAlt` has no count. |
| R36 | n/a | No country/city filtered browser privacy check was added; server-side ownership tests verify foreign-user responses contain neither owner marker nor id. |
| R37 | avoided | Every new per-user rate-limit key is in its module user-data delete hook (`projects`, `guides`, `records`, `farm`, `skills` user-data) and seeded/checked in `tests/unit/accounts/account-lifecycle.test.ts`. |
| R38 | n/a | No content file wording was changed by find-and-replace. |
| R39 | n/a | No existing content-matching regex was tightened in this task. |
| R40 | n/a | No reviewer commit/push was made by this builder. |
| R41 | n/a | No quiz wrong option was written or edited. |
| R42 | n/a | No content folder fixed-level count test was added; `tests/e2e/page-list.ts` reads page files dynamically. |
| R43 | n/a | No quiz answer/lesson text relationship was changed. |
| R44 | n/a | No quiz option belief was authored. |
| R45 | n/a | No quiz answer position content was changed. |
| R46 | n/a | No lesson step wording about working alone was changed. |
| R47 | n/a | No reviewer queue/detail privacy screen was changed; only API authorization registry coverage exists. |
| R48 | avoided | Public/shared shapes were not widened; `apiRoute` defaults to private/no-store and `authorization.test.ts` checks foreign-user owned responses hold no owner words/id; security headers/CSP also covered. |
| R49 | n/a | No ICU message with a `zero` branch was added. |
| R50 | avoided | No Drizzle schema index or migration change was added; existing migration tests pass and 0066 remains newest. |
| R51 | n/a | No zoomable viewer overlay caption was changed. |
| R52 | n/a | No lesson-content rule was tested with an impossible shape. |
| R53 | n/a | No picture deduplication key logic was changed. |
| R54 | avoided | No `ar-JO` or other Arabic-Indic number format was added; the page-language/search and dates use `ar`/`en`; wf-check repeated-mistakes check found none. |
| R55 | n/a | No JS/SQL duplicate matcher prefilter was added; search locale only selects language. |
| R56 | avoided | No sentence was joined from translated fragments; the one new UI key `workspace.step.photoAlt` is a complete message in both language files and used once. |
| R57 | avoided | `tests/e2e/page-list.ts`, `full-learning.ts` and `hardening-seed.ts` derive pages/counts from files; no fixed module/page count test was added. |
| R58 | n/a | No syllabus/practicals.json content was changed. |
| R59 | n/a | No Arabic rubber-seal lesson vocabulary was edited. |
| R60 | n/a | No academy module quiz-count test was added. |
| R61 | n/a | No electrical/gas practical wording was changed. |
| R62 | n/a | No Arabic cable-gland terminology was changed. |
| R63 | n/a | No farm chemical storage guidance was written or changed. |
| R64 | n/a | No lesson picture brief was written or edited. |
| R65 | n/a | No quiz wrong option was authored. |
| R66 | n/a | No plant/crop lesson wording was changed. |
| R67 | n/a | No Arabic farm tool terminology was changed. |
| R68 | n/a | No Arabic lesson list was edited. |
| R69 | avoided | `tests/e2e/full.spec.ts`/`page-list.ts` look up items by their own id/field (`feed-post-${postId}`, page file table), not by paged position; `full-learning.ts` uses `data-practical-id`/title. |
| R70 | avoided | `src/modules/community/components/ShareForm.tsx` keeps `ProfileForm` outside the share `<form>` (comment and markup), and `tests/e2e/full.spec.ts` journey 5 covers the profile/rules/share flow in a browser. |
| R71 | n/a | No badge/counter plural component was changed. |
| R72 | n/a | No woodworking finish/solvent content was written or changed. |
| R73 | n/a | No "test on scrap" safety line was edited. |
| R74 | n/a | No concealed-hinge content was changed. |
| R75 | n/a | No bonded-wheel expiry content was changed. |
| R76 | avoided | Counts asserted against files: `tests/e2e/page-list.ts` compares page table with `page.tsx` files; guide headings/doc test and job table tests derive from source files, not guessed numbers. |
| R77 | n/a | No Arabic gas/electrical practical wording was changed. |
| R78 | avoided | `page-list.ts`, `hardening-seed.ts`, `authorization.test.ts` derive lists from files; `full-learning.ts` reads existing slugs/lessons; no fixed academy field/lesson count assumption. |
| R79 | n/a | No moderation queue closing/content settlement logic was changed. |
| R80 | n/a | No moderation action UI without a warning display slot was changed. |
| R81 | n/a | No new form fields were added; browser tests locate by name/test id. |
| R82 | avoided | AI-visible prompts receive page locale in `src/modules/search/photo-job.ts` and search service/routes; tests cover page-vs-profile language. |
| R83 | n/a | No repeated-word counting feature was changed. |
| R84 | avoided | Product code only has the brief-specified build/Vitest skip in `src/instrumentation.ts`; test isolation lives under `tests/unit/stubs/`. |
| R85 | n/a | No state-refused moderation action was added or changed. |
| R86 | avoided | `tests/unit/scripts/backup-restore.test.ts` requires the exact lock/refusal result and unchanged data for each refusal case, never comparing a result with itself. |
| R87 | n/a | No moderation/review action that leaves content unchanged is part of this task. |
| R88 | avoided | No applied migration was edited and no migration was added; `tests/unit/db/migrations.test.ts` passes and 0066 remains newest. |
| R89 | n/a | No hand-made AI-object job test was added; scripted AI runs through the real AI wrapper in browser tests. |
| R90 | avoided | `.first()` selectors in security/accessibility/full helpers target page-level h1, visible nav/tab/frame content, or open dialog/panel elements; no `.first()` inside a closed dialog. |
| R91 | n/a | No hidden post/guide visibility lifecycle was changed. |
| R92 | n/a | No allowed-state action list was changed. |
| R93 | n/a | No visibility-changing feature message was changed. |
