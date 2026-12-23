# Review: rewritten quiz options, lesson sets 35 and 37

## Result in one sentence

The rewritten wrong options are sound in both languages after six small wording fixes; every question still has one right answer.

## What I checked

- The review pack's 56 question blocks, English and Arabic, option by option: one right answer only, believable mistakes, no dangerous act presented as right, same meaning in both languages, explanation still fits.
- The diff against the pack: 82 lesson files, 55 changed questions. `appl-thermal-safety-devices` q1 is in the pack but is not changed in the diff.
- No "answer" value and no text outside questions and options changed.
- Three questions had more than their wrong options changed. The gas-smell question (`appl-gas-cooker-boundaries` q3) and the waiting-for-collection question (`appl-safe-disposal-recycling` q2) now ask for the safe act instead of the unsafe one. Both agree with the lesson text: touch no switches, leave and call from outdoors; empty the appliance, tape the cord, leave pipes and casing closed. In `elec-generator-backfeed-danger` q1 the right option was reworded and still matches its explanation.
- I judged from the pack and opened lesson text only for the two safety questions. I did not check outside sources.

## Checks I ran

| Check | Result |
|---|---|
| Content checker (`npx tsx scripts/academy/check.ts`), after the fixes | 0 errors |
| Right answer strictly longest in at most 2 of 5 questions, all 82 files | passed |

The 106 academy unit tests were run before this review, not by me and not again after my fixes, which change option text only.

## Reviewer fixes

1. `appl-error-codes-service-modes` q2, English: "works only where it was printed" was unclear and vaguer than the Arabic. It now names the country, as the Arabic does.
2. `appl-exploded-diagrams` q1, Arabic: the grey-market option had lost the English "must be", which made it a possible reason. "لا بد أن" restores it.
3. `appl-drive-belts-bearings` q1, Arabic: the wording could be read as the support normally separating the drum from its shaft. It now says the support cracked and the drum came away.
4. `appl-post-repair-verification` q4, both languages: "proves that the repair was done to the maker's standard" was close to the true point about warranty proof. It now claims that the log by itself proves the appliance is safe, which is clearly wrong.
5. `elec-emergency-response-plan` q2, both languages: "cools the fire well, but it ruins breakers" was partly true. It now says ruined breakers are the only loss, which the explanation contradicts.
6. `elec-solar-inverter-shutdown` q4, Arabic: the comparison with alternating current was missing. Added "من المتردد".

## Required changes

None.

## Left open

- Some options that this change did not touch are weaker than the new ones, for example the "slightly off level" cabinet in `appl-door-locks-switches` q3. This does not block approval.

VERDICT: APPROVED
