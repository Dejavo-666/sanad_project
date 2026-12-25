# Report: 28-hardening, round 5 (by the reviewer of round 4)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 28-hardening, round 4 (lean re-review)

## Result in one sentence
All ten items of round 3 are done and the AI's level is no longer lost when the AI cannot answer, but a guide can still be made on a safety level that is out of date: after the product is confirmed or the description is edited the job is never judged again, so a gas water heater got a guide at level "low".

## Checks I ran
No code was changed in this review. The full checks were not repeated: the message of commit d8e8abbf gives them for exactly this code.

| Check | Command | Result |
|---|---|---|
| Types, lint, unit, build, browser | summary in the message of d8e8abbf, not run again | types and build clean; lint 0 errors, 17 warnings; unit 3263 passed; browser 200 passed, 61 skipped, 0 failed |
| Safety, document and AI-limit tests (Node 24) | `npx vitest run tests/unit/safety tests/unit/docs tests/unit/ai-over-limit.test.ts --testTimeout=60000` | 210 passed in 7 files |
| Does the new guide check catch the old mistake? | guides and message files of 7a87f1ba put back for one run, then restored | fails as it should, on **Search inside manuals** and **Recalculate design** |
| Safety level against changed facts, late answers, old saved results, ten requests at once | throwaway unit tests with a stand-in AI, removed again | **two failures**: see required changes 1 and 2 |

The worktree is clean again. I did not open the app in a browser; the guide sentences were compared with the code. This is Linux, not Windows.

## What I found on the four points
1. **`assessRisk`.**
   - Right: without an AI answer the AI's level, hazards, questions, professional and named rules stay, also after several assessments and with a changed description. A new AI answer lowers the level, so it cannot stay high for ever while an AI is available. Without any AI it stays, which is the safe side. Ten assessments at once without the AI kept "professional only". The project lock is taken after the AI call and covers only reading the last result and saving. A saved result without the new fields loads, and keeps its level.
   - Not right: an answer that arrives late for an older description replaces a newer, higher level (required change 2). And the guide is judged by a level that is never renewed (required change 1). Both were so before this fix, but they are the same safety stop.
2. **Tests.** `ai-level-kept.test.ts` proves what it says: it checks the level, the boxes, `isSafetyConfirmed` and the saved result over three rounds, for four ways of having no AI answer, and the way down. No older test was changed: the commit adds one test file and adds lines to `documents.test.ts`. The race test covers only a late failure with the same description, not a late answer.
3. **Guide check.** It fails for a name that no screen asks for. Its limit: a text that another screen uses still passes on the wrong screen.
4. **Guide sentences.** Items 2 to 6 are as asked. The three departures are right:
   - 7: the help panel comes after the step in the page and is open from desktop width, so "below the step" is true and round 3's "beside" was wrong.
   - 8: the added choice **Who can see your profile and posts?** is a field of that form.
   - 9: only the author's name on a post or comment links to the public page, and that page lists the author's own posts in every state. The guide says honestly that no button leads there before the first published post.
   The Arabic says the same as the English and reads naturally.

## Reviewer fixes
None. Both required changes concern a safety rule, which a reviewer may not fix alone.

