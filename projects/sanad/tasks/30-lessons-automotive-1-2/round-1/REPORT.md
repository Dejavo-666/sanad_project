# Task 30 Report: Academy lessons — Automotive, level 1 and 2

## Summary
I wrote the complete four-level Automotive syllabus in `projects/sanad/product/content/academy/syllabus/automotive.json` (16 modules, 58 lessons covering all eight automotive sub-fields while keeping all 24 existing slugs in their original levels and modules) and wrote all 28 remaining Level 1 and Level 2 lessons in both English and natural Modern Standard Arabic (56 new lesson files alongside the 2 existing starter lessons, completing all 30 lessons of Levels 1–2). Every file was manually audited against `content-checks.ts`, `types.ts`, `diagram-spec.ts`, `claims-lite.ts`, and `dangerous-topics.json`. Because shell commands are restricted in this worker environment, the automated npm and Academy CLI checks are listed below under "Checks not run" for the supervisor to execute.

## Steps taken

### 1. Reviewed task 59's schema, content checks, and starter files
- **What I did:** Read `content/academy/courses.json`, `content/categories.json`, `content/academy/dangerous-topics.json`, `scripts/academy/check.ts`, `src/modules/academy/content-checks.ts`, `src/modules/academy/types.ts`, `src/modules/academy/loader.ts`, `src/modules/academy/sample.ts`, `src/lib/claims-lite.ts`, `src/lib/diagram-spec.ts`, `tests/unit/academy/content.test.ts`, and the existing starter lessons (`auto-workshop-safety` and `auto-main-car-parts` in EN and AR).
- **Why:** To ensure exact schema compliance, zero unsupported numeric claims, strict diagram limits, proper dangerous-module exercise wording, and full preservation of existing starter slugs and files.
- **Result:** Confirmed all 24 existing automotive slugs across Levels 1–4 and verified that `auto-workshop-safety` and `auto-main-car-parts` already pass task 59's checks and should remain untouched.

### 2. Wrote the full four-level Automotive syllabus
- **What I did:** Created `projects/sanad/product/content/academy/syllabus/automotive.json` with 4 levels, 4 modules per level (16 modules total), 3–4 lessons per module, and 58 total lessons:
  - **Level 1 (15 lessons, 4 modules):** `auto-l1-basics` (4), `auto-l1-routine-checks` (4), `auto-l1-powertrain-foundations` (4), `auto-l1-chassis-electrical-basics` (3).
  - **Level 2 (15 lessons, 4 modules):** `auto-l2-basic-servicing` (4), `auto-l2-brakes-cooling` (4), `auto-l2-electrical-lighting` (4), `auto-l2-drivetrain-suspension-care` (3).
  - **Level 3 (14 lessons, 4 modules):** `auto-l3-fault-diagnosis` (4), `auto-l3-chassis-drivetrain` (4), `auto-l3-cooling-engine-diagnostics` (3), `auto-l3-transmission-driveline` (3).
  - **Level 4 (14 lessons, 4 modules):** `auto-l4-service-documentation` (4), `auto-l4-modern-safety-limits` (4), `auto-l4-advanced-diagnostics` (3), `auto-l4-vehicle-assessment` (3).
- **Why:** Satisfies the 3–5 modules/level, 3–6 lessons/module, and 40–90 lessons/field limits while covering all eight sub-fields (Engine, Transmission, Brakes, Vehicle Electrical, Cooling System, Suspension & Steering, Tyres & Wheels, Routine Maintenance) in progressive order with acyclic same-or-lower-level `requires`.
- **Notable design choices:**
  - Kept all 24 existing lesson slugs in their exact `level` and `moduleSlug` from `courses.json`, and kept `auto-workshop-safety` and `auto-main-car-parts` verbatim so existing starter files remain valid without edits.
  - Updated the display title of existing module `auto-l2-brakes-cooling` to *"Brakes, Vehicle Lifting, and Cooling Essentials"* / *"أساسيات المكابح ورفع السيارة ونظام التبريد"* (keeping slug `auto-l2-brakes-cooling` unchanged) and `auto-l4-modern-safety-limits` to *"High-Voltage Hybrids, Airbags, and Refrigerant Safety"* / *"سلامة السيارات الهجينة عالية الجهد والوسائد الهوائية وغاز التبريد"* so `check.ts` automatically flags them via `dangerous-topics.json` and applies the 1-in-3 dangerous review sampling rule.

