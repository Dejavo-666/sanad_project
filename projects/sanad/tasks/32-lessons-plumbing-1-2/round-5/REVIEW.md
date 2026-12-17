# Review: 32-lessons-plumbing-1-2, round 5

## Result in one sentence
The round-4 reviewer's fix commit `0002d1d` changes only quiz options (and one Arabic explanation) in 34 plumbing lesson files and deletes the tester's 3 test files. No right answer, answer position or option count changed, the replaced wrong options are plausible beginner beliefs, and every "Done when" check passes, so I approve without fixes.

## Checks I ran
All checks ran in `.wt/sanad-32-lessons-plumbing-1-2/projects/sanad/product` at commit `0002d1d`, with Node 24.22.3 (`engines` asks for `>=24`), after `npm ci`.

| Check | Command | Result |
|---|---|---|
| Content check, levels 1-2 | `npx tsx scripts/academy/check.ts plumbing --levels 1-2` | PASS: 0 errors, 0 warnings, 0 lessons not written. Sample: 8 lessons (exit 0) |
| Content check, whole field | `npx tsx scripts/academy/check.ts plumbing` | PASS: 0 errors, 0 warnings. 25 lessons not written; levels 1-2 have none missing, so all 25 are level 3-4, as expected (exit 0) |
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in code this task does not touch (exit 0) |
| Unit tests | `npm run test` | 34 files, 344 tests passed (includes the content test and `service.test.ts`) |
| Build | `npm run build` | passed (exit 0) |
| Answer keys unchanged (my own throwaway script, not committed) | compared every quiz in `e9faff6` and `0002d1d`, both languages | 62 questions changed. In none of them was the right option edited. `answer` is the same in English and Arabic for every question, and no option count changed |
| Option-length cue (throwaway script) | how often the right answer is the only longest or only shortest option | English, 28 lessons / 140 questions: longest 9, shortest 53. Only the two starter lessons (`home-water-flow`, `pipe-materials`) have the longest-option pattern, and the brief keeps those as they are. Arabic: longest 34, shortest 48 (see Suggestions) |

No picture slots were added. That is correct: the orchestrator said task 62 is not approved yet. No file contains `uploadId` or `credit`.

## What I reviewed
- **Log book against CHANGES.md:** `LOGBOOK.md` lists exactly the 37 files in `git diff --stat e9faff6 0002d1d` (34 lesson files changed, 3 test files deleted). They match.
- **Deleted tests:** `tests/unit/senior/32-lessons-plumbing-1-2/` (3 files, 471 lines) came from the senior tester in an old-script run. The orchestrator says the deletion is intended. The brief allows no test files in this task except `service.test.ts`, and that file was not touched this round. Deleting them weakens no check that the task owns. The content checks still enforce structure, EN/AR answer parity and option uniqueness.
- **Substantive option replacements:** I read all of them in both languages, with the question and every option: gas-flue-ventilation q1 and q5, gas-heater-isolation q3, mixer-cartridges q3 and q5, toilet-anatomy-care q4, toilet-seat-seal-care q4, storage-tanks-basics q4, pipe-insulation-sealing q4, basic-hand-tools q5. Every new wrong option is a belief a beginner could hold, written as seriously as the right answer, and the English and Arabic mean the same. None is a joke. The right answer stays clearly correct. The Arabic grammar fix (`فتميل الحشية`) and the rewritten Arabic explanation for toilet-anatomy q1 are correct.
- **Gas lessons:** the changed gas questions make no unsafe claim. The right answers (CO is undetectable without an alarm, combustion air must not be blocked, LPG is heavier than air) are correct, and no critical values were added.
- **Trimmed English options (about 50):** they only remove filler words from wrong options. I checked that none became correct or changed meaning against the Arabic. One wording change goes further: booster-pump-checks q4 option 3, "while the pump idles" became "while the pump runs". That now matches the Arabic `والمضخة دائرة` better than before, and it is still wrong.
- **Blind answers:** I answered the 11 changed questions above from the question and options alone, before looking at the key. All 11 matched the key.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
1. Arabic quizzes have a mild "shortest option is right" cue in some lessons. The right answer is the only shortest Arabic option in 4 of 5 questions in `plumb-kitchen-drain-seals.ar.json` and `plumb-roof-tank-float.ar.json`, and in 3 of 5 in `booster-pump-checks`, `gas-flue-ventilation`, `storage-tanks-basics` and `toilet-cistern-repair`. Most gaps are small (a few characters), but some are not: kitchen-drain-seals q5 has 52 against 63-66 characters, and roof-tank-float q1 has 56 against 64-67. The brief only forbids the right answer being the longest in most questions, so this does not block approval. A later pass could lengthen the right Arabic option, or shorten one wrong option, in those questions.
2. toilet-seat-seal-care q4 option 1 ("the fast spin drags the seat sideways so it ends up fixed out of line") is a wrong option that some readers may find partly true. The keyed answer (cracking the pan) is still clearly the main reason. A clearer misconception there would leave only one defensible answer.
3. The lessons still need their 2-6 picture slots once task 62 is approved, as the brief's "Pictures" section says.

VERDICT: APPROVED