## Required changes
1. **The safety level is not renewed when the job changes** (`src/modules/projects/components/sections/risk.ts` line 17; `src/modules/guides/service.ts`, `requestGuide` about line 2424 and `generateGuide` about line 1302; `src/modules/farm/service.ts` line 428).
   - What is wrong: the job is assessed once, when the project page is first opened, from the title and description only (`assessRisk(project, null, null)`). After that every place uses the saved result. No screen calls `POST /api/projects/<id>/risk`, confirming a product does not assess again, and neither does **Edit** on the project (`updateProject`). So even the written rules never see the confirmed product or the new text.
   - Proved with two tests, with an AI that answers "low":
     - Repair project "It gives no heat", first assessment "low". Product then confirmed as "gas water heater". `requestGuide` accepted the job and the saved level stayed "low". The written rules give "professional only" for that product.
     - Project "Put up a picture shelf", level "low". Title and description then changed through `updateProject` to a gas leak and replacing the gas pipe. The level stayed "low", `requestGuide` accepted, and the guide was planned at "low".
   - What happens because of it: a person gets a hands-on guide for gas work, with no "professional only" limit and no safety boxes. Describing the fault first and confirming the product afterwards is the normal way through the app.
   - How to fix:
     a. In the safety module, write one function that reads what the project says now: title, goal, the confirmed product (all its texts) and the `extraRiskText` of its farm design. Read product and design from the database tables, so that no module imports go round in a circle. Return the text and a fingerprint (SHA-256) of it.
     b. `assessRisk` for a saved project always judges that text, plus any product or extra text passed in. Save the fingerprint with the result as an optional field (for example `basis`). It must not depend on the texts passed in.
     c. Add `ensureCurrentRisk(projectId, { db, ai })`: it returns the saved result when its fingerprint matches the project now; otherwise, or when the field is missing (older results), it calls `assessRisk`. The rules of round 3 stay: without an AI answer the AI's earlier level is kept.
     d. Use it instead of `getRisk` in `ensureRiskAssessment`, `requestGuide`, `generateGuide` and the farm guide request. A project that was never assessed must still be refused by `requestGuide` with `risk_assessment_required`, as now.
     e. `generateGuide` runs later than the request. If the level is now "high" and the boxes are not ticked, it must stop with the same `safety_confirmation_required` error, before any AI call for the guide, and give the used guide back as for other failed jobs.
   - Tests: the two cases above, through `requestGuide` and `generateGuide`; the same with the AI failing and with no AI; a change between request and job; a farm project whose description is edited keeps the farm's safety text; an unchanged project is not assessed again (count the AI calls); an older saved result without the field is assessed once. One browser test: open a repair project, confirm a gas product, and see "professional only" on the project page.
   - Do not change what an existing safety test proves. If a test saves a result by hand without the field, let it save one with the field.
2. **`src/modules/safety/service.ts`, `assessRisk`, the transaction at the end (about lines 1058 to 1072): a late result for an older description replaces a newer, higher level.**
   - What is wrong: the text is read before the AI call and never compared again when saving.
   - Proved with tests: request A starts for the shelf; the description becomes a gas leak; request B saves "professional only"; then A's answer "low" arrives. The saved level is "low" and `isSafetyConfirmed` is true. When A's call fails instead and B's level came from the written rules, the saved level falls to "caution".
   - How to fix: inside the lock, compute the fingerprint of change 1 again. If it is not the one this request judged, do not save; leave the transaction and assess again with the present text, at most twice more. If it still differs, save nothing and throw the `conflict` error with `risk_assessment_required`. Never call the AI inside the lock.
   - Tests: the two cases above end at "professional only"; also with the product confirmed, instead of the description edited, while A waits.
   - `docs/SECURITY.md`, the limits list: add that a job is assessed again when its description, confirmed product or farm design changes, and that a late answer for an older description is not saved.

After the changes: types, lint, the unit tests and the build, then the full browser suite once.

## Suggestions
For the final review:
- A link to one's own public page is missing (item 9).
- When Sanad cannot suggest a field, the form shows the list of fields at once, with no **Suggested field** and no **Choose the field myself**. Guide step 5 could add: "If no suggestion appears, pick the field and click **Create project** again."
- A ticked general safety box stays ticked when the description becomes a different job that is also "high". Asking again would be safer.
- A guide that was already made stays open after the description or product changes; a notice that it was written for the earlier description would help.
- The points for the final review and for the owner in round 3's review still stand.

