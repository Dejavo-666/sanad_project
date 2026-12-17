# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:522:7
    520|           /video/i.test(issue.reason),
    521|       ),
    522|     ).toBe(true);
       |       ^
    523|   });
    524|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture brief as learner-visible lesson words
AssertionError: expected 1261 to be 1246 // Object.is equality

- Expected
+ Received

- 1246
+ 1261

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:530:38
    528|     orderBlock(lesson).pictures![0]!.picture.brief +=
    529|       ` ${'extra '.repeat(15).trim()}`;
    530|     expect(countLessonWords(lesson)).toBe(before);
       |                                      ^
    531|   });
    532|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture credit as a lesson word
AssertionError: expected 1247 to be 1246 // Object.is equality

- Expected
+ Received

- 1246
+ 1247

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:537:38
    535|     const before = countLessonWords(lesson);
    536|     orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
    537|     expect(countLessonWords(lesson)).toBe(before);
       |                                      ^
    538|   });
    539| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > hides an empty image block heading from the learner's table of contents
AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'

Expected: "Secret picture place"
Received: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-warning/30 bg-warning-soft text-warning"><span aria-hidden="true" class="inline-flex shrink-0 items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles lucide-stars h-3.5 w-3.5" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.9

 ❯ tests/unit/senior/62-lesson-media/rendering.edge.test.ts:343:22
    341|
    342|     expect(html).toContain('Visible opening');
    343|     expect(html).not.toContain('Secret picture place');
       |                      ^
    344|   });
    345|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[29/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > does not count a hidden image block in the learner's reading progress total
AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'

Expected: "0 of 2 sections reached"
Received: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-warning/30 bg-warning-soft text-warning"><span aria-hidden="true" class="inline-flex shrink-0 items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles lucide-stars h-3.5 w-3.5" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.9

 ❯ tests/unit/senior/62-lesson-media/rendering.edge.test.ts:361:18
    359|     );
    360|
    361|     expect(html).toContain('0 of 2 sections reached');
       |                  ^
    362|   });
    363|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[30/30]⎯


 Test Files  7 failed | 42 passed (49)
      Tests  29 failed | 480 passed (509)
   Start at  14:45:55
   Duration  393.48s (tests 93%, import 6%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/agriculture/agri-drip-irrigation-basics.en.json: English body must contain 800-1400 words (found 1440).",%0A+ ]%0A%0A ❯ tests/unit/academy/content.test.ts:65:76%0A%0A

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

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > warns when an Arabic brief asks for the text with the definite article,line=393,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:393:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > rejects a video block uploadId in a lesson file,line=522,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:522:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture brief as learner-visible lesson words,line=530,column=38::AssertionError: expected 1261 to be 1246 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 1246%0A+ 1261%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:530:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture credit as a lesson word,line=537,column=38::AssertionError: expected 1247 to be 1246 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 1246%0A+ 1247%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:537:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts,title=tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > hides an empty image block heading from the learner's table of contents,line=343,column=22::AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'%0A%0AExpected: "Secret picture place"%0AReceived: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 t

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts,title=tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > does not count a hidden image block in the learner's reading progress total,line=361,column=18::AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'%0A%0AExpected: "0 of 2 sections reached"%0AReceived: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:

- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
