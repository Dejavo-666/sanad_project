# Automatic checks, round 2

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2894 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 859 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
AssertionError: documents.manual-search is documented with a manual-search rate limit but no code enforces one: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/28-hardening/leftovers.test.ts:53:7
     51|       /manual-search rate limit/i.test(row) && !enforced,
     52|       'documents.manual-search is documented with a manual-search rate…
     53|     ).toBe(false);
       |       ^
     54|   });
     55|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/13]⎯

 FAIL  tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src
AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "src/modules/search/components/SearchBoxSuspense.tsx",
+ ]

 ❯ tests/unit/senior/28-hardening/leftovers.test.ts:66:65
     64|       })
     65|       .map((file) => file.relativePath);
     66|     expect(offenders, 'unused placeholder source files remain').toEqua…
       |                                                                 ^
     67|   });
     68| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/13]⎯

 FAIL  tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > treats a value that is only a comment after spaces as empty
AssertionError: expected '# generate this before signing in' to be '' // Object.is equality

- Expected
+ Received

+ # generate this before signing in

 ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:14:57
     12|     const content =
     13|       'BETTER_AUTH_SECRET=   # generate this before signing in/nGEMINI…
     14|     expect(parseEnvContent(content).BETTER_AUTH_SECRET).toBe('');
       |                                                         ^
     15|     expect(isMissingOrEmptySecret(content)).toBe(true);
     16|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/13]⎯

 FAIL  tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > recognizes an empty quoted secret followed by an inline comment
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:21:7
     19|     expect(
     20|       isMissingOrEmptySecret('BETTER_AUTH_SECRET="" # fill me/n'),
     21|     ).toBe(true);
       |       ^
     22|     expect(
     23|       isMissingOrEmptySecret("BETTER_AUTH_SECRET='' # fill me/n"),

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/13]⎯

 FAIL  tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > parses quoted values with a trailing comment and hashes inside quotes
AssertionError: expected '"http://localhost:4123"' to be 'http://localhost:4123' // Object.is equality

