# Mistakes check

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/lesson-pictures-import.spec.ts uses role and test-id locators scoped to cards and dialogs, waits for job state with expect.poll, and has no waitForTimeout; its two test.setTimeout lines carry wf-ok reasons; wf-check run 3 passed habit checks. |
| M2 | avoided | src/modules/academy/picture-import.ts guards inserts with onConflictDoNothing on the file_sha256 primary key, deletes a losing upload through deleteUpload and serializes imports; tests/unit/academy/picture-import.test.ts checks two imports at once make one upload per file. |
| M3 | avoided | wf-check run 3 passed typecheck over src, scripts and tests, including tests/unit/academy/picture-import.test.ts and tests/unit/academy/pictures.test.ts. |
| M4 | avoided | messages/en/lessonEditor.json and messages/ar/lessonEditor.json hold every new visible string with matching keys and placeholders; src/modules/lesson-editor/components/PicturesImportPanel.tsx uses t and dir=auto for file lines. |
| M5 | avoided | Shared helpers in src/modules/academy/pictures.ts (briefHash, applyLessonPictures, pictureSafety, picturesRoot) are used by src/modules/academy/loader.ts, src/modules/academy/picture-import.ts and both academy scripts, so one rule change reaches every place. |
| M6 | avoided | wf-check run 3 passed every step it runs (habit checks, typecheck, lint, unit tests, build); browser tests are not an e2e step in this environment's wf-check and are listed under Checks not run in REPORT.md. |
| M7 | avoided | src/modules/academy/pictures.ts normalizes NFKC, invisible marks, harakat, alef, taa marbuta and yaa forms, and matches Arabic prefixes plus pronoun, dual and plural suffixes; tests/unit/academy/pictures.test.ts covers forms and lookalikes. |
| M8 | avoided | normalizeToken in src/modules/academy/pictures.ts strips zero-width and bidi marks, harakat and tatweel after NFKC before matching; the hazard matcher makes no digit assumptions. |
| M9 | avoided | src/modules/academy/pictures.ts compares exact picture width, height and byte limits and metadata fields, so numeric values are not matched as substrings or range text. |
| M10 | n/a | This task adds no guide fact token rendering; lesson picture alt and caption strings are plain existing lesson text passed through src/modules/academy/lesson-picture-viewer.ts, not guide token fields. |
| M11 | avoided | The English and Arabic hazard lists in src/modules/academy/pictures.ts match whole concept words with fixed prefixes and suffixes; tests/unit/academy/pictures.test.ts checks danger examples, safe advice and lookalikes in both languages. |
| M12 | avoided | No lesson file or other task test was changed; extra integration files src/modules/academy/jobs.ts, src/db/schema/index.ts and src/modules/lesson-editor/components/PicturesImportPanel.tsx are listed with reasons in REPORT.md. |
| M13 | avoided | REPORT.md names every created and changed product file and explains the shared helper places; implementation is in src/modules/academy/pictures.ts, src/modules/academy/picture-import.ts and src/modules/academy/loader.ts. |
| M14 | avoided | No threshold or check was weakened; the only skip is the brief-required desktop-only button journey in tests/e2e/lesson-pictures-import.spec.ts, with no ts-ignore and no new eslint-disable; wf-check run 3 passed. |
| M15 | avoided | tests/unit/academy/pictures.test.ts asserts meaning such as filled upload ids and credits, stale brief rejection, hazard classification and queue ordering; tests/e2e/lesson-pictures-import.spec.ts checks visible credit, zoom state, close and focus. |
| M16 | avoided | tests/unit/academy/pictures.test.ts uses table loops for every manifest error case and loops over Arabic pronoun suffixes and prefixes plus English plurals, not one example per rule. |
| M17 | avoided | wf-check run 3 passed lint with no new warnings and unused imports were removed in src/modules/academy/components/LessonPicture.tsx and src/modules/lesson-editor/components/PicturesWantedClient.tsx. |
| M18 | avoided | src/modules/lesson-editor/components/PicturesImportPanel.tsx formats counts with Intl.NumberFormat for ar-JO or en-US and messages/ar/lessonEditor.json uses ICU plural branches; new Arabic text has no Latin units. |
| M19 | avoided | tests/e2e/lesson-pictures-import.spec.ts visits /ar/admin/lesson-pictures in every project and runs both English and Arabic learner viewer flows on phone, tablet and desktop. |
| M20 | avoided | tests/e2e/lesson-pictures-import.spec.ts has only the intentional desktop-only test.skip from the brief with a reason; it does not skip when a tool is missing and sharp failures fail the test. |
| M21 | avoided | tests/unit/academy/pictures.test.ts uses realistic lesson briefs and checks several hazard wordings and safe sentences, while src/modules/academy/pictures.ts accepts word-form lists rather than one exact phrase. |
| M22 | avoided | content/academy/pictures/README.md points only to the local .agents/REMOTE-AGENT.md and adds no outside URL; wf-check run 3 outside-link check passed with no new links. |
| M23 | avoided | No lesson text or translation was edited to satisfy checks; src/modules/academy/pictures.ts validates brief hashes against the real English brief and reports mismatches as stale. |
| M24 | avoided | Large logic was split into src/modules/academy/pictures.ts, src/modules/academy/picture-import.ts and src/modules/lesson-editor/components/PicturesImportPanel.tsx; catches log with logEvent or console.error or record a failed entry; habit checks passed. |
| M25 | avoided | src/modules/academy/picture-import.ts saves through saveGeneratedImage and deletes through deleteUpload, the route uses apiRoute and the registered job; LessonPicture.tsx reuses PhotoViewer without copying or changing it. |
| M26 | avoided | tests/e2e/lesson-pictures-import.spec.ts waits on job state with expect.poll and UI state with role and test-id locators, with no reload, waitForTimeout or retry workaround. |
| M27 | avoided | No external source links were added; content/academy/pictures/README.md uses only a local repository path and no company home page or search URL appears in new content. |
| M28 | avoided | tests/unit/academy/pictures.test.ts and tests/e2e/lesson-pictures-import.spec.ts use realistic lesson briefs such as wheel chocks, coolant tanks and diagnostic pictures, not one-line titles. |
| M29 | avoided | New user-facing text in messages/en/lessonEditor.json and messages/ar/lessonEditor.json treats the administrator and learner as adults, with no ask-an-adult wording or needless restrictions. |
| R1 | avoided | src/modules/academy/pictures.ts arabicCoreMatches adds stem-plus-taa forms and AR_SUFFIXES lists every pronoun (ك ه ها هما هم هن كم كما كن نا ني ي); tests/unit/academy/pictures.test.ts loops over all those suffixes. |
| R2 | avoided | Arabic prefix stripping in src/modules/academy/pictures.ts tries attached ال و ف ب ل ك before matching; tests/unit/academy/pictures.test.ts checks بالرافعة and والرافعة as well as plain forms. |
| R3 | avoided | Contact-sheet captions in scripts/academy/picture-sheets.ts are drawn in caption strips below each tile rather than over images, and SVG text lines are wrapped to three lines; no lesson diagrams are added. |
| R4 | n/a | This task creates no measured-shape diagram or side marker; contact sheets only place whole pictures in tiles with captions underneath. |
| R5 | n/a | No fault-symptom negation matcher is added in this task; pictureSafety only classifies hazard concept words in a brief, so negated fault text is never deleted. |
| R6 | avoided | src/modules/academy/pictures.ts never removes text with split literal or unanchored regex; briefHash only collapses whitespace and tokenization splits on non-letter boundaries. |
| R7 | avoided | The hazard matcher uses whole-token lookup without a widened word window; tests/unit/academy/pictures.test.ts includes safe sentences such as gasoline cans and Arabic workshop text that must stay normal. |
| R8 | n/a | This task adds no crop coefficient data or FAO-56 table values; scripts/academy/picture-queue.ts reads existing lesson briefs only. |
| R9 | avoided | src/modules/academy/picture-import.ts performs local image checks, upload saving and database writes with no AI call inside or around the loader transaction. |
| R10 | avoided | src/modules/academy/pictures.ts has no skip rule that removes hazard words; every token is tested directly, and tests/unit/academy/pictures.test.ts keeps positive hazard and negative safe cases in both languages. |
| R11 | avoided | pictureSafety uses symmetrical English and Arabic word lists and the same token normalization in src/modules/academy/pictures.ts; tests/unit/academy/pictures.test.ts verifies danger words in both languages. |
| R12 | n/a | This task builds no AI prompt block or claim-checked guide text; all picture validation is local code and no model prompt was added. |
| R13 | avoided | Loader, importer and scripts all call picturesRoot and readPictureManifests from src/modules/academy/pictures.ts, and loader.ts merges upload ids using the same manifest entry format as picture-import.ts. |
| R14 | n/a | This task adds no exempt-this-safe-sentence regex; hazard matching in src/modules/academy/pictures.ts checks each token individually with no clause exemption pass. |
| R15 | n/a | The new code has no negation look-back rule; pictureSafety only matches fixed hazard words and does not parse advice clauses. |
| R16 | avoided | tests/e2e/lesson-pictures-import.spec.ts never calls page.reload; it asserts summary text, updated server-rendered counts and focus after closing the viewer through the real UI state. |
| R17 | avoided | After wf-check run 1 failed on three habit findings, only those lines were fixed and wf-check run 3 passed the full run; tests/e2e/lesson-pictures-import.spec.ts was not treated as a partial pass because it was not run separately. |
| R18 | avoided | Before writing tests/e2e/lesson-pictures-import.spec.ts the code of src/modules/academy/components/LessonPicture.tsx, src/modules/uploads/components/PhotoViewer.tsx, page.tsx and the import route was read; the test seeds an admin and follows the real routes. |
| R19 | n/a | This task has no professional-handoff exemption rule; no safety advice clause splitting or exemption list was added. |
| R20 | n/a | No review instruction was received for this round, so no review separator or case list was left out; only wf-check and the brief were followed. |
| R21 | n/a | No exception pattern naming a professional or utility person exists in this task; the hazard matcher has no exception allowlist. |
| R22 | avoided | src/modules/lesson-editor/components/PicturesWantedClient.tsx has no server-data React key; PicturesImportPanel.tsx keeps its local summary state across router.refresh so the panel does not remount or close. |
| R23 | avoided | tests/e2e/lesson-pictures-import.spec.ts uses the written starter lesson auto-fluid-level-checks and asserts its picture slots, avoiding any not-written-yet assumption. |
| R24 | n/a | This task adds no safety-rule exception for wells, tanks or lifting; the Arabic and English hazard lists in src/modules/academy/pictures.ts have no exempt wording path. |
| R25 | avoided | src/modules/academy/pictures.ts lists singular and plural English forms and Arabic sound and broken forms plus suffix matching; tests/unit/academy/pictures.test.ts checks plural words and attached forms in both languages. |
| R26 | avoided | src/modules/academy/pictures.ts matches whole tokens with only fixed prefix and suffix sets, and tests/unit/academy/pictures.test.ts proves gasoline, cartridge, أساسيات and كبير do not fire while plural and pronoun forms do. |
| R27 | n/a | Rule exceptions are not used to blank text in this task; pictureSafety tests each token without removing phrases, so a failure word cannot be hidden by an exception. |
| R28 | avoided | New user-facing wording in messages/en/lessonEditor.json, messages/ar/lessonEditor.json and content/academy/pictures/README.md keeps the agent making pictures and the administrator importing them distinct and was written from the brief. |
| R29 | n/a | This task adds no verb-object safety rule; pictureSafety matches hazard nouns in briefs rather than scanning verb arguments. |
| R30 | n/a | No practical task or photo marking point was added; scripts/academy/import-pictures.ts only imports committed pictures. |
| R31 | avoided | content/academy/pictures/README.md adds no external source page and wf-check run 3 checked the existing links; no retired source is cited for a new fact. |
| R32 | n/a | This task makes no AI translation or model call, so a failed AI call cannot be saved as a translation. |
| R33 | n/a | New code performs no numeric range parsing; src/modules/academy/pictures.ts compares exact image metadata values only. |
| R34 | n/a | This task touches no acre or feddan land-area conversion; its only units are image pixels and kilobytes. |
| R35 | avoided | messages/ar/lessonEditor.json defines Arabic plural branches =1, =2, few, many and other for ready, summaryKept and summaryStale; tests/unit/messages.test.ts checks matching keys and placeholders. |
| R36 | n/a | No browser privacy filter check is added by this task; the e2e flow checks import and picture display rather than filtered visibility. |
| R37 | n/a | No per-user rate-limit key was introduced; the import route is admin-only and relies on role checks without a new rate-limit bucket. |
| R38 | avoided | No content find-and-replace was performed; content/academy/pictures/README.md and the new message strings were written directly and reread in both languages. |
| R39 | avoided | The new safety matcher was not narrowed from an older version, and tests/unit/academy/pictures.test.ts covers plural, prefix, pronoun and previously safe examples together in one table. |
| R40 | n/a | No reviewer requested changes or pushed a commit in this worker round; the only check failure was fixed directly here before handoff. |
