# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+       "sourceType": "manufacturer",
+       "updatedAt": "2026-12-20T20:40:25.152Z",
+     },
+     "score": 0.01885245901639344,
+     "snippet": "Set the pressure to 250 bar and check the nozzle.",
+     "title": "Pressure washer service manual",
+     "trust": "manufacturer",
+     "type": "document",
+   },
+ ]

 ❯ tests/unit/senior/24-global-search/service-boundaries.test.ts:171:9
    169|         result.hits.filter((hit) => hit.type === type),
    170|         `unexpected ${type} hit for a longer number`,
    171|       ).toEqual([]);
       |         ^
    172|     }
    173|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/16]⎯

 FAIL  tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > finds a shared fix by words in its summary
AssertionError: expected undefined to be defined
 ❯ tests/unit/senior/24-global-search/service-boundaries.test.ts:190:20
    188|     });
    189|     const fixHit = result.hits.find((hit) => hit.type === 'fix');
    190|     expect(fixHit).toBeDefined();
       |                    ^
    191|     expect(fixHit?.title).toContain('Washing machine');
    192|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/16]⎯

 FAIL  tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds an indexed lesson whose text writes the code with spaces and the query is compact
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/24-global-search/service-exact-code.test.ts:143:7
    141|         (hit) => hit.type === 'lesson' && hit.meta.lessonId === lesson…
    142|       ),
    143|     ).toBe(true);
       |       ^
    144|   });
    145|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/16]⎯

 FAIL  tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds a document passage whose text writes the code with spaces and the query is compact
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/24-global-search/service-exact-code.test.ts:167:7
    165|           hit.type === 'document' && hit.meta.documentId === doc.docum…
    166|       ),
    167|     ).toBe(true);
       |       ^
    168|   });
    169| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/16]⎯

 FAIL  tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > wraps model codes in a bdi element inside result text
AssertionError: expected '<div class="flex flex-col gap-5" data…' to match /<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/bdi>

- Expected:
/<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/

+ Received:
"<div class=/"flex flex-col gap-5/" data-testid=/"search-results/"><div class=/"flex flex-wrap items-center justify-between gap-2/"><p role=/"status/" aria-live=/"polite/" data-testid=/"search-result-count/" class=/"text-sm font-medium text-muted/">{count, plural, =0 {لا توجد نتائج} one {نتيجة واحدة} two {نتيجتان} few {# نتائج} many {# نتيجة} other {# نتيجة}}</p></div><p class=/"text-xs text-muted/" data-testid=/"search-ai-off-note/">البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط.</p><section data-testid=/"search-group-projects/" class=/"flex flex-col gap-3 rounded-card border border-line

 ❯ tests/unit/senior/24-global-search/ui-and-messages.test.ts:111:18
    109|       'ar',
    110|     );
    111|     expect(html).toMatch(/<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/);
       |                  ^
    112|   });
    113|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/16]⎯

 FAIL  tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > announces the suggestion result count in a polite live region
AssertionError: en: expected '<div class="relative w-full min-w-0" …' to match /aria-live="polite"|role="status"/

- Expected:
/aria-live="polite"|role="status"/

