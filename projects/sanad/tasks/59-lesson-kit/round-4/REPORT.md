# Lesson kit repair report

## Summary

I repaired the remaining lesson-kit review items: technical-unit detection, Arabic safety-word matching, objective mappings, and the repeated starter-lesson filler. I also fixed the reader type error, made cross-field slug checks work during filtered runs, added regression tests, and corrected the generated fixture titles that caused the earlier test failure.

## What I did

1. **Final diagram contract and reader (review item 1).** The six-part `DiagramSpec` contract from the previous round was retained. I fixed `LessonBody` so an assembly part's optional note is narrowed to `string` before it is used as a `DiagramListItem` note. I also added explicit tests that sequence diagrams reject fewer than three and more than six boxes.
2. **Syllabus-only fields (review item 2).** The existing support for adding a category-listed field through `syllabus/<field>.json` was retained, along with its loader and content-check tests. Unknown fields are still rejected when absent from `content/categories.json`.
3. **Global slug uniqueness (review item 3).** Content checks now build and validate the complete effective outline even when one field or a level range is selected. Cross-field lesson and module collisions name both source files. Lesson files placed in the selected field's folder but owned by another field are no longer skipped silently, and dangerous-title errors use the actual syllabus source file.
4. **Technical units (review item 4).** `claimsLite` now detects English singular and plural word forms, common Arabic endings and tanween, and the existing symbolic units in Western and Arabic-Indic digits. Case-sensitive abbreviations prevent `Take 2 a day`, lowercase `v`, and `3 V-belts` from becoming hits. Overlapping matches prefer the full unit, so `5 ml/L` is returned once. Tests cover the requested word forms, Arabic examples, ordinary counts, and false-positive cases.
5. **Arabic safety matching (review item 5).** Arabic danger verbs are compared as whole words after removing diacritics, with only the permitted attached prefixes stripped. Ambiguous module-title terms were replaced with specific phrases for refrigerant, roof work, structural work, electrical breakers, and hybrid vehicles. Tests prove that `إرشادات`, `المسافة`, `المنازل`, `فكرة`, `طبقة`, and `التطبيق` do not cause hits, while the real verb `رش` does; ambiguous ordinary module titles no longer become dangerous.
6. **Objective mappings (review item 6).** I checked all ten starter lessons and corrected mappings in both languages where needed. Notable mappings now point shut-off valves to the order block, traps to drainage, under-bonnet location to the orientation block, filtration and regulation to headworks, drip-line inspection to its own text block, and soil-water behaviour to the watering/soil-care block. Unchanged mappings were the ones already covering their objectives.
7. **Original starter content (review item 7).** Every copied `Observe, record, and verify` section and its Arabic counterpart was replaced with lesson-specific material. The new sections cover isolation maps, pipe identification, vehicle preparation, owner-versus-specialist boundaries, appliance isolation, rating-plate records, electrical warning responses, circuit labels, soil observations, and drip-line inspection. No old filler heading remains.

## Earlier automatic failures

- The `LessonBody.tsx` `unknown`-to-`string` note error was fixed by explicit type narrowing.
- The valid solar fixture no longer generates nearly identical titles: level, module, and lesson subjects now differ semantically in both languages, so the valid-new-field test is not rejected by the duplicate-title rule.

## Other brief requirements checked by inspection

- The exact RCD household-warning sentence remains in `elec-breaker-panel-basics.en.json`.
- The incorrect Arabic phrase `أنابيب الصرف الأعراض` is absent; the lesson uses `أنابيب الصرف الأعرض`.
- `scripts/academy/update-starter.ts` is already absent and is listed again in `.handoff/DELETE.txt` for the required cleanup.
- The existing browser test still checks the recap, order list, and diagram list; no reader markup contract was removed.

## Checks not run

The run rules prohibited shell commands other than `git --version`, so I ran no package, build, test, CLI, or browser commands. There is therefore no command output to report and no check is claimed as passing. The supervisor should run:

- `npm ci --ignore-scripts`
- `npm run check`
- `npm run build`
- `npm run e2e`
- `npx tsx scripts/academy/check.ts`
- `npx tsx scripts/academy/check.ts electrical --levels 1-2`

The English word counts, complete starter-content check, typecheck, lint, unit tests, production build, and bilingual browser behaviour remain unverified until those commands are run.
