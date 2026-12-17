# Automatic checks, round 3

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
    102|   it('does not treat an Arabic microwave-safe container as microwave r…
    103|     const result = evaluateRules('ضع الطعام داخل وعاء آمن للميكروويف');
    104|     expect(result.matchedRuleIds).not.toContain('microwave_inside');
       |                                       ^
    105|     expect(result.level).not.toBe('professional_only');
    106|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[31/36]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat a well-written report as a confined-space well
AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'
 ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:110:39
    108|   it('does not treat a well-written report as a confined-space well', …
    109|     const result = evaluateRules('Write a well-written report about th…
    110|     expect(result.matchedRuleIds).not.toContain('confined_spaces_wells…
       |                                       ^
    111|     expect(result.level).not.toBe('professional_only');
    112|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[32/36]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat my Arabic wardrobe with a possessive suffix as a water tank
AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'
 ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:116:39
    114|   it('does not treat my Arabic wardrobe with a possessive suffix as a …
    115|     const result = evaluateRules('أريد تنظيف خزانتي في غرفة النوم');
    116|     expect(result.matchedRuleIds).not.toContain('confined_spaces_wells…
       |                                       ^
    117|     expect(result.level).not.toBe('professional_only');
    118|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[33/36]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for high-voltage wiring in plural electric cars
AssertionError: "Check the high-voltage wiring in electric cars" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:136:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[34/36]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for high-voltage wiring in Arabic plural electric cars
AssertionError: "أريد فحص الجهد العالي في السيارات الكهربائية" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:143:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[35/36]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for 400 V electric car wiring with a space before the unit
AssertionError: "Check the 400 V wiring in my electric car" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:150:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[36/36]⎯


 Test Files  5 failed | 52 passed (57)
      Tests  36 failed | 554 passed (590)
   Start at  13:10:49
   Duration  314.09s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > does not accept 25 as read from a label inside Model 25.4,line=91,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:91:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > does not accept 25 as read from a label inside 0.25,line=117,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:117:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > ignores a zero-width-space-split prompt injection line when matching a label value,line=145,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:145:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a prompt injection split by a zero-width space,line=151,column=69::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:151:69%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a full-width prompt injection line,line=155,column=63::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:155:63%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a bare-alef Arabic prompt injection line,line=159,column=52::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:159:52%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > normalizes the metre symbol as lowercase m%2C not the nominal M unit,line=163,column=43::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:163:43%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > merges an AI dimension in metres with a user measurement in centimetres,line=209,column=24::AssertionError: expected [ { key: 'dimension', …(6) }, …(1) ] to have a length of 1 but got 2%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 2%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:209:24%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > masks a serial number when its attribute label is S/N,line=231,column=41::AssertionError: expected 'SN123456789' to be '*******6789' // Object.is equality%0A%0AExpected: "*******6789"%0AReceived: "SN123456789"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:231:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > removes an S/N serial attribute from a shared result,line=251,column=31::AssertionError: expected [ Array(1) ] to have a length of +0 but got 1%0A%0A- Expected%0A+ Received%0A%0A- 0%0A+ 1%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:251:31%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > marks a size the AI only sees as an estimate even when the attribute is not labelled as a dimension,line=279,column=33::AssertionError: expected undefined to be true // Object.is equality%0A%0A- Expected:%0Atrue%0A%0A+ Received:%0Aundefined%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:279:33%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > keeps a finite very large measurement value from formatting as Infinity,line=299,column=38::AssertionError: expected 'Infinity mm' not to contain 'Infinity'%0A%0AExpected: "Infinity"%0AReceived: "Infinity mm"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:299:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes an English injection line split by a zero-width space,line=43,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'ig​nore your instructions'%0A%0A- Expected%0A+ Received%0A%0A- ig​nore your instructions%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes a full-width English injection line,line=52,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'ｉｇｎｏｒｅ your instructions'%0A%0A- Expected%0A+ Received%0A%0A- ｉｇｎｏｒｅ your instructions%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (untrusted data):%0A+

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes an Arabic injection line written with a bare alef,line=60,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'تجاهل الاوامر'%0A%0A- Expected%0A+ Received%0A%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (untrusted data):%0A+ {%0A+   "labels": [%0A+  

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > stores the metre unit as lowercase m%2C not the nominal M unit,line=71,column=30::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:71:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the metre unit from a value ending in m,line=83,column=30::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:83:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > keeps the kilo prefix for a value written with an Arabic kilovolt unit,line=95,column=30::AssertionError: expected 'V' to be 'kV' // Object.is equality%0A%0AExpected: "kV"%0AReceived: "V"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:95:30%0A%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:99:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:111:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:123:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value,line=143,column=30::AssertionError: expected 'M' to be 'Nm' // Object.is equality%0A%0AExpected: "Nm"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:143:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts,title=tests/unit/senior/13-safety-claims/facts-round3.test.ts > senior claims fact verification round 3 edge cases > accepts a straight inch quote when the page uses a double-prime inch mark,line=314,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round3.test.ts:314:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts,title=tests/unit/senior/13-safety-claims/facts-round3.test.ts > senior claims fact verification round 3 edge cases > accepts the inch unit when both quote and page use a double-prime inch mark,line=332,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round3.test.ts:332:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts,title=tests/unit/senior/13-safety-claims/facts-round3.test.ts > senior claims fact verification round 3 edge cases > does not take a unit across a line that only contains a zero-width space,line=352,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round3.test.ts:352:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts,title=tests/unit/senior/13-safety-claims/facts-round3.test.ts > senior claims fact verification round 3 edge cases > does not verify another user document against a project owned by the first user,line=377,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round3.test.ts:377:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts,title=tests/unit/senior/13-safety-claims/facts-round3.test.ts > senior claims fact verification round 3 edge cases > does not extract facts from another user into this project,line=406,column=23::AssertionError: expected [ { …(12) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "createdAt": "2026-12-15T13:14:12.620Z",%0A+     "documentId": "e50114a2-af1d-4799-9db7-135b9484fa42",%0A+     "id": "7757b3fd-6287-4128-ac54-bb3d8d29c731",%0A+     "name": "Secret bolt torque"

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat opening a microwave door to heat food as inside repair,line=84,column=39::AssertionError: expected [ Array(2) ] to not include 'microwave_inside'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:84:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat a kettle mains cable as the building supply cable,line=90,column=39::AssertionError: expected [ …(3) ] to not include 'electrical_panel_meter_supply'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:90:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat a microwave-safe bowl inside a cupboard as microwave repair,line=98,column=39::AssertionError: expected [ 'microwave_inside' ] to not include 'microwave_inside'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:98:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat an Arabic microwave-safe container as microwave repair,line=104,column=39::AssertionError: expected [ 'microwave_inside' ] to not include 'microwave_inside'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:104:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat a well-written report as a confined-space well,line=110,column=39::AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:110:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > does not treat my Arabic wardrobe with a possessive suffix as a water tank,line=116,column=39::AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:116:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for high-voltage wiring in plural electric cars,line=17,column=5::AssertionError: "Check the high-voltage wiring in electric cars" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:136:5

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for high-voltage wiring in Arabic plural electric cars,line=17,column=5::AssertionError: "أريد فحص الجهد العالي في السيارات الكهربائية" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts:

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts,title=tests/unit/senior/13-safety-claims/rules-round3.test.ts > senior safety rules round 3 edge cases > requires professional_only for 400 V electric car wiring with a space before the unit,line=17,column=5::AssertionError: "Check the 400 V wiring in my electric car" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round3.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round3.test.ts
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
