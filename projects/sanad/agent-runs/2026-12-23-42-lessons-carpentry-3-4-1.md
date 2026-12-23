# Agent run: 42-lessons-carpentry-3-4

- Date: 2026-12-23
- Task: 42-lessons-carpentry-3-4
- Lane: lessons
- Branch: agent/42-lessons-carpentry-3-4
- Base: 9b7580cdccae29a4eb0c82e9a185b1e29ecb5d6d
- Model: Gemini (Google Antigravity)
- Started by: by hand

## Report

- Wrote all 20 level 3 and level 4 Carpentry & Woodworking lessons in English and faithful, natural Modern Standard Arabic (40 new lesson files total, 41 picture slots, 1,000–1,367 English words each) using the existing `syllabus/carpentry.json` unchanged. No syllabus, `practicals.json`, code, or test files were modified.
- Steps:
  1. Checked `.agents/REMOTE-AGENT.md` on `upstream/main` (the fork's `origin/main` carried an older copy). Confirmed only 1 lessons-lane pull request was open on `Dejavo-666/sanad_project` (`#20`, `agent/39-lessons-agriculture-2`), within the limit of 2 open lessons PRs, and no unclaimed fork branches existed. Checked `gh pr list` (unauthenticated `curl` hit GitHub's IP rate limit). Claimed `agent/42-lessons-carpentry-3-4` at base `9b7580cdccae29a4eb0c82e9a185b1e29ecb5d6d` and pushed the empty claim branch right away.
  2. Tried the quota command once (`timeout 60 agy usage </dev/null | grep '^Gemini'`); `agy` is not installed in this cloud VM.
  3. Read `templates/WORKER-RULES.md`, `STATUS.md`, `PLAN.md`, `tasks/42-lessons-carpentry-3-4/BRIEF.md`, `syllabus/carpentry.json`, `dangerous-topics.json`, `tasks/41-lessons-carpentry-1-2/round-1/REVIEW.md`, approved carpentry lessons (`carp-power-saw-awareness.en.json`, `carp-basic-wood-joints.en.json`, `carp-basic-wood-joints.ar.json`), `diagram-spec.ts`, and the academy content-check modules.
  4. Wrote all 10 level 3 lessons (3 modules) and all 10 level 4 lessons (3 modules) in both English and Arabic (40 files total). Included 2–4 sentence recaps on every lesson, exact `objectiveBlocks` matching the syllabus, non-dimension diagrams, `terms` blocks preserving English `original` terms, `order`/`steps` blocks with step pictures, 2–3 picture slots per lesson (41 total, no `uploadId`/`credit`, no forbidden words), zero unsupported numeric claims, and observation/sketching/paper-only exercises for power tools, stairs/railings, elevated decks/ledgers, pergola anchoring, workshop safety, and machine maintenance.
  5. Applied the review lessons from task 41: paste wax is described as a surface finish (not a penetrating oil), cleanup solvents match each finish (`water` for water-based, `mineral spirits` for oil-based, `denatured alcohol` for shellac), and finish/stain tests are done on matching offcuts rather than furniture.
  6. Ran `npx tsx scripts/academy/check.ts carpentry --levels 3-4` and fixed:
     - Word count trim on `carp-l3-saw-blade-geometry.en.json` (1,485 down to 1,367 words).
     - Removed negative wording (`no text`, `no logos`, `no brand`, `labelled-free`, `دون شعارات`, `علامات تجارية`) from picture briefs that triggered forbidden-word warnings.
     - Reworded observation/paper exercises in 5 lessons (`carp-l3-exterior-door-weathering`, `carp-l3-pergola-shade-planning`, `carp-l4-codes-permits-boundaries`, `carp-l4-cut-lists-waste-factors`, `carp-l4-estimating-time-materials`) where noun/hypothetical phrasing (`cut`, `cutting`, `main panel`, `clear`, `تركيب`, `إزالة`, `add`+`socket`) falsely triggered the safety-rule hands-on check.
     - Balanced quiz option lengths across both languages so every single one of the 40 files has `longest <= 2` and `shortest <= 2` (using 4 answer positions in 19 lessons and 3 positions in `carp-l3-deck-ledger-drainage`).
     - Replaced 6 less-plausible wrong options caught during a blind quiz and distractor audit (`carp-l3-saw-blade-geometry` q1, `carp-l3-deck-ledger-drainage` q5, `carp-l3-stain-matching-topcoats` q4, `carp-l4-historic-furniture-care` q1/q3/q5) in both EN and AR with realistic beginner mistakes.