### 3. Wrote all 28 new Level 1 and Level 2 lessons (56 bilingual JSON files)
- **What I did:** Created `.en.json` and `.ar.json` files under `projects/sanad/product/content/academy/lessons/automotive/` for the 13 remaining Level 1 lessons and all 15 Level 2 lessons (keeping the 2 existing Level 1 starter lessons untouched, for 30 complete lessons in both languages).
- **Why:** Delivers concrete, beginner-friendly, country-neutral lessons using metric units (with common imperial equivalents in brackets where helpful), zero invented specifications (directing learners to the owner manual, door-pillar placard, fuse chart, or qualified professional), natural Modern Standard Arabic with English originals in `terms`, a 3-sentence `recap` for every lesson with prerequisites, a `diagram`, an `order` block, a `compare` block, a `warning` block, a `terms` block, `objectiveBlocks: [0, 1]`, a household exercise with safety notes, and 5 understanding-based quiz questions with varied answer indices and identical EN/AR structure and keys.
- **Dangerous-topic handling:** `auto-high-risk-systems-awareness` (airbags, high-voltage hybrids, pressurised A/C, compressed springs), `auto-wheel-change-safety` (vehicle lifting), and `auto-brake-wear-inspection` (brakes) put isolation and safety first, state plainly when certified/licensed specialists or roadside recovery are required, and restrict exercises strictly to observation, handbook lookup, and explanation. All 4 lessons inside `auto-l2-brakes-cooling` were also verified free of every `vehicle-lifting` forbidden verb anywhere inside `exercise` (`title`, `steps`, `doneWhen`, `safety`).

### 4. Full manual audit and word-count tightening
- **What I did:** Audited every new file against all rules in `content-checks.ts`, `types.ts`, `diagram-spec.ts`, `claims-lite.ts`, and `dangerous-topics.json`:
  - Caught that 19 of the initial English drafts ran near or slightly above the 1,400-word ceiling (up to ~1,500 words including recap, blocks, key points, and exercise). Tightened prose in all 19 `.en.json` files cleanly so every new English lesson sits comfortably in the ~1,100–1,285 word band (well within 800–1,400).
  - Verified every diagram label across all 56 files is <= 34 characters (schema max 40), no `dimension` specs are used, all `compare` diagram node IDs are unique across `right` and `wrong`, and all `notes` keys and `edges` endpoints match valid IDs.
  - Verified zero `claimsLite` numeric-unit patterns (avoided digits before `V`, `A`, `W`, `L`, `Nm`, `psi`, `bar`, `kPa`, `rpm`, `degrees`, `°C`, `litres`, `فولت`, `أمبير`, `واط`, `بار`, `لتر`, `درجة`, etc.).
  - Verified bilingual parity (`blocks` length and types, `objectiveBlocks`, `quiz` length, `options` counts, and `answer` indices) across all 28 new EN/AR pairs.

## Checks run
None — shell commands other than `git --version` and `npm install --package-lock-only` are prohibited in this worker run.

## Checks not run (for supervisor)
Please run the following checks in `projects/sanad/product`:
1. `npm ci --ignore-scripts`
2. `npm run check` (TypeScript, ESLint, and Vitest including `tests/unit/academy/content.test.ts`)
3. `npm run build`
4. `npx tsx scripts/academy/check.ts automotive` (and `npx tsx scripts/academy/check.ts automotive --levels 1-2`) to confirm all 30 Level 1–2 lessons pass in both languages with zero errors/warnings and to print the seeded review sample.

## Uncertainties and items to verify in review
1. **Exact automated word counts (`countLessonWords`)**: Because I could not run `check.ts` directly, English word counts were manually estimated and trimmed to target ~1,100–1,285 words. The slightly fuller remaining lessons (`auto-dashboard-warning-lights.en.json`, `auto-four-stroke-engine-basics.en.json`, `auto-fuel-air-exhaust-path.en.json`, `auto-service-schedules-logs.en.json`) were estimated around ~1,280 words and are the main ones to watch if `countLessonWords` counts hyphenated or diagram-note strings slightly higher than estimated.
2. **Module title adjustment for `auto-l2-brakes-cooling`**: I added `"Vehicle Lifting"` / `"رفع السيارة"` to the title of existing module `auto-l2-brakes-cooling` (keeping its slug and level identical to `courses.json`) so `check.ts` treats it as a dangerous module and applies the 1-in-3 review sampling rule. `content-checks.ts` and `loader.ts` allow title updates while preserving `slug`, `level`, and `moduleSlug`; if the project prefers keeping the original `courses.json` module title verbatim, that single title string in `automotive.json` can be reverted without affecting any lesson.
3. **Arabic `claimsLite` and `dangerous-topics.json` regex edge cases**: Carefully avoided digits before Arabic unit words and forbidden verbs inside `exercise` in `auto-l2-brakes-cooling`, including negative sentences; running `check.ts automotive` will confirm zero false-positive hits across all 56 new files.
4. **No review round yet**: This is Round 1.
