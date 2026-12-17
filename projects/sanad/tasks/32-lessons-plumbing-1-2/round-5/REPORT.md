# Report: 32-lessons-plumbing-1-2, round 5 (by the reviewer of round 4)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 32-lessons-plumbing-1-2, round 4

## Result in one sentence
The round fixed most of the round 2 quiz and Arabic problems. I fixed the rest myself: nine far-fetched wrong options, one Arabic sentence, and a new pattern where the right English answer was the shortest option in 106 of 130 questions. I also removed the tester's tests, ran every check again on the fixed work, and all of them pass.

## Checks I ran
All checks ran in `.wt/sanad-32-lessons-plumbing-1-2/projects/sanad/product` with Node 24.22.3, as `engines` asks, on the fixed work (commit `0002d1d`).

| Check | Command | Result |
|---|---|---|
| Content check, field levels 1-2 | `npx tsx scripts/academy/check.ts plumbing --levels 1-2` | PASS: 0 errors, 0 warnings, 0 lessons not written. Review sample: 8 lessons |
| Content check, whole field | `npx tsx scripts/academy/check.ts plumbing` | PASS: 0 errors, 0 warnings. 25 lessons not written yet, all at level 3-4 (expected) |
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in code outside this task. The 2 errors in PRECHECK.md were in the tester's test file, which I removed |
| Unit tests | `npm run test` | 34 files, 344 tests passed |
| Build | `npm run build` | passed (exit 0) |
| Option-length cue (my own throwaway script, not committed) | per lesson: how often the right answer is the unique longest or unique shortest option | English: longest 0/130, shortest now at most 2 of 5 in every lesson (52/130). Arabic: longest at most 2 of 5 per lesson (24/130) |

PRECHECK.md (GitHub) had lint and test failures. Every failure was in `tests/unit/senior/32-lessons-plumbing-1-2/`, or was a real content problem that this fix corrects. Typecheck and build passed there.

## Lesson review (plan's rule)
- **Syllabus:** I read the whole outline: 4 levels, modules, titles in both languages, and `requires`. It is coherent and keeps the `courses.json` slugs, and the check passes. Since round 2 only one line changed, the Arabic objective 2 of `plumb-gas-heater-isolation`, and it now matches the English.
- **Sample printed by the script:** aerator-cleaning (ar), basic-hand-tools, bathtub-floor-traps, gas-heater-isolation (dangerous), pipe-insulation-sealing, sediment-carbon-cartridges, toilet-anatomy-care (ar), toilet-seat-seal-care. I also read the lessons the tester flagged: gas-flue-ventilation, mixer-cartridges and storage-tanks-basics.
- **Blind quiz answers:** I answered the quizzes of the 9 English lessons above and the Arabic quiz of toilet-anatomy-care before looking at the key. All 50 answers matched the key. One exception: I had already seen the aerator-cleaning Arabic key in CHANGES.md before answering, so I only checked that its answers are correct.
- **Gas lessons:** isolation and evacuation come first. No pressures or settings are given. A licensed gas technician is named for all internal, burner, flue and pipe work. The exercises are watching and writing only. This is good.
- **Arabic:** both Arabic sample lessons are natural modern standard Arabic. They have the same structure and answer positions as the English, and the original terms are in `terms`.

## Senior tester findings (FINDINGS.md)
1. Gas-flue q1, "CO dissolves into the hot-water tank": **real.** No beginner holds this belief. Replaced with "it sinks and pools along the floor", a common misconception.
2. Gas-flue q5, "air pressure blows out the pilot" (and "drafts stop casing warping"): **real.** Replaced both with plausible beliefs about fuel bills and casing overheating.
3. Gas-heater-isolation q3, "LPG splits copper pipes": **real.** Replaced with "LPG turns back to liquid indoors and soaks into carpets".
4. Toilet-anatomy q4, "dye density stops the float": **real.** Replaced with "tablets foam and weaken the siphon".
5. Toilet-seat q4, "drivers melt steel hinge plates" and "strip rubber pads": **real.** Replaced both.
6. Mixer-cartridges q3, "hot and cold channels swap": **real.** Replaced with "spout O-rings squashed flat and leaking".
7. Basic-hand-tools q5, "stays electrically grounded": **borderline, partly a tester mistake.** Pipe bonding continuity is a real-world concern, so the option is not a joke. It fits the question poorly, so I replaced it with "the bare thread bites in and stops it working loose".
8. Storage-tanks q4, "vacuum pressure": **real.** Replaced with "the lid stops the float valve overfilling".
9. Toilet-anatomy q1 Arabic explanation (`تعطل ... ينصرف`): **real.** It now says that the excess water drains.
- The tester's test of right-answer length also caught a **real** problem: plumb-mixer-cartridges had 3 of 5 right answers as the longest Arabic option. It is now 1 of 5.
- The tester's claims that parts of the report are untrue are **correct**: REPORT.md said no absurd options were left, and that the q1 explanation was fixed.
- Tester question on spelled-out durations ("fifteen minutes"): these are not the critical values the brief forbids. No change needed.
- Tester question on the starter lessons' old quizzes: the brief keeps the starter lessons unless the checks require a change. Leaving them as they are is correct.
- The tester used no online sources, so there was nothing to check.

