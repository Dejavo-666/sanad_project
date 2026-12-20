# Review: 21-academy-full, round 4

## Result in one sentence
The Opus fix makes the required change from rounds 2 and 3 correctly: the English gas check now catches plural objects in all three branches ("Light the burners", "Open the valves", "Turn the burners on"), the safe observe-only sentences are still accepted, the three named test cases were added, no test was weakened, and the full checks on GitHub passed.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Lean re-review (the owner's rule: previous review, fix diff, check summary only) | `git show origin/main:.../round-3/REVIEW.md`; `git diff 51364c9 26402d8` | 2 files changed: `GAS_ACTION_EN_RE` in `src/modules/academy/content-check-practicals.ts` (3 lines) and 3 new cases in `tests/unit/senior/21-academy-full/fix-a2.test.ts`; nothing removed from the tests |
| Required change 1 made in all three branches | read the diff | `${GAS_OBJECT_EN}(?:e?s)?\b` in the verb-first branch, the "turn/switch on" branch, and before "on" in the "turn/switch ... on" branch, exactly as asked |
| Regex probe (plain node v22, regex copied from the fix) | `node /tmp/probe.mjs` | caught: "light the burners on the hob.", "turn the burners on before the photo.", "open the valves", "turn on the heaters", "switch the gas heaters on", "light the gases", "test the flames", "open the pilots", "turn the gas valve on"; not caught (correct): "start your observation at the gas meter", "the open meter cupboard beside the gas valve", "photograph the burners from a distance.", "open the window then photograph the heater", "light the gasket" |
| Named test cases | read the test diff | "Light the burners on the hob." and "Turn the burners on before the photo." added to the rejected list; "Photograph the burners from a distance." added to the accepted list |
| Full checks | GitHub Actions run 50580381076 ("E2E (temporary)") on commit d113844, same tree as 26402d8, merged with current main | habit checks passed; typecheck passed; lint passed; `npm run test` passed (fix-a2 included); build passed; `npm run e2e` passed (all browser tests, phone/tablet/desktop, English and Arabic). RESULT: PASSED |

## Reviewer fixes
None

## Required changes
None

## Suggestions
- Optional, for a later round: also add "Open the valves." to the rejected cases, since the round-2 review named it as an example; the probe shows it is caught, but no test locks it in.
- `(?:e?s)?` also accepts odd forms such as "gass" or "valvees"; these never appear in real text and only make the check stricter, so no change is needed.

Run usage: model=claude-opus-5-5 tokens_in=~45000 tokens_out=~3000 paid_by="Duet credit" minutes=4

VERDICT: APPROVED
