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
