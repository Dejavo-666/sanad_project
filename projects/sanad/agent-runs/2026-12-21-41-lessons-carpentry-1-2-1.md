# Agent run: 41-lessons-carpentry-1-2

- Date: 2026-12-21
- Task: 41-lessons-carpentry-1-2
- Lane: lessons
- Branch: agent/41-lessons-carpentry-1-2
- Base: e13320ce503e87fdb103dddfd5b3ce78194afb26
- Model: Gemini (Google Antigravity)
- Started by: by hand

## Report

- Created the full 4-level Carpentry & Woodworking syllabus (`carpentry.json`) covering all five sub-fields (46 lessons across 14 modules), wrote all 26 level 1 and level 2 lessons in English and natural Modern Standard Arabic (52 lesson files, 55 picture slots, 1,008-1,381 English words each), and added 16 level 1-2 practice tasks (2 per module) to `practicals.json`.
- Steps:
  1. Read `.agents/REMOTE-AGENT.md` (checked `upstream/main` for the latest rules, which permit up to two open lessons PRs and require the `Usage` section plus not opening a PR manually). Confirmed only one lessons PR was open (`agent/38-lessons-agriculture-1`, PR #7) and claimed the first free task in the "Lessons for the Antigravity agent" list (`41-lessons-carpentry-1-2`) at base `e13320ce503e87fdb103dddfd5b3ce78194afb26`.
  2. Read `templates/WORKER-RULES.md`, `STATUS.md`, `PLAN.md`, `BRIEF.md`, `electrical.json`, approved electrical lessons (`elec-hazards-and-limits`, `elec-tripped-breaker-triage`), `dangerous-topics.json`, `practicals.json`, `diagram-spec.ts`, `claims-lite.ts`, and the academy content checkers.
  3. Wrote `projects/sanad/product/content/academy/syllabus/carpentry.json` with 4 levels, 14 modules, and 46 lessons: Level 1 (4 modules, 13 lessons), Level 2 (4 modules, 13 lessons), Level 3 (3 modules, 10 lessons), Level 4 (3 modules, 10 lessons). No existing carpentry entries existed in `courses.json`.
  4. Wrote all 26 level 1-2 lessons in English and Arabic (52 JSON files) with non-empty 2-4 sentence recaps on every lesson with prerequisites, `objectiveBlocks` matching syllabus objectives, non-dimension diagrams, `terms` blocks, `order`/`steps` blocks with step pictures, 2-3 picture slots per lesson (55 total, no `uploadId`/`credit`, no forbidden text/label/logo/brand/number wording), no numeric claims with units, and observation/explaining safety exercise for `carp-power-saw-awareness`.
  5. Added 16 level 1-2 practice tasks (2 per L1-2 module, none for L3-4) at the end of `projects/sanad/product/content/academy/practicals.json`, keeping all 72 existing entries intact (88 total). All practice tasks avoid numbers with units and use safe observation and photography; `carp-l1-safety-and-wood` tasks contain no hands-on verbs even in the negative.
  6. Ran `npx tsx scripts/academy/check.ts carpentry --levels 1-2` and caught 10 errors and 6 warnings (quiz length balance in 9 files, forbidden words `logo`/`text`/`نصوص` in 3 picture briefs, and 2 false-positive safety hits where `السطح` matched `roof_height_work`, `مجاري` matched `polluted_water`, and `remove`/`أخرج`/`replacing`/`استبدال` matched hands-on verbs). Rewrote those lines cleanly and fixed two Arabic typos (`درددار` -> `دردار`, `لعتب` -> `لعلب`). Reran the checker: `PASS: 0 error(s), 0 warning(s).`
- Checks:
  - `npx tsx scripts/academy/check.ts carpentry --levels 1-2`: `PASS: 0 error(s), 0 warning(s).`, `Not written yet: 0 lesson(s).`, `pictures: 0 of 55 slots, 0 stale`.
  - `npx tsx scripts/academy/check.ts carpentry`: `PASS: 0 error(s), 0 warning(s).`, `Not written yet: 20 lesson(s).`, `pictures: 0 of 55 slots, 0 stale`.
  - `bash scripts/agent-quick-check.sh lessons carpentry --levels 1-2`:
    - `== lesson checker` -> `- lesson checker: passed`
    - `== academy unit tests` -> `- academy unit tests: FAILED.` (`Test Files  4 failed | 7 passed (11)`, `Tests  9 failed | 97 passed (106)`). **Not ours to fix (lessons lane may only edit `content/academy/`):**
      - `tests/unit/academy/service.test.ts:300`: `AssertionError: expected [ { slug: 'automotive', …(8) }, …(5) ] to have a length of 5 but got 6` — test hardcodes the 5 launch fields, and `carpentry` is the first non-launch field added.
      - Default `5000ms` `TestTimeoutError` timeouts in PGlite loader tests as the full academy grows: filtered rerun (`npx vitest run tests/unit/academy`) reproduced 7 timeouts across `tests/unit/academy/full-service.test.ts` (1), `tests/unit/academy/kit.test.ts` (1), `tests/unit/academy/picture-import.test.ts` (2), and `tests/unit/academy/service.test.ts` (3), plus the same `toHaveLength(5)` assertion above (the initial quick-check run hit 9 failures total across those same 4 files under load).
      - Note for reviewer/owner: update `service.test.ts:300` so it does not hardcode 5 categories and raise the timeout for full-academy PGlite loader tests.
    - `== practice task count` -> `- practice task count: passed`
    - `== change log` -> `Change log: PASSED. 56 file(s) compared with the run log.` / `- change log: passed`
    - `RESULT: FAILED` (solely due to the out-of-scope `academy unit tests` above)
- Choices and notes:
  - The local fork `origin/main` carried an older `.agents/REMOTE-AGENT.md` (1 open PR limit, manual PR creation); `upstream/main` carries the updated rules (2 open lessons PRs, Usage section, claim branch early, Sanad's GitHub opens the PR automatically). Followed `upstream/main` throughout.
  - Because no `carpentry` lessons existed on `main`, matched the approved `electrical` syllabus and lesson structure.
  - Word counts for all 26 English lessons range from 1,008 to 1,381 words; all 52 lesson quizzes use all 4 answer positions (`0,1,2,3`), plausible same-system wrong options, and keep the right answer longest in at most 2 questions and shortest in at most 2 questions.
  - No external URLs were added, so no unverified links exist.
  - Levels 3 and 4 (20 lessons) are syllabus-only as required by the brief and belong to task `42-lessons-carpentry-3-4`.

## Usage

- started: 2026-12-21 19:30
- ended: 2026-12-21 19:54
- lane: lessons
- lessons written: 52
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
| 1 | projects/sanad/product/content/academy/syllabus/carpentry.json | added | New 4-level carpentry syllabus with 14 modules and 46 lessons in English and Arabic | Brief requires full-field syllabus covering all five sub-fields |
| 2 | projects/sanad/product/content/academy/practicals.json | changed | Appended 16 level 1-2 carpentry practice tasks (2 per module) preserving all 72 existing entries | Brief requires exactly two practicals per level 1 and 2 module |
| 3 | projects/sanad/product/content/academy/lessons/carpentry/carp-workshop-safety-ppe.en.json | added | New level 1 English lesson on workshop safety, dust control, and PPE with 5-question quiz and 3 picture slots | Required level 1 lesson in carp-l1-safety-and-wood |
| 4 | projects/sanad/product/content/academy/lessons/carpentry/carp-workshop-safety-ppe.ar.json | added | New level 1 Arabic lesson matching carp-workshop-safety-ppe.en.json | Bilingual requirement for level 1 lesson |
| 5 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-types-and-grain.en.json | added | New level 1 English lesson on softwood, hardwood, manufactured boards, and grain with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-safety-and-wood |
| 6 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-types-and-grain.ar.json | added | New level 1 Arabic lesson matching carp-wood-types-and-grain.en.json | Bilingual requirement for level 1 lesson |
| 7 | projects/sanad/product/content/academy/lessons/carpentry/carp-measuring-marking-basics.en.json | added | New level 1 English lesson on measuring, marking, and checking for square with 5-question quiz and 3 picture slots | Required level 1 lesson in carp-l1-safety-and-wood |
| 8 | projects/sanad/product/content/academy/lessons/carpentry/carp-measuring-marking-basics.ar.json | added | New level 1 Arabic lesson matching carp-measuring-marking-basics.en.json | Bilingual requirement for level 1 lesson |
| 9 | projects/sanad/product/content/academy/lessons/carpentry/carp-power-saw-awareness.en.json | added | New level 1 English lesson on power saw hazards, isolation, and stop signs with observe-only exercise and 3 picture slots | Required dangerous-topic level 1 lesson in carp-l1-safety-and-wood |
| 10 | projects/sanad/product/content/academy/lessons/carpentry/carp-power-saw-awareness.ar.json | added | New level 1 Arabic lesson matching carp-power-saw-awareness.en.json | Bilingual requirement for level 1 lesson |
| 11 | projects/sanad/product/content/academy/lessons/carpentry/carp-hand-saws-chisels-planes.en.json | added | New level 1 English lesson on hand saws, chisels, block planes, and mallets with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-hand-tools-fasteners |
| 12 | projects/sanad/product/content/academy/lessons/carpentry/carp-hand-saws-chisels-planes.ar.json | added | New level 1 Arabic lesson matching carp-hand-saws-chisels-planes.en.json | Bilingual requirement for level 1 lesson |
| 13 | projects/sanad/product/content/academy/lessons/carpentry/carp-holding-clamping-work.en.json | added | New level 1 English lesson on clamps, vises, pads, and supports with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-hand-tools-fasteners |
| 14 | projects/sanad/product/content/academy/lessons/carpentry/carp-holding-clamping-work.ar.json | added | New level 1 Arabic lesson matching carp-holding-clamping-work.en.json | Bilingual requirement for level 1 lesson |
| 15 | projects/sanad/product/content/academy/lessons/carpentry/carp-screws-nails-anchors-glue.en.json | added | New level 1 English lesson on wood screws, nails, anchors, and wood glues with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-hand-tools-fasteners |
| 16 | projects/sanad/product/content/academy/lessons/carpentry/carp-screws-nails-anchors-glue.ar.json | added | New level 1 Arabic lesson matching carp-screws-nails-anchors-glue.en.json | Bilingual requirement for level 1 lesson |
| 17 | projects/sanad/product/content/academy/lessons/carpentry/carp-furniture-anatomy-checks.en.json | added | New level 1 English lesson on inspecting chairs, tables, and drawers for looseness with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-furniture-shelving-intro |
| 18 | projects/sanad/product/content/academy/lessons/carpentry/carp-furniture-anatomy-checks.ar.json | added | New level 1 Arabic lesson matching carp-furniture-anatomy-checks.en.json | Bilingual requirement for level 1 lesson |
| 19 | projects/sanad/product/content/academy/lessons/carpentry/carp-wall-types-shelving-basics.en.json | added | New level 1 English lesson on wall types and simple shelf supports with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-furniture-shelving-intro |
| 20 | projects/sanad/product/content/academy/lessons/carpentry/carp-wall-types-shelving-basics.ar.json | added | New level 1 Arabic lesson matching carp-wall-types-shelving-basics.en.json | Bilingual requirement for level 1 lesson |
| 21 | projects/sanad/product/content/academy/lessons/carpentry/carp-doors-frames-trim-anatomy.en.json | added | New level 1 English lesson on interior door, frame, hinge, and trim parts with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-furniture-shelving-intro |
| 22 | projects/sanad/product/content/academy/lessons/carpentry/carp-doors-frames-trim-anatomy.ar.json | added | New level 1 Arabic lesson matching carp-doors-frames-trim-anatomy.en.json | Bilingual requirement for level 1 lesson |
| 23 | projects/sanad/product/content/academy/lessons/carpentry/carp-sanding-prep-basics.en.json | added | New level 1 English lesson on sandpaper grades, grain sanding, and dust safety with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-finishing-outdoor-intro |
| 24 | projects/sanad/product/content/academy/lessons/carpentry/carp-sanding-prep-basics.ar.json | added | New level 1 Arabic lesson matching carp-sanding-prep-basics.en.json | Bilingual requirement for level 1 lesson |
| 25 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-finishes-overview.en.json | added | New level 1 English lesson comparing oils, waxes, stains, varnishes, and paint with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-finishing-outdoor-intro |
| 26 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-finishes-overview.ar.json | added | New level 1 Arabic lesson matching carp-wood-finishes-overview.en.json | Bilingual requirement for level 1 lesson |
| 27 | projects/sanad/product/content/academy/lessons/carpentry/carp-outdoor-wood-planters-intro.en.json | added | New level 1 English lesson on outdoor timber decay, drainage, and planters with 5-question quiz and 2 picture slots | Required level 1 lesson in carp-l1-finishing-outdoor-intro |
| 28 | projects/sanad/product/content/academy/lessons/carpentry/carp-outdoor-wood-planters-intro.ar.json | added | New level 1 Arabic lesson matching carp-outdoor-wood-planters-intro.en.json | Bilingual requirement for level 1 lesson |
| 29 | projects/sanad/product/content/academy/lessons/carpentry/carp-flat-square-straight-checks.en.json | added | New level 2 English lesson on bow, crook, cup, twist, and squareness checks with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-layout-joinery-repair |
| 30 | projects/sanad/product/content/academy/lessons/carpentry/carp-flat-square-straight-checks.ar.json | added | New level 2 Arabic lesson matching carp-flat-square-straight-checks.en.json | Bilingual requirement for level 2 lesson |
| 31 | projects/sanad/product/content/academy/lessons/carpentry/carp-basic-wood-joints.en.json | added | New level 2 English lesson on butt, dowel, pocket-screw, lap, and dado joints with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-layout-joinery-repair |
| 32 | projects/sanad/product/content/academy/lessons/carpentry/carp-basic-wood-joints.ar.json | added | New level 2 Arabic lesson matching carp-basic-wood-joints.en.json | Bilingual requirement for level 2 lesson |
| 33 | projects/sanad/product/content/academy/lessons/carpentry/carp-chair-table-wobble-repair.en.json | added | New level 2 English lesson on diagnosing and tightening wobbly chairs and tables with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-layout-joinery-repair |
| 34 | projects/sanad/product/content/academy/lessons/carpentry/carp-chair-table-wobble-repair.ar.json | added | New level 2 Arabic lesson matching carp-chair-table-wobble-repair.en.json | Bilingual requirement for level 2 lesson |
| 35 | projects/sanad/product/content/academy/lessons/carpentry/carp-drawer-slides-hardware-care.en.json | added | New level 2 English lesson on sticking drawers, tracks, and stripped holes with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-layout-joinery-repair |
| 36 | projects/sanad/product/content/academy/lessons/carpentry/carp-drawer-slides-hardware-care.ar.json | added | New level 2 Arabic lesson matching carp-drawer-slides-hardware-care.en.json | Bilingual requirement for level 2 lesson |
| 37 | projects/sanad/product/content/academy/lessons/carpentry/carp-cabinet-boxes-sag-checks.en.json | added | New level 2 English lesson on shelf sag, back panels, and carcass plumb with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-cabinets-shelving-care |
| 38 | projects/sanad/product/content/academy/lessons/carpentry/carp-cabinet-boxes-sag-checks.ar.json | added | New level 2 Arabic lesson matching carp-cabinet-boxes-sag-checks.en.json | Bilingual requirement for level 2 lesson |
| 39 | projects/sanad/product/content/academy/lessons/carpentry/carp-concealed-hinge-adjustment.en.json | added | New level 2 English lesson on European concealed cup hinge adjustments with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-cabinets-shelving-care |
| 40 | projects/sanad/product/content/academy/lessons/carpentry/carp-concealed-hinge-adjustment.ar.json | added | New level 2 Arabic lesson matching carp-concealed-hinge-adjustment.en.json | Bilingual requirement for level 2 lesson |
| 41 | projects/sanad/product/content/academy/lessons/carpentry/carp-safe-shelf-mounting-planning.en.json | added | New level 2 English lesson on planning level, stud-supported shelving and loads with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-cabinets-shelving-care |
| 42 | projects/sanad/product/content/academy/lessons/carpentry/carp-safe-shelf-mounting-planning.ar.json | added | New level 2 Arabic lesson matching carp-safe-shelf-mounting-planning.en.json | Bilingual requirement for level 2 lesson |
| 43 | projects/sanad/product/content/academy/lessons/carpentry/carp-sticking-rubbing-door-triage.en.json | added | New level 2 English lesson on diagnosing sticking, rubbing, or dragging interior doors with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-doors-trim-maintenance |
| 44 | projects/sanad/product/content/academy/lessons/carpentry/carp-sticking-rubbing-door-triage.ar.json | added | New level 2 Arabic lesson matching carp-sticking-rubbing-door-triage.en.json | Bilingual requirement for level 2 lesson |
| 45 | projects/sanad/product/content/academy/lessons/carpentry/carp-hinges-latches-strike-plates.en.json | added | New level 2 English lesson on aligning hinges, latches, and strike plates with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-doors-trim-maintenance |
| 46 | projects/sanad/product/content/academy/lessons/carpentry/carp-hinges-latches-strike-plates.ar.json | added | New level 2 Arabic lesson matching carp-hinges-latches-strike-plates.en.json | Bilingual requirement for level 2 lesson |
| 47 | projects/sanad/product/content/academy/lessons/carpentry/carp-baseboards-casing-repair.en.json | added | New level 2 English lesson on caulk vs filler, loose trim, and damp signs with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-doors-trim-maintenance |
| 48 | projects/sanad/product/content/academy/lessons/carpentry/carp-baseboards-casing-repair.ar.json | added | New level 2 Arabic lesson matching carp-baseboards-casing-repair.en.json | Bilingual requirement for level 2 lesson |
| 49 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-filling-veneer-repair.en.json | added | New level 2 English lesson on wood fillers, wax sticks, and lifted veneer repair with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-finishing-outdoor-care |
| 50 | projects/sanad/product/content/academy/lessons/carpentry/carp-wood-filling-veneer-repair.ar.json | added | New level 2 Arabic lesson matching carp-wood-filling-veneer-repair.en.json | Bilingual requirement for level 2 lesson |
| 51 | projects/sanad/product/content/academy/lessons/carpentry/carp-applying-finishes-evenly.en.json | added | New level 2 English lesson on preparing, applying, and troubleshooting wood finishes with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-finishing-outdoor-care |
| 52 | projects/sanad/product/content/academy/lessons/carpentry/carp-applying-finishes-evenly.ar.json | added | New level 2 Arabic lesson matching carp-applying-finishes-evenly.en.json | Bilingual requirement for level 2 lesson |
| 53 | projects/sanad/product/content/academy/lessons/carpentry/carp-deck-pergola-visual-care.en.json | added | New level 2 English lesson on inspecting decks, pergolas, and planters from ground level with 5-question quiz and 2 picture slots | Required level 2 lesson in carp-l2-finishing-outdoor-care |
| 54 | projects/sanad/product/content/academy/lessons/carpentry/carp-deck-pergola-visual-care.ar.json | added | New level 2 Arabic lesson matching carp-deck-pergola-visual-care.en.json | Bilingual requirement for level 2 lesson |

## Mistakes check

Not applicable (lessons lane).
