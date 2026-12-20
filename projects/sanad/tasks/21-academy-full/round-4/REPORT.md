# Report: 21-academy-full, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 21-academy-full, round 3

## Result in one sentence
Round 3 is the round-2 reviewer's six Arabic wording fixes, which are all correct, but round 2's required change 1 (the gas check misses plural objects) is not in it, so the task still needs that fix.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Lean re-review (the owner's rule of 20 Dec: previous review, fix diff, check summary only) | read round-2/REVIEW.md; `git diff ec50db0 51364c9` | 6 strings in content/academy/practicals.json changed, nothing else |
| Wording | read each changed string | all six are right: "لوحة البيانات" back in one piece; "الحشية المطاطية" in the fridge-seal title; "للحشية"; "قبل التشغيل" in the watering task; "يظهر بوضوح أن ... أقل"; "حافة قاطعة تالفة" |
| Automatic checks | not needed for text-only changes | the strings are not used by any test or code check; the full checks run again on the next fix |

## Reviewer fixes
None.

## Required changes
1. Still open from round 2, change 1: `src/modules/academy/content-check-practicals.ts`, `GAS_ACTION_EN_RE`: write `${GAS_OBJECT_EN}(?:e?s)?\b` in all three branches (and before "on" in the third), so "Light the burners", "Open the valves" and "Turn the burners on" are caught again. Add to `tests/unit/senior/21-academy-full/fix-a2.test.ts`: "Light the burners on the hob." and "Turn the burners on before the photo." (rejected) and "Photograph the burners from a distance." (accepted). Then run the full checks once, every browser test included, on the work merged with main.

## Suggestions
- A reviewer's own fix commit on `rN/fix` is recorded as a new round together with a CHANGES REQUIRED verdict, and it counts as one of the three Opus fixes. When a review asks for changes, the reviewer should leave its small wording fixes as numbered instructions for the fixer instead of pushing them.

## New mistakes to avoid
- A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes.

Run usage: model=claude-opus-5-5 tokens_in=~150000 tokens_out=~4000 paid_by="Duet credit" minutes=5

VERDICT: CHANGES REQUIRED
