# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
    "source": "calculated",
    "unit": "m",
    "value": 800,
  },
  {
    "source": "calculated",
    "unit": "m",
    "value": 900,
  },
]

 ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:413:21
    411|     if (!design.ok) return;
    412|     const allowed = designAllowedNumbers(design);
    413|     expect(allowed).toContainEqual({
       |                     ^
    414|       value: 250,
    415|       unit: 'kPa',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/19]⎯

 FAIL  tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > does not treat inherited object keys as irrigation methods
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:130:65
    128|
    129|   it('does not treat inherited object keys as irrigation methods', () …
    130|     expect(isIrrigationMethod('toString' as unknown as string)).toBe(f…
       |                                                                 ^
    131|     expect(isIrrigationMethod('constructor' as unknown as string)).toB…
    132|     expect(Number.isNaN(methodEfficiency('toString'))).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/19]⎯

 FAIL  tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > rejects a mixed fraction with a zero denominator
AssertionError: expected { value: 1, unit: '1/0 m', …(1) } to be null

- Expected:
null

+ Received:
{
  "numberText": "1",
  "unit": "1/0 m",
  "value": 1,
}

 ❯ tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:229:41
    227|
    228|   it('rejects a mixed fraction with a zero denominator', () => {
    229|     expect(parseMeasurement('1 1/0 m')).toBeNull();
       |                                         ^
    230|   });
    231|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/19]⎯

 FAIL  tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags a grid connection chosen as the pump energy source even when the design fails
AssertionError: expected [] to include 'grid_connection'
 ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:122:34
    120|     expect(saved.result.ok).toBe(false);
    121|     const risk = await getRisk(projectId, { db });
    122|     expect(risk?.matchedRuleIds).toContain('grid_connection');
       |                                  ^
    123|     expect(risk?.level).toBe('professional_only');
    124|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/19]⎯

 FAIL  tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags an Arabic deep well on a failed design save
AssertionError: expected [] to include 'confined_spaces_wells_tanks'
 ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:141:34
    139|     expect(saved.result.ok).toBe(false);
    140|     const risk = await getRisk(projectId, { db });
    141|     expect(risk?.matchedRuleIds).toContain('confined_spaces_wells_tank…
       |                                  ^
    142|     expect(risk?.level).toBe('professional_only');
    143|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/19]⎯

 FAIL  tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > ignores an empty cost row whose numeric fields contain only spaces
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:267:23
    265|       yields: [],
    266|     });
    267|     expect(result.ok).toBe(true);
       |                       ^
    268|     expect(result.items).toHaveLength(1);
    269|     expect(result.totalCost).toBe(200);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/19]⎯


 Test Files  3 failed | 151 passed (154)
      Tests  19 failed | 1600 passed (1619)
   Start at  21:18:23
   Duration  497.02s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > draws L-shape zone polygons with the same total area as the land,line=231,column=27::AssertionError: expected 1200 to be close to 1100, received difference is 100, but expected 5e-7%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:231:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > connects every submain to the main pipe in the drawing,line=247,column=25::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:247:25%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > groups drawn laterals to at most 40 segments and matches the reported group count,line=276,column=28::AssertionError: expected 50 to be less than or equal to 40%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:276:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > does not buy a whole coil for a pipe whose drawing length is zero,line=288,column=53::AssertionError: expected 100 to be +0 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 0%0A+ 100%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:288:53%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > preserves the entered area for an L-shape given length and area,line=303,column=32::AssertionError: expected 750 to be close to 1000, received difference is 250, but expected 5e-7%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:303:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects four side lengths that do not close into a rectangle,line=315,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:315:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects a negative width even when an area is also supplied,line=326,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:326:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > treats the English method answer "I do not know" as using the recommendation,line=336,column=23::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:336:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > recognizes a deep well written as "deep water well",line=347,column=39::AssertionError: expected 'well' to be 'deep_well' // Object.is equality%0A%0AExpected: "deep_well"%0AReceived: "well"%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:347:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > recognizes the Arabic deep well wording "بئر ماء عميق",line=357,column=39::AssertionError: expected 'well' to be 'deep_well' // Object.is equality%0A%0AExpected: "deep_well"%0AReceived: "well"%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:357:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > does not treat off-grid solar as a grid connection,line=367,column=42::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:367:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > treats net metering as a grid connection,line=377,column=42::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:377:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects a design when the real hours across unequal zones exceed the available hours,line=400,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/design.edge.test.ts:400:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts,title=tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > allows the measured mains pressure in guide and assistant claim checking,line=413,column=21::AssertionError: expected [ …(37) ] to deep equally contain { value: 250, unit: 'kPa', …(1) }%0A%0A- Expected:%0A{%0A  "source": "calculated",%0A  "unit": "kPa",%0A  "value": 250,%0A}%0A%0A+ Received:%0A[%0A  {%0A    "source": "calculated",%0A    "unit": "m²",%0A    "value": 5000,%0A  },%0A  {%0A    "source": "calculated",%0A 

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/hydraulics.edge.test.ts,title=tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > does not treat inherited object keys as irrigation methods,line=130,column=65::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:130:65%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/hydraulics.edge.test.ts,title=tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > rejects a mixed fraction with a zero denominator,line=229,column=41::AssertionError: expected { value: 1, unit: '1/0 m', …(1) } to be null%0A%0A- Expected:%0Anull%0A%0A+ Received:%0A{%0A  "numberText": "1",%0A  "unit": "1/0 m",%0A  "value": 1,%0A}%0A%0A ❯ tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:229:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/service.edge.test.ts,title=tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags a grid connection chosen as the pump energy source even when the design fails,line=122,column=34::AssertionError: expected [] to include 'grid_connection'%0A ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:122:34%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/service.edge.test.ts,title=tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags an Arabic deep well on a failed design save,line=141,column=34::AssertionError: expected [] to include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:141:34%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/service.edge.test.ts,title=tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > ignores an empty cost row whose numeric fields contain only spaces,line=267,column=23::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/service.edge.test.ts:267:23%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

