# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `content/safety/rules.json` | Created | Added 41 bilingual fixed safety rules with levels, triggers, exceptions, categories, why, requirements and professionals | Fixed rules the AI cannot lower |
| 2 | `content/safety/emergency.json` | Created | Added confirmed emergency numbers, sources/dates and six general first-action guides | Emergency information by country |
| 3 | `src/modules/safety/types.ts` | Created | Added shared safety rule, assessment, hazard, checklist and emergency types | Shared contract inside the safety module |
| 4 | `src/modules/safety/rules.ts` | Created | Added text normalisation, rule matching with exceptions, deep-trench check and emergency lookup | Pure safety rule engine usable by UI and server |
| 5 | `src/modules/safety/service.ts` | Created | Added `assessRisk`, `getRisk`, `isSafetyConfirmed`, checklist sync/update and AI safety assessment with fallback | Persist and enforce risk levels and checklists |
| 6 | `src/modules/safety/http.ts` | Created | Added GET/POST/PATCH route factories for project risk and checklist | API for assessing risk and saving checklist ticks |
| 7 | `src/modules/safety/components/EmergencyBox.tsx` | Created | Added emergency numbers, source and first-actions component | Shared emergency information box |
| 8 | `src/modules/safety/components/StopButton.tsx` | Created | Added reusable "Stop, something is wrong" button opening the emergency box | Shared stop control usable anywhere |
| 9 | `src/modules/safety/components/SafetyPanel.tsx` | Created | Added risk panel with badge, reasons, hazards, professional, checklist and confirmation state | Full project safety section UI |
| 10 | `src/app/api/projects/[id]/risk/route.ts` | Created | Exported GET/POST/PATCH/PUT risk route handlers | Required project risk API route |
| 11 | `src/modules/projects/components/sections/SafetySection.tsx` | Changed | Replaced placeholder with server slot loading/assessing risk and rendering `SafetyPanel` | Fill the safety section slot |
| 12 | `src/modules/claims/types.ts` | Created | Added fact candidate, verification result, fact view and options types | Shared types for claims/facts |
| 13 | `src/modules/claims/numbers.ts` | Created | Added text/number/unit/model normalisation and matching helpers | Plain-code fact verification primitives |
| 14 | `src/modules/claims/prompts.ts` | Created | Added fact extraction system and user prompts with untrusted-content rule | Safe `facts.extract` prompt |
| 15 | `src/modules/claims/facts.ts` | Created | Added `extractFacts`, `verifyFact`, `listFacts`, conflict detection/resolution and `factsToAllowed` | Verified facts, trust and conflicts |
| 16 | `src/modules/claims/components/FactChip.tsx` | Created | Added fact value/unit chip with quote, document, page and source link details | Show sourced specifications |
| 17 | `src/modules/claims/components/FactTable.tsx` | Created | Added "Specifications found" table with conflict warning and empty state | Facts in document section |
| 18 | `src/modules/projects/components/sections/DocumentsSection.tsx` | Changed | Loaded project facts and rendered `FactTable` with the documents section | Show verified facts in the document section |
| 19 | `messages/en/safety.json` | Created | Added English safety UI text | All visible safety text from messages |
| 20 | `messages/ar/safety.json` | Created | Added matching Arabic safety UI text | Bilingual safety UI |
| 21 | `messages/en/claims.json` | Changed | Added English fact chip/table and conflict text | Fact UI text |
| 22 | `messages/ar/claims.json` | Changed | Added matching Arabic fact chip/table and conflict text | Arabic fact UI |
| 23 | `src/modules/expert/service.ts` | Changed | Ran fixed safety rules before the AI call, passed pre-check to prompt, and enforced higher safety level on stored answers | Expert cannot lower fixed safety rules |
| 24 | `src/modules/expert/prompts.ts` | Changed | Added safety pre-check instruction and professional-only prompt restrictions | Explain/make safe/ask professional only |
| 25 | `src/db/schema/documents.ts` | Changed | Made `checklist_items.guide_id` nullable in Drizzle schema | Safety checklist before guides exist |
| 26 | `db/migrations/0013_safety.sql` | Created | Dropped NOT NULL on `checklist_items.guide_id` and added partial unique index for no-guide safety items | Support stored high-risk safety checkboxes |
| 27 | `tests/unit/db/migrations.test.ts` | Changed | Added `0013_safety.sql` to expected migration list | Keep migration test aligned with new migration |
| 28 | `tests/fixtures/ai/safety.assess.json` | Created | Added scripted default `safety.assess` response | Keep scripted AI/e2e flows working |
| 29 | `tests/fixtures/ai/facts.extract.json` | Created | Added scripted default `facts.extract` response | Keep scripted AI flows working |
| 30 | `tests/unit/safety/rules.test.ts` | Created | Added 100 safety descriptions (50 Arabic), exception/trench/emergency checks | Prove fixed rules cover required cases |
| 31 | `tests/unit/safety/service.test.ts` | Created | Added safety service tests for AI floor, raising, fallback and checklist confirmation | Prove AI cannot lower fixed rules and confirmation logic |
| 32 | `tests/unit/claims/facts.test.ts` | Created | Added fact verification, trust, deletion, conflict and extraction tests | Prove claims verification behaviour |
| 33 | `tests/e2e/safety.spec.ts` | Created | Added English/Arabic browser tests for gas professional-only view and brake checklist confirmation | Required browser test coverage |
| 34 | `.handoff/REPORT.md` | Created | Wrote this round's plain-language report and checks not run | Required hand-off file |
| 35 | `.handoff/LOGBOOK.md` | Created | Wrote the file change logbook | Required hand-off file |