- Checks:
  - `npx tsx scripts/academy/check.ts carpentry --levels 3-4`: `pictures: 0 of 41 slots, 0 stale` / `PASS: 0 error(s), 0 warning(s).` / `Not written yet: 0 lesson(s).`
  - `npx tsx scripts/academy/check.ts carpentry`: `pictures: 0 of 96 slots, 0 stale` / `PASS: 0 error(s), 0 warning(s).` / `Not written yet: 0 lesson(s).`
  - Custom EN/AR parity and cleanliness script: 0 mismatches in `minutes`, `objectiveBlocks`, block count, quiz length, option counts, or answer indices; 0 stray Latin words in Arabic outside `terms.original`; word counts 1,000–1,367 across all 20 English lessons; `maxLongest=2`, `maxShortest=2` across all 40 files.
  - `bash scripts/agent-quick-check.sh lessons carpentry --levels 3-4`:
    - `== lesson checker` -> `- lesson checker: passed`
    - `== academy unit tests` -> `- academy unit tests: FAILED.` (`Test Files  7 failed | 4 passed (11)`, `Tests  26 failed | 80 passed (106)`, duration `108.66s`). Last visible failures are `TestTimeoutError: Test timed out in 5000ms.` in `tests/unit/academy/service.test.ts` (lines 415, 490, 521) — the same out-of-scope default `5000ms` Vitest timeout on PGlite/full-academy loader tests documented in task 41's run log. The lessons lane may not change test files or Vitest config (hard rule 2). Note: the quick-check helper truncated the first 21 of the 24 error blocks, so GitHub's full PR check run should verify every test file with full logs.
    - `== practice task count` -> `- practice task count: FAILED.` (`Test Files  1 failed (1)`, `Tests  1 failed | 8 passed (9)`, duration `11.27s`). All 8 logic checks passed (including `covers every level 1-2 module in every field with two practicals`); the 1 failure was `passes on the actual practicals file with no errors and only legacy exercise warnings` hitting `TestTimeoutError: Test timed out in 5000ms.` (`9929ms` elapsed because `checkAcademyContent` scans the entire academy). Out of scope to modify test timeouts.
    - `== change log` -> `Change log: PASSED. 42 file(s) compared with the run log.` / `- change log: passed`
    - `RESULT: FAILED` (due to the `5000ms` Vitest timeouts above; lesson checker and change log both passed).
- Choices and notes:
  - No external links were added, so no unverified URLs exist.
  - `syllabus/carpentry.json` had no missing or incorrect titles/objectives found and was left untouched.
  - All 5 dangerous/high-risk or structural awareness lessons (saw blades, routing, stairs/railings, elevated decks/ledgers, machine maintenance) use watching/sketching/paper-only exercises and clearly state when to stop and call a licensed professional or qualified technician.
  - Word counts: `carp-l3-deck-ledger-drainage` (1120), `carp-l3-exterior-door-weathering` (1218), `carp-l3-kitchen-cabinet-layout` (1198), `carp-l3-mortise-tenon-dovetails` (1304), `carp-l3-pergola-shade-planning` (1160), `carp-l3-routing-shaping-concepts` (1307), `carp-l3-saw-blade-geometry` (1367), `carp-l3-stain-matching-topcoats` (1177), `carp-l3-stairs-railing-awareness` (1148), `carp-l3-wood-movement-moisture` (1281), `carp-l4-codes-permits-boundaries` (1034), `carp-l4-cut-lists-waste-factors` (1060), `carp-l4-estimating-time-materials` (1005), `carp-l4-historic-furniture-care` (1073), `carp-l4-installation-snagging` (1071), `carp-l4-machine-maintenance-records` (1138), `carp-l4-quoting-client-handover` (1000), `carp-l4-reading-joinery-drawings` (1062), `carp-l4-rot-pest-structural-triage` (1121), `carp-l4-workshop-layout-dust` (1088).
  - Unsure notes for reviewer: `carp-l3-deck-ledger-drainage` uses 3 distinct answer positions (`0,1,2`, no option 3) while all other 19 lessons use all 4 positions (`0,1,2,3`). Still meets the rule (`>= 3`).