## Every failure, one per line

F1. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > draws L-shape zone polygons with the same total area as the land (at tests/unit/senior/19-irrigation/design.edge.test.ts:231:27): AssertionError: expected 1200 to be close to 1100, received difference is 100, but expected 5e-7
F2. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > connects every submain to the main pipe in the drawing (at tests/unit/senior/19-irrigation/design.edge.test.ts:247:25): AssertionError: expected false to be true // Object.is equality
F3. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > groups drawn laterals to at most 40 segments and matches the reported group count (at tests/unit/senior/19-irrigation/design.edge.test.ts:276:28): AssertionError: expected 50 to be less than or equal to 40
F4. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > does not buy a whole coil for a pipe whose drawing length is zero (at tests/unit/senior/19-irrigation/design.edge.test.ts:288:53): AssertionError: expected 100 to be +0 // Object.is equality
F5. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > preserves the entered area for an L-shape given length and area (at tests/unit/senior/19-irrigation/design.edge.test.ts:303:32): AssertionError: expected 750 to be close to 1000, received difference is 250, but expected 5e-7
F6. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects four side lengths that do not close into a rectangle (at tests/unit/senior/19-irrigation/design.edge.test.ts:315:23): AssertionError: expected true to be false // Object.is equality
F7. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects a negative width even when an area is also supplied (at tests/unit/senior/19-irrigation/design.edge.test.ts:326:23): AssertionError: expected true to be false // Object.is equality
F8. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > treats the English method answer "I do not know" as using the recommendation (at tests/unit/senior/19-irrigation/design.edge.test.ts:336:23): AssertionError: expected false to be true // Object.is equality
F9. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > recognizes a deep well written as "deep water well" (at tests/unit/senior/19-irrigation/design.edge.test.ts:347:39): AssertionError: expected 'well' to be 'deep_well' // Object.is equality
F10. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > recognizes the Arabic deep well wording "بئر ماء عميق" (at tests/unit/senior/19-irrigation/design.edge.test.ts:357:39): AssertionError: expected 'well' to be 'deep_well' // Object.is equality
F11. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > does not treat off-grid solar as a grid connection (at tests/unit/senior/19-irrigation/design.edge.test.ts:367:42): AssertionError: expected true to be false // Object.is equality
F12. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > treats net metering as a grid connection (at tests/unit/senior/19-irrigation/design.edge.test.ts:377:42): AssertionError: expected false to be true // Object.is equality
F13. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > rejects a design when the real hours across unequal zones exceed the available hours (at tests/unit/senior/19-irrigation/design.edge.test.ts:400:23): AssertionError: expected true to be false // Object.is equality
F14. test: tests/unit/senior/19-irrigation/design.edge.test.ts > senior farm design edge cases > allows the measured mains pressure in guide and assistant claim checking (at tests/unit/senior/19-irrigation/design.edge.test.ts:413:21): AssertionError: expected [ …(37) ] to deep equally contain { value: 250, unit: 'kPa', …(1) }
F15. test: tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > does not treat inherited object keys as irrigation methods (at tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:130:65): AssertionError: expected true to be false // Object.is equality
F16. test: tests/unit/senior/19-irrigation/hydraulics.edge.test.ts > senior hydraulics edge cases > rejects a mixed fraction with a zero denominator (at tests/unit/senior/19-irrigation/hydraulics.edge.test.ts:229:41): AssertionError: expected { value: 1, unit: '1/0 m', …(1) } to be null
F17. test: tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags a grid connection chosen as the pump energy source even when the design fails (at tests/unit/senior/19-irrigation/service.edge.test.ts:122:34): AssertionError: expected [] to include 'grid_connection'
F18. test: tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > flags an Arabic deep well on a failed design save (at tests/unit/senior/19-irrigation/service.edge.test.ts:141:34): AssertionError: expected [] to include 'confined_spaces_wells_tanks'
F19. test: tests/unit/senior/19-irrigation/service.edge.test.ts > senior farm service edge cases > ignores an empty cost row whose numeric fields contain only spaces (at tests/unit/senior/19-irrigation/service.edge.test.ts:267:23): AssertionError: expected false to be true // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
