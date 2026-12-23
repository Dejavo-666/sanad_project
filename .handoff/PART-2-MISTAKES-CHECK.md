| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | Changed only the health JSON expectation in tests/e2e/smoke.spec.ts; no new locator or wait. New start tests wait on real output and health state in tests/unit/scripts/start.test.ts, not fixed short waits. |
| M2 | avoided | Backup, restore and doctor guard the PGlite data folder with acquireSanadLock/acquireDbLock in scripts/lib/lock-utils.ts and scripts/lib/restore.ts; tests/unit/scripts/backup-restore.test.ts proves a held lock refuses backup and restore. |
| M3 | avoided | All new scripts and tests pass npm run typecheck in wf-check; tests/unit/scripts/start-steps.test.ts and tests/unit/scripts/script-inputs.test.ts are included in strict TypeScript checking. |
| M4 | avoided | No component UI text was added: src/app/manifest.ts takes its name from BRAND, docs hold guide headings, and CLI lines are plain English by brief in scripts/*.ts. tests/unit/docs/documents.test.ts checks both guide files and heading parity. |
| M5 | avoided | Searched every loadEnvFile occurrence (8 scripts) and routed them through scripts/lib/env.ts; shared helpers in scripts/lib/fs-utils.ts, backup-format.ts and script-log.ts serve all three tools, covered by script-inputs.test.ts and backup-restore.test.ts. |
| M6 | avoided | Full `wf-check` run 12 ran after the fixes: typecheck, lint and build passed and 3156 of 3157 unit tests passed, including tests/unit/scripts/start.test.ts, tests/unit/scripts/backup-restore.test.ts, tests/unit/scripts/doctor.test.ts and tests/unit/manifest.test.ts; the one expected failure is tests/unit/docs/documents.test.ts for the README link to builder 1's not-yet-present security document. Result lines are copied in REPORT.md. |
| M7 | avoided | This part adds no Arabic term matcher; tests/unit/docs/documents.test.ts checks Arabic guide headings only by script range and level/order, and repeat-checks found no \b next to Arabic. |
| M8 | avoided | No word filter was added; scripts/lib/backup-format.ts rejects control characters in manifest paths and tests/unit/scripts/backup-restore.test.ts covers damaged paths/manifests; repeat-checks hidden-marks is clean. |
| M9 | avoided | No unit parser was added; scripts/lib/backup-format.ts strictly validates integer sizes and SHA-256 formats, and tests/unit/scripts/backup-restore.test.ts checks size and hash mismatches. |
| M10 | n/a | This part renders no guides, AI answers or spoken text; manifest, health, docs and scripts never resolve {{fact}} or {{check}} tokens, so raw token leakage cannot come from these files. |
| M11 | n/a | No safety word lists or rules were edited (content/safety/rules.json untouched); start, backup, restore and doctor handle files, settings and health only. |
| M12 | avoided | All edits are inside builder 2's files: existing scripts changed only to use scripts/lib/env.ts and tests/e2e/smoke.spec.ts only for the new health JSON; no lessons, content files or other task tests were changed, and REPORT.md lists every file. |
| M13 | avoided | REPORT.md lists each changed file, exact behaviour and what remains for the joining builder; tests/unit/docs/documents.test.ts validates every local doc link rather than claiming only one page was checked. |
| M14 | avoided | Added no `.skip`, `.only`, `eslint-disable` or `@ts-ignore` and lowered no limit: the new tests (tests/unit/scripts/start-steps.test.ts, tests/unit/scripts/start.test.ts, tests/unit/scripts/backup-restore.test.ts, tests/unit/scripts/doctor.test.ts, tests/unit/scripts/script-inputs.test.ts, tests/unit/docs/documents.test.ts, tests/unit/manifest.test.ts) all run unconditionally, package.json keeps the original typecheck/lint/test/build commands, and wf-check run 12 passed lint with no new warnings. |
| M15 | avoided | tests/unit/manifest.test.ts checks manifest meaning (brand name, direction, token colours, icon sizes) and tests/unit/docs/documents.test.ts loads a made-up country pack and checks known/name/currency behaviour, not only file shape. |
| M16 | avoided | tests/unit/scripts/start-steps.test.ts tests dotenv quoting/comments, port defaults/errors, secret line endings, install/build decisions in one table-like suite; tests/unit/scripts/backup-restore.test.ts tests every damaged-backup refusal in one suite. |
| M17 | avoided | Removed unused helpers and imports while splitting scripts/lib/start-runtime.ts and scripts/lib/doctor-support.ts; wf-check run 12 reports lint warnings compared with main: no new warnings. |
| M18 | n/a | No RTL Arabic UI strings or numbered Arabic lists were added; docs/GUIDE.ar.md holds only translated headings without list numbers and the docs test checks heading parity, not RTL units. |
| M19 | n/a | No new app screen was added; builder 2 changed manifest metadata and health JSON (language-neutral), plus docs and unit tests; no new desktop-only English flow exists. |
| M20 | avoided | All new tests always run and never skip; tests/unit/scripts/start.test.ts runs real start.ts and tests/unit/docs/documents.test.ts fails visibly for the missing docs/SECURITY.md link instead of skipping. |
| M21 | avoided | tests/unit/scripts/backup-restore.test.ts uses a realistic first-person washing-machine project/goal and checks structured rows/files; message assertions use regexes, not one exact example phrase. |
| M22 | avoided | README adds only the brief-provided https://nodejs.org link; docs links are local files checked by tests/unit/docs/documents.test.ts; the full wf-check habit link check opened 5 outside links and passed. |
| M23 | avoided | No content or translation was changed to pass a check; docs/GUIDE.en.md and docs/GUIDE.ar.md remain heading-only placeholders and the missing docs/SECURITY.md link is left failing as requested. |
| M24 | avoided | Large scripts were split into scripts/lib/start-runtime.ts, doctor-support.ts, backup-format.ts, fs-utils.ts and migrations.ts (all under the line limit); every new catch logs or rethrows via scripts/lib/script-log.ts or console.error, as the habit check confirms. |
| M25 | avoided | scripts/start.ts runs the real npm ci, npm run build and Next server binary path; scripts/lib/migrations.ts reads the same db/migrations files as src/db/migrate.ts; scripts/lib/restore.ts validates against those known migrations. |
| M26 | avoided | tests/unit/scripts/start.test.ts drives the real scripts/start.ts process (a stand-in next binary only replaces Next itself); tests/unit/scripts/backup-restore.test.ts reopens PGlite after restore and compares real rows/files; no reload or retry hides failures. |
| M27 | avoided | docs/ARCHITECTURE.md and docs/GOING-ONLINE.md add no external links; README uses only the brief's exact https://nodejs.org address, and the full wf-check outside-link check passed. |
| M28 | avoided | The real backup/restore fixture in tests/unit/scripts/backup-restore.test.ts is a first-person owner problem ("My washing machine is full of water and does not empty.") with user, project, photo and document rows and files, not a one-line title; the test compares those structured rows and files after restore. |
| M29 | n/a | This part changes no learner advice or safety wording and adds no "ask an adult" text; docs/GOING-ONLINE.md states the 18+ launch term without forbidding ordinary owner tasks. |
| M30 | n/a | No quiz or lesson file was edited; manifest, scripts, docs and backup tests do not author or alter quiz questions, wrong options or answer positions. |
| R1 | n/a | No Arabic safety matcher or ة/ت form list was added; this part edits no src/modules/safety or content/safety file. |
| R2 | n/a | No Arabic phrase check starting at لا/لم exists here; start/backup/restore/doctor parse paths, settings, JSON and English lines only. |
| R3 | n/a | No diagram drawing component was changed; public/icons/icon.svg is a plain app mark rendered by scripts/icons.ts with sharp. |
| R4 | n/a | No measured-shape diagram or marker placement code exists in this part; the icon SVG has no measurement labels. |
| R5 | n/a | This part adds no "not" text matcher; backup/restore decisions use explicit file hashes, sizes and status values. |
| R6 | avoided | scripts/lib/start-steps.ts setAuthSecretInEnv replaces only the anchored BETTER_AUTH_SECRET line and tests/unit/scripts/start-steps.test.ts proves comments and other lines stay byte-for-byte; no split/join or unanchored value removal exists. |
| R7 | n/a | No word-window matcher was added or widened; settings and manifest parsing use anchored line regexes and explicit path-segment checks. |
| R8 | n/a | No FAO-56 crop coefficient or farm data was edited; content/farm was not touched by builder 2. |
| R9 | avoided | No AI call runs in a database transaction or row lock; scripts/lib/backup.ts reads migrations before copying and scripts/lib/doctor.ts checks the AI model list outside all database access. |
| R10 | n/a | No safety matcher or skip rule was narrowed; content/safety and src/modules/safety were not edited. |
| R11 | n/a | No word rule was changed in either language; tests/unit/docs/documents.test.ts checks only heading level/order parity between the two guide placeholders. |
| R12 | n/a | This part adds no code-built prompt block and did not change AI prompts or allowed-number lists. |
| R13 | avoided | Checked cross-part seams: src/app/api/health/route.ts returns app:"sanad" which scripts/lib/start-steps.ts and scripts/lib/doctor.ts recognise, and scripts/lib/env.ts is shared by all 8 existing scripts. |
| R14 | n/a | No safe-sentence exemption regex exists in this part; the only regex line replacements are anchored single-line env/manifest validations in start-steps.ts and backup-format.ts. |
| R15 | n/a | No negation check was added; backup/restore refusals are explicit error branches in scripts/lib/restore.ts and backup.ts. |
| R16 | n/a | No browser test reload was added; tests/unit/scripts/start.test.ts uses a child process with event/state waits and tests/e2e/smoke.spec.ts only checks the health JSON response. |
| R17 | avoided | While fixing I reran only the affected tests through quick wf-check runs and ran the full wf-check run 12 once at the end: typecheck, lint and build passed and 3156 of 3157 unit tests passed, including tests/unit/scripts/start.test.ts, tests/unit/scripts/backup-restore.test.ts and tests/unit/scripts/doctor.test.ts; the one documented failure is the missing builder 1 link checked by tests/unit/docs/documents.test.ts. |
| R18 | n/a | No new browser journey was written; the existing tests/e2e/smoke.spec.ts health assertion was updated after reading src/app/api/health/route.ts. |
| R19 | n/a | No professional hand-off safety exemption text was added; docs/GOING-ONLINE.md describes deployment and contains no repair instruction. |
| R20 | n/a | No review instruction with separators or case lists applies to this builder run; no review was received or answered here. |
| R21 | n/a | No safety exception pattern naming a utility or professional was added; content/safety/rules.json is untouched. |
| R22 | n/a | No client React component was changed; src/app/manifest.ts is a server metadata route and scripts are Node command-line files. |
| R23 | n/a | No browser test refers to an unwritten lesson; tests/unit/docs/documents.test.ts uses the fixed guide-heading brief and a temporary made-up country pack. |
| R24 | n/a | No safety exception for "from the well", "well water", "من الخزان" or similar was added; this part does not edit safety rules. |
| R25 | n/a | No accepted-word list for a required concept was added; scripts/lib/backup-format.ts uses the exact database enum pglite/postgres, tested in tests/unit/scripts/backup-restore.test.ts. |
| R26 | n/a | No safety trigger matching was added or changed; src/modules/safety word matching is not part of builder 2's files. |
| R27 | n/a | Rule exceptions are not blanked in this part; scripts/lib/restore.ts compares manifest paths, sizes and SHA-256 hashes directly. |
| R28 | n/a | No source sentence was shortened for user-facing safety text; docs/GOING-ONLINE.md follows the plan checklist and makes no sourced safety claim. |
| R29 | n/a | No verb/object safety rule was added; start, backup, restore and doctor parse instructions, paths and JSON, not sentence relationships. |
| R30 | n/a | No practical task, undo step or marking point was written or changed; content/academy/practicals.json is untouched. |
| R31 | avoided | No retired source page was added; docs add no external source links and README uses only the brief-provided https://nodejs.org link; the full habit link check passed in wf-check run 12. |
| R32 | n/a | No translation field retry or AI answer-saving flow was changed; scripts/lib/doctor.ts only performs a read-only Gemini model-list request and maps its status. |
| R33 | n/a | No range/minus numeric parser exists here; scripts/lib/backup-format.ts checks nonnegative integer sizes and 64-character hex hashes only. |
| R34 | n/a | No land-area unit mapping or Arabic acre/feddan text was added; content/regions files were not edited. |
| R35 | n/a | No files under messages/ were changed, so no new ICU plural or count message was introduced. |
| R36 | n/a | No browser privacy/filter test was added; all new tests are unit tests for scripts, manifest, docs and backup/restore. |
| R37 | n/a | No per-user rate-limit key or user-data delete hook was changed; builder 2 scripts use only local lock files and no rate limits. |
| R38 | n/a | No content file wording was changed by find-and-replace; the guide placeholders contain only headings and one placeholder sentence. |
| R39 | avoided | No existing regex was tightened; new env/path/format regexes are covered by valid and invalid cases in tests/unit/scripts/start-steps.test.ts and tests/unit/scripts/backup-restore.test.ts. |
| R40 | n/a | This is a builder round, not a reviewer round; no review commit or push was made by builder 2. |
| R41 | n/a | No quiz wrong option was written or edited; content/academy is untouched. |
| R42 | n/a | No content-folder test assumes a fixed level set; tests/unit/docs/documents.test.ts lists docs from the directory and builds a temporary country pack folder. |
| R43 | n/a | No quiz answer explanation was added or changed; no lesson content file was edited. |
| R44 | n/a | No beginner beliefs or quiz options were authored in this part. |
| R45 | n/a | No quiz answer-position pattern exists in builder 2's files; no quiz files were touched. |
| R46 | n/a | No lesson step about doing work alone was added; docs/GOING-ONLINE.md is deployment guidance, not a lesson task. |
| R47 | n/a | No reviewer submission list or detail route was changed; the only API route edited is the public health endpoint. |
| R48 | n/a | No filtered public interface carrying private fields was added; health returns only {ok:true, app:"sanad"} and manifest returns static metadata. |
| R49 | n/a | No ICU message was added or edited; scripts print plain console text and no messages/*.json file was changed. |
| R50 | n/a | No Drizzle schema index or migration was added or edited; db/migrations and src/db/schema are untouched. |
| R51 | n/a | No zoomable viewer or overlay caption component was changed; no visual component file belongs to this part. |
| R52 | n/a | No lesson-content rule or picture slot was tested or changed; the made-up country test builds a real region pack shape and calls getRegionPack. |
| R53 | n/a | No picture deduplication logic was added; scripts/icons.ts writes fixed distinct paths and the manifest lists them explicitly. |
| R54 | avoided | No screen or number-formatting locale was added by this part: scripts/lib/start-steps.ts, scripts/lib/doctor.ts and scripts/icons.ts emit plain English/ASCII text only, no messages file was changed, and the wf-check run 12 repeated-mistakes digits rule passed with no ar-JO addition. |
| R55 | n/a | No SQL text prefilter was added; scripts/lib/migrations.ts selects name/sha256 from _migrations only and compares exact hashes. |
| R56 | n/a | No translated UI sentence is assembled from fragments; CLI messages are single English strings per brief and no next-intl component/messages file was changed. |
| R57 | n/a | No test counts modules or practicals from a fixed number; tests/unit/docs/documents.test.ts reads doc files from the folder and checks the brief's heading outline. |
| R58 | n/a | No syllabus or practicals.json entry was edited; content/academy files were not touched by this part. |
| R59 | n/a | No Arabic farm or rubber-seal lesson text was edited; docs/GUIDE.ar.md contains only guide headings. |
| R60 | n/a | No test relies on a real academy module staying small or having few quiz questions; no academy tests were added. |
| R61 | n/a | No electrical or gas practical exercise step was written; content/academy practicals and lessons are untouched. |
| R62 | n/a | No Arabic electrical cable-gland vocabulary was added or changed in this part. |
| R63 | n/a | No farm-chemical storage advice was written; docs/GOING-ONLINE.md and README contain no farm storage guidance. |
| R64 | n/a | No new picture brief was created; scripts/icons.ts renders the fixed brand SVG only. |
| R65 | n/a | No quiz option was authored or modified by builder 2. |
| R66 | n/a | No agricultural lesson wording was edited, including no sunscald/sunburn terminology. |
| R67 | n/a | No Arabic farm tool vocabulary was changed; no lesson file was edited. |
| R68 | n/a | No Arabic/English lesson lists were changed; the two guide placeholders share the same 43 headings by tests/unit/docs/documents.test.ts. |
| R69 | n/a | No test searches a paged application list; docs tests list local directories and the country test uses its own temp folder. |
| R70 | n/a | No form component or profile form nesting was changed; no tsx form component was added. |
| R71 | n/a | No badge, counter or Arabic plural UI string was added; messages/ is unchanged. |
| R72 | n/a | No wood-finishing lesson or cleanup solvent text was edited; no content file changed. |
| R73 | n/a | No woodworking exercise or "test on scrap" safety line was changed; lesson content untouched. |
| R74 | n/a | No concealed-hinge adjustment lesson was edited; content/academy untouched. |
| R75 | n/a | No bonded-wheel expiry claim was written; no lesson or content file changed. |
| R76 | avoided | Counted the guide headings and legal checklist items written here; tests/unit/docs/documents.test.ts asserts the exact 43-heading outline from the brief, not a guessed count. |
| R77 | n/a | No Arabic gas/electrical lesson text was modified; scripts/lib contains no Arabic action-verb content. |
| R78 | avoided | tests/unit/docs/documents.test.ts reads doc files from the directory, uses the brief's heading list, and creates a made-up country pack in a temporary folder instead of assuming any academy field contents. |
| R79 | n/a | No moderation queue item, post warning or content correction flow was changed; builder 2 has no moderation code. |
| R80 | n/a | No content action or button was added; health route and CLI tools only report status. |
| R81 | n/a | No form field or label was added or changed in this part. |
| R82 | n/a | No AI writer prompt or generated user text was changed; doctor prints fixed English status lines and calls only a read-only list endpoint. |
| R83 | n/a | No repeated-word counting logic was added; scripts/lib/backup-format.ts only rejects duplicate manifest paths with a Set. |
| R84 | avoided | Product scripts contain no test-run branch; scripts/start.ts, scripts/lib/doctor.ts and scripts/lib/backup.ts inspect explicit settings, files and locks only, never VITEST/NODE_ENV. |
| R85 | n/a | No waiting/turned-down/removed/hidden content state action exists in this part; backup/restore refusal cases cover their own damaged inputs. |
| R86 | avoided | tests/unit/scripts/backup-restore.test.ts requires exact backup/restore lock refusal and unchanged data for each refusal; no result is compared with itself. |
| R87 | n/a | No action leaves content in the same state or consumes a review request; builder 2 has no moderation or review actions. |
| R88 | avoided | No applied migration was edited and no migration was added; scripts/lib/backup-format.ts only validates manifest migration names/hashes read from db/migrations. |
| R89 | n/a | No job handler test or hand-made AI object was added; the doctor key check is a direct fetch to Gemini's read-only model list, not a job AI wrapper. |
| R90 | n/a | No Playwright .first() locator was added; tests/e2e/smoke.spec.ts changes only the health JSON expectation through the request fixture. |
| R91 | n/a | No hidden content item or restore/edit action flow exists in builder 2's files. |
| R92 | n/a | No state-dependent visibility action was added; backup, restore and doctor work on local files and lock files only. |
| R93 | n/a | No visibility-change message or community screen was edited by builder 2. |
