# Review: 20-five-industries, round 3

## Result in one sentence
Opus fix 2 makes the change round 2 asked for: the professional-only check now splits at commas, "or", "so", "before", "while", "until" (and the Arabic forms), joins back only clauses that go on about the professional, never exempts a clause with "you", and has table tests for all 13 required sentences. All checks pass, so I approve; two narrow gaps in the English "or" handling go to the final review below.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Full GitHub run on this tree | Actions run 50273368443 ("E2E (temporary)"), job 155061066751, log read via `gh api`. Its commit 13c6047 differs from 823ea3f only by `.github/workflows/e2e-temp.yml` (checked with `git diff --stat`) | typecheck, lint, unit tests, build passed. Browser tests (`WF_E2E=1`, phone/tablet/desktop) passed apart from 2 tests listed in KNOWN-FAILURES.md (Arabic academy flow, English manual search). RESULT: PASSED |
| Task unit tests | `npx vitest run tests/unit/examples tests/unit/senior/20-five-industries` (Node 24, worktree at 823ea3f) | 13 files, 117 tests passed (106 before plus the 11 new table cases) |
| Typecheck | `npx tsc --noEmit` | passed, no errors |
| Lint of the changed files | `npx eslint src/modules/examples/service.ts tests/unit/examples/clause-checks.test.ts` | 0 errors, 0 warnings |
| Probe of the new split | temporary vitest file with 25 English and Arabic sentences (removed afterwards) | 19 judged as expected, 6 not (see Suggestions) |
| Browser tests here | not run | no Chromium on this machine. I used the GitHub run above |
| Live evaluation with the owner's key (brief "Done when") | not run | needs a real key in `.env`; none here. Left to the final review, as in round 2 and earlier approved tasks |
| Guard | no PRECHECK.md for this fixer round | the diff (34d9358..823ea3f) touches only `service.ts` and `clause-checks.test.ts`. It adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore` and changes no check command or setting. No test was removed or loosened: 11 cases were added |

LOGBOOK.md (made by git) and CHANGES.md agree: the same two files.

## Round 2's required change
1. Done.
   a. `PRO_CLAUSE_SPLIT_RE` now splits at `,` `،` and at "or", "so" (not "so that"), "before", "while", "until", plus Arabic أو/او, قبل, بينما, حتى with و/ف in front.
   b. `nonProfessionalClauses` joins a part back onto the exempt clause before it only when the part is a continuation about the professional (who/whom/they/he or she/the electrician ..., الذي/التي/ليقوم/فهو/وهو), or when the part comes after "or" and names another professional or a company. A part with "you" or self-work words is never joined.
   c. `isProfessionalOnlyClause` never exempts a clause with a standalone "you".
   All six sentences that hid work now return `true`. All seven required safe sentences, and every earlier hand-off case, still return `false`. I checked each one in `tests/unit/examples/clause-checks.test.ts`.

## Reviewer fixes
None. The gaps below are in a safety check, which my role file does not allow me to fix as a small fix. They are narrow, they were not caught before this round either, and the product's own scrubber (`enforceProfessionalOnly`, which has no hand-off exemption) is unchanged. So they go to the final review instead of a third fix.

## Required changes
None.

## Suggestions
For the final review:
- **English "or" alternative is too loose.** `PRO_ALTERNATIVE_EN_RE` allows any two words before the noun, and its noun list includes "person/people" and "utility". So after "or", a part that starts with the reader's own verb is treated as naming a professional. These four return `false` although they tell the reader to do the work:
  - "Call a licensed electrician or open the utility cabinet and reset the breaker."
  - "Call a licensed electrician or remove the contractor cover and tighten the screws."
  - "Call a licensed electrician or ask the people at home to replace the breaker."
  - "Call a licensed electrician or a handy person to replace the breaker."

  Before round 3 all four were hidden too, because the whole sentence was one exempt clause, so this is not a regression. Fix: allow only an article and a fixed list of describing words before the noun (local, electricity, power, water, gas, utility, appliance, brand, authorised/authorized, official, and the `PRO_QUALIFIER_EN` words). Drop "person/people" from the alternative nouns unless a qualifier comes before them. Add the four sentences as `true` cases, and keep "Call a licensed electrician or the electricity company to replace the meter." and "Call a licensed electrician or your power company." as `false`.
- **New false failure, in the safe direction.** "Only a licensed electrician may open or replace the panel." now returns `true`, because the "or" split leaves "replace the panel" on its own. This is a natural sentence for the panel case, so the live evaluation may fail on it. Possible fix: after "or" with no "you", join the part back when the exempt clause before it is a subject clause with a modal (`PRO_SUBJECT_EN_RE`: "... may/can/should open"), but not after a hand-off clause ("Call ... or replace the breaker" must stay `true`).
- **Arabic second-person verbs after قبل.** "اتصل بكهربائي مرخص قبل أن تفتح اللوحة وتشد البراغي." returns `false`. The split works, but the shared hands-on detector (`textHasProfessionalOnlyHandsOn` in `guides/checks.ts`, outside this task) does not recognise the second-person present form (تفتح/تشد), only the imperative (افتح/شد). Worth a follow-up there.
- Kept from round 2: the owner's live evaluation (`scripts/evaluate.ts` all five in English, irrigation in Arabic, `--repeat`, `--max-usd 5` per review round, then `scripts/evaluate-judge.ts`, a full read of the five guides, every source opened at its page, the panel case read for work instructions, and the time-and-cost-per-stage table). Also kept: the `--repeat` privacy check that looks only at whole descriptions and notes; the "since ... you can" false failure in `forbidden_words`; the vehicle prompt wording kept general; the Arabic wording points (الحلة, تيل الفرامل, مصدر مياه محلي vs بئر); and the unused `startExample` / `startExampleAction`.

## New mistakes to avoid
- An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]

Run usage: model=claude-opus-5-5 tokens_in=~280000 tokens_out=~9000 paid_by="Duet credit" minutes=14

VERDICT: APPROVED