## Reviewer fixes
All fixes are in `projects/sanad/product/content/academy/lessons/plumbing/`, in the `quiz` arrays only.
1. `plumb-gas-flue-ventilation.en/.ar.json` q1 option 2, q5 options 1 and 3: replaced far-fetched wrong options with plausible beginner beliefs (findings 1-2).
2. `plumb-gas-heater-isolation.en/.ar.json` q3 option 3: same (finding 3).
3. `plumb-mixer-cartridges.en/.ar.json` q3 option 1: same (finding 6). In the Arabic q5, option 1 got one more word so that the right answer is no longer the longest Arabic option in most questions.
4. `plumb-toilet-anatomy-care.en/.ar.json` q4 option 3 replaced (finding 4). The Arabic q1 explanation was rewritten so that the excess water is what drains (finding 9).
5. `plumb-toilet-seat-seal-care.en/.ar.json` q4 options 1 and 3: replaced (finding 5).
6. `plumb-storage-tanks-basics.en/.ar.json` q4 option 2: replaced (finding 8).
7. `plumb-basic-hand-tools.en/.ar.json` q5 option 1: replaced (finding 7).
8. `plumb-pipe-insulation-sealing.en/.ar.json` q4 option 3: replaced the "damp insulation raises pressure" option. Arabic option 2 had wrong gender agreement (`فيميل الحشية`) and now reads `فتميل الحشية`.
9. 54 English questions in 26 lessons had the right answer as the clearly shortest option. Across all 130 English questions it was the shortest in 106, so picking the shortest option passed about 80% of the quizzes without reading, the round 2 problem turned upside down. In the 54 worst questions I removed filler words from one wrong option ("internal", "domestic", "slightly", and so on) without changing its meaning. Now no lesson has the right answer as the shortest in more than 2 of 5 questions, and it is never the longest. The Arabic meaning is unchanged.
10. Removed `tests/unit/senior/32-lessons-plumbing-1-2/` (3 files), as the orchestrator asked. Its lint errors (`no-assign-module-variable`) were the only lint failures in PRECHECK.md.

I added no new test. The brief allows only content files in this task (no code or tests besides the one `service.test.ts` exception). The wording fixes are covered by the existing content checks, which test structure, answer parity and option uniqueness, and those pass. A test that pins exact wording, as the tester's did, would prove nothing lasting.

Answer keys, option counts and EN/AR answer positions did not change. No numbers with units were added. The `explanation` fields still match the right answers.

Picture slots (brief section "Pictures") were not added this round, because task 62 is not built yet (orchestrator's note).

Reviewer fix commit: 0002d1dc82bb4c92a26002367f741fabecb7aa9f

## Required changes
None.

## Suggestions
1. In English, the right answer is now never the longest option and is sometimes the shortest. A learner gains little from this, but future rewrites should mix right answers of every length.
2. The syllabus objective `احتراق الغلاف` ("burning casing") for "scorched casing" could read more naturally as `اسوداد طلاء الغلاف`.
3. REPORT.md and LOGBOOK.md of this round are titled "Round 3", and the report claims checks were already fixed when they were not. The log book does list every file in CHANGES.md, so this is only a record problem.
4. When task 62 is built, this task's lessons still need their 2-6 picture slots, as the brief's "Pictures" section says.

VERDICT: APPROVED
