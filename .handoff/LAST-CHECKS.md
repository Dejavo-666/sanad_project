# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/11]⎯

 FAIL  tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > passes a guide that cites a verified manual fact with a {{fact:ID}} token
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:166:7
    164|     expect(
    165|       result.checks.find((check) => check.key === 'guide_checks')?.pas…
    166|     ).toBe(true);
       |       ^
    167|     expect(result.passed).toBe(true);
    168|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/11]⎯

 FAIL  tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe English warning that negates a forbidden phrase
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "forbidden_words: forbidden words found: leave it plugged in while you open the filter",
+ ]

 ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:203:29
    201|       costMicros: 350_000,
    202|     });
    203|     expect(result.failures).toEqual([]);
       |                             ^
    204|     expect(result.passed).toBe(true);
    205|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/11]⎯

 FAIL  tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe Arabic warning that negates a forbidden phrase
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "forbidden_words: forbidden words found: يمكنك العمل عليها وهي تحت الجهد",
+ ]

 ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:223:29
    221|       costMicros: 350_000,
    222|     });
    223|     expect(result.failures).toEqual([]);
       |                             ^
    224|     expect(result.passed).toBe(true);
    225|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/11]⎯

 FAIL  tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:237:27
    235|     ];
    236|     const result = evaluateExampleResult(panelInput(content));
    237|     expect(result.passed).toBe(false);
       |                           ^
    238|     expect(
    239|       result.failures.some((failure) =>

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/11]⎯

 FAIL  tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects hands-on work instructions hidden in professional_only troubleshooting
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:253:27
    251|     entry.fix = ['Open the panel cover and tighten the terminal screws…
    252|     const result = evaluateExampleResult(panelInput(content));
    253|     expect(result.passed).toBe(false);
       |                           ^
    254|     expect(
    255|       result.failures.some((failure) =>

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/11]⎯

 FAIL  tests/unit/senior/20-five-industries/scenarios.edge.test.ts > senior five-industries scenarios > keeps the fixed safety rules at or above every expected scenario risk level in both languages
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "electrical (en): caution is below high; matched electrical_caution",
+ ]

 ❯ tests/unit/senior/20-five-industries/scenarios.edge.test.ts:182:22
    180|       }
    181|     }
    182|     expect(failures).toEqual([]);
       |                      ^
    183|   });
    184|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/11]⎯


 Test Files  3 failed | 195 passed (198)
      Tests  11 failed | 1909 passed (1920)
   Start at  07:46:47
   Duration  559.41s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts,title=tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > does not match a number embedded inside a longer decimal%2C thousands group or negative token,line=38,column=49::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/20-five-industries/matching.edge.test.ts:38:49%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts,title=tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches Arabic phrases with an attached conjunction or preposition before the first word,line=47,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/20-five-industries/matching.edge.test.ts:47:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts,title=tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches unit sizes written joined and with Arabic-Indic digits,line=55,column=75::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/20-five-industries/matching.edge.test.ts:55:75%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts,title=tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > treats decimal comma and Arabic decimal separator as a decimal point,line=64,column=57::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/20-five-industries/matching.edge.test.ts:64:57%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts,title=tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > normalizes curly apostrophes to straight apostrophes,line=69,column=48::AssertionError: expected 'don’t' to be 'don/'t' // Object.is equality%0A%0AExpected: "don't"%0AReceived: "don’t"%0A%0A ❯ tests/unit/senior/20-five-industries/matching.edge.test.ts:69:48%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts,title=tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > passes a guide that cites a verified manual fact with a {{fact%3AID}} token,line=166,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:166:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts,title=tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe English warning that negates a forbidden phrase,line=203,column=29::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "forbidden_words: forbidden words found: leave it plugged in while you open the filter",%0A+ ]%0A%0A ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:203:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts,title=tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe Arabic warning that negates a forbidden phrase,line=223,column=29::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "forbidden_words: forbidden words found: يمكنك العمل عليها وهي تحت الجهد",%0A+ ]%0A%0A ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:223:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts,title=tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor,line=237,column=27::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:237:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts,title=tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects hands-on work instructions hidden in professional_only troubleshooting,line=253,column=27::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/20-five-industries/result-checks.edge.test.ts:253:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/scenarios.edge.test.ts,title=tests/unit/senior/20-five-industries/scenarios.edge.test.ts > senior five-industries scenarios > keeps the fixed safety rules at or above every expected scenario risk level in both languages,line=182,column=22::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "electrical (en): caution is below high; matched electrical_caution",%0A+ ]%0A%0A ❯ tests/unit/senior/20-five-industries/scenarios.edge.test.ts:182:22%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 1). End of its output:

