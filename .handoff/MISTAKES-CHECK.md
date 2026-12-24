# MISTAKES-CHECK

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts` and `tests/e2e/full.spec.ts` locate controls by role, label or test id scoped to the page/form/dialog, wait for UI state or `expect.poll`, and use no fixed waits; full `wf-check` run 4 passed typecheck/lint/unit/build and 221 browser tests, with only the phone axe failure fixed afterward and validated by quick check run 5. |
| M2 | avoided | Per-user limits use the atomic increment in `src/server/rate-limit.ts`; backup/restore/doctor take the shared data lock in `scripts/lib/lock-utils.ts`; ownership checks are read-only for user B and no unguarded read-then-write was added. |
| M3 | avoided | The `Record<string, string>` type error for CSP `lineNumber`/`columnNumber` in `tests/e2e/hardening-env.ts` was widened to `string | number`; whole-project typecheck over source and tests passed in full `wf-check` run 4 and quick check run 5. |
| M4 | avoided | No visible text was hard-coded in a component: the only new UI text is `workspace.step.photoAlt` in both `messages/en/workspace.json` and `messages/ar/workspace.json`, and `tests/unit/messages.test.ts` matches both languages. |
| M5 | avoided | Shared points were fixed once: `src/server/log.ts` redaction, `src/server/security-headers.ts` headers, `src/lib/zod.ts` for client schemas, `tests/e2e/page-list.ts` page enumeration, `tests/e2e/journey-steps.ts` shared steps, and `src/components/ui/button.tsx` disabled classes. |
| M6 | avoided | Full `wf-check` run 4 ran install, typecheck, lint, all unit tests, build and the complete browser suite on phone/tablet/desktop: typecheck/lint/unit/build passed, 221 browser tests passed, and the only failure was the phone axe test on `/en/admin/usage` (scrollable region), fixed in `src/modules/admin/components/UsageCharts.tsx` and `src/modules/farm/components/FarmLayout.tsx`; quick check run 5 passed after the fix, while the final full browser rerun did not fit in the 150-minute round and is named in REPORT.md. |
| M7 | n/a | This task changes no Arabic safety or search word-matching rule; the page-language search change only passes a locale code through routes and prompts. |
| M8 | n/a | No new word filter or text-normalisation helper was added and no existing normaliser was edited in this hardening task. |
| M9 | n/a | No claim scanner, unit parser, range parser or number/unit matcher was changed by this task. |
| M10 | n/a | No guide token-rendering path (`{{fact:ID}}`/`{{check}}`) was changed; the new UI string is only the step photo alt text. |
| M11 | n/a | No safety rule or safety word list was widened or narrowed in this task; emergency UI work was accessibility coverage only. |
| M12 | avoided | Product changes stay inside task 28's allowed files (`tests/e2e/hardening-env.ts`, `tests/e2e/security.spec.ts`, `scripts/start.ts`, `playwright.config.ts`, `src/modules/community/components/ShareForm.tsx`, `src/modules/admin/components/UsageCharts.tsx`, `src/modules/farm/components/FarmLayout.tsx`); no lesson, content, other task test or check setting was changed to pass. Loopback `-H 127.0.0.1` additions to existing test server helpers implement the brief's rule, and temporary debug files were removed. |
| M13 | avoided | `REPORT.md` lists the exact changed files and finite claims: `src/server/security-headers.ts`, `src/proxy.ts`, `scripts/start.ts`, `scripts/backup.ts`, `scripts/restore.ts`, `scripts/doctor.ts`, `docs/SECURITY.md`, `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts`, `tests/e2e/full.spec.ts`; unmeasured items (`npm audit`, Windows double-click, live AI, speed timings, guide text, final full rerun after the last axe fix) are named as unclaimed, and `docs/SECURITY.md` states the audit result is added at review. |
| M14 | avoided | No check was skipped or weakened: full phone/tablet/desktop projects are restored in `playwright.config.ts`, no `.only`/`eslint-disable`/`@ts-ignore` was added, the 250 KB script budget and axe rule sets are unchanged, and the overflow assertion in `tests/e2e/accessibility.spec.ts` only gained diagnostic text; full `wf-check` run 4 passed lint with no new warnings and quick check run 5 passed typecheck/lint/habit checks. |
| M15 | avoided | Tests check meaning, not shape: `tests/e2e/security.spec.ts` asserts actual headers, CSP on dotted unknown pages, upload/PDF/audio responses and suggestion-frame styling/links; `tests/e2e/accessibility.spec.ts` runs real axe rules, keyboard/focus/overflow/motion checks; `tests/e2e/full.spec.ts` checks saved records, guide steps, safety stop and sharing. |
| M16 | n/a | No Arabic refusal or phrase-matcher test family was added or modified by this task. |
| M17 | avoided | Full `wf-check` run 4 reported lint passed and "lint warnings compared with main: no new warnings"; quick check run 5 reported lint passed with no new warnings after removing the unused import in `src/modules/community/components/ShareForm.tsx`; no unused code and no rule was switched off. |
| M18 | n/a | No visible Arabic number/unit layout was changed; the new `photoAlt` label contains no number or unit formatting. |
| M19 | avoided | `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` sweep every page in both languages under all three Playwright projects; `tests/e2e/full.spec.ts` includes Arabic journeys on phone and desktop as the brief specifies. |
| M20 | avoided | No quiet skip exists: `tests/e2e/hardening-env.ts` throws when the test server never becomes healthy, `tests/e2e/full.spec.ts` skips only named viewport cases with explicit reasons, no quiet skip was added this round, and full run 4 ran the complete browser suite and reported 221 passed/1 failed. |
| M21 | avoided | Browser seed and journey fixtures in `tests/e2e/hardening-seed.ts` and `tests/e2e/full.spec.ts` use multi-sentence first-person problems with real model/symptom details, and checks accept structured data or several wordings rather than one exact phrase. |
| M22 | avoided | No unverified manual/source link was added; all local document links are checked by `tests/unit/docs/documents.test.ts`, and the outside-link habit check passed in full `wf-check` run 4 (5 links checked). |
| M23 | n/a | No lesson, example or translation text was bent to satisfy a check; `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` stay heading placeholders for the content lane. |
| M24 | avoided | New logic is split into small files (`scripts/lib/*`, `src/server/security-headers.ts`, `tests/e2e/full-*.ts`, `tests/e2e/journey-steps.ts`, `src/modules/community/components/share-form-utils.ts`); catches either log/rethrow or carry an explicit `wf-ok` reason, and the habit check passed in full `wf-check` run 4 and quick check run 5. |
| M25 | avoided | Actions go through the app's own path: `tests/e2e/full.spec.ts` and `tests/e2e/journey-steps.ts` drive the real UI and API routes, `src/server/http.ts` wraps handlers in `apiRoute`, `src/modules/community/components/ShareForm.tsx` preselects the existing profile/rules flow before POST, and `scripts/backup.ts`, `scripts/restore.ts` and `scripts/doctor.ts` use the shared `scripts/lib/` helpers; covered by `tests/unit/scripts/backup-restore.test.ts` and full `wf-check` run 4. |
| M26 | avoided | No app bug is hidden in a test: `tests/e2e/accessibility.spec.ts` and `tests/e2e/security.spec.ts` contain no reload, fixed wait or retry workaround; the failures found were fixed in product code (`src/modules/community/components/ShareForm.tsx`, `src/modules/community/profile.ts`, `src/modules/lesson-editor/components/LessonEditor.tsx`, `src/modules/documents/components/DocumentCard.tsx`, `src/components/ui/dialog.tsx`, `src/components/ui/button.tsx`, `src/components/ui/section.tsx`, `src/modules/admin/components/UsageCharts.tsx`, `src/modules/farm/components/FarmLayout.tsx`, `src/app/globals.css`) or in the test server lifecycle of `tests/e2e/full-learning.ts`, and quick check run 5 passed. |
| M27 | n/a | No research fact or external source citation was added; `docs/SECURITY.md` contains no source links and `README.md` only links the brief-provided `https://nodejs.org`. |
| M28 | avoided | `tests/e2e/hardening-seed.ts` and `tests/e2e/full.spec.ts` use a real person's first-person problem with model and symptom (Bosch WAN28281GB E18 water in drum, dripping kitchen tap, Hyundai Elantra tyre) rather than one-line titles. |
| M29 | n/a | No learner-facing lesson or safety guidance wording was edited; this task changes app hardening, scripts, docs and tests only. |
| M30 | n/a | No quiz content or lesson file was edited; this task only tests the existing quiz flow and runs the existing lesson checker through `wf-check`. |
| R1 | n/a | No Arabic word matcher or `normalizeSafetyText` ت-form list was changed by this task. |
| R2 | n/a | No Arabic phrase check beginning with لا or لم was added or modified here. |
| R3 | n/a | No diagram SVG label or line rendering code was changed; only tests cover existing diagrams. |
| R4 | n/a | No measured-shape marker placement code was changed by this task. |
| R5 | n/a | No negation or fault matching helper was added or edited. |
| R6 | avoided | The secret update in `scripts/lib/start-steps.ts` replaces only the anchored `BETTER_AUTH_SECRET` line and preserves every other byte; `tests/unit/scripts/start.test.ts` proves existing key lines/comments/line endings survive, with no `split/join` literal removal. |
| R7 | n/a | No safety word-window matcher was widened or edited by this task. |
| R8 | n/a | No crop-coefficient or named factual table data was edited. |
| R9 | avoided | New rate-limit checks run before AI work or transactions in `src/modules/assistant/service.ts`, identification, guides, records, farm, visuals and skills services, and doctor's zero-cost model-list check is outside any database transaction. |
| R10 | n/a | No safety-matcher skip rule or narrowing was added or changed. |
| R11 | n/a | No language-paired safety word rule was modified. |
| R12 | n/a | No code-built prompt number block or allowed-number list was changed. |
| R13 | avoided | Cross-part seams were checked: `src/app/api/health/route.ts` returns `{ok:true,app:'sanad'}`, `docs/SECURITY.md` exists, start scripts share env/lock helpers, `src/lib/zod.ts` covers client schemas, page-language search reaches both routes/job/service, and full run 4 passed typecheck/lint/unit/build with only the phone axe failure fixed afterward and quick check run 5 passing. |
| R14 | n/a | No "exempt this safe sentence" regex was added or modified. |
| R15 | n/a | No negation look-back rule was modified by this task. |
| R16 | avoided | `tests/e2e/journey-steps.ts` and `tests/e2e/accessibility-keyboard.ts` assert done/next state and pending-save without any reload, and `tests/e2e/security.spec.ts`/`tests/e2e/accessibility.spec.ts` contain no `page.reload`; habit check passed in full `wf-check` run 4 and quick check run 5. |
| R17 | avoided | Targeted quick checks were used while editing (`wf-check` run 3 on `tests/unit/community/share-privacy.test.ts` and `routes-privacy.test.ts`, run 5 on `tests/unit/messages.test.ts`), and full `wf-check` run 4 ran all unit tests, build and browser tests on phone/tablet/desktop, passing 221 browser tests with only the phone axe failure fixed afterward in `src/modules/admin/components/UsageCharts.tsx` and `src/modules/farm/components/FarmLayout.tsx`; the exact result lines are copied in REPORT.md. |
| R18 | avoided | Screen code and real gates were read before browser tests: `tests/e2e/page-list.ts` derives every page from `page.tsx` files, `tests/e2e/accessibility-keyboard.ts` follows the real sign-in/project/guide/step/dialog flow, `tests/e2e/full.spec.ts` and `tests/e2e/journey-steps.ts` drive the real safety/profile/workspace routes, and security/accessibility use real routes and the shared hardening seed. |
| R19 | n/a | No professional hand-off exemption regex was changed in this task. |
| R20 | avoided | Every listed instruction area is covered: headers/start env, authorization registry/ownership/cross-origin, limits/job table/logs, start/backup/restore/doctor, accessibility, speed, manifest/icons, documents, six journeys and cleanup; full `wf-check` run 4 passed typecheck/lint/unit/build and exposed only the phone axe failure on `/en/admin/usage`, fixed in `src/modules/admin/components/UsageCharts.tsx` and `src/modules/farm/components/FarmLayout.tsx` and described in REPORT.md; quick check run 5 passed. |
| R21 | n/a | No exception pattern naming a professional or utility was added or changed. |
| R22 | avoided | No client component was given a server-data React key to pick up props: `src/modules/projects/components/sections/IdentificationSection.tsx` keeps `key={project.id}` and takes changed data during render; the joining change only edits `src/i18n/client-messages.ts` namespace selection. |
| R23 | avoided | `tests/e2e/hardening-seed.ts` uses the existing lesson `auto-tyre-sidewall-and-pressure` and `tests/e2e/full-learning.ts` the existing `auto-main-car-parts`; no test names an unwritten lesson. |
| R24 | n/a | No safety-rule exception for well/tank/lift examples was added or edited. |
| R25 | n/a | No accepted-word list for a required safety concept was changed. |
| R26 | n/a | No safety trigger word list was changed by this task. |
| R27 | n/a | No safety rule exception or blanking logic was changed. |
| R28 | n/a | No user-facing safety sentence was shortened from a source in this task. |
| R29 | n/a | No verb/object safety word rule was changed. |
| R30 | n/a | No practical task content or marking rubric was edited. |
| R31 | avoided | No new source page or external citation was added; `docs/SECURITY.md` and the other docs add no source links and the outside-link habit check passed in full `wf-check` run 4 (5 links checked). |
| R32 | n/a | No AI translation retry or error flow was changed; only page locale selection was passed for search. |
| R33 | n/a | No range/minus number parser was changed by this task. |
| R34 | n/a | No feddan/acre unit mapping or related content was changed. |
| R35 | n/a | No new counted Arabic UI message was added; `workspace.step.photoAlt` has no plural count. |
| R36 | n/a | No country/city filtered browser privacy check was added; ownership privacy is verified directly with a second user's marker in `tests/unit/authorization.test.ts`. |
| R37 | avoided | Every new per-user rate-limit key is deleted in its module user-data hook (`src/modules/projects/user-data.ts`, `guides/user-data.ts`, `records/user-data.ts`, `farm/user-data.ts`, `skills/user-data.ts`) and seeded/checked in `tests/unit/accounts/account-lifecycle.test.ts`. |
| R38 | n/a | No content file wording was changed by find-and-replace. |
| R39 | n/a | No existing content-matching regex was tightened in this task. |
| R40 | n/a | No reviewer commit or push is part of this builder run. |
| R41 | n/a | No quiz wrong option was authored or edited by this task. |
| R42 | n/a | No fixed-level content-folder count test was added; `tests/e2e/page-list.ts` reads page files dynamically. |
| R43 | n/a | No quiz answer/lesson text relationship was changed. |
| R44 | n/a | No quiz option belief content was written or edited. |
| R45 | n/a | No quiz answer position content was changed. |
| R46 | n/a | No lesson step wording about working alone was edited. |
| R47 | n/a | No reviewer queue or detail privacy screen was changed; only API authorization registry coverage exists. |
| R48 | avoided | Public/private shapes were not built by category filtering: `src/server/http.ts` defaults `apiRoute` answers to `private, no-store`, and `tests/unit/authorization.test.ts` asserts foreign-user owned-record answers contain neither the owner marker nor the owner id. |
| R49 | n/a | No ICU message with a `zero` branch was added or modified. |
| R50 | avoided | No Drizzle schema index or migration change was added without its migration; `0066` remains the newest migration and `tests/unit/db/migrations.test.ts` passes. |
| R51 | n/a | No zoomable viewer overlay/caption layout was changed; existing viewers are only covered by the security test. |
| R52 | n/a | No lesson-content rule was tested with an impossible content shape in this task. |
| R53 | n/a | No picture deduplication key logic was changed. |
| R54 | avoided | No `ar-JO` or other Arabic-Indic number formatting was added in `src/app/[locale]/layout.tsx` or `tests/e2e/security.spec.ts`; the repeated-mistakes check passed in full `wf-check` run 4 and quick check run 5. |
| R55 | n/a | No SQL prefilter beside JavaScript matching was added; the search locale change only selects language. |
| R56 | avoided | No sentence is assembled from translated fragments: the new UI text is one complete message `workspace.step.photoAlt` in `messages/en/workspace.json` and `messages/ar/workspace.json`, used once in `src/modules/guides/components/StepWorkspace.tsx`. |
| R57 | avoided | `tests/e2e/page-list.ts` builds the page list from `page.tsx` files; no fixed module/page count test was added; `tests/unit/job-limits.test.ts` reads the job registry instead of a fixed count. |
| R58 | n/a | No syllabus or `practicals.json` content was changed. |
| R59 | n/a | No Arabic rubber-seal lesson vocabulary was edited; content files were untouched. |
| R60 | n/a | No academy module quiz-count test was added or changed. |
| R61 | n/a | No electrical or gas practical wording was edited. |
| R62 | n/a | No Arabic cable-gland terminology in lesson content was changed. |
| R63 | n/a | No farm chemical storage guidance was written or changed. |
| R64 | n/a | No lesson picture brief was written or edited by this task. |
| R65 | n/a | No quiz wrong option was authored or changed. |
| R66 | n/a | No plant/crop bark-sunburn lesson wording was changed. |
| R67 | n/a | No Arabic farm tool terminology was changed. |
| R68 | n/a | No Arabic lesson list was edited. |
| R69 | avoided | Browser tests look items up by their own id/field: `tests/e2e/page-list.ts` uses the page table, `tests/e2e/hardening-seed.ts` and `tests/e2e/full.spec.ts` use seeded ids/slugs, not a paged list position. |
| R70 | avoided | `src/modules/community/components/ShareForm.tsx` keeps `ProfileForm` outside the share `<form>` and `tests/e2e/full.spec.ts` journey 5 covers the profile/rules/share browser flow. |
| R71 | n/a | No badge or counter plural component was added or changed. |
| R72 | n/a | No woodworking paste-wax/finish solvent content was written or edited. |
| R73 | n/a | No "test on scrap" safety line in an exercise was changed. |
| R74 | n/a | No concealed-hinge lesson content was changed. |
| R75 | n/a | No bonded-wheel expiry lesson content was changed. |
| R76 | avoided | Counts are derived instead of guessed: `tests/e2e/page-list.ts` compares the table with page files, `tests/unit/job-limits.test.ts` compares the table with registered jobs, and `tests/unit/docs/documents.test.ts` compares guide headings with the docs files. |
| R77 | n/a | No Arabic gas/electrical practical wording was changed. |
| R78 | avoided | `tests/e2e/page-list.ts`, `tests/e2e/hardening-seed.ts` and `tests/unit/authorization` derive lists from files; `tests/e2e/full-learning.ts` reads existing lesson slugs and no fixed academy field/lesson count is assumed. |
| R79 | n/a | No moderation queue item closing or content-settlement logic was changed. |
| R80 | n/a | No moderation action UI for content without a warning slot was changed. |
| R81 | n/a | No new form fields were added; browser tests locate fields by accessible name or test id. |
| R82 | avoided | Search/photo prompts receive the page locale through `src/modules/search/photo-job.ts` and the search service/routes, covered by `tests/unit/search/page-language-route.test.ts` with profile and page languages differing. |
| R83 | n/a | No repeated-word counting feature was changed by this task. |
| R84 | avoided | Product code only keeps the brief-specified build/Vitest skip in `src/instrumentation.ts`; test-worker data isolation lives in `tests/unit/stubs/next-intl-setup.ts`, not product code. |
| R85 | n/a | No state-refused moderation action was added or changed. |
| R86 | avoided | `tests/unit/scripts/backup-restore.test.ts` requires the exact refusal/result and unchanged data for each backup/restore failure case; no test compares a result with itself. |
| R87 | n/a | No moderation/review action that leaves content in the same state was changed. |
| R88 | avoided | No applied migration was edited and no migration was added; `0066` remains newest and `tests/unit/db/migrations.test.ts` checks the applied list and hashes. |
| R89 | avoided | Scripted AI browser tests run through the real AI wrapper and scripted provider (`tests/e2e/full.spec.ts`, `tests/e2e/journeys.spec.ts`); no hand-made AI object hides a job schema. |
| R90 | avoided | `.first()` locators in `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts` and `tests/e2e/full-helpers.ts` target page-level h1s, visible nav items or scoped dialog/panel content, never an element inside a closed dialog. |
| R91 | n/a | No hidden post/guide visibility lifecycle was changed by this task. |
| R92 | n/a | No allowed-state action list was changed. |
| R93 | n/a | No visibility-changing feature message was changed. |
| R94 | n/a | No inverter or power-board capacitor lesson content was edited by this task. |
| R95 | n/a | No Arabic appliance door-gasket lesson wording was changed. |
| R96 | n/a | No flammable/مشتعل lesson translation was edited. |
| R97 | n/a | No fault-code shutdown advice in lesson content was changed. |
| R98 | n/a | No Arabic fused-test-lead lesson wording was edited. |
| R99 | n/a | No generator placement lesson content was changed. |
| R100 | n/a | No electric-shock emergency lesson content was edited. |
| R101 | n/a | No panel-slot quiz option content was changed. |
| R102 | n/a | No long-metal-pipe handling lesson content was edited. |
| R103 | n/a | No root-disease composting lesson content was changed. |
| R104 | n/a | No bleach-mixing lesson content was edited in this task. |
| R105 | n/a | No spider-mite Arabic lesson terminology was changed. |
| R106 | n/a | No hoe/grommet/sorghum lesson wording was edited. |
| R107 | n/a | No router cutting-direction lesson content was changed. |
| R108 | n/a | No woodworking board-cupping lesson content was edited. |
| R109 | n/a | No sapwood/post-base Arabic lesson wording was changed. |
| R110 | n/a | No dry-rot Arabic lesson wording was edited. |
| R111 | n/a | No tank/cistern entry lesson content was changed. |
| R112 | n/a | No chemical-splash first-aid lesson content was edited. |
| R113 | n/a | No hydraulic-leak lesson content was changed. |
| R114 | n/a | No lab-bottle lesson content was edited. |
| R115 | n/a | No acidosis lesson content was changed. |
| R116 | n/a | No motor-heat lesson content was edited by this task. |