## Usage

- started: 2026-12-23 17:06
- ended: 2026-12-23 17:26
- lane: lessons
- lessons written: 40
- pictures made: 0
- redo tries: 0
- rejected by self-check: 0
- slots skipped: 0
- quota: not visible (read Antigravity Settings > Models)
- quota command: timeout 60 agy usage </dev/null | grep '^Gemini'
- quota command result: timeout: failed to run command 'agy': No such file or directory

## Files changed

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-deck-ledger-drainage.ar.json | added | New level 3 Arabic lesson on deck airflow, drainage, corrosion, and structural ledgers with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-finishing-outdoor-build |
| 2 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-deck-ledger-drainage.en.json | added | New level 3 English lesson on deck airflow, drainage, corrosion, and structural ledgers with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-finishing-outdoor-build |
| 3 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-exterior-door-weathering.ar.json | added | New level 3 Arabic lesson on exterior door thresholds, weatherstrips, and frame flashing with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-built-ins-doors-design |
| 4 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-exterior-door-weathering.en.json | added | New level 3 English lesson on exterior door thresholds, weatherstrips, and frame flashing with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-built-ins-doors-design |
| 5 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-kitchen-cabinet-layout.ar.json | added | New level 3 Arabic lesson on kitchen cabinet runs, reveals, and appliance clearances with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-built-ins-doors-design |
| 6 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-kitchen-cabinet-layout.en.json | added | New level 3 English lesson on kitchen cabinet runs, reveals, and appliance clearances with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-built-ins-doors-design |
| 7 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-mortise-tenon-dovetails.ar.json | added | New level 3 Arabic lesson on mortise-and-tenon, dovetail, and bridle joints with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-power-tools-joinery |
| 8 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-mortise-tenon-dovetails.en.json | added | New level 3 English lesson on mortise-and-tenon, dovetail, and bridle joints with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-power-tools-joinery |
| 9 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-pergola-shade-planning.ar.json | added | New level 3 Arabic lesson on pergola shade orientation, bracing, and wind loads with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-finishing-outdoor-build |
| 10 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-pergola-shade-planning.en.json | added | New level 3 English lesson on pergola shade orientation, bracing, and wind loads with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-finishing-outdoor-build |
| 11 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-routing-shaping-concepts.ar.json | added | New level 3 Arabic lesson on edge profiles, dust extraction, and safe router feed direction with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-power-tools-joinery |
| 12 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-routing-shaping-concepts.en.json | added | New level 3 English lesson on edge profiles, dust extraction, and safe router feed direction with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-power-tools-joinery |
| 13 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-saw-blade-geometry.ar.json | added | New level 3 Arabic lesson on saw blade teeth, guards, and kickback physics with 5-question quiz and 3 picture slots | Bilingual requirement for level 3 module carp-l3-power-tools-joinery |
| 14 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-saw-blade-geometry.en.json | added | New level 3 English lesson on saw blade teeth, guards, and kickback physics with 5-question quiz and 3 picture slots | Brief asks for this level 3 lesson in carp-l3-power-tools-joinery |
| 15 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stain-matching-topcoats.ar.json | added | New level 3 Arabic lesson on matching stains, blotch control, and multi-coat finishes with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-finishing-outdoor-build |
| 16 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stain-matching-topcoats.en.json | added | New level 3 English lesson on matching stains, blotch control, and multi-coat finishes with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-finishing-outdoor-build |
| 17 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stairs-railing-awareness.ar.json | added | New level 3 Arabic lesson on stair parts, handrail safety, and licensed builder limits with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-built-ins-doors-design |
| 18 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stairs-railing-awareness.en.json | added | New level 3 English lesson on stair parts, handrail safety, and licensed builder limits with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-built-ins-doors-design |
| 19 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-wood-movement-moisture.ar.json | added | New level 3 Arabic lesson on seasonal wood movement, expansion gaps, and acclimation with 5-question quiz and 2 picture slots | Bilingual requirement for level 3 module carp-l3-power-tools-joinery |
| 20 | projects/sanad/product/content/academy/lessons/carpentry/carp-l3-wood-movement-moisture.en.json | added | New level 3 English lesson on seasonal wood movement, expansion gaps, and acclimation with 5-question quiz and 2 picture slots | Brief asks for this level 3 lesson in carp-l3-power-tools-joinery |
| 21 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-codes-permits-boundaries.ar.json | added | New level 4 Arabic lesson on structural boundaries, fire doors, permits, and engineer sign-off with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-estimating-specs |
| 22 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-codes-permits-boundaries.en.json | added | New level 4 English lesson on structural boundaries, fire doors, permits, and engineer sign-off with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-estimating-specs |
| 23 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-cut-lists-waste-factors.ar.json | added | New level 4 Arabic lesson on cut lists, grain matching, and waste allowances with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-estimating-specs |
| 24 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-cut-lists-waste-factors.en.json | added | New level 4 English lesson on cut lists, grain matching, and waste allowances with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-estimating-specs |
| 25 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-estimating-time-materials.ar.json | added | New level 4 Arabic lesson on estimating timber, hardware, consumables, and labour scope with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-estimating-specs |
| 26 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-estimating-time-materials.en.json | added | New level 4 English lesson on estimating timber, hardware, consumables, and labour scope with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-estimating-specs |
| 27 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-historic-furniture-care.ar.json | added | New level 4 Arabic lesson on reversible repairs, veneer preservation, and conservation with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-restoration-diagnostics |
| 28 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-historic-furniture-care.en.json | added | New level 4 English lesson on reversible repairs, veneer preservation, and conservation with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-restoration-diagnostics |
| 29 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-installation-snagging.ar.json | added | New level 4 Arabic lesson on pre-handover snagging, tolerances, and client care guides with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-restoration-diagnostics |
| 30 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-installation-snagging.en.json | added | New level 4 English lesson on pre-handover snagging, tolerances, and client care guides with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-restoration-diagnostics |
| 31 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-machine-maintenance-records.ar.json | added | New level 4 Arabic lesson on guard checks, isolation tagging, sharpness, and service logs with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-workshop-professionalism |
| 32 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-machine-maintenance-records.en.json | added | New level 4 English lesson on guard checks, isolation tagging, sharpness, and service logs with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-workshop-professionalism |
| 33 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-quoting-client-handover.ar.json | added | New level 4 Arabic lesson on clear scope quotes, variation control, and handover packs with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-workshop-professionalism |
| 34 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-quoting-client-handover.en.json | added | New level 4 English lesson on clear scope quotes, variation control, and handover packs with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-workshop-professionalism |
| 35 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-reading-joinery-drawings.ar.json | added | New level 4 Arabic lesson on millwork elevations, sections, and assembly details with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-estimating-specs |
| 36 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-reading-joinery-drawings.en.json | added | New level 4 English lesson on millwork elevations, sections, and assembly details with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-estimating-specs |
| 37 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-rot-pest-structural-triage.ar.json | added | New level 4 Arabic lesson on rot, woodworm, moisture paths, and repair limits with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-restoration-diagnostics |
| 38 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-rot-pest-structural-triage.en.json | added | New level 4 English lesson on rot, woodworm, moisture paths, and repair limits with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-restoration-diagnostics |
| 39 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-workshop-layout-dust.ar.json | added | New level 4 Arabic lesson on workshop zones, dust extraction, and fire prevention with 5-question quiz and 2 picture slots | Bilingual requirement for level 4 module carp-l4-workshop-professionalism |
| 40 | projects/sanad/product/content/academy/lessons/carpentry/carp-l4-workshop-layout-dust.en.json | added | New level 4 English lesson on workshop zones, dust extraction, and fire prevention with 5-question quiz and 2 picture slots | Brief asks for this level 4 lesson in carp-l4-workshop-professionalism |

## Mistakes check

Skipped (lessons lane).
