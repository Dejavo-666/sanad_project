# Lesson kit handoff report

## Summary

Implemented the final lesson data format, six diagram specifications, bilingual recap/order/diagram-list reading, syllabus-aware loading, lightweight claim checks, comprehensive content checks, a deterministic review sampler, and the academy check CLI. Updated all 20 starter lesson files and added unit/browser coverage and a checked-in good fixture. Executable verification is still outstanding because the environment rejected every shell command.

## Steps

1. **Final schemas and compatibility**
   - Added `src/lib/diagram-spec.ts` with the six `kind` variants (`flow`, `assembly`, `section`, `dimension`, `compare`, `sequence`), label/collection limits, validated edges, unique item ids, and optional per-item notes.
   - Extended lesson content with required-output `recap` and `objectiveBlocks`, added `order`, and replaced unknown diagram data with `DiagramSpec`.
   - Kept schema defaults for the two new top-level fields so task 09's small quiz-free loader fixtures remain readable. Full published-content checks still require proper mappings and recaps.

2. **Loader and syllabus overlays**
   - Default discovery now includes direct `content/academy/syllabus/*.json` files.
   - A syllabus replaces only its own field, retains all original slugs at their original levels/modules, and supplies that field's content version.
   - Custom courses files do not accidentally load the product's default syllabi. Existing idempotent lesson upserts and progress behaviour are unchanged.

3. **Reader**
   - Added the bilingual “You should know” recap box, numbered `order` blocks, and an interim list of diagram labels and notes.
   - Made a minimal matching `LessonReader` change so order and diagram blocks also appear in the contents/progress navigation. Task 16 can still replace the list through `renderDiagram` without changing the schema.

4. **Checks, danger configuration, sampler, and CLI**
   - Added Latin and Arabic-Indic technical-unit detection while allowing ordinary counts.
   - Added syllabus, prerequisite, title similarity, bilingual structure, word count, objective mapping, diagram, terms, quiz, claim, dangerous-content, and completeness checks with file-specific issues.
   - Field/level filters skip out-of-scope lessons instead of misreporting them as unknown. Unwritten syllabus lessons are counted separately.
   - Added dangerous fields/modules in both languages. Narrowed Arabic verb matching after static review so explanatory phrases about electrical installations are not treated as hands-on instructions.
   - Added fixed-seed dangerous/routine/warning/Arabic review sampling and `scripts/academy/check.ts [field] [--levels 1-2]`.

5. **Starter content**
   - Added recaps where prerequisites exist, three objective mappings per starter lesson, valid flow diagrams with notes, expanded English bodies, and ordered blocks where applicable to all 20 files.
   - Converted electrical exercises to observation-only activities.
   - Corrected `أنابيب الصرف الأعراض` to `أنابيب الصرف الأعرض` and inserted the exact requested RCD safety sentence.

6. **Tests and fixtures**
   - Replaced the old starter-only unit assertions with the real full-content check and 13 mutation-based broken-fixture cases: dropped slug, duplicate title, prerequisite cycle/higher level, dangerous level 4, bilingual structure/answer mismatch, English/Arabic claims, gas exercise, missing objective block, dimension diagram, and unknown lesson slug.
   - Added diagram, claims, review-sample, syllabus loading, idempotency/progress, dropped-slug, and wrong-folder tests in `kit.test.ts`.
   - Added English and Arabic browser tests for recap, order, and diagram lists.
   - The good fixture is checked in under `tests/fixtures/academy/good/`; broken examples are isolated temporary mutations of that fixture rather than many duplicated static trees.

7. **Static audits**
   - File searches confirmed 20 recaps/mappings and 20 starter diagrams, with no legacy diagram placeholders, `steps` blocks, or `dimension` diagrams in starter content.
   - Confirmed both requested wording corrections and manually reviewed the public interfaces and test types. These audits are not a substitute for the blocked executable checks.

## Checks

All command attempts were made in `projects/sanad/product`. None executed; each printed the same harness error:

```text
Permission denied: shell
```

Attempted commands:

- `npx tsx scripts/academy/check.ts`
- `npm ci --ignore-scripts`
- `npm run check`
- `npm run build`
- `npm run e2e -- tests/e2e/academy.spec.ts`
- `npx tsx scripts/academy/update-starter.ts` (an early attempt before the content was updated directly instead)

**No standard check, content check, build, or browser test is claimed as passed.**

## Unfinished, uncertain, or different from the brief

- The supervisor must run `npm ci --ignore-scripts`, `npm run check`, `npm run build`, the content CLI, and the academy browser test because this worker had no command execution permission.
- `DiagramSpec` uses `kind` as its discriminator, consistent with the previous placeholder diagram data. The exact six variants are implemented locally for task 16 to re-export.
- Broken fixtures are generated from the checked-in good fixture during tests, rather than stored as separate duplicate directory trees.
- `scripts/academy/update-starter.ts` was a temporary migration helper but could not be executed. It is emptied and listed in `.handoff/DELETE.txt`; all content changes were completed with direct edits.
- There was no review round in this run.