Expected: "http://localhost:4123"
Received: ""http://localhost:4123""

 ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:31:7
     29|       parseEnvContent('APP_URL="http://localhost:4123" # local only/n')
     30|         .APP_URL,
     31|     ).toBe('http://localhost:4123');
       |       ^
     32|     expect(
     33|       parseEnvContent('GEMINI_API_KEY="secret # not a comment" # note/…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/13]⎯

 FAIL  tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > fills an empty secret line after a UTF-8 BOM without adding a second line
AssertionError: expected '/ufeffBETTER_AUTH_SECRET=/nAPP_URL=ht…' to be '/ufeffBETTER_AUTH_SECRET=start-genera…' // Object.is equality

- Expected
+ Received

- ﻿BETTER_AUTH_SECRET=start-generated-secret-0123456789abcdefghij
- APP_URL=http://localhost:3000
+ ﻿BETTER_AUTH_SECRET=
+ APP_URL=http://localhost:3000
+ BETTER_AUTH_SECRET=start-generated-secret-0123456789abcdefghij


 ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:52:50
     50|   it('fills an empty secret line after a UTF-8 BOM without adding a se…
     51|     const original = `/uFEFFBETTER_AUTH_SECRET=/nAPP_URL=http://localh…
     52|     expect(setAuthSecretInEnv(original, SECRET)).toBe(
       |                                                  ^
     53|       `/uFEFFBETTER_AUTH_SECRET=${SECRET}/nAPP_URL=http://localhost:30…
     54|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/13]⎯


 Test Files  4 failed | 364 passed (368)
      Tests  13 failed | 3186 passed (3199)
   Start at  14:47:56
   Duration  1801.57s (tests 95%, import 5%)

    Isolate  368 workers spawned · ~182ms startup each (spawn + environment, per file)
             at least ~16.57s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts,title=tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits project category suggestions,line=96,column=7::AssertionError: project category suggestions call the AI with no rate limit: expected 0 to be greater than 0%0A ❯ tests/unit/senior/28-hardening/ai-rate-limits.test.ts:96:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts,title=tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits AI risk assessments,line=130,column=7::AssertionError: risk assessment calls the safety AI with no rate limit: expected 0 to be greater than 0%0A ❯ tests/unit/senior/28-hardening/ai-rate-limits.test.ts:130:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts,title=tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits similar-record searches,line=165,column=7::AssertionError: similar-record search embeds the query with no rate limit: expected 0 to be greater than 0%0A ❯ tests/unit/senior/28-hardening/ai-rate-limits.test.ts:165:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts,title=tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits document passage searches,line=202,column=7::AssertionError: document passage search embeds the query with no rate limit: expected 0 to be greater than 0%0A ❯ tests/unit/senior/28-hardening/ai-rate-limits.test.ts:202:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts,title=tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits global search meaning embeddings,line=220,column=7::AssertionError: global search embeds the query with no rate limit: expected 0 to be greater than 0%0A ❯ tests/unit/senior/28-hardening/ai-rate-limits.test.ts:220:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/headers-and-matcher.test.ts,title=tests/unit/senior/28-hardening/headers-and-matcher.test.ts > security headers and page CSP > keeps the CSP matcher on every locale catch-all page address,line=137,column=9::AssertionError: /en/missing.js must not skip the page CSP middleware: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/28-hardening/headers-and-matcher.test.ts:137:9%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts,title=tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > enforces every exported rate-limit key helper through rateLimit or enforceRateLimit,line=31,column=7::AssertionError: these exported rate-limit key helpers are never enforced: expected [ 'getManualSearchRateLimitKey' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "getManualSearchRateLimitKey",%0A+ ]%0A%0A ❯ tests/unit/senior/28-hardening/leftovers.test.ts:31:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts,title=tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > does not claim a manual-search rate limit in the job table when no code enforces it,line=53,column=7::AssertionError: documents.manual-search is documented with a manual-search rate limit but no code enforces one: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/28-hardening/leftovers.test.ts:53:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts,title=tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src,line=66,column=65::AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "src/modules/search/components/SearchBoxSuspense.tsx",%0A+ ]%0A%0A ❯ tests/unit/senior/28-hardening/leftovers.test.ts:66:65%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts,title=tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > treats a value that is only a comment after spaces as empty,line=14,column=57::AssertionError: expected '# generate this before signing in' to be '' // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A+ # generate this before signing in%0A%0A ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:14:57%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts,title=tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > recognizes an empty quoted secret followed by an inline comment,line=21,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:21:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts,title=tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > parses quoted values with a trailing comment and hashes inside quotes,line=31,column=7::AssertionError: expected '"http://localhost:4123"' to be 'http://localhost:4123' // Object.is equality%0A%0AExpected: "http://localhost:4123"%0AReceived: ""http://localhost:4123""%0A%0A ❯ tests/unit/senior/28-hardening/start-env-parsing.test.ts:31:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts,title=tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > fills an empty secret line after a UTF-8 BOM without adding a second line,line=52,column=50::AssertionError: expected '/ufeffBETTER_AUTH_SECRET=/nAPP_URL=ht…' to be '/ufeffBETTER_AUTH_SECRET=start-genera…' // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- ﻿BETTER_AUTH_SECRET=start-generated-secret-0123456789abcdefghij%0A- APP_URL=http://localhost:3000%0A+ ﻿BETTER_AUTH_SECRET=%0A+ AP
````

- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

## Every failure, one per line

F1. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits project category suggestions (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:96:7): AssertionError: project category suggestions call the AI with no rate limit: expected 0 to be greater than 0
F2. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits AI risk assessments (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:130:7): AssertionError: risk assessment calls the safety AI with no rate limit: expected 0 to be greater than 0
F3. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits similar-record searches (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:165:7): AssertionError: similar-record search embeds the query with no rate limit: expected 0 to be greater than 0
F4. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits document passage searches (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:202:7): AssertionError: document passage search embeds the query with no rate limit: expected 0 to be greater than 0
F5. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits global search meaning embeddings (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:220:7): AssertionError: global search embeds the query with no rate limit: expected 0 to be greater than 0
F6. test: tests/unit/senior/28-hardening/headers-and-matcher.test.ts > security headers and page CSP > keeps the CSP matcher on every locale catch-all page address (at tests/unit/senior/28-hardening/headers-and-matcher.test.ts:137:9): AssertionError: /en/missing.js must not skip the page CSP middleware: expected false to be true // Object.is equality
F7. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > enforces every exported rate-limit key helper through rateLimit or enforceRateLimit (at tests/unit/senior/28-hardening/leftovers.test.ts:31:7): AssertionError: these exported rate-limit key helpers are never enforced: expected [ 'getManualSearchRateLimitKey' ] to deeply equal []
F8. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > does not claim a manual-search rate limit in the job table when no code enforces it (at tests/unit/senior/28-hardening/leftovers.test.ts:53:7): AssertionError: documents.manual-search is documented with a manual-search rate limit but no code enforces one: expected true to be false // Object.is equality
F9. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src (at tests/unit/senior/28-hardening/leftovers.test.ts:66:65): AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []
F10. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > treats a value that is only a comment after spaces as empty (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:14:57): AssertionError: expected '# generate this before signing in' to be '' // Object.is equality
F11. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > recognizes an empty quoted secret followed by an inline comment (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:21:7): AssertionError: expected false to be true // Object.is equality
F12. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > parses quoted values with a trailing comment and hashes inside quotes (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:31:7): AssertionError: expected '"http://localhost:4123"' to be 'http://localhost:4123' // Object.is equality
F13. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > fills an empty secret line after a UTF-8 BOM without adding a second line (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:52:50): AssertionError: expected '/ufeffBETTER_AUTH_SECRET=/nAPP_URL=ht…' to be '/ufeffBETTER_AUTH_SECRET=start-genera…' // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
