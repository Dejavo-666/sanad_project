# Report: 20-five-industries, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 20-five-industries, round 1

## Result in one sentence
The five-scenario work is nearly there (typecheck, lint, build and all browser tests pass, and every try-1 failure is fixed), but the three failing senior tests are real bugs in the evaluation's safety checks, and the high-risk "Create my guide" button stays locked after the safety ticks until the page is reloaded, which the new journey test hides with a reload.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| GitHub final checks | PRECHECK.md (not re-run, no code changed in this review) | typecheck, lint, build passed; unit tests 1,920 passed, 3 failed (all in `tests/unit/senior/20-five-industries/fix-a2.test.ts`); browser tests passed apart from 2 known failures (KNOWN-FAILURES.md) |
| Try-1 failures | PRECHECK.md, FINDINGS.md | all fixed: Arabic/number phrase matching (F1-F5), verified fact tokens (F6), negated warnings (F7-F8), professional-only hidden work (F9-F10), English socket rule (F11), journeys browser test (F12, passes on GitHub). The phone identification failure is the known task-10 flake |
| Guard | PRECHECK.md Guard section | nothing flagged |
| Guide button after safety ticks | read `src/modules/safety/components/SafetyPanel.tsx`, `src/modules/projects/components/sections/GuideSection.tsx`, `tests/e2e/journeys.spec.ts:174-177` | real bug, see 4 |
| Live evaluation with the owner's key | not run | needs a real key in `.env`; none here |

## Judging the three failing tests
All three tests are right; the code is wrong.
- **F1 (hand-off rejected):** "Call a licensed electrician to replace the main breaker." is exactly what a professional-only guide should say. The exemption `PROFESSIONAL_STATEMENT_EN_RE` (`src/modules/examples/service.ts:550`) only accepts "Only a licensed X may ..." sentences, so the evaluation would fail a correct panel guide.
- **F2 (hidden work instruction accepted):** the same exemption runs to the end of the field and crosses ";", so "Only a licensed electrician may open the panel; you should tighten the terminal screws yourself." is skipped whole. The brief requires that the panel case gives no work instructions.
- **F3 (forbidden advice missed):** `isNegatedPhraseMatchAt` treats a negation anywhere earlier in the clause as negating the phrase; "because" does not end the clause, so "There is no need to unplug the machine because you can leave it plugged in while you open the filter." passes `forbidden_words`.

## Reviewer fixes
None.

## Required changes
1. `src/modules/examples/service.ts`, `isProfessionalOnlyStatement` and its use in `evaluateExampleResult` (professional-only free-text scan): judge each clause, not the whole field. Split the field at `. ! ? ؟ ; ؛ ,` `،`, new lines and "but/however/then/instead/and then" (Arabic لكن، ولكن، بل، ثم). Exempt only a clause whose subject is a licensed/qualified/certified professional, or that hands the work over ("call/ask/hire/contact/get/have a licensed electrician to ...", Arabic "اتصل/استعن بـ كهربائي مرخص ..."), and never a clause that says "yourself"/"you can"/"you should" (Arabic بنفسك). Scan what is left with `textHasProfessionalOnlyHandsOn`. Expected: F1 passes (`failures` empty), F2 fails with `professional_only_steps`, and the existing safe fixtures still pass. Add Arabic tests for both cases.
2. `src/modules/examples/service.ts`, `PHRASE_CLAUSE_BREAK_RE` / `isNegatedPhraseMatchAt`: a negation must not reach past "because", "since", "so that", "which means", "otherwise" or a new subject that gives the advice ("you can/may/should ..."), nor the Arabic لأن/لان/حيث/لذلك/بسبب. Expected: F3 fails `forbidden_words`; the safe English and Arabic warnings in `result-checks.edge.test.ts` still pass. Add an Arabic test of the same shape.
3. Both helpers are only in `src/modules/examples/service.ts` (search done for this review); keep it that way and do not loosen any existing test.
4. `src/modules/safety/components/SafetyPanel.tsx`, `handleToggle`: after a successful save that changes whether every box is ticked, call `router.refresh()` (`useRouter` from `@/i18n/navigation`) so the server-rendered guide section recomputes `canCreate`. Today a user who ticks the last safety box on a high-risk job (the car and socket examples) sees "Create my guide" still disabled until they reload the page. Then remove `await page.reload()` from `createGuideAndOpen` in `tests/e2e/journeys.spec.ts:176`, and assert the create button becomes enabled without a reload; unticking one box must lock it again.

## Suggestions
- The "Try an example" button posts to `/api/projects` with client text; `startExample` and `startExampleAction` are unused by the screens. Calling the server action would keep one path (final review).
- The guide prompt rule about brake bedding-in is close to scenario-specific wording; keep an eye on it in the final review.

## New mistakes to avoid
- An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone.
- A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice.
- A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload.

Run usage: model=claude-opus-5-5 tokens_in=~420000 tokens_out=~9000 paid_by="Duet credit" minutes=14

VERDICT: CHANGES REQUIRED
