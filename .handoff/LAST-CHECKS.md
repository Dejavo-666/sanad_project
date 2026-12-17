# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+         },
+         {
+           "causes": [
+             "Air bubbles after draining.",
+           ],
+           "common": false,
+           "diagnose": [
+             "Fill a glass and watch it clear.",
+           ],
+           "fix": [
+             "Run the tap until clear.",
+           ],
+           "problem": "Cloudy water for a short time",
+           "signs": "Water looks milky then clears.",
+         },
+         {
+           "causes": [
+             "Worn valve washer.",
+           ],
+           "common": false,
+           "diagnose": [
+             "Try the main stop valve.",
+           ],
+           "fix": [
+             "Turn off the main supply and fit a new valve.",
+           ],
+           "problem": "Old valve will not shut off",
+           "professionalWhen": "Call a licensed plumber if the main valve will not close.",
+           "signs": "Water keeps flowing when the valve turns.",
+         },
+       ],
+     },
+     "createdAt": "2026-12-17T22:18:32.306Z",
+     "id": "84d1aae5-50ae-457b-860c-f57e956827d8",
+     "locale": "en",
+     "projectId": "3c462ecd-b445-4dd6-88b5-0175a798e210",
+     "riskLevel": "low",
+     "status": "ready",
+     "trust": "general_ai",
+     "updatedAt": "2026-12-17T22:18:32.306Z",
+     "version": 2,
+   },
+   "guideId": "84d1aae5-50ae-457b-860c-f57e956827d8",
+   "message": {
+     "addedToGuide": true,
+     "check": {
+       "canJudge": true,
+       "correct": [
+         "The new cartridge is in place.",
+       ],
+       "decision": "continue",
+       "decisionReason": "Everything matches the step, so you can go on.",
+       "incorrect": [],
+       "inspectCloser": [],
+       "marks": [],
+       "missing": [],
+       "safetyChecks": [],
+       "whyNot": "",
+     },
+     "checks": {
+       "hits": [],
+       "masked": false,
+       "rewritten": false,
+     },
+     "conversationId": "62dfc47a-9be6-4502-b8dd-ed1279d544ed",
+     "createdAt": "2026-12-17T22:18:32.267Z",
+     "expectedPhotoUploadId": null,
+     "feedback": null,
+     "feedbackAt": null,
+     "guideId": "84d1aae5-50ae-457b-860c-f57e956827d8",
+     "id": "3f17f8af-1a98-4603-9661-c7deb35695b7",
+     "inReplyToMessageId": "adcb3e0d-1113-49e5-b92f-edc8800e4bc6",
+     "kind": "check",
+     "locale": "en",
+     "photoUploadId": "fa330a73-53d4-4166-9d78-e4389f01a485",
+     "role": "assistant",
+     "safetyChecks": [],
+     "stepKey": "fit_cartridge",
+     "trust": "general_ai",
+   },
+   "ok": true,
+   "version": 2,
  }

 ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:268:6
    266|         { db },
    267|       ),
    268|     ).rejects.toMatchObject({
       |      ^
    269|       code: 'bad_request',
    270|       status: 400,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat unrelated leak or bleach safety wording as an emergency
AssertionError: expected [ 'gasSmell' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "gasSmell",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:278:7
    276|     expect(
    277|       detectEmergencyActions('There is a water leak near the gas stove…
    278|     ).toEqual([]);
       |       ^
    279|     expect(
    280|       detectEmergencyActions('Keep bleach away from your eyes.'),

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a past fire alarm test as a fire emergency
AssertionError: expected [ 'fire' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "fire",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:285:71
    283|
    284|   it('does not treat a past fire alarm test as a fire emergency', () =…
    285|     expect(detectEmergencyActions('We tested the fire alarm today.')).…
       |                                                                       ^
    286|       [],
    287|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed | 155 passed (156)
      Tests  4 failed | 1627 passed (1631)
   Start at  22:11:36
   Duration  527.90s (tests 93%, import 7%)


::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts,title=tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a passing decisionReason that says it cannot see any problems as a photo problem,line=219,column=36::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:219:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts,title=tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not add a passing check decisionReason as a guide instruction,line=268,column=6::AssertionError: promise resolved "{ ok: true, guide: { …(11) }, …(5) }" instead of rejecting%0A%0A- Expected%0A+ Received%0A%0A- Error {%0A-   "message": "rejected promise",%0A+ {%0A+   "alreadyAdded": false,%0A+   "change": {%0A+     "instructions": [%0A+       "Everything matches the step, so you can go on.",%0A+     ],

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts,title=tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat unrelated leak or bleach safety wording as an emergency,line=278,column=7::AssertionError: expected [ 'gasSmell' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "gasSmell",%0A+ ]%0A%0A ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:278:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts,title=tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a past fire alarm test as a fire emergency,line=285,column=71::AssertionError: expected [ 'fire' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "fire",%0A+ ]%0A%0A ❯ tests/unit/senior/17-live-assistant/fix-a2.test.ts:285:71%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

## Every failure, one per line

F1. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a passing decisionReason that says it cannot see any problems as a photo problem (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:219:36): AssertionError: expected false to be true // Object.is equality
F2. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not add a passing check decisionReason as a guide instruction (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:268:6): AssertionError: promise resolved "{ ok: true, guide: { …(11) }, …(5) }" instead of rejecting
F3. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat unrelated leak or bleach safety wording as an emergency (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:278:7): AssertionError: expected [ 'gasSmell' ] to deeply equal []
F4. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a past fire alarm test as a fire emergency (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:285:71): AssertionError: expected [ 'fire' ] to deeply equal []

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
