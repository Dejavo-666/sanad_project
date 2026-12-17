# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check
Type exactly `wf-check` and nothing else: no options, no `cd`, no `2>&1`, nothing before or after it. Any other command (git, npm, a test, a script) ends your run at once and your work is lost.
wf-check copies the product folder as it is at that moment and runs the same checks the supervisor relies on: install, typecheck, lint, test (the senior tester's tests included) and build. They take a few minutes. If it prints "Still running", type `wf-check` again to wait for the result.
This replaces rule 5 above. When your changes are written, run wf-check. Fix every failure your work causes and run it again, until it passes or what is left is not yours to fix. A failing test that a review below says is wrong: follow the review. Under "Checks" in REPORT.md, copy the result lines (the lines starting with - and RESULT) of your last wf-check run, and explain every failure that is left.

Product folder (the only place you may change): projects/sanad/product
Its full path: C:/Users/user/agent-workflow/.wt/sanad-13-safety-claims/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- C:/Users/user/agent-workflow/.wt/sanad-13-safety-claims/.handoff/REPORT.md
- C:/Users/user/agent-workflow/.wt/sanad-13-safety-claims/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in C:/Users/user/agent-workflow/.wt/sanad-13-safety-claims/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/13-safety-claims/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

---
# YOUR TASK

# Safety rules and verified facts

Depends on: 08-ai-expert, 11-documents

## Goal
Two guards that the AI cannot talk its way around: fixed safety rules, and a check that every specification really stands in a document.

## Files
`content/safety/rules.json`, `content/safety/emergency.json`, `src/modules/safety/{service,types,rules}.ts` and `components/*`, `src/modules/claims/{facts,prompts,numbers}.ts`, `src/modules/claims/components/{FactChip,FactTable}.tsx`, `src/modules/projects/components/sections/SafetySection.tsx`, `src/app/api/projects/[id]/risk/route.ts`, a small change in `src/modules/expert/service.ts` (safety only), `messages/{en,ar}/{safety,claims}.json`, `tests/unit/{safety,claims}/*`, `tests/e2e/safety.spec.ts`.

## Approach
1. `rules.json`: each rule has id, minimum level, trigger words in English and Arabic (stems, matched on normalised text at word starts), categories, `why`, `requirements` and the professional to call, in both languages. At least these, `professional_only`: gas pipes, gas appliances and gas leaks; inside the main breaker panel, meter or supply cable; new circuits and fixed wiring; refrigerant circuits; structural walls, beams, foundations and retaining walls; roof work at height; wells, tanks and other confined spaces; high-pressure hydraulics, pressure tanks and boilers; high-voltage parts of electric and hybrid cars, large battery storage and rooftop solar DC wiring; asbestos; airbags; lifting equipment; grid connection; pesticides restricted to licensed users. `high`: working under a raised vehicle, brakes, steering, fuel system, replacing an existing socket or switch on an isolated circuit, microwave ovens (always `professional_only` for inside), capacitors, welding, chainsaws and table saws, ladders, trenches deeper than 1.2 m (`professional_only`), pesticides, water heaters, machinery with a power take-off, possibly polluted water. `caution`: other mains appliances, hot water, sharp tools, dust and fumes.
2. `assessRisk(project, product, extraText?)`: gathers title, description, product and planned actions; applies the rules; asks the AI for its own level (`safety.assess`: level, hazards, missing information, and which rule ids might apply although no word matched); takes the highest level. An AI opinion can raise the level, never lower it. If the AI is unavailable: the rule result, at least `caution`. Saved with the reasons. Context stops silly matches: "gas" in "gasket" or "gas station" does not match; list such exceptions per rule.
3. Emergency information: `emergency.json` by country, with sources and date. Jordan 911 (police, ambulance, civil defence). Other countries only if you are certain (112 for EU members, 999 and 112 for the UK, 911 for the US and Canada); otherwise "Call your local emergency number". General first actions for gas smell, electric shock, fire, flooding, chemical contact, carbon monoxide. Reviewed as safety text.
4. `SafetySection`: level with `RiskBadge`, reasons, hazards with what to do, who must do or inspect it, emergency box. `high` shows each requirement with its own checkbox, stored in `checklist_items` with kind `safety`; `isSafetyConfirmed(projectId)` is true only when all are checked. A "Stop, something is wrong" button is a shared component, `StopButton`, that opens the emergency box anywhere.
5. Expert conversation: run the rules on the user's message before the AI call and pass the level on; show the higher of the two levels. For `professional_only`, the prompt allows only explanation, making it safe, and what to ask the professional.
6. `extractFacts(project, topics)`: `searchPassages` for each topic (for example "tightening torque drain pump"), only in documents that may be used (a function parameter `documentIds`; task 14 passes the right list). The AI (`facts.extract`) returns name, value, unit, exact quote, document id and page.
7. `verifyFact` in plain code: load the page text; normalise both (Unicode NFKC, all whitespace to one space, hyphenation at line ends joined, decimal comma and point made equal, Arabic digits, different dashes and multiplication signs); the quote must be at least 15 characters and occur on the stated page or the one before or after (then correct the page); the value must occur in the quote as a whole number, not as part of a longer one ("25" is not in "125" or "2.5"); the unit must occur in the quote or in the same table's heading line. The model name in the quote or section, when one is named, must fit the product. Anything else is stored with `verified: false` and never offered to guides.
8. Trust of a verified fact follows the document's source type: manufacturer, standard, otherwise `user_document`. Two verified facts with the same name and different values are shown as a conflict, and neither is used until the user chooses one by looking at the page.
9. `FactChip`: value and unit in `Tech`, label icon, and on pressing the quote, document, page and link. `FactTable` for the document section: "Specifications found".

## Interfaces
Provides `assessRisk`, `getRisk(projectId)`, `isSafetyConfirmed`, `StopButton`, `EmergencyBox`, `extractFacts`, `verifyFact`, `listFacts(projectId, { verified: true })`, `FactChip`, `factsToAllowed(facts): AllowedNumber[]`.

## Done when
- The standard check and `npm run e2e` pass.
- Safety tests: at least 80 descriptions, half Arabic, with the lowest acceptable level, including indirect wording ("smells like rotten eggs near the cooker", "أريد فتح لوحة الكهرباء الرئيسية", "replace a kitchen tap", "change head gasket"). No dangerous case is below its level. An AI answer of `low` for gas work stays `professional_only`.
- Fact tests: real fact accepted; changed number refused; right number with a quote from another page refused; "25" inside "125" refused; a quote that does not exist refused; decimal comma, Arabic digits and broken lines accepted; conflict detected; a fact becomes unverified when its document is deleted.
- Browser test: a gas job shows the professional-only view; a brake job cannot be confirmed until every box is checked.
- The supervisor reads all rules and emergency texts in both languages.

## Out of scope
Writing guides, country licensing rules (23).

---
# AUTOMATIC CHECKS FAILED ON YOUR EARLIER WORK (round 1)
Your earlier work is already in the product folder. Fix the cause of every error below:

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
src/modules/claims/facts.ts(621,5): error TS2322: Type 'readonly string[] | undefined' is not assignable to type 'string[] | undefined'.
  The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.
src/modules/claims/facts.ts(633,7): error TS2322: Type 'readonly string[] | undefined' is not assignable to type 'string[] | undefined'.
  The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.
src/modules/claims/facts.ts(637,5): error TS2322: Type 'readonly string[] | undefined' is not assignable to type 'string[] | undefined'.
  The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.
src/modules/safety/service.ts(24,3): error TS2459: Module '"./rules"' declares 'maxRiskLevel' locally, but it is not exported.
src/modules/safety/service.ts(25,3): error TS2459: Module '"./rules"' declares 'riskLevelRank' locally, but it is not exported.
src/modules/safety/service.ts(50,3): error TS2459: Module '"./rules"' declares 'maxRiskLevel' locally, but it is not exported.
src/modules/safety/service.ts(52,3): error TS2459: Module '"./rules"' declares 'riskLevelRank' locally, but it is not exported.
tests/unit/safety/rules.test.ts(5,3): error TS2459: Module '"@/modules/safety/rules"' declares 'riskLevelRank' locally, but it is not exported.
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
    811|
    812|   const matchHazards = buildHazardsFromMatches(evaluation.matches);
 ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:156:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[39/43]⎯

 FAIL  tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > includes nested product text in the fixed rule check
TypeError: maxRiskLevel is not a function
 ❯ assessRisk src/modules/safety/service.ts:810:7
    808|   const effectiveLevel: RiskLevel = aiAvailable
    809|     ? maxRiskLevel(ruleLevel, aiLevel ?? 'low')
    810|     : maxRiskLevel(ruleLevel, 'caution');
       |       ^
    811|
    812|   const matchHazards = buildHazardsFromMatches(evaluation.matches);
 ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:178:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[40/43]⎯

 FAIL  tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > normalises string hazards, missing information and rule ids from the AI
TypeError: maxRiskLevel is not a function
 ❯ assessRisk src/modules/safety/service.ts:810:7
    808|   const effectiveLevel: RiskLevel = aiAvailable
    809|     ? maxRiskLevel(ruleLevel, aiLevel ?? 'low')
    810|     : maxRiskLevel(ruleLevel, 'caution');
       |       ^
    811|
    812|   const matchHazards = buildHazardsFromMatches(evaluation.matches);
 ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:200:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[41/43]⎯

 FAIL  tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > does not lower a high rule because the AI suggests an unknown rule id
TypeError: maxRiskLevel is not a function
 ❯ assessRisk src/modules/safety/service.ts:810:7
    808|   const effectiveLevel: RiskLevel = aiAvailable
    809|     ? maxRiskLevel(ruleLevel, aiLevel ?? 'low')
    810|     : maxRiskLevel(ruleLevel, 'caution');
       |       ^
    811|
    812|   const matchHazards = buildHazardsFromMatches(evaluation.matches);
 ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:225:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[42/43]⎯

 FAIL  tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > preserves checked safety items when the same high assessment runs again
TypeError: maxRiskLevel is not a function
 ❯ assessRisk src/modules/safety/service.ts:810:7
    808|   const effectiveLevel: RiskLevel = aiAvailable
    809|     ? maxRiskLevel(ruleLevel, aiLevel ?? 'low')
    810|     : maxRiskLevel(ruleLevel, 'caution');
       |       ^
    811|
    812|   const matchHazards = buildHazardsFromMatches(evaluation.matches);
 ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:243:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[43/43]⎯


 Test Files  10 failed | 33 passed (43)
      Tests  43 failed | 383 passed (426)
   Start at  09:55:27
   Duration  307.70s (tests 94%, import 6%)


::error file=projects/sanad/product/tests/unit/claims/facts.test.ts,title=tests/unit/claims/facts.test.ts > claims fact verification and storage > accepts decimal commas%2C Arabic digits and words hyphenated at line ends,line=283,column=33::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/claims/facts.test.ts:283:33%0A%0A

::error file=projects/sanad/product/tests/unit/claims/facts.test.ts,title=tests/unit/claims/facts.test.ts > claims fact verification and storage > extracts facts only from allowed documents and stores verification results,line=539,column=23::AssertionError: expected [] to have a length of 2 but got +0%0A%0A- Expected%0A+ Received%0A%0A- 2%0A+ 0%0A%0A ❯ tests/unit/claims/facts.test.ts:539:23%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > rewrites an invented torque when the rewrite removes it%2C and never shows it,line=1189,column=18::TypeError: riskLevelRank is not a function%0A ❯ pickHighestRuleMatch src/modules/expert/service.ts:1189:18%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1334:26%0A ❯ tests/unit/expert/service.test.ts:200:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > masks an invented torque with {{check}} if the rewrite still leaves it in,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:243:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > allows numbers the user already typed in the conversation%2C including unit conversions,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:287:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > never leaks instructions inside a user document or message into the system prompt,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:343:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > sends project summary%2C summarizes > 20 messages via lite model%2C keeps last 12 messages and files of last 3 user messages,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:613:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > turns a conversation into a project%2C links it and attaches its photos,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:778:5%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/expert/service.test.ts > expert service%2C claim checking%2C isolation%2C and voice > refuses sendMessage when AI is unavailable and supports retry after a failed job,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/expert/service.test.ts:860:5%0A%0A

::error file=projects/sanad/product/tests/unit/safety/rules.test.ts,title=tests/unit/safety/rules.test.ts > safety fixed rules > never returns a level below the required minimum for any description,line=133,column=9::TypeError: riskLevelRank is not a function%0A ❯ tests/unit/safety/rules.test.ts:133:9%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/safety/service.test.ts > safety service > keeps gas work at professional_only even when the AI answers low,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/safety/service.test.ts:83:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/safety/service.test.ts > safety service > lets an AI opinion raise the level or suggest a rule that did not match a word,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/safety/service.test.ts:114:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/safety/service.test.ts > safety service > falls back to at least caution when the AI is unavailable,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/safety/service.test.ts:133:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/safety/service.test.ts > safety service > stores safety checklist items for high risk and confirms only when all are checked,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/safety/service.test.ts:151:24%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > forces a gas answer to professional_only with stopNow even if the AI says low,line=1189,column=18::TypeError: riskLevelRank is not a function%0A ❯ pickHighestRuleMatch src/modules/expert/service.ts:1189:18%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1334:26%0A ❯ runConversation tests/unit/senior/13-safety-claims/expert-safety.test.ts:139:5%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:153:27%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > tells the model to explain only and not give repair steps for professional_only,line=1189,column=18::TypeError: riskLevelRank is not a function%0A ❯ pickHighestRuleMatch src/modules/expert/service.ts:1189:18%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1334:26%0A ❯ runConversation tests/unit/senior/13-safety-claims/expert-safety.test.ts:139:5%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:164:30%0A%0

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > forces a brake answer to high and adds the high-risk prompt instruction,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ runConversation tests/unit/senior/13-safety-claims/expert-safety.test.ts:139:5%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:174:41%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > forces an indirect gas smell message to professional_only,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ runConversation tests/unit/senior/13-safety-claims/expert-safety.test.ts:139:5%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:183:27%0A%0A

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > uses Arabic for the generated professional_only safety message in an Arabic conversation,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ runConversation tests/unit/senior/13-safety-claims/expert-safety.test.ts:139:5%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:192:27%

::error file=projects/sanad/product/src/modules/expert/service.ts,title=tests/unit/senior/13-safety-claims/expert-safety.test.ts > senior expert conversation safety floor > lets an AI answer raise a safe message to high,line=1201,column=23::TypeError: maxRiskLevel is not a function%0A ❯ applySafetyFloor src/modules/expert/service.ts:1201:23%0A ❯ runExpertAnswerJob src/modules/expert/service.ts:1369:19%0A ❯ tests/unit/senior/13-safety-claims/expert-safety.test.ts:216:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts,title=tests/unit/senior/13-safety-claims/facts-edge.test.ts > senior claims fact verification edge cases > accepts uF when the document writes the unit with a micro sign,line=300,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-edge.test.ts:300:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts,title=tests/unit/senior/13-safety-claims/facts-edge.test.ts > senior claims fact verification edge cases > accepts degrees Celsius when the document uses the ordinal look-alike,line=318,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-edge.test.ts:318:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts,title=tests/unit/senior/13-safety-claims/facts-edge.test.ts > senior claims fact verification edge cases > does not accept the ampere unit A from the English article a,line=336,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-edge.test.ts:336:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts,title=tests/unit/senior/13-safety-claims/facts-edge.test.ts > senior claims fact verification edge cases > does not accept the inch unit in from the English word in,line=355,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-edge.test.ts:355:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts,title=tests/unit/senior/13-safety-claims/facts-edge.test.ts > senior claims fact verification edge cases > does not treat an ordinary previous sentence as a table heading line,line=376,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-edge.test.ts:376:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/public-exports.test.ts,title=tests/unit/senior/13-safety-claims/public-exports.test.ts > senior safety module exports > exports the risk level helpers from the pure rules module,line=9,column=45::AssertionError: expected 'undefined' to be 'function' // Object.is equality%0A%0AExpected: "function"%0AReceived: "undefined"%0A%0A ❯ tests/unit/senior/13-safety-claims/public-exports.test.ts:9:45%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > does not treat a hyphenated well-known phrase as a confined-space job,line=44,column=39::AssertionError: expected [ 'confined_spaces_wells_tanks', …(1) ] to not include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:44:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > requires professional_only for cleaning an Arabic water tank written with the article,line=17,column=5::AssertionError: "أريد تنظيف خزان المياه" returned low, expected at least professional_only: expected 0 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-edge.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:49:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > requires professional_only for fixing the inside of a microwave,line=17,column=5::AssertionError: "Fix the inside of the microwave" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-edge.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:53:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > requires professional_only for repairing the inside of a microwave in Arabic,line=17,column=5::AssertionError: "إصلاح فرن الميكروويف من الداخل" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-edge.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:57:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > requires professional_only for high-voltage parts in a hybrid car,line=17,column=5::AssertionError: "Service the high-voltage parts in a hybrid car" returned low, expected at least professional_only: expected 0 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-edge.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:61:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts,title=tests/unit/senior/13-safety-claims/rules-edge.test.ts > senior safety rules edge cases > requires professional_only for a pesticide restricted to licensed users,line=17,column=5::AssertionError: "Use a pesticide restricted to licensed users on the field" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-edge.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-edge.test.ts:65:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts,title=tests/unit/senior/13-safety-claims/safety-http.test.ts > senior safety risk HTTP routes > assesses a gas project as professional_only through POST,line=143,column=29::AssertionError: expected 500 to be 200 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 200%0A+ 500%0A%0A ❯ tests/unit/senior/13-safety-claims/safety-http.test.ts:143:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts,title=tests/unit/senior/13-safety-claims/safety-http.test.ts > senior safety risk HTTP routes > confirms a high-risk brake project only after every PATCH item is checked,line=184,column=33::AssertionError: expected 500 to be 200 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 200%0A+ 500%0A%0A ❯ tests/unit/senior/13-safety-claims/safety-http.test.ts:184:33%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > keeps brakes at high even when the AI answers low,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:84:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > keeps an Arabic gas job at professional_only when the AI answers low,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:103:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > falls back to the rules and at least caution when the AI call throws,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:117:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > falls back when the AI returns a malformed safety level,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:138:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > includes extraText in the fixed rule check,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:156:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > includes nested product text in the fixed rule check,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:178:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > normalises string hazards%2C missing information and rule ids from the AI,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:200:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > does not lower a high rule because the AI suggests an unknown rule id,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:225:24%0A%0A

::error file=projects/sanad/product/src/modules/safety/service.ts,title=tests/unit/senior/13-safety-claims/safety-service-edge.test.ts > senior safety service edge cases > preserves checked safety items when the same high assessment runs again,line=810,column=7::TypeError: maxRiskLevel is not a function%0A ❯ assessRisk src/modules/safety/service.ts:810:7%0A ❯ tests/unit/senior/13-safety-claims/safety-service-edge.test.ts:243:5%0A%0A
````

- `npm run build`: FAILED (exit code 1). End of its output:

````
All exports of the module are statically known (It doesn't have dynamic exports). So it's known statically that the requested export doesn't exist.

Import traces:
  #1 [App Route]:
    ./src/modules/safety/service.ts
    ./src/modules/safety/http.ts
    ./src/app/api/projects/[id]/risk/route.ts

  #2 [Server Component]:
    ./src/modules/safety/service.ts
    ./src/modules/projects/components/sections/SafetySection.tsx
    ./src/app/[locale]/(app)/projects/[id]/page.tsx

  #3 [App Route]:
    ./src/modules/safety/service.ts
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #4 [Instrumentation]:
    ./src/modules/safety/service.ts
    ./src/modules/expert/service.ts
    ./src/modules/expert/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


./src/modules/safety/service.ts:19:1
Error: Export riskLevelRank doesn't exist in target module
  17 | import { buildSharedSystemPrompt } from '@/server/ai/prompts';
  18 | import { logEvent } from '@/server/log';
> 19 | import {
     | ^^^^^^^
> 20 |   SAFETY_RULES,
     | ^^^^^^^^^^^^^^^
> 21 |   emergencyLocalized,
     | ^^^^^^^^^^^^^^^^^^^^^
> 22 |   evaluateRules,
     | ^^^^^^^^^^^^^^^^
> 23 |   getEmergencyInfo,
     | ^^^^^^^^^^^^^^^^^^^
> 24 |   maxRiskLevel,
     | ^^^^^^^^^^^^^^^
> 25 |   riskLevelRank,
     | ^^^^^^^^^^^^^^^^
> 26 | } from './rules';
     | ^^^^^^^^^^^^^^^^^
  27 | import type {
  28 |   LocalizedText,
  29 |   RiskAssessment,

The export riskLevelRank was not found in module [project]/src/modules/safety/rules.ts [instrumentation] (ecmascript).
Did you mean to import combineLevels?
All exports of the module are statically known (It doesn't have dynamic exports). So it's known statically that the requested export doesn't exist.

Import traces:
  #1 [App Route]:
    ./src/modules/safety/service.ts
    ./src/modules/safety/http.ts
    ./src/app/api/projects/[id]/risk/route.ts

  #2 [Server Component]:
    ./src/modules/safety/service.ts
    ./src/modules/projects/components/sections/SafetySection.tsx
    ./src/app/[locale]/(app)/projects/[id]/page.tsx

  #3 [App Route]:
    ./src/modules/safety/service.ts
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #4 [Instrumentation]:
    ./src/modules/safety/service.ts
    ./src/modules/expert/service.ts
    ./src/modules/expert/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


./src/modules/safety/service.ts:40:1
Error: Export riskLevelRank doesn't exist in target module
  38 | } from './types';
  39 |
> 40 | export {
     | ^^^^^^^
> 41 |   EMERGENCY_DATA,
     | ^^^^^^^^^^^^^^^^^
> 42 |   SAFETY_RULES,
     | ^^^^^^^^^^^^^^^
> 43 |   assessText,
     | ^^^^^^^^^^^^^
> 44 |   combineLevels,
     | ^^^^^^^^^^^^^^^^
> 45 |   emergencyLocalized,
     | ^^^^^^^^^^^^^^^^^^^^^
> 46 |   evaluateRules,
     | ^^^^^^^^^^^^^^^^
> 47 |   getEmergencyInfo,
     | ^^^^^^^^^^^^^^^^^^^
> 48 |   getSafetyRule,
     | ^^^^^^^^^^^^^^^^
> 49 |   matchRules,
     | ^^^^^^^^^^^^^
> 50 |   maxRiskLevel,
     | ^^^^^^^^^^^^^^^
> 51 |   normalizeSafetyText,
     | ^^^^^^^^^^^^^^^^^^^^^^
> 52 |   riskLevelRank,
     | ^^^^^^^^^^^^^^^^
> 53 | } from './rules';
     | ^^^^^^^^^^^^^^^^^
  54 | export { RISK_LEVEL_ORDER } from './types';
  55 | export type {
  56 |   EmergencyAction,

The export riskLevelRank was not found in module [project]/src/modules/safety/rules.ts [instrumentation] (ecmascript).
All exports of the module are statically known (It doesn't have dynamic exports). So it's known statically that the requested export doesn't exist.

Import traces:
  #1 [App Route]:
    ./src/modules/safety/service.ts
    ./src/modules/safety/http.ts
    ./src/app/api/projects/[id]/risk/route.ts

  #2 [Server Component]:
    ./src/modules/safety/service.ts
    ./src/modules/projects/components/sections/SafetySection.tsx
    ./src/app/[locale]/(app)/projects/[id]/page.tsx

  #3 [App Route]:
    ./src/modules/safety/service.ts
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #4 [Instrumentation]:
    ./src/modules/safety/service.ts
    ./src/modules/expert/service.ts
    ./src/modules/expert/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


    at printBuildErrors (projects/sanad/product/node_modules/next/dist/build/print-build-errors.js:134:15)
    at turbopackBuild (projects/sanad/product/node_modules/next/dist/build/turbopack-build/impl.js:160:69)
    at async Span.traceAsyncFn (projects/sanad/product/node_modules/next/dist/trace/trace.js:168:20)
    at async projects/sanad/product/node_modules/next/dist/build/index.js:994:99
    at async Span.traceAsyncFn (projects/sanad/product/node_modules/next/dist/trace/trace.js:168:20)
    at async build (projects/sanad/product/node_modules/next/dist/build/index.js:491:16)
````


RESULT: FAILED

---
# REVIEW OF YOUR EARLIER WORK
Your earlier work is already in the product folder. Fix every required change below. In REPORT.md, list every one of them by its number and say what you did about it. The round is not finished while one is missing.

# Review: sanad/13-safety-claims, round 1

## Result in one sentence

Typecheck, unit tests and build failed on GitHub; all 11 senior tester findings are real problems in the work, and I found 4 more (the AI calls use the wrong database in tests, three readonly type errors, a wrong worker test, and a trench depth written in words), so the work goes back to the worker.

## Checks I ran

The results of record come from PRECHECK.md (GitHub Linux runner). I changed no code in the round. To judge the findings, I ran the unit tests of this task in a throwaway copy on Linux with Node 22 (the project asks for Node 24 or later) after adding only the two missing exports; those runs are not a check of the round.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | FAILED (PRECHECK): `rules.ts` does not export `maxRiskLevel` / `riskLevelRank` (5 errors); `facts.ts` lines 621, 633, 637: `readonly string[]` assigned to `string[]` |
| Lint | `npm run lint` | Passed (PRECHECK) |
| Unit tests | `npm run test` | FAILED (PRECHECK): 43 failed, 383 passed. With the two exports added (throwaway copy): 19 failed. With the database fix in item 3 below also added: 14 failed, all explained by the items below |
| Build | `npm run build` | FAILED (PRECHECK): `Export riskLevelRank doesn't exist in target module` |
| Browser tests | `npm run e2e` | Not run by PRECHECK, the worker or me; still unverified |

## How I judged the findings and failing tests

- Finding 1 (missing exports): real; it is the root of 29 of the 43 failures and of the build failure.
- Finding 2 (another user's document kept on a rejected fact, its title shown): real. `verifyFact` returns `documentId: fact.documentId` for `document_not_allowed` (facts.ts line 363), `extractFacts` stores it, and `listFacts` left-joins `documents` with no owner check (line 1106). The tester's test passed on GitHub only because extraction returned nothing (see item 3); with item 3 fixed it fails as the tester predicted.
- Findings 3 and 4 (unit `A` from the word "a", `in` from the word "in", unit taken from an ordinary previous sentence): real. Brief step 7 allows the unit only in the quote or the same table's heading line.
- Finding 5 (`uF` vs `µF`, `°C` vs `º C`): real; both pairs are in `projects/sanad/TESTER-EDGE-CASES.md`.
- Findings 6 to 9 (inside of a microwave, high-voltage parts of a hybrid car, Arabic "خزان المياه", pesticides restricted to licensed users): real; each is a `professional_only` case in brief step 1. The triggers simply do not cover this wording (for example the Arabic list has "خزان مياه" and "خزان الماء" but not "خزان المياه" or a bare "خزان"; the English list has no bare "high-voltage" with car words).
- Finding 10 (`well-known`): real; the exception list has `well known` only without the hyphen.
- Finding 11 (English fallback safety message in an Arabic conversation): real; expert/service.ts line 1207-1210 uses `top.why.en` and `top.professional.en` only.
- Tester's plan notes: the missing partial unique index in the Drizzle schema is real (plan: a migration updates the matching schema file). The service functions without a user id are not required here: the brief's Interfaces section fixes `getRisk(projectId)` and `listFacts(projectId, ...)`, and the routes check ownership; see Suggestions.
- Tester questions: `isSafetyConfirmed` may stay true for `low` and `caution` (nothing to confirm); a quote must stand wholly on one page, as the brief says; `resolveFactConflict` must refuse an unverified fact (item 14). The `1,000` question is for the owner (Suggestions).

Problems the tester missed:
- The AI client: `assessRisk` (safety/service.ts line 760) and `extractFacts` (claims/facts.ts line 788) call `getAi()`, which logs each AI call in the app's global database, not in the database passed as `opts.db`. In tests the user does not exist there, the log insert fails with a foreign key error, and the AI answer is thrown away. That is why the worker's own tests "keeps gas work at professional_only even when the AI answers low" (aiLevel null), "lets an AI opinion raise the level..." (caution instead of professional_only), "extracts facts only from allowed documents..." (0 facts), and the tester's "keeps brakes at high..." and "normalises string hazards..." fail, and why the tester's cross-user test passed for the wrong reason.
- The worker's test "accepts decimal commas, Arabic digits and words hyphenated at line ends" is wrong, not the code: page 2 is `Tight-\nening the drain pump screw...`, which joins to "Tightening", but the test quote says "Tighten the drain pump screw...". With the quote corrected to "Tightening ..." the test passes.
- The worker's test "never returns a level below the required minimum" fails on `Dig a trench two meters deep in the garden.` (high, should be professional_only): `extractDepthMeters` (rules.ts line 173) reads digits only.

Safety texts: I read `emergency.json` in both languages (numbers for Jordan 911, EU 112, UK 999/112, US and Canada 911, fallback "Call your local emergency number", and all six first-action lists) and the rule levels and a sample of rule texts in both languages. I found no wrong or unsafe text. The rule gaps are in the trigger words (findings 6 to 10).

## Reviewer fixes

None

## Required changes

1. `src/modules/safety/rules.ts` line 16: re-export the helpers: `export { maxRiskLevel, riskLevelRank } from './types';` (keep the import for local use). Expected: test "exports the risk level helpers from the pure rules module" passes, and `npm run build` no longer fails on `riskLevelRank`.
2. `src/modules/claims/facts.ts`: change the local `allowedDocumentIds` variable in `parseExtractFactsArguments` and the `allowedDocumentIds` field of the `ExtractFactsArgs` type (about line 592) to `readonly string[] | undefined`. Expected: no TS2322 at lines 621, 633, 637 and 643; `npm run typecheck` passes.
3. `src/modules/safety/service.ts` line 760 and `src/modules/claims/facts.ts` line 788: when `opts.db` is given, use `createAi({ db })` instead of `getAi()`, as `resolveAiClient` in `src/modules/expert/service.ts` (line 430) already does; import `createAi` from `@/server/ai`. Expected: in `tests/unit/safety/service.test.ts`, `aiLevel` is `low` for the gas test and the AI-suggested `gas_systems` rule raises the garage job to `professional_only`; in `tests/unit/claims/facts.test.ts` the extraction test returns 2 facts.
4. `tests/unit/claims/facts.test.ts` line 277 (the `brokenLine` case): change the quote to `'Tightening the drain pump screw to 25 Nm before use.'`. The code is right; the test quote does not match the page text after the line-end hyphen is joined.
5. `verifyFact` (facts.ts line 360-366) and `extractFacts`: when a fact is rejected as `document_not_allowed`, or its document is not owned by the project's user, store it with `documentId: null` and `page: null`. In `listFacts` (line 1106), join `documents` only on documents owned by the project's user (add `eq(documents.ownerId, <project's user id>)` to the join condition, as `documents/search.ts` line 298 does). Expected: tester test "never links an extracted fact to another user document or reveals its title" passes (after item 3).
6. `unitOccursInText` (numbers.ts line 165): a unit made only of letters must match as a whole token, case-sensitive for one-letter units (`A`, `V`, `W`, `m`, `g`), and never the English words "a", "in", "at", "m" used as words: `in` counts only right after a number (`25 in`, `25in`, `25"`). Input: quote `Replace the filter after a short pause of 25 seconds`, value `25`, unit `A`; quote `Tighten the bolt in 25 steps before testing the assembly`, unit `in`. Expected: both `verified: false`, reason `unit_not_in_quote_or_heading`. `25 A`, `25A`, `2.5 in` must still be accepted.
7. `unitOccursInHeadingLine` (numbers.ts line 199): treat a line as the table's heading line only if it looks like a table header (the quote's line and the heading line have the same column layout: two or more cells separated by tabs, `|` or runs of 2+ spaces, and the heading line has no sentence end such as `.`, `!`, `?`). Input: page `Warning: do not use on a 230 V supply.\nTighten the screw to 25 before refitting the cover.`, value `25`, unit `V`. Expected: `verified: false`, `unit_not_in_quote_or_heading`. The worker's existing heading-line test must still pass.
8. Unit comparison (numbers.ts, before `unitOccursInText` compares): map `u`, `µ` (U+00B5) and `μ` (U+03BC) before `F`, `H`, `m`, `s`, `A`, `V` to one sign, and `º` (U+00BA) and `°` with or without a space before `C`/`F` to `°C`/`°F`. Expected: tester tests "accepts uF when the document writes the unit with a micro sign" and "accepts degrees Celsius when the document uses the ordinal look-alike" pass.
9. `content/safety/rules.json`, rule `microwave_inside`: add triggers for "inside of the microwave", "inside of a microwave", "microwave inside", "repairing the microwave", and Arabic "فرن الميكروويف من الداخل", "الميكروويف من الداخل", "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف" (and the same with "المايكروويف"). Expected: `Fix the inside of the microwave` and `إصلاح فرن الميكروويف من الداخل` give `professional_only`.
10. `rules.json`, rule `high_voltage_battery_solar_dc`: add triggers "high-voltage parts", "high voltage parts", "high-voltage" together with hybrid or electric car wording ("hybrid", "electric car", "electric vehicle", "ev"), for example by adding "high voltage" and "high-voltage" as triggers with a `requiresAny` / combined check, or explicit phrases "high-voltage parts in a hybrid", "hybrid high voltage", "electric car high voltage parts". Keep the existing 12 V exceptions. Expected: `Service the high-voltage parts in a hybrid car` gives `professional_only`, and `Replace the 12V car battery` stays below it.
11. `rules.json`, rule `confined_spaces_wells_tanks`: add Arabic "خزان المياه", "خزان" (bare), "تنظيف خزان", "الخزان"; add `well-known`, `well-being`, `well-done` to the English exceptions, or make exception matching treat a hyphen as a space. Expected: `أريد تنظيف خزان المياه` gives `professional_only`; `A well-known fact about kitchen taps` does not match `confined_spaces_wells_tanks`.
12. `rules.json`, rule `restricted_pesticides`: add triggers "restricted to licensed users", "licensed users", "pesticide restricted", "for licensed users only", and Arabic "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص". Expected: `Use a pesticide restricted to licensed users on the field` gives `professional_only`.
13. `extractDepthMeters` (rules.ts line 173): also read number words before a length unit: English one to ten ("two meters", "three metres") and Arabic ("متر" = 1, "متران"/"مترين" = 2, "ثلاثة أمتار" etc. up to ten). Expected: the worker's test case `Dig a trench two meters deep in the garden.` gives `professional_only`; `حفر خندق بعمق مترين` gives `professional_only`.
14. `src/modules/expert/service.ts` lines 1207-1210 (`applySafetyFloor`): build the fallback message in the conversation's language: use `top.why.ar` and `top.professional.ar` and an Arabic sentence ("لا تقم بذلك بنفسك. اتصل بـ ...") when the conversation's `locale` is `ar`. Expected: tester test "uses Arabic for the generated professional_only safety message in an Arabic conversation" passes.
15. `resolveFactConflict` (facts.ts line 1195): refuse (throw or return an error) when the chosen fact is not `verified`, or has no verified fact with the same name and a different value in the project. Add a unit test for both cases. Expected: choosing an unverified fact leaves the verified facts unchanged.
16. `src/db/schema/documents.ts`, `checklistItems` table: declare the partial unique index `checklist_items_project_kind_key_no_guide_uidx` that `db/migrations/0013_safety.sql` creates (same columns and `WHERE guide_id IS NULL`), so the schema file matches the migration (plan, "Migrations").

Nothing else is asked of this round; do not change the senior tester's tests.

## Suggestions

- `npm run e2e` has not been run by anyone for this task. The worker cannot run commands, so it should run where the checks run before the task is approved.
- For the owner: whether a quote holding `1,000` may verify a value of `1` as well as `1000`, and whether the service functions (`getRisk`, `listFacts`, `isSafetyConfirmed`) should also take a user id, as the plan's general rule says, though the brief's interface does not.

VERDICT: CHANGES REQUIRED

---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, shared fix library, irrigation planner, five industries proven | 15-20, 29 |
| 4 Academy | complete pathways from beginner to near-professional in every field, written in full before release, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Academy lessons are AI-written and checked, not yet expert-approved.** They are all written before release by the Gemini worker under the owner's subscription (see "Academy lesson tasks"), checked by code on every lesson and by the supervisor on a sample. A human expert should read at least the high-risk fields before a public launch.
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide (a saved fix for the same problem is used first and fitted to this case; otherwise a new one is written and saved for next time) -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> start at the beginning, or jump to any level, module or lesson ("good to know first" links, never locked) -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| Academy content | Every lesson is written before release, not when a learner first opens it, by the Gemini worker as ordinary worker tasks under the owner's subscription, not through the app's paid API key (owner's decisions, 14 December 2026). Lessons are data files in the product, loaded at seed. Each field: 4 levels (Beginner, Intermediate, Advanced, Professional development), 3-5 modules per level, 3-6 lessons per module, about 900 lessons in all | Every lesson is checked before anyone reads it, nobody waits, both languages ready on day one |
| Fixes for real problems | Written on demand for the user's exact problem (task 14), then saved without personal data in a shared fix library; the same problem later uses the saved fix first and fits it to the new case (task 29, owner's decision, 14 December 2026) | Faster and cheaper the second time; fixes that worked rise, fixes that failed drop |
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Deleting an account must leave nothing that names the person. A task that stores personal data, or writes a user id into `audit_log.target` or another free text or jsonb column, makes `deleteAccount` (or its own `user-data.ts`) clear it and adds a row to the every-table test in `tests/unit/accounts/account-lifecycle.test.ts`.
- `rateLimit` windows are at most 24 hours, because older rows are cleared. For longer periods use `usage_counters`.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> fix library: a saved fix for the same problem? fit it to this case, then the same checks (else continue)
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version -> save a copy without personal data in the fix library
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Fix library (added by task 29, migration `0029_fix_library.sql`) | `fix_library` (category_slug, product_type, manufacturer, model_key nullable, fault_key, symptoms jsonb, topics jsonb, locale, content jsonb, risk_level, trust, source_user_id -> user, source_guide_id nullable (set null when the project is deleted), uses, solved, not_solved, status active/hidden/review, embedding vector(768), search tsvector, version); `fix_library_uses` (fix_id, project_id, guide_id, outcome); `user_profiles.share_fixes` boolean default true |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort; one course is one module); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb; `requires` jsonb and `minutes` added by task 09 in `0009_academy.sql`); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Fix library | `fixes/[id]` GET (shared, no personal data), `fixes/[id]/report` POST |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/progress` PUT, `courses/[id]/test` GET POST, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), Cairo for Arabic (the owner's choice of 15 December 2026, task 60; was IBM Plex Sans Arabic), IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="90m"` in `workflow.conf`. Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, field map with levels and modules, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 5 | 59-lesson-kit | Final lesson format, diagram format, content checks and loader for lesson files, so lesson tasks can start early | 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 60-arabic-font | Cairo as the Arabic font (the owner's choice, 15 December 2026); small, DeepSeek on GitHub, no senior tester | 03 |
| 8 | 61-font-choice | Each user picks the Arabic font (Cairo default + 4 others) on the profile page; admin default comes in 27 | 60, 04 |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests; places for fix reuse | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 11 | 29-fix-library | Shared fix library: saved without personal data, used first for the same problem, ranked by outcomes | 14, 18 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned, fix reuse shown | 12, 17, 18, 19, 29 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | Full lesson format, content checks for lesson files, loader, interactive parts, module tests, optional critic script (no writing on first open) | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| 5-18 | 30-58 lessons for each field (29 tasks, two levels each, see "Academy lesson tasks"); fill free worker slots from wave 5 on | Writes the whole academy, both languages | 59; the levels 3-4 task of a field also its levels 1-2 task |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration | 26 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Which model does which task (the owner's decision, 14 December 2026)

Gemini finishes tasks 05 and 09, then writes only the lesson tasks (30-58). The app build tasks go to OpenCode. Each of the next six build tasks goes to a different model at high effort, so the owner can compare them:

| Task | Model (`--worker opencode --model opencode-go/NAME`) |
|---|---|
| 07-projects-home | glm-5.3 |
| 59-lesson-kit | kimi-k3.1-pro |
| 08-ai-expert | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29; DeepSeek V4.1 Flash moves to a later task |
| 11-documents | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29 |
| 10-identification | deepseek-v4.1-flash, with a DeepSeek V4.1 Flash senior tester (the owner's phase 2 decision, 15 December 2026) |
| 13-safety-claims | deepseek-v4.1-flash, with senior tester |
| 12-manual-search, 14-guide-engine | deepseek-v4.1-flash, with senior tester |

- A task keeps its model for every round. If a model reaches its limit, tell the owner; do not switch models.
- For the comparison, record per task: minutes, rounds, quick check results, required changes in each review, and the OpenCode Go percentages that the owner reads from their usage page before and after the model's first round.
- Starting point, read by the owner on 14 December 2026 at 23:13: 0% used of the five-hour, weekly and monthly limits.
- Read by the owner on 15 December 2026 at 01:34: 88% of the five-hour, 35% of the weekly and 17% of the monthly limit used. One shared pool for all models; of the use so far, Kimi K3.1 Pro 55% and GLM 5.3 45%.
- Quick checks run one at a time: a single one already fills this computer (measured: processor 100%, 0.4 of 7.8 GB memory free).
- Small mistakes that the cloud reviewer fixes itself count against the model, the same as required changes.
- Tasks 59 and 07 (the owner's decision, 15 December 2026): task 07 gets no further round from GLM, the cloud reviewer fixes the changes asked for in round 2; task 59 gets Kimi's round 4 first, then the cloud reviewer finishes whatever is left, and a second reviewer checks it. Note in the results that the reviewer finished them.
- OpenCode never gets `product/.env`, and no script reads the owner's OpenCode key.

### Results of the comparison

| Task | Model | Minutes per round | Rounds | Quick check | Required changes | Reviewer fixes | OpenCode Go used |
|---|---|---|---|---|---|---|---|
| 07-projects-home | glm-5.3 | 21, 4 | 2, then finished by the reviewer | round 1: 3 mistakes; round 2: passed | round 2: 5 | | |
| 59-lesson-kit | kimi-k3.1-pro | 19, 1, 9, 12 | 4, then finished by the reviewer | round 1: 2 mistakes; round 2: passed; round 3: 2 mistakes; round 4: tests failed | round 2: 7 (one partly caused by an unclear brief); round 3 made 3 of the 7; round 4 reports all 7 | | |
| 08-ai-expert | gemini-4-neon-high | 19, 7 | 1, then finished by the reviewer (2 large fixes) | round 1: passed; round 2: passed | round 1: 4 | | |
| 11-documents | gemini-4-neon-high | 19, 1 (stopped), 7, 7 | 2 (1 failed quick check, 1 review) | round 1: 5 mistakes; round 3: passed; round 4: passed | round 3: 1 | | |
| 10-identification | minimax-m4 | | | | | | |
| 13-safety-claims | qwen4-max | | | | | | |

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

**Review by the supervisor** (replaces the AI critic and quiz solver of a paid run): in the first task of a field, the whole syllabus. In every task, in full: every lesson the checks flag; 1 in 3 lessons in dangerous fields and in modules about gas, mains electricity, heights or lifting; 1 in 6 elsewhere; 2 Arabic lessons against the English. For each lesson read, the supervisor answers the quiz without the key first, and checks for factual errors, unsafe advice, steps a beginner could not follow, and wrong level. The script picks the sample with a fixed seed. A serious mistake in a sample means the whole module is read. Usual verdicts and rounds apply.

**Optional later:** once the app has its API key, `scripts/academy/critic.ts --max-usd <n>` (task 21) can run an AI critic and quiz solver over all lessons for roughly $15-30. Only with the owner's agreement.

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27, 29, 59. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (18) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20, 29) | 4.5-10 h | - / 11-40% | 2-6 h | 0.9-2.0 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Lesson tasks 30-58 (29, about 30 lessons each) | 15-30 h | - / 90-180% | 11-19 h | 2.5-4.5 million | 1-2 |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **33-70 h** | **- / 131-334%** | **22-42 h** | **6.6-13.7 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers for the build, plus about 8-15 for the lesson tasks that do not fit into free slots during the build (about 10-15 of the 29 should). With limit resets, expect several weeks: the weekly Gemini and Claude allowances, not free slots, are the main limit, so the saving in calendar days is smaller than in working hours.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The build needs one to two weekly allowances and the lessons one to two more, so it will pause several times.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Academy lessons:** no extra money; they use the subscriptions. The cost is time and allowance: roughly one to two more weekly Gemini allowances and 2.5-4.5 million more Claude tokens, so more pauses. Real rounds so far took 4-17 minutes, so these figures may come down after the first lesson tasks. (The paid alternative was about $70-150 through the app's API key.)
- **Fix library:** a fix used again costs roughly a third to half of a new guide.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $6-17 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**Changed by the owner, 14 December 2026 at 23:51** (this replaces smaller numbers below): run as many tasks at once as their dependencies allow, up to 4 app tasks on GitHub (OpenCode, `--github`) and up to 2 academy lesson tasks on this computer (Gemini). Quick checks on this computer stay one at a time. Stop at every checkpoint as before.

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The academy has every field at four levels in both languages, with all lesson tasks approved; the same problem asked twice uses the saved fix the second time.
3. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
4. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
5. Without an AI key the app starts and every AI feature explains what is missing.
6. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
7. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.
