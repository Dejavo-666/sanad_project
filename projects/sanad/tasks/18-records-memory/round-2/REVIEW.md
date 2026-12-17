# Review: 18-records-memory, round 2

## Result in one sentence
Opus fix 1 closes both required changes of round 1 (Arabic refusals with attached pronouns, harakat, tatweel and hidden marks are now caught after the shared `normalizeSafetyText`, and the unused variable is gone), every check passes apart from tests listed in KNOWN-FAILURES.md, and nothing serious remains, so the task is approved; a few smaller refusal wordings are left for the final review.

## Checks I ran
Work commit 7e17f02d5394efb8671186ab7b94b83da5393444, Node 24.22.3. This round was written by the round 1 reviewer, so there is no FINDINGS.md or PRECHECK.md; I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed |
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed: 0 errors, 18 warnings, none in this task's files (round 1 had 19; the removed one was this task's `problemsFromInput`) |
| Unit tests | `npx vitest run` | 1354 passed, 2 failed. Both failures are in KNOWN-FAILURES.md (academy content check and the 62 picture-slot check, "until 65-lesson-picture-slots") and do not count. `tests/unit/records/refusal.test.ts` and the senior tests `fix-a2`, `fix-a3`, `fix-a4` all pass. |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test --retries=2` with Microsoft Edge on GitHub (this machine has no browser; temporary workflow on branch `cloud/sanad/18-records-memory/r2/e2e`, run 50104584453, the same workflow round 1 used) | 85 passed, 6 failed, 4 flaky, 20 skipped. All 6 failures (Arabic academy flow on phone, tablet and desktop; English identification flow on desktop; English manual search flow on phone and desktop) and all 4 flaky tests (identification and manual-search flows) are in KNOWN-FAILURES.md. The task's own test `records.spec.ts` "finish a project, see the earlier repair on a new project, and start from it" passed. |

Round 1's required changes, checked:
1. Done. `containsAiRefusal` in `src/modules/records/service.ts` now runs the shared `normalizeSafetyText` (no second normaliser), the Arabic patterns are written in normalised form with the letter look-arounds kept, and the verb-phrase pattern accepts the bare nouns, the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), تقديم with a pronoun, and اساعد with or without a pronoun. The new `tests/unit/records/refusal.test.ts` holds every input the review named, through the real summary job, plus each pronoun on its own, and the two "keep" sentences are kept. `fix-a2`, `fix-a3`, `fix-a4` are unchanged (no diff since b8f7833) and pass. A search of `src` for other refusal checks finds only this file.
2. Done. The unused `problemsFromInput` line is deleted.

LOGBOOK.md (service.ts changed, refusal.test.ts added) matches CHANGES.md. No guard flags: no check command or setting changed, no test deleted, no new `.only`, `.skip`, `eslint-disable` or `@ts-ignore`. `containsAiRefusal` is now exported, marked "for tests only"; that is fine.

I also read the rest of the task against the brief where it matters most: records and similar search are limited to the user's own rows (`projectRecords.userId`, `projects.userId`) and leave out hidden records; serial numbers are kept out of the summary; a failed final test blocks "solved" and points back to the problems section; completion listeners are awaited one by one and a listener error is logged without failing the completion. I found nothing new that needs changing before approval.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
- `src/modules/records/service.ts`, `AI_REFUSAL_PATTERNS`: a few refusal wordings still pass as a summary, so the AI's refusal would be stored instead of the code-built text: an attached ف or و before لا ("فلا أستطيع مساعدتكما"), and other common phrasings ("ليس بإمكاني مساعدتك", "لست قادراً على المساعدة", "لا يمكنني الرد على ذلك", "لا أستطيع أن أقدم لك ذلك"). Allow `(?:ف|و)?` before لا and add these phrasings, with tests. The harm is only a weaker summary (no safety or privacy risk), so it does not block.
- The same check is slightly too wide in two places, which only means the code-built summary is used instead of the AI's: "لا يمكنني تقديمه دون مفتاح" is treated as a refusal (تقديم + pronoun), and any English sentence with the word "sorry" is too ("The sorry part was the clamp."). Worth tightening when the list above is done.
- Still open from round 1: `tests/e2e/records.spec.ts` covers the English desktop path only (an Arabic run of "You repaired this before" and "Start from this" would catch right-to-left and translation slips), and `tests/unit/records/export.test.ts` skips the `python -m zipfile -t` check silently when no Python is found.
- Temporary branches left on GitHub because deleting them was refused from this cloud session: `cloud/sanad/18-records-memory/r2/e2e` (this review), and `cloud/sanad/18-records-memory/r1f/e2e` from the fixer. The owner can delete them.

## New mistakes to avoid
- An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]

Run usage: model=claude-opus-5-5 tokens_in=~300000 tokens_out=~12000 paid_by="Duet credit" minutes=~25

VERDICT: APPROVED
