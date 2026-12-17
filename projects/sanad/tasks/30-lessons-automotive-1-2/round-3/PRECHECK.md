# Automatic checks, round 3

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 lint
> eslint .


projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx
  169:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination

projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
  156:9  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination
  241:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination
  251:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination
  300:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination

projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
  109:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination

projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
  113:7  warning  Do not use `window.location.assign()` to navigate to internal Next.js pages. Use `redirect()` in the render phase, or `useRouter().push()` in Client Components' event handlers instead. See: https://nextjs.org/docs/messages/no-location-assign-relative-destination  @next/next/no-location-assign-relative-destination

projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx
  8:37  warning  '_props' is defined but never used  @typescript-eslint/no-unused-vars

projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
  9:34  warning  '_props' is defined but never used  @typescript-eslint/no-unused-vars

projects/sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx
  19:3  warning  'ProjectKind' is defined but never used  @typescript-eslint/no-unused-vars

projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/content.test.ts
  104:12  error  Do not assign to the variable `module`. See: https://nextjs.org/docs/messages/no-assign-module-variable  @next/next/no-assign-module-variable
  119:12  error  Do not assign to the variable `module`. See: https://nextjs.org/docs/messages/no-assign-module-variable  @next/next/no-assign-module-variable
  162:12  error  Do not assign to the variable `module`. See: https://nextjs.org/docs/messages/no-assign-module-variable  @next/next/no-assign-module-variable

✖ 13 problems (3 errors, 10 warnings)

````

- `npm run test`: FAILED (exit code 1). End of its output:

````
     ✓ applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off 7455ms
     ✓ raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged 4940ms
 ✓ tests/unit/richtext.test.ts (8 tests) 61ms
 ✓ tests/unit/db/search.test.ts (3 tests) 13011ms
   ✓ Arabic search normalisation, full-text search, and pgvector nearest-neighbour (3)
     ✓ finds diacritized Arabic text when searching without diacritics 7459ms
     ✓ returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query 5545ms
 ✓ tests/unit/claims/units.test.ts (5 tests) 19ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 75ms
 ❯ tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts (4 tests | 2 failed) 2247ms
   ❯ automotive dangerous lesson review coverage (4)
     × marks the airbags and hybrid high-voltage no-touch lesson as dangerous for review 1036ms
     × treats hands-on airbag work in the high-risk lesson exercise as a dangerous-exercise violation 583ms
     ✓ keeps exercises of the lifting and brake lessons strictly observation and explanation only 616ms
     ✓ places a warning block in every dangerous-parts lesson in both languages 4ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 107ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 103ms
 ✓ tests/unit/db/migrations.test.ts (3 tests) 17713ms
   ✓ database migrations and seeding (3)
     ✓ applies migrations once and skips all of them on a second run 6868ms
     ✓ refuses to continue when an already-applied migration file is modified 4508ms
     ✓ seeds plans, categories, and manufacturer domains idempotently 6326ms
 ✓ tests/unit/db/lock.test.ts (2 tests) 6052ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 6012ms
 ✓ tests/unit/projects/suggest.test.ts (6 tests) 32945ms
   ✓ suggestProjectCategory (6)
     ✓ accepts a suggestion for a field from the list 7230ms
     ✓ discards a suggestion whose field is outside the list 6027ms
     ✓ discards a suggestion pointing at a subcategory instead of a top-level field 6969ms
     ✓ falls back to the description when the suggested title is empty 4977ms
     ✓ reports unavailability, budget limits and AI failures instead of throwing 5706ms
     ✓ passes the description and any photos to the lite model with the project.classify purpose 2033ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > keeps the right answer from being the longest option in most questions of every lesson
AssertionError: expected [ …(2) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "auto-fluid-level-checks.ar: right answer longest in 3 of 5 questions",
+   "auto-service-schedules-logs.ar: right answer longest in 3 of 5 questions",
+ ]

 ❯ tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts:52:24
     50|       }
     51|     }
     52|     expect(violations).toEqual([]);
       |                        ^
     53|   });
     54|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > does not offer moving an already-rear tyre to the rear axle as a distractor (en)
AssertionError: a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts:130:7
    128|       question!.options.some((option) => /rear non-steering axle/i.tes…
    129|       'a rear tyre cannot be moved to the rear axle as a remedy for a …
    130|     ).toBe(false);
       |       ^
    131|   });
    132|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > does not offer moving an already-rear tyre to the rear axle as a distractor (ar)
AssertionError: a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts:141:7
    139|       question!.options.some((option) => /المحور الخلفي غير الموجه/.te…
    140|       'a rear tyre cannot be moved to the rear axle as a remedy for a …
    141|     ).toBe(false);
       |       ^
    142|   });
    143| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts > automotive dangerous lesson review coverage > marks the airbags and hybrid high-voltage no-touch lesson as dangerous for review
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts:20:31
     18|     );
     19|     expect(lesson).toBeDefined();
     20|     expect(lesson!.dangerous).toBe(true);
       |                               ^
     21|   });
     22|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts > automotive dangerous lesson review coverage > treats hands-on airbag work in the high-risk lesson exercise as a dangerous-exercise violation
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts:52:9
     50|             /Hands-on verb "disconnect"/i.test(issue.reason),
     51|         ),
     52|       ).toBe(true);
       |         ^
     53|     } finally {
     54|       fs.rmSync(dir, { recursive: true, force: true });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  2 failed | 35 passed (37)
      Tests  5 failed | 359 passed (364)
   Start at  13:51:41
   Duration  199.37s (tests 93%, import 6%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts,title=tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > keeps the right answer from being the longest option in most questions of every lesson,line=52,column=24::AssertionError: expected [ …(2) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "auto-fluid-level-checks.ar: right answer longest in 3 of 5 questions",%0A+   "auto-service-schedules-logs.ar: right answer longest in 3 of 5 questions",%0A+ ]%0A%0A ❯ tests/unit/senior

::error file=projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts,title=tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > does not offer moving an already-rear tyre to the rear axle as a distractor (en),line=130,column=7::AssertionError: a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts:130:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts,title=tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts > automotive quiz quality rule > does not offer moving an already-rear tyre to the rear axle as a distractor (ar),line=141,column=7::AssertionError: a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts:141:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts,title=tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts > automotive dangerous lesson review coverage > marks the airbags and hybrid high-voltage no-touch lesson as dangerous for review,line=20,column=31::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts:20:31%0A%0A

::error file=projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts,title=tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts > automotive dangerous lesson review coverage > treats hands-on airbag work in the high-risk lesson exercise as a dangerous-exercise violation,line=52,column=9::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts:52:9%0A%0A
````

- `npm run build`: passed

RESULT: FAILED
