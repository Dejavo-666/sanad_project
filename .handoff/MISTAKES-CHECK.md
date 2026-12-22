# Mistakes check (task 26-moderation)

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/moderation.spec.ts uses getByTestId/getByRole locators scoped to the share form, report dialog, queue card and verify panel, waits for responses and status text, and has no reload or fixed waits; e2e execution is listed under Checks not run because this run permits only wf-check. |
| M2 | avoided | Guarded writes: unique indexes reports_reporter_target_uidx and moderation_cases_target_version_trigger_uidx in db/migrations/0026_moderation.sql, onConflictDoNothing in src/modules/community/reports.ts, conditional case claim `where status = 'waiting'` in src/modules/moderation/decision.ts, conditional version updates in src/modules/moderation/edit.ts and verify.ts, and job start/claim guards in src/modules/moderation/job.ts. |
| M3 | avoided | Type errors found by wf-check were fixed in src/modules/moderation/format.ts (accept locale string), tests/e2e/moderation-seed.ts (completeProject import), tests/unit/moderation/reports-privacy.test.ts, reports-and-author.test.ts and service.test.ts; final wf-check typecheck passed. |
| M4 | avoided | All new visible strings come from messages/{en,ar}/moderation.json and content/safety/community-policy.{en,ar}.json; components use next-intl and user text has dir="auto"; tests/unit/messages.test.ts passes. |
| M5 | avoided | Link extraction is fixed once in the shared extractLinks in src/modules/moderation/policy.ts and covered by tests/unit/moderation/quick-rules.test.ts; moderation UI uses shared PostContent/RichText and message keys, and a search of src found no other link extractor. |
| M6 | avoided | After the last edit the full wf-check command was run (typecheck, lint, all unit tests, build); the browser spec could not be run under the run's single-command limit and is recorded under Checks not run in REPORT.md. |
| M7 | avoided | Banned-word and contact checks use shared normalizeSafetyText/textHasTrigger whole-word matching; tests/unit/moderation/quick-rules.test.ts covers Arabic prefixes (ويا), harakat, tatweel, plural-like lookalikes, Arabic-Indic/Persian digits and non-matches like كبير/أساسيات. |
| M8 | avoided | policy.ts cleanForPatterns applies NFKC, strips zero-width/bidi marks and Arabic marks, and folds Arabic-Indic and Persian digits; quick-rules.test.ts covers zero-width/bidi-space links and Arabic-Indic/Persian phone digits. |
| M9 | avoided | extractPhones requires 9-15 digits with a leading +/00/0/7 and word boundaries; quick-rules.test.ts checks WH08X10024, SN-4471-XK, 2019, 1/2 inch, 35 or 40 mm, 25 N·m, 12 V and 3/4 BSP are not phones. |
| M10 | avoided | Moderation content is rendered with shared PostContent/RichText in src/modules/community/components/PostContent.tsx and src/modules/moderation/components/ModerationQueueParts.tsx; policy/decision text is user data or message keys and no raw {{fact}}/{{check}} codes are shown by moderation components. |
| M11 | avoided | Task 26 reuses the shared safety engine src/modules/safety/rules.ts without changing its word lists; tests/unit/moderation/policy.test.ts tests both dangerous and safe wording in English and Arabic. |
| M12 | avoided | Files outside the brief are listed in REPORT.md and LOGBOOK.md; the only task-25 test edits are the behavior-dependent lines in tests/e2e/community.spec.ts, tests/unit/community/*, tests/unit/senior/25-community/route-access.test.ts (separate admin because self-publish is now forbidden) and account lifecycle/edit-key checks, all listed with reasons in REPORT.md. |
| M13 | avoided | REPORT.md lists exact changed files and places, including the integration files outside "Files", every edited task-25 test with its reason, and the keys added to moderation.json. |
| M14 | avoided | No test skip, eslint-disable, @ts-ignore or lowered limit was added; policy test expectations changed only for the brief's professional_only action rule and corrected e2e wording; final wf-check passed. |
| M15 | avoided | Policy tests assert outcome/reason code/AI quote+why meaning; reports-privacy.test.ts walks JSON from detail/export/feed/notices/queue for reporter identity; service.test.ts checks verified labels and stale hashes; UI tests check visible labels and links. |
| M16 | avoided | Multiple forms are table-tested together: tests/unit/moderation/quick-rules.test.ts covers prefixes, diacritics, tatweel, Arabic/Persian digits, part numbers, units and lookalikes; policy.test.ts tables 50 rows across English and Arabic. |
| M17 | avoided | Final wf-check lint passed and reported "lint warnings compared with main: no new warnings"; no rule was disabled. |
| M18 | avoided | Arabic moderation screens format dates/numbers through formatModerationDate/formatModerationNumber (ar-JO) in src/modules/moderation/format.ts, messages use ICU plural with # and Arabic unit words, and policy tests use Arabic-Indic/Persian phone strings. |
| M19 | avoided | tests/e2e/moderation.spec.ts runs its journey in both en and ar and Playwright config runs phone, tablet and desktop viewports; checks include expectNoOverflow on new screens; execution is noted under Checks not run. |
| M20 | avoided | No conditional or silent skips were added; all moderation unit tests run unconditionally under Vitest and do not depend on Python or missing tools. |
| M21 | avoided | Fixtures tests/fixtures/ai/moderation.cases.json and tests/e2e/moderation.spec.ts use realistic first-person posts with symptoms/details; required UI words are read via message(locale,key) rather than exact hard-coded text. |
| M22 | avoided | No external links were added to moderation content, messages or screens; policy-content.test.ts asserts no http/https links; only internal routes (/community/rules, queue, post links) are used. |
| M23 | avoided | Messages and community policy files contain faithful English/Arabic text; tests read keys from message files instead of bending visible wording, and no content was changed to satisfy a check. |
| M24 | avoided | Moderation code is split into job/decision/queue/author/verify/policy modules all under 400 lines (largest policy.ts 360), tests under 600 lines, and all catches log or report an error (job-ai, hooks, queue, decision, verify-hash). |
| M25 | avoided | Queue buttons call POST /api/admin/moderation/cases/[id]/decision via http.ts/decision.ts; publish buttons call createCommunityPostPublishRoute→moderatePostDirect; rules accept and reports use their API routes; route tests cover these paths. |
| M26 | avoided | tests/e2e/moderation.spec.ts has no reloads, fixed waits or retries; it waits for response/status state. Real bugs found were fixed instead: format locale types, duplicate link extraction, duplicate report on held post while preserving blocked/own-content precedence, job decision race and duplicate fix report. |
| M27 | avoided | No external source links were added; facts used are local requirements only; community rules file has no URLs and policy-content.test.ts checks that. |
| M28 | avoided | E2E texts and moderation.cases.json use first-person detailed examples such as the RCD/isolator post and the kitchen mixer cartridge repair; queue reason placeholder is the realistic number-plate example. |
| M29 | avoided | Messages and community-policy texts address an adult and never say "ask an adult"; policy-content.test.ts asserts the phrase is absent in both languages and safety remains strict. |
| M30 | n/a | This task adds or edits no academy lessons or quizzes, so quiz option/position/answer rules cannot be violated here. |
| R1 | n/a | Task 26 adds no Arabic word rule ending in ة with pronoun suffixes; moderation uses the shared normalizeSafetyText/textHasTrigger from task 13 without changing its word lists. |
| R2 | n/a | No Arabic phrase check beginning with لا/لم was added by moderation; banned words and safety rules call the existing shared matcher unchanged. |
| R3 | n/a | No diagrams or rendered picture labels are produced or changed by task 26. |
| R4 | n/a | No measured-shape diagrams or marker placement code is touched by task 26. |
| R5 | n/a | Moderation does not implement a symptom/negation word matcher; claims and safety matching are delegated unchanged to tasks 08 and 13. |
| R6 | n/a | Moderation does not remove quoted names or values from text; no split/replace literal removal was added. |
| R7 | n/a | No safety phrase word-window was widened in task 26; safety rules and word-match code are unchanged. |
| R8 | n/a | No crop-coefficient or named reference data table is used or modified by moderation. |
| R9 | avoided | src/modules/moderation/job.ts runs runAiModerationCheck outside the database transaction, then saves the case/decision in one short transaction; tests/unit/moderation/service.test.ts exercises the job. |
| R10 | n/a | Task 26 changes no shared safety matcher or skip-rule; new quick-rule contact/link/banned tests cover both directions. |
| R11 | avoided | tests/unit/moderation/policy.test.ts and quick-rules.test.ts test the same rule kinds in English and Arabic, including dangerous advice, contact details, links, banned words and professional_only actions. |
| R12 | n/a | The moderation system prompt asks for classification fields and no guide pipe classes or technical numbers; it does not build guide number blocks or claims. |
| R13 | avoided | Verified community solutions are wired into src/modules/records/similar.ts (similarProviders), src/modules/records/prompts.ts, src/modules/assistant/context.ts and the assistant renderer; tests/unit/moderation/service.test.ts checks similar, prompt block and metadata. |
| R14 | n/a | Moderation adds no exempt-safe-sentence regex; the shared safety exception machinery is untouched. |
| R15 | n/a | No negation-reach rule was added or changed by task 26; safety engine is reused as-is. |
| R16 | avoided | tests/e2e/moderation.spec.ts performs no reload after ticking safety/verify boxes; the verify checkboxes are asserted and the POST is sent in the same page state. |
| R17 | avoided | During fixing only the failing checks were read from wf-check output, and the full wf-check was run after the final edits; no partial-only hand-back. |
| R18 | avoided | Before writing the browser journey the real screens were read: ShareForm/RulesPrompt/ProfileForm, AuthorModerationPanel/PostEditForm, ReportDialog, ModerationQueueClient, VerifyPostPanel, SimilarPanel and NewProjectForm; seedModeration seeds only through services and the journey follows the UI. |
| R19 | n/a | Task 26 adds no professional hand-off exemption parser; shared safety rules are untouched. |
| R20 | n/a | No review instruction list existed in this run; all builder-note separators/cases were implemented and the report lists the deliberate task-25 test edits. |
| R21 | n/a | No safety exception pattern allowing words before a professional name was added by moderation. |
| R22 | avoided | Moderation clients use stable ids for keys (queue item.id, notice.id, comment.id) and accept refreshed props during render; no React key is built from server data to force remounts in ModerationQueueClient/NoticesBox/AuthorModerationPanel/VerifyPostPanel. |
| R23 | n/a | tests/e2e/moderation.spec.ts references no lesson as "not written yet"; it only opens /community/rules and community pages. |
| R24 | n/a | No safety-rule exception wording was added or widened in moderation; shared rules are untouched. |
| R25 | n/a | Moderation adds no synonym-list concept matcher; banned words are fixed short abuse words and contacts/links use format rules, while safety matching is shared task 13 code. |
| R26 | avoided | Banned words use textHasTrigger whole-word matching and extractPhones/link rules use letter/digit boundaries; tests/unit/moderation/quick-rules.test.ts asserts no match inside longer words and matches prefixes/diacritics. |
| R27 | n/a | Task 26 adds no rule exceptions to the shared safety text matcher; rules.json and rules.ts are unchanged. |
| R28 | avoided | Community policy text keeps who does what (reviewers decide, administrators pause sharing, professional handles licensed work) in content/safety/community-policy.{en,ar}.json; no source shortening was introduced in moderation messages. |
| R29 | n/a | No verb-plus-distant-object safety rule was added in moderation; shared safety matcher is unchanged. |
| R30 | n/a | Task 26 adds no practical tasks or marking points/lesson exercises. |
| R31 | n/a | Task 26 adds no external source facts or web pages; all requirements are local and no source link was introduced. |
| R32 | avoided | src/modules/moderation/job-ai.ts treats a failed AI call as ai_unavailable and never saves text as a translation or retries fields; tests/unit/moderation/service.test.ts asserts AI failure keeps the post waiting/pending with ai_unavailable. |
| R33 | n/a | Moderation does not parse range/minus numbers itself; number parsing is the existing scanClaims in src/modules/claims/scan.ts, unchanged. |
| R34 | n/a | No area-unit conversion (feddan/acre) exists in moderation policy or messages. |
| R35 | avoided | messages/ar/moderation.json queue.reports and suspendDays use ICU =0/one/two/few/many/other with # and are checked equal-key by tests/unit/messages.test.ts. |
| R36 | avoided | tests/unit/moderation/reports-privacy.test.ts checks author-visible detail, export, feed and notices plus reviewer queue JSON for the reporter's id/email/handle/display name, using the same target data so a leak would show. |
| R37 | avoided | The new community-edit:<userId> key is deleted in src/modules/community/user-data.ts and asserted in tests/unit/community/account-delete.test.ts and tests/unit/accounts/account-lifecycle.test.ts. |
| R38 | n/a | No find-and-replace wording change was done in content files; moderation messages/policy were written as files and checked by tests. |
| R39 | avoided | After fixing overlapping URL/bare-domain matches in extractLinks, all original link cases plus www/bidi/zero-width cases in tests/unit/moderation/quick-rules.test.ts still pass; duplicate/email negatives are covered too. |
| R40 | n/a | No reviewer or fix commit was pushed; this run uses only wf-check and file edits, per worker rules. |
| R41 | n/a | Task 26 adds no quiz wrong options. |
| R42 | n/a | Task 26 does not add a content-folder level-count test or academy content files. |
| R43 | n/a | No quiz question or lesson text was added by task 26. |
| R44 | n/a | No quiz options were created or edited by task 26. |
| R45 | n/a | No quiz answer positions were created or edited by task 26. |
| R46 | n/a | No lesson/practical step wording was added; moderation messages say what a reviewer/professional does, not "don't do X alone". |
| R47 | n/a | Task 26 does not touch the task-22 practical-submission reviewer screens; moderation queue marks reviewers' own items isOwn and refuses their decision with 403 own_content per its own brief. |
| R48 | avoided | Public moderation-facing shapes are built field by field: queue-view.ts strips reporter ids from report items, view-helpers.ts builds public post/comment cards without raw rows, similar-provider.ts returns only display fields; reports-privacy.test.ts walks the JSON. |
| R49 | avoided | messages/en/moderation.json queue.reports uses `=0 {No reports}` and Arabic uses =0 plus plural branches; tests/unit/messages.test.ts and messages consistency pass. |
| R50 | avoided | Every Drizzle index added in src/db/schema/moderation.ts and posts/reports changes also exists in db/migrations/0026_moderation.sql; tests/unit/db/migrations.test.ts and schema/index-index tests passed in wf-check. |
| R51 | n/a | Task 26 adds no zoomable image viewer or overlay captions. |
| R52 | avoided | Policy/quick-rule tests use real Post/Comment/ModerationAi shapes from the app (tests/unit/moderation/policy.test.ts, quick-rules.test.ts, service.test.ts), so rules are exercised on realistic data. |
| R53 | n/a | Task 26 adds no file/image manifest deduplication by bare filename. |
| R54 | avoided | Moderation numbers/dates go through formatModerationNumber/formatModerationDate using Intl ar-JO/en-GB consistently in format.ts and components; severity/count messages use next-intl locale formatting. |
| R55 | avoided | Community search and similar providers use the shared SQL sanad_search_normalize alongside JS normalized words in src/modules/community/search-provider.ts and similar-provider.ts; Arabic/English tests pass. |
| R56 | avoided | New UI sentences use single ICU messages with placeholders (notices, queue, errors, reports) from messages/en/ar/moderation.json; no component concatenates translated sentence fragments except label:value headings. |
| R57 | n/a | Moderation tests do not count syllabus modules/practicals or rely on fixed academy content counts. |
| R58 | n/a | Task 26 adds no academy syllabus modules and no practicals.json entries. |
| R59 | n/a | No lesson/text uses rubber-seal wording; moderation messages do not contain جِلد for a seal. |
| R60 | n/a | No test relies on a real module having few quiz questions; task 26 has no quiz tests. |
| R61 | n/a | Task 26 adds no electrical/gas practical or exercise steps. |
| R62 | n/a | No cable-gland wording is used in moderation messages or policy content. |
| R63 | avoided | Community policy safety section mentions chemicals only for never mixing cleaning chemicals and does not advise uphill storage; files content/safety/community-policy.{en,ar}.json. |
| R64 | n/a | Task 26 adds no picture briefs or lesson images. |
| R65 | n/a | No quiz wrong option text was added. |
| R66 | n/a | No sunscald/farm lesson text is touched. |
| R67 | n/a | No Arabic farm lesson tool vocabulary is added or edited by task 26. |
| R68 | n/a | No lesson translation list was added by task 26; policy-content test separately checks equal section/point counts in both languages. |
| R69 | avoided | The moderation browser test filters the queue card by reportTitle (`filter({hasText})`) rather than assuming a fixed page-1 position, and locates similar match by post id; tests/e2e/moderation.spec.ts. |
| R70 | avoided | ProfileForm and RulesPrompt are rendered as siblings beside the forms in ShareForm.tsx and CommentSection.tsx, never nested, and PostEditForm/CommentModerationControls are outside other forms; tests/e2e/community.spec.ts and moderation.spec.ts cover the flows. |
| R71 | avoided | messages/ar/moderation.json queue.reports and queue.actions.suspendDays use ICU =0/one/two/few/many/other and include # (the number itself) in every non-zero branch, including dual/singular; the zero report branch is the no-number message; tests/unit/messages.test.ts passes. |