## New mistakes to avoid
- A saved safety level belongs to the text it was judged on: save a fingerprint of that text, and judge again before a guide is made when the description, product or design has changed. Test the normal order: describe, open the page, confirm the product, ask for the guide.
- A result that took time (an AI call) must be compared with the present data under the lock before it is saved; a late answer for old text must not replace a newer one.

Run usage: model=claude-opus-5-6 tokens_in=~900000 tokens_out=~20000 paid_by="Claude plan" minutes=6 started="2026-12-25 00:20 UTC"

VERDICT: CHANGES REQUIRED

## Fix commit message

sanad/28-hardening round 4: review fixes (fix 3 of 3)

The safety level now follows the job, not the day it was first judged.

1. One function (safety/job-text.ts) reads what the project says now: title, goal, the confirmed
   product and the irrigation plan's hazards, with a SHA-256 fingerprint. assessRisk always judges
   that text and saves the fingerprint ("basis"). ensureCurrentRisk judges again only when it no
   longer matches (an older result without it: once). Requests for one change share one AI call;
   without an AI answer the written rules decide and the AI's earlier level stays.
   A guide job judges again before it writes and before it saves: it stops with
   safety_confirmation_required, or safety_level_changed when the job became more dangerous while
   the guide was written, and gives the used guide back. Text half written for an earlier job is
   not used again.
2. An answer that arrives late for an older description, product or plan is not saved. The job is
   judged again, at most three times in all, then: conflict, risk_assessment_required.

Ticked boxes: they stay ticked only while the job is the same. When the description, product or
plan changes, every box is asked again, also one with the same words, and isSafetyConfirmed is
false at once. The safety panel and the assistant panel take the new boxes without a reload.

Readers of the level:
Present level, judged again when the job changed (ensureCurrentRisk / getCurrentRisk):
- project page (safety, guide, assistant), guide page, step page, print view: yes. The badge shows
  the higher of the guide's and the job's level; a guide below a "high" or "professional only" job
  says so; step 1 asks the boxes of the job as it is now.
- guide request, guide job, reuse of saved fixes in it, irrigation guide, assistant answers and
  photo checks, GET /risk: yes.
Present level without waiting for the AI (getRiskLevelNow: the higher of the saved level and the
written rules on the present text, at least "caution"):
- final checks and records, moderation of posts, step pictures, captured fixes, the assistant's
  message limit, adding an answer to a guide (refused when the job became professional only).
Left as saved, on purpose:
- a guide's own stored level (translation, assistant copies, start from an old record, versions,
  data export): it says what the text was written for; the pages show the present level beside it.
  A project started from an old record is judged when it is opened.
- fix library, studio, lessons, expert chat, manual search and sharing do not read a project's
  saved level (a shared post goes through moderation above).

Different from the review: product texts leave out the app's own questions, evidence notes and the
candidates the person did not choose, and serial numbers are masked. Saving an irrigation plan
always assesses, as before.
Tests that saved a result by hand or replaced the safety module were adapted, none was weakened:
assistant/helpers.ts saves the fingerprint; workspace-review-fixes, checks-and-form and two page
tests use the new function names. Two "stored / assessed once" cases moved to
risk-follows-job.test.ts, where they run on the real service.
Guides (en, ar) and SECURITY.md say what happens when a job changes.

Test summary, on exactly this code (Linux, Node 24):
- Types: clean
- Lint: 0 errors, 17 warnings, none new
- Unit: 3299 passed in 373 files, 0 failed
- Build: passed
- Browser, phone, tablet and desktop: 212 passed, 61 skipped (tests that run at some sizes only), 0 failed
- New tests: risk-follows-job.test.ts (36 cases; on the old code all fail except the one that must
  not change, "never assessed is refused") and two browser tests in English and Arabic at all sizes

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapKYznPcHYcm2WRqYy
Run usage: model=claude-opus-5-6 tokens_in=~7000000 tokens_out=~95000 paid_by="Claude plan" minutes=105 started="2026-12-25 00:26 UTC"

