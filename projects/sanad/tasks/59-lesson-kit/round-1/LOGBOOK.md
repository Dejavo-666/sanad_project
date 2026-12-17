# Lesson kit logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/src/lib/diagram-spec.ts` | Created | Six Zod diagram variants, shared type, notes, ids, labels and limits | Stable task 16 and lesson diagram contract |
| 2 | `projects/sanad/product/src/lib/claims-lite.ts` | Created | English/Arabic technical-unit scanner | Temporary strict lesson claim checks |
| 3 | `projects/sanad/product/src/modules/academy/types.ts` | Changed | Added recap, objective mappings, order block and typed diagrams | Final lesson format |
| 4 | `projects/sanad/product/src/modules/academy/loader.ts` | Changed | Added syllabus discovery/overlays, preservation rules and per-field versions | Load future field lesson folders safely and idempotently |
| 5 | `projects/sanad/product/src/modules/academy/content-checks.ts` | Created | Full syllabus, lesson, bilingual, safety, claim and completeness checks | Validate content before publication |
| 6 | `projects/sanad/product/src/modules/academy/sample.ts` | Created | Fixed-seed warning/dangerous/routine/Arabic sampler | Repeatable human review samples |
| 7 | `projects/sanad/product/src/modules/academy/components/LessonBody.tsx` | Changed | Added recap box, ordered lists and diagram label/note lists | Display the final blocks before task 16 |
| 8 | `projects/sanad/product/src/modules/academy/components/LessonReader.tsx` | Changed | Included order and diagram blocks in contents navigation | Keep reader navigation consistent with visible blocks |
| 9 | `projects/sanad/product/scripts/academy/check.ts` | Created | Field/level CLI with issues, unwritten counts and review sample | Run lesson checks directly with tsx |
| 10 | `projects/sanad/product/scripts/academy/update-starter.ts` | Deleted | Emptied temporary, unexecuted migration helper and listed for workflow deletion | Remove an unnecessary one-off script after direct content updates |
| 11 | `projects/sanad/product/content/academy/dangerous-topics.json` | Created | Dangerous fields, module matching and bilingual hands-on verbs | Restrict dangerous titles, objectives and exercises |
| 12 | `projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json` | Changed | Added format fields, flow diagram and expanded body | Final starter lesson format and length |
| 13 | `projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json` | Changed | Added matching Arabic format fields and diagram/body | Bilingual starter structure |
| 14 | `projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json` | Changed | Added recap/mappings, converted diagram, order and expanded body | Final starter lesson format and length |
| 15 | `projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json` | Changed | Added matching Arabic recap/mappings, diagram, order and body | Bilingual starter structure |
| 16 | `projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json` | Changed | Added format fields, flow diagram, order and expanded body | Final starter lesson format and length |
| 17 | `projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json` | Changed | Added Arabic format, diagram/body and corrected الأعراض to الأعرض | Bilingual structure and requested wording fix |
| 18 | `projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json` | Changed | Added recap/mappings, flow diagram and expanded body | Final starter lesson format and length |
| 19 | `projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json` | Changed | Added matching Arabic recap/mappings, diagram and body | Bilingual starter structure |
| 20 | `projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json` | Changed | Added format fields, flow diagram, order and expanded body | Final starter lesson format and length |
| 21 | `projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json` | Changed | Added matching Arabic format, diagram, order and body | Bilingual starter structure |
| 22 | `projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json` | Changed | Added recap/mappings, flow diagram, order and expanded body | Final starter lesson format and length |
| 23 | `projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json` | Changed | Added matching Arabic recap/mappings, diagram, order and body | Bilingual starter structure |
| 24 | `projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json` | Changed | Added format fields, diagram/body and observation-only exercise | Final format and dangerous-exercise rule |
| 25 | `projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json` | Changed | Added Arabic format, diagram/body and observation-only exercise | Bilingual structure and safety |
| 26 | `projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json` | Changed | Added recap/mappings, diagram/body, observation exercise and exact RCD wording | Final format and requested safety correction |
| 27 | `projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json` | Changed | Added matching Arabic recap/mappings, diagram/body and observation exercise | Bilingual structure and safety |
| 28 | `projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json` | Changed | Added format fields, flow diagram, order and expanded body | Final starter lesson format and length |
| 29 | `projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json` | Changed | Added matching Arabic format, diagram, order and body | Bilingual starter structure |
| 30 | `projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json` | Changed | Added recap/mappings, converted diagram, order and expanded body | Final starter lesson format and length |
| 31 | `projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json` | Changed | Added matching Arabic recap/mappings, diagram, order and body | Bilingual starter structure |
| 32 | `projects/sanad/product/messages/en/academy.json` | Changed | Added recap and diagram-list labels | English reader text |
| 33 | `projects/sanad/product/messages/ar/academy.json` | Changed | Added recap and diagram-list labels | Arabic reader text |
| 34 | `projects/sanad/product/tests/fixtures/academy/good/courses.json` | Created | Small valid starting outline | Good content and loader fixture |
| 35 | `projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json` | Created | Empty danger configuration for isolated fixture | Controlled fixture behaviour |
| 36 | `projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json` | Created | Full valid English lesson | Prove good content passes and derive broken cases |
| 37 | `projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json` | Created | Structurally matching Arabic lesson | Bilingual good fixture |
| 38 | `projects/sanad/product/tests/unit/academy/content.test.ts` | Changed | Runs full production checks and required broken-fixture cases | Prove every content rule |
| 39 | `projects/sanad/product/tests/unit/academy/kit.test.ts` | Created | Added diagram, claims, sampler and syllabus loader tests | Prove kit contracts and idempotency/progress |
| 40 | `projects/sanad/product/tests/e2e/academy.spec.ts` | Changed | Added English/Arabic recap, order and diagram-list browser tests | Verify real starter rendering |
| 41 | `.handoff/REPORT.md` | Created | Documented work, exact blocked check attempts and open verification | Required handoff |
| 42 | `.handoff/LOGBOOK.md` | Created | Listed every created, changed and deleted file | Required handoff |
| 43 | `.handoff/DELETE.txt` | Created | Listed the temporary migration helper for deletion | Required deletion workflow |
