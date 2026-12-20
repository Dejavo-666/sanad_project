# Audit of merged tasks (18 December 2026)

A read-only list. Nothing here has been fixed: the owner chooses what to fix later.

What was checked, for the 29 merged tasks (01-20, 29, 30, 32, 59-63, 65):

1. **The six habit rules** (MISTAKES-TO-AVOID items M21-M26), with the new automatic habit checks (`scripts/habit-checks.mjs`) run on main's product with no baseline, then mapped to the task that made each file (by module folder; approximate where several tasks changed a file).
2. **Brief against review findings:** every "Required changes" item (158) and every reviewer fix (56) in the 78 reviews of these tasks, compared with the task's BRIEF.md. A failure counts as brief-caused when the brief had a wrong example, pointed to a file the worker cannot see, was unclear, or left out a screen, gate or case that the review then required.

## Totals

- **Large files (M24):** 97 files over the limit (code in src and scripts 400 lines, tests 600). The worst: `assistant/service.ts` 4,448 lines (17), `records/service.ts` 3,368 (18), `farm/design.ts` 3,297 (19), `lesson-editor/service.ts` 2,772 (63), `visuals/service.ts` 2,765 (16), `guides/service.ts` 2,502 (14), `guides/checks.ts` 2,202 (14), `scripts/evaluate.ts` 2,041 (20).
- **Silent error handlers (M24):** 125 catch blocks or `.catch(...)` that do nothing with the error. Many have a sensible comment ("storage may be missing in private mode"); the worst are page sections that turn a failed data load into an empty section with no log (`.catch(() => null)` in projects sections, 07, and the guide's FinishPanel, 15).
- **Reloads and fixed waits in browser tests (M26):** 12 (4 reloads, 8 fixed waits). Some reloads are on purpose (checking that a setting survives a reload, 61; the brief's "reload during the wait", 08); these need a `wf-ok:` reason, not removal.
- **Outside links (M22):** 8 in the product, checked from GitHub. **5 do not open, and 4 of them are emergency-number links in the safety box** (`content/safety/emergency.json`, task 13): Jordan `https://www.cdd.gov.jo/` (no answer, and a home page), EU 112 and UK ("404, page not found" to the checker) and Canada 911 (404 in one run, no answer in the next). The Bosch address shown as a hint in a form (`messages/*/documents.json`, task 11) is made up and also gives 404. FAO-56, the Wavin PDF and the US FCC page open. A site can refuse an automatic checker, so open each failing link by hand before changing it.
- **Real-looking examples, flexible matching (M21):** the five example scenarios of task 20 now pass (long descriptions, several wordings per required word). No other merged task has example data of this kind; reviews found this habit only in 20 and in the quiz option lengths of 30 and 32.
- **Content bent to pass a check (M23):** none found in the merged product. The reviews of 13 and 14 show repeated near misses: exceptions added to a word list to silence a false alarm also hid real hazards (13 rounds 4-6). The word-list fix merged today addresses the false alarms.
- **App's own path (M25):** one case in the reviews: 15 round 1, the guide section ran its own `assessRisk(project.id, null, null)` instead of using the safety section's result, and progress guessed the argument order. Both were fixed in review.
- **Failures traced to the brief:** 53 of the 214 review findings (about 1 in 4) trace at least partly to the brief; 12 clearly. They cluster in the word-rule tasks (08, 13, 14, 17, 20) and the lesson quizzes (30, 32).

## Brief-caused failures

| Task | Review findings | What in the brief caused it | Kind | Suggested fix (for briefs) |
|---|---|---|---|---|
| 08 | 7 (r1 #4, r2 #1-4, r3 #1-2): temperatures and ranges missed ("١٨٠ درجة", "180°", "between 20 and 25 Nm", "و٢٥") | The unit list gave temperature only as "(°C, °F)", no Arabic phrasing, no range forms | Missing examples (clear) | Every word or number rule lists 5-10 real sentences per language that must match and 3-5 that must not, including ranges and attached Arabic letters |
| 30, 32 | 4 (30 r3 #2 and #4, 32 r2 #1, 32 reviewer fix 9): the right answer became the shortest option | The brief said only "must not be the longest" | Unclear wording (clear) | Say "neither the longest nor the shortest in most questions; options within about 20% of each other's length" |
| 59 | 1 (r2 #1): `DiagramSpec` lacked task 16's fields | It asked for "the six types of task 16's brief, step 3", a file the worker never sees | Missing file (clear) | Copy the needed part of another brief into the brief; never point to another task's brief |
| 13 | 19 across rounds 1-6: hazard wordings missed, then exceptions that hid real hazards | Rule categories without sample sentences; no rule on how exceptions may work | Unclear, missing examples (partly) | Per rule: example sentences in both languages, and "an exception may never hide the rule's own trigger word" |
| 14 | 13 across rounds 1-3: isolation versus hands-on steps, negation, Arabic verbs | "A step that isolates energy or water" was not defined | Unclear wording (partly) | Define isolation and hands-on with example steps in both languages, including negation and "cut the supply" forms |
| 17 | 3 (r1 #1-3): false emergency alarms (water leak, protective wording, general warnings) | Trigger words given with no false-alarm examples | Missing examples (partly) | Add "must not trigger" sentences next to each trigger list |
| 20 | 3 (r1 #1-2, r2 #1): professional-only judged on the whole answer, negation reaching too far | One example, no rule for clause-level judging | Unclear wording (partly) | State that each clause is judged alone and where a negation stops |
| 01 | 1 (r1 #1): 1.6 and 1.8 line heights not applied | The plan set them; the brief's step 6 listed sizes but not Tailwind's per-size line heights | Missing detail (partly) | When the plan sets a value, the brief names where it must be set |
| 04 | 1 (r1 #2): raw email stored in the rate-limit key | "10 per 10 minutes for each email" without saying how to store the key | Missing detail (partly) | Say "key by a hash of the email, never the email itself" |
| 08 | 1 (r1 #2): the "reload during the wait" browser step was a race | The brief required that step without saying how to hold the waiting state | Missing gate (partly) | When a brief asks for a browser step, name the screen state and how the test reaches it |

Not brief-caused (the brief was clear and the worker missed it), for example: 07's subcategory chips (the brief said "plain labels, not links"), 19's guide writer not seeing the farm design (the brief said the guide engine receives it), 03's Suspense timing, and most browser-test locator failures (04, 05, 07, 13), which come from not reading every screen and gate the test passes.

## By task

Large files and silent handlers are counted in files the task made. "Fix" is a suggestion only.

| Task | Habit findings | Review findings (M21-M26 and related) | Suggested fix |
|---|---|---|---|
| 01 foundation | none | Browser tests: "Try again" never tested after a real fault (r2) | None needed now |
| 02 database | 6 silent catches (`db/client.ts`, `db/migrate.ts`) | none | Log each, or add a `wf-ok:` reason |
| 03 design shell | 1 large file (`design-showcase.tsx`, 753) | Suspense timing made a browser test flaky (r1) | Split the showcase by component group |
| 04 accounts | 3 large files (`ProfileView.tsx` 712, `account-lifecycle.test.ts` 696, `OnboardingWizard.tsx` 412); 7 silent catches (ProfileView x3, SignInForm, server/http) | Browser test matched Next's hidden route announcer (r1) | Split ProfileView by section; show or log the 3 swallowed profile errors |
| 05 uploads | 5 large files (`uploads/service.ts` 1,004, `UploadButton.tsx` 740, `http.ts` 583, `PhotoViewer.tsx` 534); 9 silent catches (http x3, service x2, storage x2) | Browser test matched a closed dialog's hidden title (r2) | Split service (checks, storage, thumbnails); log failed file deletions |
| 06 AI core | 5 large files (`gemini.ts` 919, `scripted.ts` 826, `jobs.ts` 695); 1 silent catch | none | Split gemini.ts (requests, parsing, errors) |
| 07 projects home | 3 large files (`projects/service.ts` 796, `NewProjectForm.tsx` 522); 13 silent catches (AssistantSection x5, RecordSection x3, project page) | Delete text promised removing photos that stayed (r2, fixed) | Sections should show "could not load" instead of an empty section, and log the error |
| 08 AI expert | 7 large files (`expert/service.ts` 1,884, `claims/scan.ts` 1,252, `claims/units.ts` 1,032); 12 silent catches (VoiceButton x5, expert service x4); 1 reload (`expert.spec.ts`) | Reload race in the browser test (r1); temperature rule (brief) | Split expert service; the reload is the brief's own step: add a `wf-ok:` reason |
| 09 academy basics | 6 large files (`academy/service.ts` 1,423, `types.ts` 608, `loader.ts` 605); 2 silent catches; 1 reload (`academy.spec.ts`) | none | Split service by job (progress, quiz, listing); check whether the reload hides a screen that should update itself |
| 10 identification | 3 large files (`normalize.ts` 1,584, `IdentificationWorkspace.tsx` 1,336, `service.ts` 1,310) | none | Split normalize.ts (units, labels, masking) |
| 11 documents | 7 large files (`documents/service.ts` 1,640, `fetcher.ts` 1,089, `service-search.test.ts` 910); 10 silent catches (service x5, search x2) | Made-up Bosch address used as a form hint | Use `https://example.com/manual.pdf` as the hint; log failed deletions and searches |
| 12 manual search | 4 large files (`manual-search/types.ts` 914, `service.ts` 894); 4 silent catches | Wait raised to 30 s in the browser test (r4) | Move the query rules out of types.ts |
| 13 safety claims | 5 large files (`claims/facts.ts` 1,293, `safety/service.ts` 1,084); 1 silent catch (`StopButton.tsx`) | 4 of 5 emergency-number links do not open (Jordan, EU, UK, Canada); exceptions that hid hazards (r4-r6) | Replace each with the official page, checked, or drop the link and keep the number; show a Stop failure to the user |
| 14 guide engine | 6 large files (`guides/service.ts` 2,502, `checks.ts` 2,202, two tests over 600); 3 silent catches | none beyond the brief | Split checks.ts by check |
| 15 workspace | 5 large files (`StepWorkspace.tsx` 1,737, `progress.ts` 1,191, guide page 902); 23 silent catches (FinishPanel x5, StepWorkspace x4, StepAssistant x4, 2 in its senior tests) | Own risk call instead of the safety section's (r1, fixed); changed another task's lessons and test (r1, fixed) | Split StepWorkspace; FinishPanel's five `.catch(() => null)` hide failed loads |
| 16 visuals | 4 large files (`visuals/service.ts` 2,765, `layout.ts` 1,673, `types.ts` 985); 4 silent catches | none | Split service and layout by diagram type |
| 17 live assistant | 6 large files (`assistant/service.ts` 4,448, `context.ts` 1,244, `rules.test.ts` 1,064); 6 silent catches (context x4); 1 fixed wait | none beyond the brief | The largest file in the product: split rules, context and replies |
| 18 records | 7 large files (`records/service.ts` 3,368, `similar.ts` 1,396, `RecordClient.tsx` 1,074, `service.test.ts` 723); 13 silent catches (service x11); 1 fixed wait | none | Split service; 11 swallowed errors in one file is the most of any module |
| 19 irrigation | 8 large files (`farm/design.ts` 3,297, `FarmPlanner.tsx` 1,345, `hydraulics/units.ts` 457); 1 fixed wait (`farm.spec.ts`) | Crop values did not match FAO-56 (r1, fixed) | Split design.ts by calculation |
| 20 five industries | 2 large files (`scripts/evaluate.ts` 2,041, `examples/service.ts` 1,048); 2 silent catches; 1 fixed wait (`journeys.spec.ts`) | Where M21-M26 came from; fixed before merge | Split evaluate.ts |
| 29 fix library | 4 large files (`fixes/capture.ts` 1,396, `FixView.tsx` 752); 8 silent catches (capture x5); 1 fixed wait | none | Split capture.ts |
| 30, 32 lessons | none | Right answer the shortest option (brief) | Brief wording, above |
| 59 lesson kit | 1 large file (`content-checks.ts` 927) | DiagramSpec (brief) | Split checks by kind |
| 60, 62, 65 | none | none | none |
| 61 font choice | 2 reloads (`font-choice.spec.ts`) | Reload checks that the choice survives: on purpose | Add a `wf-ok:` reason to each |
| 63 lesson editor | 5 large files (`lesson-editor/service.ts` 2,772, `LessonEditor.tsx` 1,106, `BlockEditor.tsx` 941); 3 fixed waits and 1 empty catch (`lesson-editor.spec.ts`) | none | Replace the three fixed waits with waits for the saved state |

## What this means for new tasks

- New and changed files are held to these rules by the habit checks from now on; files already over the limit may grow by up to 100 lines (past 20 the reviewer asks why the file was not split). Nothing above blocks a running or future task.
- The brief causes are the cheapest to fix: they need a few lines in each unbuilt brief (example sentences for word rules, "neither longest nor shortest", copied parts instead of references to other briefs).

## Link check

Every outside link in main's product, checked from GitHub on 18 December 2026 (`curl`, following redirects):

| Link | File (task) | Result |
|---|---|---|
| https://www.cdd.gov.jo/ | content/safety/emergency.json (13) | No answer; also a home page |
| https://commission.europa.eu/strategic-planning/112-emergency-number_en | content/safety/emergency.json (13) | 404 |
| https://www.gov.uk/emergency-numbers | content/safety/emergency.json (13) | 404 |
| https://www.canada.ca/en/innovation-science-economic-development/services/emergency-9-1-1.html | content/safety/emergency.json (13) | 404, then no answer |
| https://www.fcc.gov/consumers/guides/911-guide | content/safety/emergency.json (13) | Opens |
| https://www.bosch-home.com/manual.pdf | messages/*/documents.json (11), a form hint | 404 (made up) |
| https://www.fao.org/4/x0490e/x0490e00.htm | content/examples/scenarios.json (20) | Opens |
| https://mediahub.wavin.com/m/367f4fa673383eb/original/Installation-manual-Ekoplastik-PPR-system.pdf | content/examples/scenarios.json (20) | Opens |

Suggested fix: a small task for 13 that finds each country's official emergency-number page (opened and checked, never a home page) or drops the link and keeps the number; for 11, change the hint to `https://example.com/manual.pdf`. Until then these links stay in HABITS-BASELINE.txt, so they do not fail other tasks.
