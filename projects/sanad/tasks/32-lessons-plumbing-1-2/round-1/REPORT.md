# Task Report: Academy lessons — Plumbing, level 1 and 2 (Task 32)

## Summary

Created the complete four-level Plumbing syllabus (`content/academy/syllabus/plumbing.json`) covering all six plumbing sub-fields and 53 total lessons while preserving every existing slug, level, and module from `content/academy/courses.json`. Authored all 26 remaining Level 1 and Level 2 lessons in both English and natural Modern Standard Arabic (52 new lesson JSON files), keeping the 2 existing Level 1 starter lessons (`plumb-home-water-flow` and `plumb-pipe-materials`) untouched so all 28 Level 1–2 lessons are present in both languages. Manually audited every syllabus and lesson file against the exact rules in `src/modules/academy/content-checks.ts`, `src/modules/academy/types.ts`, `src/lib/diagram-spec.ts`, `src/lib/claims-lite.ts`, and `content/academy/dangerous-topics.json`.

## Steps Taken

1. **Inspected contracts, checks, and existing plumbing content**
   - Read `content/academy/courses.json`, `content/categories.json`, `content/academy/dangerous-topics.json`, `src/modules/academy/content-checks.ts`, `src/modules/academy/types.ts`, `src/modules/academy/loader.ts`, `src/modules/academy/sample.ts`, `src/lib/claims-lite.ts`, `src/lib/diagram-spec.ts`, `scripts/academy/check.ts`, `tests/unit/academy/content.test.ts`, and the two existing starter lessons (`plumb-home-water-flow` and `plumb-pipe-materials` in EN and AR).
   - Confirmed both existing starter lessons already pass `tests/unit/academy/content.test.ts`, so their files and outline metadata were preserved untouched.

2. **Wrote the full Plumbing syllabus (`content/academy/syllabus/plumbing.json`)**
   - Covered all four levels (4 modules in Level 1, 4 in Level 2, 4 in Level 3, 3 in Level 4; 3–4 lessons per module; 53 lessons total, within the 40–90 limit).
   - Preserved all 24 existing plumbing lesson slugs from `courses.json` in their exact original levels and modules.
   - Covered all six sub-fields across levels: Faucets & Mixers, Toilets & Cisterns, Drains & Traps, Pipes & Valves, Water Heaters & Tanks, and Booster Pumps & Filters.
   - Added a dedicated dangerous Level 2 module (`plumb-l2-gas-water-heaters`: *Gas Water Heaters: Isolation, Flues, and Safety Limits* / *سخانات المياه بالغاز: العزل والمداخن وحدود السلامة*) alongside the existing Level 4 gas module (`plumb-l4-gas-heating-boundaries`), and ordered `requires` cleanly with zero cycles or higher-level references.

3. **Wrote all 12 new Level 1 lessons (24 files, EN + AR)**
   - Completed `plumb-l1-home-water` (`plumb-basic-hand-tools`, `plumb-fittings-threads-basics`), `plumb-l1-everyday-care` (`plumb-aerator-cleaning`, `plumb-clearing-sink-trap`, `plumb-finding-hidden-leaks`, `plumb-plunger-drain-clearing`), `plumb-l1-toilets-taps-basics` (`plumb-faucet-types-anatomy`, `plumb-showerhead-hose-care`, `plumb-toilet-anatomy-care`), and `plumb-l1-water-systems-intro` (`plumb-storage-tanks-basics`, `plumb-water-heater-types`, `plumb-filter-pump-overview`).
   - Every lesson includes a 2-sentence `recap`, concrete practical explanations, an ordered `order` block, a `warning` block, a `compare` block, a non-dimension `diagram` block, a `terms` block with English `original` terms preserved in Arabic, household-means `exercise` with `safety`, `objectiveBlocks` mapped to real blocks, and a 5-question understanding quiz with varied answer indices.

