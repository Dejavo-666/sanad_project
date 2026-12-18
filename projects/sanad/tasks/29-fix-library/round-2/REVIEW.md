# Review: 29-fix-library, round 2

## Result in one sentence
Opus fix 1 makes all three required changes of round 1 (negated faults now stay faults with a "not:" mark, quoted spans are removed only on word boundaries, and the module was searched for copies), every check passes apart from tests listed in KNOWN-FAILURES.md, and a full read of the whole task against the brief found nothing serious, so the task is approved; smaller matching, wording and design points are left for the final review.

## Checks I ran
Work commit 8830b831a1ed51b9780fb805bad8cf6636babc51 (on the worker's 736c11f; task start 8793051), Node 24.24.0. This round was written by the round 1 reviewer, so there is no FINDINGS.md or PRECHECK.md; I ran the checks myself, except the browser tests (this machine has no browser).

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed: 0 errors, 18 warnings, none in this task's files (the 4 in `ProfileView.tsx` are the older `window.location.assign` lines) |
| Unit tests | `npx vitest run` | 162 files, 1655 tests, all passed. This includes `tests/unit/fixes/negation.test.ts` (6), `tests/unit/fixes/quotes.test.ts` (5), `fix-library.test.ts`, and every senior test of this task, `fix-a2.test.ts` and `fix-a3.test.ts` included (unchanged since 736c11f) |
| Build | `npm run build` | passed |
| Browser tests | `bash scripts/wf.sh ci-checks ... 2` with `WF_E2E=1` (all browser tests, phone, tablet and desktop, 2 retries) on GitHub, temporary workflow on branch `cloud/sanad/29-fix-library/r1/e2e`, Actions run 50228273710, job 154911920871, commit aaae9d8 = 8830b83 plus only `.github/workflows/e2e-temp.yml` | passed; the job's own summary (log 05:13:15) lists typecheck, lint, test and build passed and e2e "passed, except known failures": the Arabic academy flow and the English manual search flow, both in KNOWN-FAILURES.md. This task's `tests/e2e/fixes.spec.ts` (user A's tap guide, user B gets the badge, asks for a fresh guide, reports the fix) is not among the failures |
| Live check with a real key | not run | No `.env` and no key exist here, so the $0.80 live check of the brief cannot run. Every scripted check passed; as with the earlier approved tasks, this is noted, not counted as NOT TESTED |
| Guard | `git diff 8793051 8830b83` | nothing flagged: no check command or settings file changed, no test deleted (only the loop's `.handoff/PROMPT.md` and `.handoff/job.env` are gone), no new `.only`, `.skip`, `eslint-disable` or `@ts-ignore` |

Round 1's required changes, checked:
1. Done. `stripNegatedClauses` is replaced by `splitFixMeaning` in `src/modules/fixes/find.ts`: each clause is split into a plain part and a negated part (ending at a standalone "and"), negated concepts and words get a "not:" mark, and a shared "not:" fault counts as a fault match. `semanticFixSimilarity` is the one shared helper used by find, `searchFixes` and capture's duplicate check. The four cases of the review and "not draining" against "draining slowly" are tested in `negation.test.ts`, plus an Arabic "لا تسرب" case. The F1, F2 and F9 senior tests pass. The negated part is not ended at "or"; that is right ("not leaking or dripping" means neither), so I do not count it as missed.
2. Done. `removeLiteralCaseInsensitive` in `capture.ts` no longer does `split(literal).join('')`; it builds one case-insensitive regex with `\s+` for whitespace and letter/digit boundaries at both ends for every length, and also allows an attached و ف ب ل ك or ال before an Arabic span. "ali" keeps "quality" (F3), "seal" keeps "sealant", "Ali  Hassan" and "Ali\nHassan" are removed, "وعلي" is removed while "والعليا" is kept (`quotes.test.ts`).
3. Done. The only other plain removals left are upload references and document ids (`capture.ts` about lines 805-812), which the fixer judged opaque ids; that is acceptable for privacy (an id inside a longer path should go), see the suggestion below about original file names.

LOGBOOK.md of this round (git-made: capture.ts, find.ts, negation.test.ts, quotes.test.ts) matches CHANGES.md.

Final check of the whole task against the brief (diff 8793051..8830b83, read in full for the source files):
- Migration and schema match step 1 (both tables, cascade and set-null keys, `share_fixes` default true, the `reports` target type `fix`); `model_key` drops spaces, dashes and dots after lower-casing.
- Capture (step 2): skips when sharing is off, when `reusedFrom` is set (it records the use instead), when checks failed, and without a confirmed product unless the kind is build, grow or create. Fact tokens become `{{need:name}}` with `topics`, `factIds` and all sources are emptied, `scanClaims` with no allowed numbers masks numbers, serials, notes, fact quotes and values, measurements, upload and document references, e-mails, phones and links outside `manufacturer_domains` are removed; the lite privacy call must return a valid list or nothing is saved; the key call and embedding follow; the duplicate check (same model key, or both none and the same type, meaning >= 0.92) runs inside a transaction under a per-key lock. Trust is `general_ai`.
- Find (step 3): same category, active, risk level equal or higher; score with the solved boost and not-solved penalty; `same_model` at 0.80 and `same_type` at 0.86 as the brief says.
- Adapt (step 4): runs `extractFacts` with the fix's topics, lists verified facts and measurements, one main-model call; task 14 checks and saves with `reusedFrom`.
- Badge (step 5), outcomes (step 6, `partly` and `handed_to_professional` change nothing, review at >= 3 not-solved and more than twice solved), sharing setting and removal (step 7), view and report (step 8: the API and page return only active fixes, read-only, with `{{need:x}}` shown as the manual hint and no source user or project), and the account export (step 9) are all there in both languages.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
- `src/modules/fixes/capture.ts`, `onFixGuideReady`: the brief asks for capture as the job `fixes.capture`; the job is registered, but the listener runs the whole capture inline (privacy call, key call, embedding) while the guide save waits, including inside `startFromRecord`'s request. Enqueue the job from the listener with `enqueueFixCapture` instead (tests can keep running it directly).
- Test plumbing in production code: `createTestDb` sets a global `__sanadActiveTestDb__`, and `capture.ts`, `outcomes.ts`, `service.ts` and `GuideNotice.tsx` read it (`GuideNotice` even decides whether to show the first-guide notice by it). It is never set outside tests, so it does no harm now, but pass the database explicitly instead.
- `find.ts` negation, matching misses (no wrong match found, and a found fix is re-checked by task 14 anyway): the negation runs past an attached Arabic و ("الحنفية لا تسرب والمقبض قاس" scores 0.14 against "مقبض حنفية المطبخ قاس"); colloquial "ما + verb" is not a negation unless the verb is in the short list ("المغسلة ما تصرف" scores 0.25 against "مغسلة لا تصرف الماء"); "does not stop dripping" does not match "dripping". Test the whole set of forms in one table test (MISTAKES-TO-AVOID item 16).
- `capture.ts`, `removeLiteralCaseInsensitive`: Arabic harakat are not counted as part of a word, and an attached letter is allowed before an Arabic span, so a quote "علي" also cuts "فعلي"/"فعليًا" ("actually") to "ف". Add `\p{M}` to both boundaries; the attached-letter case is a privacy-first trade-off worth a note.
- `capture.ts`, upload references include the user's original file names and are removed with a plain `split/join`; a short name without extension could cut a longer word. Remove names on word boundaries, keep ids as they are.
- `capture.ts`, `maskMeasurementText` masks every bare number equal to a measured value anywhere in the guide (a measurement of 2 turns "Use 2 screws" into "Use {{check}} screws"), and `replaceFactTokens` drops all sources, also manufacturer ones, where the brief removes only sources from the user's own documents. Both lose content, not privacy.
- `find.ts` takes the 200 most recently updated fixes of the category before scoring, and `searchFixes` the 500 most recent of all; older matching fixes are never seen once the library grows. Order or filter by the embedding (the HNSW index exists) and use the `search` column.
- Wording: "Worked for {worked} people" and "نجح مع {worked} أشخاص" (and the page's `workedCount`) read wrongly for 1, 2 and 11+; use ICU plural forms in both languages (the senior UI test reads these strings with `.replace('{count}', ...)`, so update it with them).
- `tests/e2e/fixes.spec.ts` runs in English only; add the Arabic run of the badge, fresh guide and report (MISTAKES-TO-AVOID item 19). "Remove fixes saved from my projects" deletes at once with no confirmation.
- `src/app/api/fixes/settings/route.ts` is a file outside the brief's list (needed for the remove button); fine, just note it in the plan.

Run usage: model=claude-opus-5-5 tokens_in=~420000 tokens_out=~12000 paid_by="Duet credit" minutes=~35

VERDICT: APPROVED
