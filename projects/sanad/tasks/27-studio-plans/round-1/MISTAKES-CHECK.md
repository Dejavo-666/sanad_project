# MISTAKES-CHECK

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | Browser journeys in tests/e2e/admin.spec.ts use scoped roles and data-testid locators with state waits, never fixed sleeps or reloads. |
| M2 | avoided | Limit charges are one guarded SQL upsert in src/modules/plans/service.ts; studio reviews use conditional version guards in src/modules/studio/reviews.ts. |
| M3 | avoided | New services, routes and tests typecheck through wf-check; shared plan types live in src/modules/plans/types.ts. |
| M4 | avoided | Every new screen reads messages in messages/en and messages/ar; Arabic plurals and labels were reviewed in messages/ar/admin.json and messages/ar/plans.json. |
| M5 | avoided | Limit handling was searched across components and the shared src/modules/plans/components/LimitNotice.tsx and readLimitError now cover guides, farm, fixes, manual search, expert, assistant, visuals, uploads, documents, sharing and groups. |
| M6 | avoided | Full wf-check passed (run 3: typecheck, lint, unit tests, build, habits, lint warnings, repeated mistakes) on the final product; new code files were kept split. |
| M7 | avoided | No new Arabic word regex uses \b; studio checks reuse the existing normalised claim and safety scanners in src/modules/studio/checks.ts. |
| M8 | avoided | No new hidden-character-stripping regex was added; src/modules/studio/checks.ts uses shared scanClaims and evaluateRules that already normalise look-alikes. |
| M9 | avoided | Critical number matching is delegated to existing scanClaims and extractAllowedNumbers in src/modules/studio/checks.ts, not a new loosely written parser. |
| M10 | avoided | Raw fact and check codes are rejected across all strings including brief title and objectives in src/modules/studio/checks.ts; readers render through LessonBody. |
| M11 | avoided | Safety rule evaluation is reused unchanged through evaluateRules in src/modules/studio/checks.ts; no safety word list was broadened or removed. |
| M12 | avoided | Product changes stay within task 27 files plus the named limit hooks and migration-order edits; no lesson content or other task's test was edited to pass its checks; proof src/modules/studio/service.ts and full wf-check run 3 passed. |
| M13 | avoided | The handoff report lists the touched screens and services precisely; the proof files include src/modules/studio/service.ts, src/modules/plans/service.ts and src/modules/admin/users.ts, and wf-check passed. |
| M14 | avoided | No check was weakened; the two intentional tablet skips in tests/e2e/admin.spec.ts carry brief-grounded wf-ok comments. |
| M15 | avoided | Admin usage charts in src/modules/admin/components/UsageCharts.tsx include role=img labels and the same numeric table below; studio checks in src/modules/studio/checks.ts assert unsafe advice and raw codes. |
| M16 | avoided | Arabic message counts use two/few/many forms in messages/ar/plans.json and messages/ar/admin.json; the full plural table is exercised by message tests. |
| M17 | avoided | Removed obsolete MANUAL_SEARCH_RATE_LIMIT and MAX_DOCUMENTS_FREE_PLAN constants; wf-check lint warnings compared with main passed. |
| M18 | avoided | New numeric displays in src/modules/plans/components/format.ts use one Latin digit style via formatNumber/Tech or next-intl; no ar-JO locale was introduced. |
| M19 | avoided | tests/e2e/admin.spec.ts iterates English and Arabic and runs the Arabic limit flow on phone, tablet and desktop projects. |
| M20 | avoided | No Python-dependent test was added; tests/e2e/admin-helpers.ts waits with explicit loops and throws when the server does not start. |
| M21 | avoided | Test data uses realistic names, emails and reasons in tests/e2e/admin-helpers.ts; manual-search assertions accept plan-sourced dynamic limits. |
| M22 | avoided | Task adds no outside manual or source links in src/modules/admin/sources.ts; no new URL string was introduced in content, src or messages. |
| M23 | avoided | Existing safety rules in src/modules/studio/checks.ts and lesson wording were not bent to satisfy checks; studio checks reuse the established check modules. |
| M24 | avoided | Studio and plans code in src/modules/studio/generation-run.ts are split into small job files; new catch blocks log with logEvent and habit checks passed. |
| M25 | avoided | Admin and plans actions call existing service paths, including pauseUserSharing in src/modules/admin/users.ts and plan service consume. |
| M26 | avoided | Browser tests in tests/e2e/admin.spec.ts wait for UI state and network responses without page.reload or waitForTimeout; races were fixed in src/modules/studio/reports.ts instead of masked. |
| M27 | avoided | No new source link or company home page was added in src/modules/admin/domains.ts; manufacturer domains are admin-entered hostnames without invented source links. |
| M28 | avoided | Realistic first-person examples and realistic group names/reasons appear in tests/unit/studio/admin.test.ts and tests/e2e/admin-helpers.ts. |
| M29 | avoided | Content and prompts treat learners as adults with no ask-an-adult wording; see src/modules/studio/prompts.ts and messages/en/studio.json. |
| M30 | avoided | The scripted lesson quiz in src/server/ai/scripted-studio-data.ts uses plausible beginner mistakes and spread answer positions; tested in tests/unit/studio/publishing.test.ts. |
| R1 | n/a | This task does not edit Arabic safety word lists; it reuses existing evaluateRules without changing any lemma list. |
| R2 | n/a | This task adds no Arabic phrase-start refusal matcher; existing shared safety matchers are untouched. |
| R3 | n/a | This task creates no diagram renderer or diagram labels; lesson diagrams remain existing rendered content. |
| R4 | n/a | This task adds no measured-shape marker image; studio generates text content through existing lesson formats. |
| R5 | n/a | This task does not modify the fault-negation matcher in the fix-library engine; existing parsers are reused unchanged. |
| R6 | n/a | This task does not add literal-name removal logic; shared fixes editing keeps existing text fields and does not implement redaction removal. |
| R7 | n/a | This task adds no widened safety word window; existing safety scanner is reused unchanged. |
| R8 | n/a | This task does not add crop coefficient data or FAO-56 tables; irrigation content files are untouched. |
| R9 | avoided | Studio generation performs AI calls outside transactions and saves versions after the AI work in src/modules/studio/generation-run.ts and generation-persist.ts. |
| R10 | n/a | No safety matcher skip rule was added; existing safety checks run in full on studio content. |
| R11 | n/a | This task changes no safety word rule in either language; existing bilingual safety matcher remains shared. |
| R12 | n/a | This task does not build a prompt number block for guide pipes; it reuses existing guide and claim engines unchanged. |
| R13 | avoided | Assistant and expert both call shared consume for expert_messages in src/modules/assistant/service.ts and src/modules/expert/service.ts. |
| R14 | n/a | No exemption regex was added in this task; safety matching remains the shared engine in src/modules/safety/rules.ts. |
| R15 | n/a | No negation-window logic was authored here; the existing safety engine is called unchanged from src/modules/studio/checks.ts. |
| R16 | avoided | tests/e2e/admin.spec.ts checks state directly and does not reload after ticking; the safety gate is exercised through real flows. |
| R17 | avoided | Fixes were rerun incrementally and full wf-check run 3 passed after all edits; product paths checked include src/modules/plans/service.ts and tests/e2e/admin.spec.ts. |
| R18 | avoided | Browser flows were written after reading the project guide, plans, content and production review screens; tests/e2e/admin.spec.ts follows their gates. |
| R19 | n/a | This task adds no professional-handoff exemption parser; the existing safety matcher is untouched. |
| R20 | n/a | No review instruction listed multiple separators or cases for this task; the written brief requirements were implemented in full. |
| R21 | n/a | This task adds no professional-name exception pattern; safety rules remain unchanged. |
| R22 | avoided | Studio review action state at src/modules/studio/components/StudioReviewActions.tsx uses stable record identity; refresh updates props without remounting panels on server data keys. |
| R23 | avoided | Browser lesson target is an existing content lesson auto-main-car-parts verified in content/academy/lessons/automotive/auto-main-car-parts.en.json, not an unwritten lesson assumption. |
| R24 | n/a | No safety-rule exception was added in this task; no hazard example exception exists in studio or plans code. |
| R25 | n/a | No required-concept word list was added; studio checks reuse existing claim and safety matchers. |
| R26 | n/a | No safety trigger list was changed; existing whole-word Arabic tests remain in the safety module. |
| R27 | n/a | No safety exception blanking was added; existing safety rule exceptions and tests are untouched. |
| R28 | n/a | No user-facing safety source sentence was shortened in this task; only quota and admin messages were added. |
| R29 | n/a | No verb-object safety proximity rule was added; the existing safety service is reused unchanged. |
| R30 | n/a | This task adds no academy practical task content; practicals data files were not edited. |
| R31 | n/a | No external source fact page was added or cited; task adds no outside reference links. |
| R32 | avoided | Studio AI failures fail the job or save critic_error without substituting bad answers in src/modules/studio/generation-run.ts. |
| R33 | n/a | No range or minus parsing logic was changed; claim scanning remains the shared module. |
| R34 | n/a | No farmland unit translation was touched; no feddan or acre mapping exists in task 27 files. |
| R35 | avoided | New Arabic plural messages include two, few and many forms in messages/ar/plans.json and messages/ar/admin.json. |
| R36 | n/a | This task adds no browser privacy filter check involving a second person and country/city filter. |
| R37 | avoided | New group invite and join rate-limit keys are deleted in src/modules/plans/user-data.ts and asserted in tests/unit/accounts/account-lifecycle.test.ts. |
| R38 | n/a | No find-and-replace wording change was applied to academy content files; prompt wording was written directly. |
| R39 | n/a | No safety regex was tightened in this task; existing matchers and tests remain as delivered by prior tasks. |
| R40 | n/a | This worker does not push review fix commits; the workflow records product changes separately. |
| R41 | avoided | Scripted studio quiz wrong answers describe plausible filter mistakes in src/server/ai/scripted-studio-data.ts and are checked by lesson checks. |
| R42 | n/a | This task adds no test that fixes an academy content folder to one level; no academy content files were added. |
| R43 | avoided | Scripted question explanations correspond to taught filter text in src/server/ai/scripted-studio-data.ts and src/server/ai/scripted-studio-content.ts. |
| R44 | avoided | Scripted quiz options are realistic and balanced in length and seriousness in src/server/ai/scripted-studio-data.ts. |
| R45 | avoided | Scripted quiz answers use positions 2,0,1,2,0 across five questions in src/server/ai/scripted-studio-data.ts. |
| R46 | n/a | This task adds no learner practical step wording about lifting covers; studio content is generated text. |
| R47 | n/a | This task does not build the skills reviewer submission list; task 22 review screens are unchanged. |
| R48 | avoided | Public studio reader shape in src/modules/studio/reader.ts builds explicit safe fields and does not expose private document metadata. |
| R49 | avoided | New plural messages use =0 rather than zero in messages/en/plans.json and messages/ar/plans.json; existing ICU parser checks pass. |
| R50 | avoided | Every studio table index in src/db/schema/studio.ts also exists in db/migrations/0027_studio_plans.sql; fix version FK is added in 0029. |
| R51 | n/a | This task adds no zoomable image viewer overlay; viewer components from task 64 are untouched. |
| R52 | n/a | This task adds no picture-slot rule on warning blocks; existing academy picture checks are unchanged. |
| R53 | n/a | This task adds no duplicate removal keyed by bare picture file name; picture handling is untouched. |
| R54 | avoided | New display code in src/modules/plans/components/format.ts uses ar or Latin en-US consistency and adds no Arabic-Indic digit formatter; repeat checks found none. |
| R55 | n/a | No SQL prefilter was added beside a JS word matcher in studio or plans; no tsquery SQL was authored. |
| R56 | avoided | New messages in messages/en/plans.json use single strings with placeholders, including plans.usage.usedOf and admin.users.saved, not joined translated fragments. |
| R57 | n/a | This task adds no fixed-count test over academy content modules or syllabus files. |
| R58 | n/a | This task does not add academy syllabus modules or practicals; content/academy data files are untouched. |
| R59 | n/a | No Arabic rubber seal terminology was authored in task 27 files; existing content is untouched. |
| R60 | n/a | This task adds no test relying on a real academy module remaining small. |
| R61 | n/a | No electrical or gas practical exercise wording was added; practical data is unchanged. |
| R62 | n/a | No cable gland Arabic terminology was added in task 27 code or messages. |
| R63 | n/a | No farm chemical storage advice was authored; content/farm files are untouched. |
| R64 | n/a | No lesson picture brief was added; scripted picture briefs are plain physical filter images without text or labels. |
| R65 | avoided | Wrong scripted quiz options are false filter errors, not partly true statements, in src/server/ai/scripted-studio-data.ts. |
| R66 | n/a | No plant sunburn terminology was added in task 27 files. |
| R67 | n/a | No Arabic farm tool names were edited; task 27 touches no farm lesson content. |
| R68 | avoided | Both scripted language contents have matching block counts and quiz counts, checked by checkLanguagePair via src/modules/studio/checks.ts. |
| R69 | avoided | Browser test in tests/e2e/admin.spec.ts polls tab=pieces with status=review filtered query rather than assuming a page position in high-level content list. |
| R70 | avoided | Admin and content forms are standalone forms, never nested inside another form; see src/modules/studio/components/StudioNewPieceForm.tsx. |
| R71 | avoided | Aggregate counters in src/modules/plans/components/PlansClient.tsx use formatted numbers with plural messages and screen-reader labels alongside LimitNotice. |
| R72 | n/a | No woodworking finish or solvent advice was authored in this task. |
| R73 | n/a | No test-on-scrap exercise instruction was added; lesson content files are unchanged. |
| R74 | n/a | No concealed hinge adjustment content was added; academy content files are untouched. |
| R75 | n/a | No bonded wheel expiry advice was authored in task 27 files. |
| R76 | avoided | Scripted quiz has five questions and all stated counts match code arrays; checked by tests/unit/studio/publishing.test.ts. |
| R77 | n/a | No Arabic gas or electrical practical instruction or part name was added; practicals remain unchanged. |
| R78 | avoided | New tests read plans limits from content/plans.json or helper; browser lesson slug is fixed existing auto-main-car-parts, not field-absence assumption. |
| R79 | n/a | This task does not implement moderation queue closure; existing task 26 decision paths remain in charge. |
| R80 | n/a | This task adds no moderation action for content types that cannot display warnings; moderation UI is unchanged. |
| R81 | avoided | New forms have distinct labelled fields: src/modules/studio/components/StudioNewPieceForm.tsx and src/modules/admin/components/AdminUsersClient.tsx name every field separately. |
| R82 | avoided | Studio prompts explicitly state target locale and language in src/modules/studio/prompts.ts for writing, translation and repair. |
| R83 | n/a | No repeated-word counting feature was added in task 27 files. |
| R84 | avoided | New runtime code does not branch on a test flag; test database resolution reuses the existing shared pattern in src/db/client.ts and src/modules/plans/entitlements.ts. |
| R85 | avoided | Studio review actions are tested for review, returned, hidden and published state guards in tests/unit/studio/publishing.test.ts. |
| R86 | avoided | Concurrent tests assert exact counts: 20 concurrent consumes pass exactly limit in tests/unit/plans/service.test.ts and two concurrent publish calls yield one success. |
| R87 | avoided | Studio hide/show and report actions preserve review reason and use conditional updates; tested in tests/unit/studio/publishing.test.ts and reports state transitions. |