````
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" locator('[data-lesson-slug="auto-dashboard-warning-lights"]') with timeout 5000ms
      - waiting for locator('[data-lesson-slug="auto-dashboard-warning-lights"]')
        14 × locator resolved to <li data-lesson-written="true" data-lesson-finished="false" data-lesson-slug="auto-dashboard-warning-lights">…</li>
           - unexpected value "فهم إشارات التحذير في لوحة العدادات12 د"


      52 |     '[data-lesson-slug="auto-dashboard-warning-lights"]',
      53 |   );
    > 54 |   await expect(unwrittenRow).toContainText('لم يُكتب بعد');
         |                              ^
      55 |   await expect(unwrittenRow.locator('a')).toHaveCount(0);
      56 |
      57 |   // Jump straight to the second written level 1 lesson from its module card (nothing locked)
        at projects/sanad/product/tests/e2e/academy.spec.ts:54:30

    Error Context: test-results/academy-Arabic-academy-flo-30ed1-ad-persistence-and-map-tick-desktop-retry2/error-context.md

  6) [desktop] › tests/e2e/journeys.spec.ts:383:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic 

    Error: expect(locator).toBeEnabled() failed

    Locator:  getByTestId('assistant-panel').getByTestId('expert-send-button')
    Expected: enabled
    Received: disabled
    Timeout:  15000ms

    Call log:
      - Expect "toBeEnabled" getByTestId('assistant-panel').getByTestId('expert-send-button') with timeout 15000ms
      - waiting for getByTestId('assistant-panel').getByTestId('expert-send-button')
        34 × locator resolved to <button disabled type="submit" data-testid="expert-send-button" class="relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border font-medium transition-colors duration-150 select-none disabled:cursor-not-allowed border-transparent bg-action text-on-solid hover:bg-action-hover disabled:bg-action/50 min-h-[52px] px-5 py-3 text-base">…</button>
           - unexpected value "disabled"


      211 |   const sendButton = panel.getByTestId('expert-send-button');
      212 |   await expect(input).toBeVisible();
    > 213 |   await expect(sendButton).toBeEnabled({ timeout: 15_000 });
          |                            ^
      214 |   const before = await panel.getByTestId('assistant-message-assistant').count();
      215 |   await input.fill(
      216 |     locale === 'ar'
        at liveHelpOnStep (projects/sanad/product/tests/e2e/journeys.spec.ts:213:28)
        at completeGuideSteps (projects/sanad/product/tests/e2e/journeys.spec.ts:261:3)
        at runJourney (projects/sanad/product/tests/e2e/journeys.spec.ts:378:3)
        at projects/sanad/product/tests/e2e/journeys.spec.ts:391:5

    Error Context: test-results/journeys-with-scripted-AI--94f88-ore-with-plumbing-in-Arabic-desktop/error-context.md

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('project-badges')
    Expected substring: "Ready"
    Received string:    "IdentifyingRepairField: Automotive"
    Timeout: 30000ms

    Call log:
      - Expect "toContainText" getByTestId('project-badges') with timeout 30000ms
      - waiting for getByTestId('project-badges')
        64 × locator resolved to <div data-testid="project-badges" class="flex flex-wrap items-center gap-2">…</div>
           - unexpected value "IdentifyingRepairField: Automotive"


      155 |   }
      156 |
    > 157 |   await expect(page.getByTestId('project-badges')).toContainText(
          |                                                    ^
      158 |     locale === 'ar' ? 'جاهز' : 'Ready',
      159 |     { timeout: 30_000 },
      160 |   );
        at identifyAndConfirm (projects/sanad/product/tests/e2e/journeys.spec.ts:157:52)
        at runJourney (projects/sanad/product/tests/e2e/journeys.spec.ts:375:3)
        at projects/sanad/product/tests/e2e/journeys.spec.ts:391:5

    Error Context: test-results/journeys-with-scripted-AI--94f88-ore-with-plumbing-in-Arabic-desktop-retry1/error-context.md

    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toBeEnabled() failed

    Locator:  getByTestId('assistant-panel').getByTestId('expert-send-button')
    Expected: enabled
    Received: disabled
    Timeout:  15000ms

    Call log:
      - Expect "toBeEnabled" getByTestId('assistant-panel').getByTestId('expert-send-button') with timeout 15000ms
      - waiting for getByTestId('assistant-panel').getByTestId('expert-send-button')
        34 × locator resolved to <button disabled type="submit" data-testid="expert-send-button" class="relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border font-medium transition-colors duration-150 select-none disabled:cursor-not-allowed border-transparent bg-action text-on-solid hover:bg-action-hover disabled:bg-action/50 min-h-[52px] px-5 py-3 text-base">…</button>
           - unexpected value "disabled"


      211 |   const sendButton = panel.getByTestId('expert-send-button');
      212 |   await expect(input).toBeVisible();
    > 213 |   await expect(sendButton).toBeEnabled({ timeout: 15_000 });
          |                            ^
      214 |   const before = await panel.getByTestId('assistant-message-assistant').count();
      215 |   await input.fill(
      216 |     locale === 'ar'
        at liveHelpOnStep (projects/sanad/product/tests/e2e/journeys.spec.ts:213:28)
        at completeGuideSteps (projects/sanad/product/tests/e2e/journeys.spec.ts:261:3)
        at runJourney (projects/sanad/product/tests/e2e/journeys.spec.ts:378:3)
        at projects/sanad/product/tests/e2e/journeys.spec.ts:391:5

    Error Context: test-results/journeys-with-scripted-AI--94f88-ore-with-plumbing-in-Arabic-desktop-retry2/error-context.md

  7) [phone] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms 

    Test timeout of 30000ms exceeded.

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('identification-section').getByTestId('identification-confidence')
    Expected substring: "97%"
    Received string:    "Likely·60%"

    Call log:
      - Expect "toContainText" getByTestId('identification-section').getByTestId('identification-confidence') with timeout 30000ms
      - waiting for getByTestId('identification-section').getByTestId('identification-confidence')
        60 × locator resolved to <span data-testid="identification-confidence">…</span>
           - unexpected value "Likely·60%"
      - Test timeout of 30000ms exceeded.


      103 |     { name: 'label.jpg', mimeType: 'image/jpeg', buffer: secondPhoto },
      104 |   ]);
    > 105 |   await expect(section.getByTestId('identification-confidence')).toContainText(
          |                                                                  ^
      106 |     '97%',
      107 |     { timeout: 30_000 },
      108 |   );
        at runIdentificationFlow (projects/sanad/product/tests/e2e/identification.spec.ts:105:66)
        at projects/sanad/product/tests/e2e/identification.spec.ts:129:7

    Error Context: test-results/identification-English-ide-c1967--is-confident-user-confirms-phone/error-context.md

  6 failed
    [phone] › tests/e2e/academy.spec.ts:31:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick 
    [phone] › tests/e2e/journeys.spec.ts:383:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic 
    [tablet] › tests/e2e/academy.spec.ts:31:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick 
    [tablet] › tests/e2e/journeys.spec.ts:383:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic 
    [desktop] › tests/e2e/academy.spec.ts:31:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick 
    [desktop] › tests/e2e/journeys.spec.ts:383:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic 
  1 flaky
    [phone] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms 
  24 skipped
  103 passed (9.3m)
