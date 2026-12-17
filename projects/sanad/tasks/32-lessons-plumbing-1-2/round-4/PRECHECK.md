# Automatic checks, round 4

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

projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/content-integrity.test.ts
   94:12  error  Do not assign to the variable `module`. See: https://nextjs.org/docs/messages/no-assign-module-variable  @next/next/no-assign-module-variable
  109:12  error  Do not assign to the variable `module`. See: https://nextjs.org/docs/messages/no-assign-module-variable  @next/next/no-assign-module-variable

✖ 12 problems (2 errors, 10 warnings)

````

- `npm run test`: FAILED (exit code 1). End of its output:

````
Received: "It is invisible, colourless, and odourless, so only a certified CO alarm detects it It ignites far more easily than natural gas whenever an indoor wall switch is clicked It dissolves directly into the domestic hot-water tank and contaminates drinking taps It corrodes metal flue collars silently from the outside within a few winter mornings"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:125:38
    123|   it('does not keep the absurd CO dissolving/contaminating taps distra…
    124|     const en = question(readLesson('plumb-gas-flue-ventilation', 'en')…
    125|     expect(en.options.join(' ')).not.toContain('dissolves directly int…
       |                                      ^
    126|     const ar = question(readLesson('plumb-gas-flue-ventilation', 'ar')…
    127|     expect(ar.options.join(' ')).not.toContain('يذوب مباشرة داخل خزان …

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd air-pressure pilot-flame distractor in gas-flue q5
AssertionError: expected 'Blocking combustion air starves the b…' not to contain 'Closed vents raise indoor air pressure'

Expected: "Closed vents raise indoor air pressure"
Received: "Blocking combustion air starves the burner, causing soot and deadly carbon monoxide Cold room drafts are needed to keep the outer metal heater casing from warping inside Sealing wall vents traps shower humidity that rapidly rusts the cold-water ball valve Closed vents raise indoor air pressure until the heater's pilot flame blows straight out"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:132:38
    130|   it('does not keep the absurd air-pressure pilot-flame distractor in …
    131|     const en = question(readLesson('plumb-gas-flue-ventilation', 'en')…
    132|     expect(en.options.join(' ')).not.toContain('Closed vents raise ind…
       |                                      ^
    133|     const ar = question(readLesson('plumb-gas-flue-ventilation', 'ar')…
    134|     expect(ar.options.join(' ')).not.toContain('ترفع ضغط هواء الغرفة ح…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd LPG splitting copper pipes distractor in gas-heater-isolation q3
AssertionError: expected 'Because bottled LPG carries no sulphu…' not to contain 'splits copper water pipes nearby'

Expected: "splits copper water pipes nearby"
Received: "Because bottled LPG carries no sulphur odourant and can only be spotted by a detector Because bottled LPG rises rapidly toward high ceilings where wall vents cannot reach Because LPG is heavier than air and sinks to pool in floors, basements, and drains Because bottled LPG expands under room warmth and splits copper water pipes nearby"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:139:38
    137|   it('does not keep the absurd LPG splitting copper pipes distractor i…
    138|     const en = question(readLesson('plumb-gas-heater-isolation', 'en')…
    139|     expect(en.options.join(' ')).not.toContain('splits copper water pi…
       |                                      ^
    140|     const ar = question(readLesson('plumb-gas-heater-isolation', 'ar')…
    141|     expect(ar.options.join(' ')).not.toContain('فيشقق أنابيب الماء الن…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd dye-density float distractor in toilet-anatomy-care q4
AssertionError: expected 'Concentrated chemicals swell and degr…' not to contain 'Chemical dye raises water density eno…'

Expected: "Chemical dye raises water density enough"
Received: "Concentrated chemicals swell and degrade rubber flush seals and diaphragms Undissolved tablet chunks frequently clog the fine filter inside the angle valve Strong bleach etches the glazed ceramic interior of the tank until it weeps Chemical dye raises water density enough to stop the plastic float from sinking"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:146:38
    144|   it('does not keep the absurd dye-density float distractor in toilet-…
    145|     const en = question(readLesson('plumb-toilet-anatomy-care', 'en'),…
    146|     expect(en.options.join(' ')).not.toContain('Chemical dye raises wa…
       |                                      ^
    147|     const ar = question(readLesson('plumb-toilet-anatomy-care', 'ar'),…
    148|     expect(ar.options.join(' ')).not.toContain('ترفع الصبغة الكيميائية…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd melting hinge-cover distractor in toilet-seat-seal-care q4
AssertionError: expected 'Excessive force in ceramic holes can …' not to contain 'melt the stainless-steel hinge cover …'

Expected: "melt the stainless-steel hinge cover plates"
Received: "Excessive force in ceramic holes can over-expand anchors and crack the pan Power drivers spin too fast and melt the stainless-steel hinge cover plates Impact vibrations loosen the close-coupled bolts holding the cistern upright Battery drivers strip the rubber grip pads before the screw head turns fully"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:153:38
    151|   it('does not keep the absurd melting hinge-cover distractor in toile…
    152|     const en = question(readLesson('plumb-toilet-seat-seal-care', 'en'…
    153|     expect(en.options.join(' ')).not.toContain('melt the stainless-ste…
       |                                      ^
    154|     const ar = question(readLesson('plumb-toilet-seat-seal-care', 'ar'…
    155|     expect(ar.options.join(' ')).not.toContain('فتذيب أغطية المفصلات ا…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd swapping hot/cold channels distractor in mixer-cartridges q3
AssertionError: expected 'The rubber base seals pop out of thei…' not to contain 'internal hot and cold inlet channels …'

Expected: "internal hot and cold inlet channels swap sides"
Received: "The rubber base seals pop out of their grooves and block the spout aerator screen The internal hot and cold inlet channels swap sides inside the ceramic disc pair The lever binds stiffly and excess force can crack the plastic cartridge The hex grub screw inside the handle strips and can no longer grip the stem"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:160:38
    158|   it('does not keep the absurd swapping hot/cold channels distractor i…
    159|     const en = question(readLesson('plumb-mixer-cartridges', 'en'), 'q…
    160|     expect(en.options.join(' ')).not.toContain('internal hot and cold …
       |                                      ^
    161|     const ar = question(readLesson('plumb-mixer-cartridges', 'ar'), 'q…
    162|     expect(ar.options.join(' ')).not.toContain('تتبادل قنوات دخول البا…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd electrical-grounding tape distractor in basic-hand-tools q5
AssertionError: expected 'So the first thread can engage smooth…' not to contain 'stays electrically grounded to the pi…'

Expected: "stays electrically grounded to the pipework"
Received: "So the first thread can engage smoothly with the rubber washer seated inside the socket So the fitting stays electrically grounded to the pipework across the exposed metal tip So loose shreds cannot break off in the water flow and jam tap screens or cartridges So excess water trapped in the pipe can drain out cleanly while you begin tightening"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:167:38
    165|   it('does not keep the absurd electrical-grounding tape distractor in…
    166|     const en = question(readLesson('plumb-basic-hand-tools', 'en'), 'q…
    167|     expect(en.options.join(' ')).not.toContain('stays electrically gro…
       |                                      ^
    168|     const ar = question(readLesson('plumb-basic-hand-tools', 'ar'), 'q…
    169|     expect(ar.options.join(' ')).not.toContain('مؤرضة كهربائيًا مع شبك…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd vacuum-pressure tank distractor in storage-tanks-basics q4
AssertionError: expected 'Dark multi-layer shells retain heat o…' not to contain 'stop vacuum pressure from building up'

Expected: "stop vacuum pressure from building up"
Received: "Dark multi-layer shells retain heat overnight so cold pipes are less likely to sweat indoors Opaque walls keep water cooler so dissolved minerals cannot settle onto the bottom washout Tightly shaded lids stop vacuum pressure from building up when downstairs taps open rapidly Blocking sunlight prevents algae growth inside and slows UV ageing of the plastic"

 ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:174:38
    172|   it('does not keep the absurd vacuum-pressure tank distractor in stor…
    173|     const en = question(readLesson('plumb-storage-tanks-basics', 'en')…
    174|     expect(en.options.join(' ')).not.toContain('stop vacuum pressure f…
       |                                      ^
    175|     const ar = question(readLesson('plumb-storage-tanks-basics', 'ar')…
    176|     expect(ar.options.join(' ')).not.toContain('تمنع تشكّل التخلخل عند…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  2 failed | 35 passed (37)
      Tests  10 failed | 384 passed (394)
   Start at  14:00:59
   Duration  237.22s (tests 93%, import 6%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/arabic-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/arabic-quality.test.ts > plumbing level 1-2 Arabic content quality > names the water as the thing that drains in the toilet-anatomy overflow explanation,line=118,column=32::AssertionError: expected 'بما أن فوهة أنبوب الفائض أخفض من حافة…' not to match /تعطل صمام التعبئة/s+ينصرف/%0A%0A- Expected:%0A/تعطل صمام التعبئة/s+ينصرف/%0A%0A+ Received:%0A"بما أن فوهة أنبوب الفائض أخفض من حافة الصندوق، فإن تعطل صمام التعبئة ينصرف بأمان داخل الوعاء بدل سكب الم

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > plumb-mixer-cartridges does not make the right option the unique longest option in most questions,line=70,column=11::AssertionError: plumb-mixer-cartridges.ar has 3 of 5 right answers as the unique longest option: expected 3 to be less than or equal to 2%0A ❯ tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts:70:11%0A%0A

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd CO dissolving/contaminating taps distractor in gas-flue q1,line=125,column=38::AssertionError: expected 'It is invisible, colourless, and odou…' not to contain 'dissolves directly into the domestic …'%0A%0AExpected: "dissolves directly into the domestic hot-water tank"%0AReceived: "It is invisible, colourless, and odourless, so only a certified CO alarm detects it It i

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd air-pressure pilot-flame distractor in gas-flue q5,line=132,column=38::AssertionError: expected 'Blocking combustion air starves the b…' not to contain 'Closed vents raise indoor air pressure'%0A%0AExpected: "Closed vents raise indoor air pressure"%0AReceived: "Blocking combustion air starves the burner, causing soot and deadly carbon monoxide Cold room drafts are need

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd LPG splitting copper pipes distractor in gas-heater-isolation q3,line=139,column=38::AssertionError: expected 'Because bottled LPG carries no sulphu…' not to contain 'splits copper water pipes nearby'%0A%0AExpected: "splits copper water pipes nearby"%0AReceived: "Because bottled LPG carries no sulphur odourant and can only be spotted by a detector Because bottled LPG r

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd dye-density float distractor in toilet-anatomy-care q4,line=146,column=38::AssertionError: expected 'Concentrated chemicals swell and degr…' not to contain 'Chemical dye raises water density eno…'%0A%0AExpected: "Chemical dye raises water density enough"%0AReceived: "Concentrated chemicals swell and degrade rubber flush seals and diaphragms Undissolved tablet chunks fr

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd melting hinge-cover distractor in toilet-seat-seal-care q4,line=153,column=38::AssertionError: expected 'Excessive force in ceramic holes can …' not to contain 'melt the stainless-steel hinge cover …'%0A%0AExpected: "melt the stainless-steel hinge cover plates"%0AReceived: "Excessive force in ceramic holes can over-expand anchors and crack the pan Power drivers spin to

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd swapping hot/cold channels distractor in mixer-cartridges q3,line=160,column=38::AssertionError: expected 'The rubber base seals pop out of thei…' not to contain 'internal hot and cold inlet channels …'%0A%0AExpected: "internal hot and cold inlet channels swap sides"%0AReceived: "The rubber base seals pop out of their grooves and block the spout aerator screen The inte

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd electrical-grounding tape distractor in basic-hand-tools q5,line=167,column=38::AssertionError: expected 'So the first thread can engage smooth…' not to contain 'stays electrically grounded to the pi…'%0A%0AExpected: "stays electrically grounded to the pipework"%0AReceived: "So the first thread can engage smoothly with the rubber washer seated inside the socket So the 

::error file=projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts,title=tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts > plumbing level 1-2 quiz quality > does not keep the absurd vacuum-pressure tank distractor in storage-tanks-basics q4,line=174,column=38::AssertionError: expected 'Dark multi-layer shells retain heat o…' not to contain 'stop vacuum pressure from building up'%0A%0AExpected: "stop vacuum pressure from building up"%0AReceived: "Dark multi-layer shells retain heat overnight so cold pipes are less likely to sweat indoors Opaque wal
````

- `npm run build`: passed

RESULT: FAILED
