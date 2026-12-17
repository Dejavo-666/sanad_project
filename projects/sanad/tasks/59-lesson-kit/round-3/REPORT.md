# Lesson kit hand-off

## Summary

Completed the final six-type diagram contract and migrated all 20 starter lesson files plus the good fixture to it. Corrected syllabus loading and content checks for new category-listed fields, global slug uniqueness, nested dimension rejection, and diagram-list rendering for every diagram type. Expanded the unit and browser coverage; execution of the standard checks was blocked because this environment denied all shell commands.

## Steps

1. **Final diagram schema** — Rebuilt `src/lib/diagram-spec.ts` around the required `type` discriminator and the exact flow, assembly, section, dimension, compare, and sequence shapes. Added collection limits, node/part/edge variants, sourced dimensions, unique ids, valid flow endpoints, and notes restricted to existing ids, including ids across comparison diagrams. Kept the module pure so task 16 and scripts can share it.

2. **Starter lessons and fixtures** — Migrated every starter diagram from `kind` to `type`, and added flow direction plus the required node and edge kinds in both English and Arabic. Updated both good-fixture lesson files in the same way. Confirmed by source search that all 20 starter files now contain `type: flow` and horizontal direction, all 70 edges have kinds, and no old `kind: flow` diagram discriminator remains. The previously requested Arabic wording and RCD safety wording were already correct and were retained.

3. **Lesson reader** — Generalised the temporary diagram fallback in `LessonBody` so flow, assembly, section, dimension, sequence, and nested comparison diagrams all render a plain list of labels and notes through the existing `renderDiagram` extension point. Recap and numbered-order rendering were already present and remain unchanged. Updated the English and Arabic browser test data type to use `spec.type`.

4. **Syllabus-aware loading** — Extended loader validation so a syllabus for a field absent from `courses.json` is accepted when that field occurs in `content/categories.json`; unknown fields still stop loading. Existing fields must retain every starter slug at its original level and module. Existing global lesson/module uniqueness, idempotent upserts, progress preservation, versioned content, syllabus discovery, and wrong-folder failures remain in place. A local `categories.json` fallback supports isolated test fixtures without changing production behaviour.

5. **Content checks** — Applied the same new-field rule in pure content checks and added merged-outline checks for lesson/module slugs shared across fields. Lesson dimension rejection now also detects dimensions inside either side of a comparison diagram. Existing syllabus limits, prerequisite/title/danger checks, bilingual structure checks, word counts, quiz rules, claims-lite checks, completeness reporting, and deterministic review sampling were retained.

6. **Tests** — Replaced the old simplified diagram test data with valid examples of all six final shapes and invalid label, size, endpoint, note, and duplicate-id examples. Added tests for nested lesson dimensions, new category-listed syllabus fields, unknown-field refusal, and syllabus-only loader fields. Existing tests cover dropped slugs, duplicate titles, prerequisite cycles and higher-level requirements, dangerous titles and exercises, bilingual mismatches, claims in English and Arabic, missing objective targets, unknown lesson files, repeatable samples, idempotent loading, progress preservation, and wrong folders.

7. **Cleanup** — Listed the obsolete `projects/sanad/product/scripts/academy/update-starter.ts` in `.handoff/DELETE.txt` as requested. It was not present in this worktree, so no replacement helper was created.

## Checks

The following commands were attempted separately from `projects/sanad/product`. None executed: every invocation returned the same harness error, `Permission denied: shell`.

- `npm ci --ignore-scripts` — **not run; permission rejected**.
- `npm run check` — **not run; permission rejected** (therefore typecheck, lint, and unit tests were not run).
- `npm run build` — **not run; permission rejected**.
- `npx tsx scripts/academy/check.ts` — **not run; permission rejected**.
- `npm run e2e -- tests/e2e/academy.spec.ts` — **not run; permission rejected**.

Source searches were used as a limited static verification only: 20/20 starter files have the new flow discriminator and direction, all 70 starter edges have edge kinds, no old starter `kind: flow` remains, the mistaken Arabic phrase is absent, and the exact requested RCD sentence is present. These searches are not a substitute for the blocked checks.

## Unfinished or uncertain

No known implementation work is intentionally left out. The standard check, academy CLI, production build, and browser test still need to be run by the supervisor because shell execution was unavailable here; their results are unknown rather than passed.
