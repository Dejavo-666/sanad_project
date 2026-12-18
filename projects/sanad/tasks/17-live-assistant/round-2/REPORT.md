# Report: 17-live-assistant, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 17-live-assistant, round 1

## Result in one sentence
The emergency detector of the live assistant now raises a gas or chemical emergency for ordinary messages (a water pipe on a gas boiler, protective or general bleach warnings), and because an emergency replaces the AI answer, those users get only the emergency box and no help, so the two failing senior tests are real problems.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| GitHub's final checks | PRECHECK.md (not re-run) | typecheck, lint, build passed; unit tests 1,636 pass, 2 fail (both in `tests/unit/senior/17-live-assistant/fix-a4.test.ts`); browser tests pass except the 4 known failures in KNOWN-FAILURES.md |
| The two failures and similar inputs | a throw-away vitest probe of `detectEmergencyActions` and `evaluateRules` with Node 24 (deleted) | confirmed: see below |
| Guard | PRECHECK.md "Guard" section | nothing flagged |

Judging the findings (FINDINGS.md matches PRECHECK.md):
- N1 (F1) real. `detectEmergencyActions('The gas boiler water pipe is leaking.')` gives `['gasSmell']`. In `sendAssistantMessage` (`src/modules/assistant/service.ts`) any emergency key stores the emergency answer and returns without asking the AI, so this user is told to leave the house instead of getting help with a water leak. The same happens in Arabic: `'أنبوب الماء في سخان الغاز يتسرب'` gives `['gasSmell']`.
- N2, N3, N4 (F2) real, same reason. `'Avoid contact between bleach and your eyes.'`, `'Protect your eyes from bleach splashes.'` and `'Exposure to bleach is harmful to your eyes.'` each give `['chemicalContact']`. Arabic general warnings do too: `'الكلور ضار على العين'` and `'التعرض للكلور مضر للجلد'` give `['chemicalContact']`.
- The safety rules (`content/safety/rules.json` through `evaluateRules`) raise no emergency rule for any of these texts, so the problem is only in the assistant's own matcher.

## Reviewer fixes
None.

## Required changes
For the Opus fixer. Keep every existing must-raise case raising (a missed real gas leak or chemical splash is worse than a false alarm): `fix-a2.test.ts`, `fix-a3.test.ts`, `fix-a4.test.ts`, `emergency.edge.test.ts`, `tests/unit/assistant/rules.test.ts` must all pass unchanged.

1. `src/modules/assistant/service.ts`, `matchesEmergencyProximity`, gas rule: a leak that belongs to a water (or other competing substance) pipe must not count as a gas leak. Add a list of conduit words (English: pipe, pipes, line, lines, hose, hoses, tube, tubes, tank, tanks, valve, valves, supply, fitting, fittings, connection, connections; Arabic in normalised form: انبوب, انابيب, ماسوره, مواسير, خرطوم, خراطيم, بربيش, وصله, صمام, خزان). When the tokens before the leak word (within the rule's `maxDistance`) hold a competitor next to a conduit word, in either order ("water pipe", "أنبوب الماء"), with no hard blocker between that phrase and the leak word, and the gas word itself is not next to a conduit word ("gas pipe", "أنبوب الغاز"), skip the pair. Expected: `'The gas boiler water pipe is leaking.'`, `'The water pipe of the gas boiler is leaking.'` and `'أنبوب الماء في سخان الغاز يتسرب'` give `[]`; `'The gas water heater is leaking.'`, `'The gas pipe near the water tank is leaking.'`, `'The gas pipe under the sink is leaking.'` and `'أنبوب الغاز تحت الحوض فيه تسريب'` still give `['gasSmell']`.
2. Same function, chemical-contact rules: protective and avoidance wording must not count as contact. Treat "protect", "protecting", "shield" like the existing negations before the pair, let a gap made only of possessive words (my, your, his, her, its, our, their, the) or of the contact nouns ("contact", "exposure") count as direct, and do not apply this when a contrast word ("but", "yet", "however", "لكن") sits between the pair. Expected: `'Avoid contact between bleach and your eyes.'` and `'Protect your eyes from bleach splashes.'` give `[]`; `'I tried to protect my eyes but bleach splashed in them'`, `'I was not wearing goggles and bleach got in my eyes'` and `'Bleach affected my skin.'` still give `['chemicalContact']`.
3. Same function, chemical-contact rules: a general hazard statement is not an incident. A hazard word between the substance and the body part (English: harmful, dangerous, hazardous, toxic, unsafe, irritating, corrosive; Arabic as a whole token without ال: ضار, مضر, خطير, سام, مؤذي, مهيج) skips the pair. Expected: `'Exposure to bleach is harmful to your eyes.'`, `'الكلور ضار على العين'` and `'التعرض للكلور مضر للجلد'` give `[]`; `'دخل الكلور الخطير في عيني'` (attributive "the dangerous chlorine") and `'تعرضت عيني للكلور.'` still give `['chemicalContact']`.
4. Add `tests/unit/assistant/emergency-false-alarms.test.ts` holding every input in items 1 to 3, both directions, so each rule is tested with more than one example in both languages (MISTAKES-TO-AVOID item 16). Keep the tester's `fix-a4.test.ts` unchanged; it must pass.
5. Run every check before handing back (typecheck, lint, all unit tests, build, all browser tests), as MISTAKES-TO-AVOID item 6 says.

## Suggestions
None for this round. The full read of the task against the brief comes in the fresh review of the fix.

## New mistakes to avoid
- Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]

Run usage: model=claude-opus-5-5 tokens_in=~180000 tokens_out=~9000 paid_by="Duet credit" minutes=~12

VERDICT: CHANGES REQUIRED