+ Received:
"<div class=/"relative w-full min-w-0/" data-testid=/"search-page-input-container/"><form class=/"flex min-w-0 items-center gap-2/"><div class=/"relative min-w-0 flex-1/"><svg xmlns=/"http://www.w3.org/2000/svg/" width=/"24/" height=/"24/" viewBox=/"0 0 24 24/" fill=/"none/" stroke=/"currentColor/" stroke-width=/"2/" stroke-linecap=/"round/" stroke-linejoin=/"round/" class=/"lucide lucide-search pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted/" aria-hidden=/"true/"><path d=/"m21 21-4.34-4.34/"></path><circle cx=/"11/" cy=/"11/" r=/"8/"></circle></svg><input cla

 ❯ tests/unit/senior/24-global-search/ui-and-messages.test.ts:144:28
    142|         locale,
    143|       );
    144|       expect(html, locale).toMatch(/aria-live="polite"|role="status"/);
       |                            ^
    145|     }
    146|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯


 Test Files  5 failed | 269 passed (274)
      Tests  16 failed | 2520 passed (2536)
   Start at  20:32:48
   Duration  726.86s (tests 92%, import 8%, transform 1%)

    Isolate  274 workers spawned · ~172ms startup each (spawn + environment, per file)
             at least ~11.60s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/24-global-search/photo-edge.test.ts,title=tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row,line=169,column=28::AssertionError: expected +0 to be 1 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 0%0A%0A ❯ tests/unit/senior/24-global-search/photo-edge.test.ts:169:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > handles the Arabic decimal separator in a size value,line=81,column=27::AssertionError: expected '5 مم' to match /2[.,٫]5/s*مم/%0A%0A- Expected:%0A/2[.,٫]5/s*مم/%0A%0A+ Received:%0A"5 مم"%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:81:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > recognises standard unit symbols kilovolt%2C ohm%2C microfarad and ordinal-degree Celsius,line=87,column=28::AssertionError: 0.23 kV: expected [] to have a length of 1 but got +0%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 0%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:87:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the minus sign on a temperature written with a Unicode minus,line=95,column=27::AssertionError: expected '5°c' to match /^[-−–]5/%0A%0A- Expected:%0A/^[-−–]5/%0A%0A+ Received:%0A"5°c"%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:95:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not treat a spaced minus sign as a range separator,line=100,column=57::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:100:57%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the nominal value when a size has a tolerance,line=108,column=27::AssertionError: expected '0.5 nm' to contain '12'%0A%0AExpected: "12"%0AReceived: "0.5 nm"%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:108:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not keep fragments of contracted helper words as search words,line=125,column=30::AssertionError: expected [ 'washer', 'won', 'drain' ] to not include 'won'%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:125:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > removes an Arabic filler word with an attached conjunction,line=137,column=30::AssertionError: expected [ 'وكيف', 'انظف', 'فلتر', 'الغساله' ] to not include 'وكيف'%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:137:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts,title=tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not recognise field or tool names inside longer words,line=143,column=61::AssertionError: expected [ 'plumbing' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "plumbing",%0A+ ]%0A%0A ❯ tests/unit/senior/24-global-search/query-edge.test.ts:143:61%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/service-boundaries.test.ts,title=tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > matches 25 only as a whole number in project titles and goals,line=115,column=28::AssertionError: expected [ …(3) ] to not include 'fab209c1-4160-4545-a772-059ec4b355d0'%0A ❯ tests/unit/senior/24-global-search/service-boundaries.test.ts:115:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/service-boundaries.test.ts,title=tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > does not match 250 in documents%2C guides%2C facts%2C records or fixes when searching 25,line=171,column=9::AssertionError: unexpected document hit for a longer number: expected [ { type: 'document', …(6) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "href": "/api/documents/c7955f05-ca6a-4b21-82e2-06e8dddff46e/file#page=4",%0A+     "meta": {%0A+       "crea

::error file=projects/sanad/product/tests/unit/senior/24-global-search/service-boundaries.test.ts,title=tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > finds a shared fix by words in its summary,line=190,column=20::AssertionError: expected undefined to be defined%0A ❯ tests/unit/senior/24-global-search/service-boundaries.test.ts:190:20%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/service-exact-code.test.ts,title=tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds an indexed lesson whose text writes the code with spaces and the query is compact,line=143,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/24-global-search/service-exact-code.test.ts:143:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/service-exact-code.test.ts,title=tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds a document passage whose text writes the code with spaces and the query is compact,line=167,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/24-global-search/service-exact-code.test.ts:167:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/ui-and-messages.test.ts,title=tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > wraps model codes in a bdi element inside result text,line=111,column=18::AssertionError: expected '<div class="flex flex-col gap-5" data…' to match /<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/bdi>%0A%0A- Expected:%0A/<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/%0A%0A+ Received:%0A"<div class=/"flex flex-col gap-5/" data-testid=/"search-results/"><div class=/"flex flex-wrap items-center justify-between gap-2/"><p ro

::error file=projects/sanad/product/tests/unit/senior/24-global-search/ui-and-messages.test.ts,title=tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > announces the suggestion result count in a polite live region,line=144,column=28::AssertionError: en: expected '<div class="relative w-full min-w-0" …' to match /aria-live="polite"|role="status"/%0A%0A- Expected:%0A/aria-live="polite"|role="status"/%0A%0A+ Received:%0A"<div class=/"relative w-full min-w-0/" data-testid=/"search-page-input-container/"><form class=/"flex min-w-0 items-center gap-2/"
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row (at tests/unit/senior/24-global-search/photo-edge.test.ts:169:28): AssertionError: expected +0 to be 1 // Object.is equality
F2. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > handles the Arabic decimal separator in a size value (at tests/unit/senior/24-global-search/query-edge.test.ts:81:27): AssertionError: expected '5 مم' to match /2[.,٫]5/s*مم/
F3. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius (at tests/unit/senior/24-global-search/query-edge.test.ts:87:28): AssertionError: 0.23 kV: expected [] to have a length of 1 but got +0
F4. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the minus sign on a temperature written with a Unicode minus (at tests/unit/senior/24-global-search/query-edge.test.ts:95:27): AssertionError: expected '5°c' to match /^[-−–]5/
F5. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not treat a spaced minus sign as a range separator (at tests/unit/senior/24-global-search/query-edge.test.ts:100:57): AssertionError: expected true to be false // Object.is equality
F6. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the nominal value when a size has a tolerance (at tests/unit/senior/24-global-search/query-edge.test.ts:108:27): AssertionError: expected '0.5 nm' to contain '12'
F7. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not keep fragments of contracted helper words as search words (at tests/unit/senior/24-global-search/query-edge.test.ts:125:30): AssertionError: expected [ 'washer', 'won', 'drain' ] to not include 'won'
F8. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > removes an Arabic filler word with an attached conjunction (at tests/unit/senior/24-global-search/query-edge.test.ts:137:30): AssertionError: expected [ 'وكيف', 'انظف', 'فلتر', 'الغساله' ] to not include 'وكيف'
F9. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not recognise field or tool names inside longer words (at tests/unit/senior/24-global-search/query-edge.test.ts:143:61): AssertionError: expected [ 'plumbing' ] to deeply equal []
F10. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > matches 25 only as a whole number in project titles and goals (at tests/unit/senior/24-global-search/service-boundaries.test.ts:115:28): AssertionError: expected [ …(3) ] to not include 'fab209c1-4160-4545-a772-059ec4b355d0'
F11. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > does not match 250 in documents, guides, facts, records or fixes when searching 25 (at tests/unit/senior/24-global-search/service-boundaries.test.ts:171:9): AssertionError: unexpected document hit for a longer number: expected [ { type: 'document', …(6) } ] to deeply equal []
F12. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > finds a shared fix by words in its summary (at tests/unit/senior/24-global-search/service-boundaries.test.ts:190:20): AssertionError: expected undefined to be defined
F13. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds an indexed lesson whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:143:7): AssertionError: expected false to be true // Object.is equality
F14. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds a document passage whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:167:7): AssertionError: expected false to be true // Object.is equality
F15. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > wraps model codes in a bdi element inside result text (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:111:18): AssertionError: expected '<div class="flex flex-col gap-5" data…' to match /<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/bdi>
F16. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > announces the suggestion result count in a polite live region (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:144:28): AssertionError: en: expected '<div class="relative w-full min-w-0" …' to match /aria-live="polite"|role="status"/

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
