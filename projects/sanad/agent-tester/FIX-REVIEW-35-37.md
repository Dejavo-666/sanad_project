# Review: lesson tester findings for sets 35 (appliances 3-4) and 37 (electrical 3-4)

## Result in one sentence

All 11 text and picture findings hold against main's current text and are fixed (5 taken as drafted, 6 reworded); 3 of the 4 optional additions are taken in shorter form, the same mistakes are fixed in 4 other places, and the checker passes.

## Findings

| Set / row | Draft | File(s) | Result | Why |
|---|---|---|---|---|
| 35 / 21 | S1-S2 | appl-post-repair-verification en/ar, order step 3 picture | Reworded | Fair: "no people" beside a running machine looks like an unattended run. New brief: an adult seen from behind stands close by watching and listening, torch in hand. "Seen from behind" keeps faces out; the Arabic brief and alt describe the same picture. |
| 35 / 22 | S3-S4 | appl-repair-vs-replace en/ar, order step 2 | Reworded | Fair: the step told owners to "disconnect power" on any unit. Limited to plug-in appliances, with "for heavy units" kept, and disconnection of fixed gas, hard-wired and split AC units left to licensed professionals. Arabic uses the neighbouring lessons' terms ("الموصولة مباشرة بالتمديدات", "المكيفات المنفصلة"). |
| 35 / 23 | S5-S6 | appl-electronic-boards-hand-off en/ar, order step 3 picture | Reworded | Fair: a removed board and housing cover contradict "safe external checks". The tester's draft broke the picture rule, because it named "numbers"/"أرقام", which the checker flags. It also repeated the step 0 checklist picture. The new brief shows the checks themselves: a closed, unplugged washer with an un-kinked drain hose, an open tap, the plug on a dry floor, no hands, no tools and no markings. |
| 35 / 24 | S7 | appl-symptom-to-subsystem ar, body | Taken | "قارنته" reads as "you compared it". "القارنة" is the term used elsewhere in the lessons. |
| 35 / 25 | S8 | appl-post-repair-verification ar, warning | Reworded | The draft dropped "inspect". Now "لا تحشر نفسك خلف جهاز يعمل لتفحصه قرب المقابس الحية", which matches the English sentence. |
| 35 / 26 | S9 | appl-safe-disposal-recycling ar, body | Reworded | Added the mercury tilt switches and also the missing "القديمة" ("Older cooling units"). "Chest models" is now "المجمدات الأفقية" rather than the unclear "الطرازات الصدرية". |
| 35 / 27 | S10-S13 | appl-microwave-hazards en/ar, body | Taken, Arabic reworded | Hedged beryllium oxide to "can contain", which matches the lesson's own quiz explanation, and added the name to the Arabic. Interlocks now read "usually two independent interlocks plus a monitoring switch". In Arabic, "قفلان" (two locks) became "مفتاحا أمان مستقلان". |
| 35 / A1 | S14-S15 | appl-gas-cooker-boundaries en/ar, warning | Taken, shortened | Correct and useful. "Annual servicing" became "regular servicing", and the step "move everyone into fresh air" was added before seeking medical help. |
| 35 / A3 | S16-S17 | appl-sealed-cooling-diagnosis en/ar, order step 5 | Taken, shortened | Outdoor frost in heating mode is normal, so "in cooling mode" / "في وضع التبريد" was added. |
| 37 / 23 | S45-S48 | elec-generator-backfeed-danger en/ar, text block and exercise step 4 | Taken (Arabic reworded) | "On every level and outside sleeping areas". The Arabic uses "خارج مناطق النوم", the phrase in plumb-gas-flue-ventilation. |
| 37 / 24 | S49 | elec-maintenance-scheduling ar, text block | Taken | Restores "leave power safe as guided" ("واترك الكهرباء في وضع آمن وفق التعليمات"). |
| 37 / 25 | S50 | elec-room-layout-planning ar, quiz q4 option 4 | Reworded | "المقابس المجاورة للسرير" reads more naturally than "مقابس السرير الجانبية". Only that option's text changed, and the answer position is unchanged. |
| 37 / 26 | S51 | elec-structured-cabling-planning en, text block | Taken | "gentle" became "tight", which matches the Arabic and the surrounding advice. |
| 37 / A1 | S52-S53 | elec-maintenance-scheduling en/ar, text block | Taken, reworded | Correct: the test button trips the circuits it protects. The draft's advice to avoid testing while a freezer runs is over-cautious, because freezers always run and a brief trip is harmless. The text now says to warn the household and check that no medical or other essential equipment is running. |