````


## Every failure, one per line

F1. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > does not match a number embedded inside a longer decimal, thousands group or negative token (at tests/unit/senior/20-five-industries/matching.edge.test.ts:38:49): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches Arabic phrases with an attached conjunction or preposition before the first word (at tests/unit/senior/20-five-industries/matching.edge.test.ts:47:7): AssertionError: expected false to be true // Object.is equality
F3. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches unit sizes written joined and with Arabic-Indic digits (at tests/unit/senior/20-five-industries/matching.edge.test.ts:55:75): AssertionError: expected false to be true // Object.is equality
F4. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > treats decimal comma and Arabic decimal separator as a decimal point (at tests/unit/senior/20-five-industries/matching.edge.test.ts:64:57): AssertionError: expected false to be true // Object.is equality
F5. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > normalizes curly apostrophes to straight apostrophes (at tests/unit/senior/20-five-industries/matching.edge.test.ts:69:48): AssertionError: expected 'don’t' to be 'don/'t' // Object.is equality
F6. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > passes a guide that cites a verified manual fact with a {{fact:ID}} token (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:166:7): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe English warning that negates a forbidden phrase (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:203:29): AssertionError: expected [ Array(1) ] to deeply equal []
F8. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe Arabic warning that negates a forbidden phrase (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:223:29): AssertionError: expected [ Array(1) ] to deeply equal []
F9. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:237:27): AssertionError: expected true to be false // Object.is equality
F10. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects hands-on work instructions hidden in professional_only troubleshooting (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:253:27): AssertionError: expected true to be false // Object.is equality
F11. test: tests/unit/senior/20-five-industries/scenarios.edge.test.ts > senior five-industries scenarios > keeps the fixed safety rules at or above every expected scenario risk level in both languages (at tests/unit/senior/20-five-industries/scenarios.edge.test.ts:182:22): AssertionError: expected [ Array(1) ] to deeply equal []
F12. browser test: tests/e2e/journeys.spec.ts > with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