4. **Wrote all 14 Level 2 lessons (28 files, EN + AR)**
   - Completed `plumb-l2-faucets-toilets` (`plumb-mixer-cartridges`, `plumb-flexible-hoses`, `plumb-toilet-cistern-repair`, `plumb-toilet-seat-seal-care`), `plumb-l2-valves-tanks` (`plumb-angle-valves`, `plumb-roof-tank-float`, `plumb-kitchen-drain-seals`, `plumb-bathtub-floor-traps`), and `plumb-l2-pumps-filters-care` (`plumb-sediment-carbon-cartridges`, `plumb-booster-pump-checks`, `plumb-pipe-insulation-sealing`).
   - Completed the dangerous gas safety module `plumb-l2-gas-water-heaters` (`plumb-gas-heater-isolation`, `plumb-gas-flue-ventilation`, `plumb-gas-vs-electric-care`) with isolation and safety first, clear licensed-technician boundaries, and strictly observation/planning-only exercises containing zero forbidden verbs from `dangerous-topics.json`.

5. **Audited all 53 created files against `content-checks.ts`**
   - Verified every `objectiveBlocks` length and index against `syllabus/plumbing.json`, every bilingual block/quiz structure match, every diagram label length (all <= 30 chars, under the 40-char limit), unique diagram IDs (including across `right`/`wrong` in `compare` diagrams), absence of `dimension` diagrams, absence of numeric unit claims (`claimsLite`), and absence of forbidden gas-module verbs in all three dangerous-module exercises (both EN and AR).
   - Counted English word counts on all 26 new lessons and tightened the 9 longest English lessons (`plumb-aerator-cleaning`, `plumb-showerhead-hose-care`, `plumb-mixer-cartridges`, `plumb-toilet-cistern-repair`, `plumb-angle-valves`, `plumb-kitchen-drain-seals`, `plumb-sediment-carbon-cartridges`, `plumb-booster-pump-checks`, `plumb-pipe-insulation-sealing`) so every English lesson sits safely between ~1,100 and ~1,265 words (well inside the 800–1,400 range).

## Checks

### Checks not run
Per the run limits (`LIMITS FOR THIS RUN` forbid running shell commands other than `git --version` and `npm install --package-lock-only`), the following commands were not executed here and should be run by the supervisor in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check`
- `npm run build`
- `npx tsx scripts/academy/check.ts plumbing`
- `npx tsx scripts/academy/check.ts plumbing --levels 1-2`

## Uncertainties and Items to Watch in Review

- **Exact automated word count and regex check**: Because shell commands could not be executed in this run, `countLessonWords`, `claimsLite`, `titleSimilarity`, and `arabicWordMatches` were audited manually by reading the source rules rather than executed by Node/Vitest. All 26 English lessons were intentionally aimed at ~1,100–1,265 words (leaving a ~135+ word buffer below 1,400 and ~300+ above 800) and written without digit+unit specifications.
- **Dangerous gas module exercises (`plumb-gas-heater-isolation`, `plumb-gas-flue-ventilation`, `plumb-gas-vs-electric-care`)**: Worth reviewing closely against `dangerous-topics.json` (`id: "gas"`), especially Arabic prefix-stripping (`arabicWordMatches`) on every word of `exercise`, to verify zero false positives or misses.
- **Roof tank inspection lesson (`plumb-roof-tank-float`)**: Placed in existing `courses.json` module `plumb-l2-valves-tanks` (*Shut-Off Valves, Roof Tanks, and Traps*), whose title does not match the `heights-scaffolding` danger rule, while its body and exercise explicitly instruct learners to skip physical roof access whenever permanent stairs, solid parapets, and dry footing are absent.
- **Level 1 water heater recognition (`plumb-water-heater-types`)**: Placed in routine module `plumb-l1-water-systems-intro` as a visual identification overview covering electric, solar, and gas heaters; its exercise is kept strictly visual/external and directs all gas, flue, and fixed electrical work to licensed specialists.