Picture slots: `content/academy/pictures/` holds only README.md and an empty REDO.json, and no lesson file references a picture file. No finished picture exists for any slot I changed, so changing these briefs and alts was safe.

## Other places fixed (same mistake)

1. appl-microwave-hazards en/ar, diagram node `lock` label: "Triple door interlocks" became "Door safety interlocks" ("مفاتيح أمان الباب").
2. appl-microwave-hazards en/ar, keyPoints: "Triple-interlock door switches" became "Door interlock switches" ("مفاتيح أمان الباب").
3. appl-door-locks-switches en/ar, body: "the triple-interlock door switches" became "the door interlock switches" ("بمفاتيح أمان الباب").
4. CO alarm placement: no other lesson has it wrong. plumb-gas-flue-ventilation already says "outside sleeping areas". Beryllium oxide appears nowhere else as a certainty. The garbled "مقابس القوابس" phrase appears only in elec-room-layout-planning.

## Quiz sample (on main, not changed)

| Lesson / question | Verdict |
|---|---|
| appl-symptom-to-subsystem q3 | Fair: "always electrical", "repair themselves" and the guarantee option are all giveaways. |
| appl-door-locks-switches q4 | Partly fair: the guarantee option is plausible, but "always weaker" and "board reads the part number" are weak, and the answer is the longest option. |
| appl-microwave-hazards q2 | Partly fair: "works only while plugged in" is a real misconception, while "commercial only" and "a full day" are weak. |
| elec-cable-zones-drilling q2 | Fair: the diagonal and skirting-only routes are absurd. Only "shortest route" is plausible. |
| elec-solar-inverter-shutdown q4 | Fair: "DC passes through gloves" and "DC cannot be switched" are impossible. |
| elec-structured-cabling-planning q3 | Partly fair: "nothing if the jacket is unmarked" is a real beginner belief, while "sets plaster on fire" and "recovers after weeks" are not. |

The complaint is fair to partly fair, and current rather than outdated. Most sampled questions have one or two plausible wrong options and at least one throwaway.

## Facts and sources

I checked the facts from my own knowledge: CPSC/NFPA CO alarm placement, the US microwave standard of two interlocks plus a monitor (21 CFR 1030.10), beryllium oxide in some magnetron ceramics, mercury tilt switches in old chest freezers, and RCD test-button behaviour. The quoted pages (cpsc.gov, fda.gov, hse.gov.uk) are blocked by this session's network settings, so I could not open them.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Content checker | `npx tsx scripts/academy/check.ts` | PASS: 0 errors, 68 warnings, none on a changed file |
| Academy unit tests | `npx vitest run tests/unit/academy` | 99/106 pass. 7 fail, all with `TestTimeoutError` at 5 s in tests that load the whole content into a test database. |
| Same tests on main (my edits stashed) | same command | Also 7 timeouts (99/106), so the failures were already on main. Edits restored afterwards. |
| Diagnostic run with my edits | `npx vitest run tests/unit/academy --no-file-parallelism --testTimeout=60000` | 106/106 pass. No test was changed. |
| JSON validity of the 22 changed files | python `json.load` | All parse. Block order, ids and structure unchanged, and English and Arabic stay parallel. |

## Files changed

22 lesson files, 33 lines changed (one line per text change):
appliances: appl-door-locks-switches (en, ar), appl-electronic-boards-hand-off (en, ar), appl-gas-cooker-boundaries (en, ar), appl-microwave-hazards (en, ar), appl-post-repair-verification (en, ar), appl-repair-vs-replace (en, ar), appl-safe-disposal-recycling (ar), appl-sealed-cooling-diagnosis (en, ar), appl-symptom-to-subsystem (ar);
electrical: elec-generator-backfeed-danger (en, ar), elec-maintenance-scheduling (en, ar), elec-room-layout-planning (ar), elec-structured-cabling-planning (en).

## Suggestions (not done, outside scope)

- appl-post-repair-verification ar warning: "قاطع الكهرباء المنزلي الجاف" ("the dry household breaker") adds "dry", which the English does not have. Worth a one-word fix in a later pass.
- The academy database tests run very close to the 5 s default time limit on this machine. Consider a per-file timeout for the content-loading tests.

VERDICT: APPROVED
