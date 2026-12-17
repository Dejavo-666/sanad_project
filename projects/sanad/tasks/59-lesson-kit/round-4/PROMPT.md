# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

Product folder (the only place you may change): projects/sanad/product
Its full path: C:/Users/user/agent-workflow/.wt/sanad-59-lesson-kit/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- C:/Users/user/agent-workflow/.wt/sanad-59-lesson-kit/.handoff/REPORT.md
- C:/Users/user/agent-workflow/.wt/sanad-59-lesson-kit/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in C:/Users/user/agent-workflow/.wt/sanad-59-lesson-kit/.handoff/DELETE.txt

---
# YOUR TASK

# Lesson kit: final lesson format and content checks, early

Depends on: 09-academy-basics

## Goal
Fix the complete lesson format and the code checks for lesson files early, right after task 09, so that the lesson-writing tasks 30-58 can start from wave 5 and fill free worker slots instead of waiting for task 21 (owner's request, 14 December 2026). After this task, lesson files can be written, loaded, read in the app (diagrams shown as a text list until task 16) and checked by `npm run check`.

## Files
`src/lib/diagram-spec.ts`, `src/lib/claims-lite.ts`, `src/modules/academy/{content-checks,sample}.ts`, changes to `src/modules/academy/{types,loader}.ts` and to the lesson reader component from task 09 (`LessonBody`: new blocks only), `scripts/academy/check.ts`, `content/academy/dangerous-topics.json`, the 20 starter lesson files of task 09 (updated to the extended format), `messages/{en,ar}/academy.json` (new keys only), `tests/fixtures/academy/**`, `tests/unit/academy/content.test.ts`, `tests/unit/academy/kit.test.ts`. Only task 01 changes `package.json`, so the script runs with `npx tsx scripts/academy/check.ts`.

## Approach
1. **`DiagramSpec`** in `src/lib/diagram-spec.ts` (Zod and type; no server-only import, scripts use it). A union on `type` of exactly these six. Every label is 1-40 characters; every `id` is unique within its diagram. All six may have `notes?: Record<nodeOrPartId, string>`, whose keys must be existing ids.
   - `flow`: `direction: 'horizontal'|'vertical'`; 2-12 `nodes` `{ id, label, icon?: string, kind: 'source'|'part'|'control'|'sensor'|'outlet' }`; `edges` `{ from, to, label?, kind: 'water'|'power'|'air'|'fuel'|'signal'|'mechanical' }` between existing nodes.
   - `assembly`: `axis: 'horizontal'|'vertical'`; 2-10 `parts` in their real order along the axis `{ id, label, shape: 'cylinder'|'ring'|'plate'|'bolt'|'box'|'seal'|'pipe', note? }`.
   - `section`: `direction: 'top_to_bottom'|'left_to_right'`; 2-10 `layers` in order `{ id, label, thickness: 'thin'|'medium'|'thick' }` (relative, so that no number without a source is needed).
   - `dimension`: `shape: 'rectangle'|'triangle'|'circle'|'cylinder'|'l_shape'`; 1-6 `sides` `{ id, label, value: number, unit: string, source: { kind: 'fact'|'measurement'|'calculation', id: string } }`.
   - `compare`: `right` and `wrong`, each one diagram of the other five types, and `reason` (1-200 characters).
   - `sequence`: 3-6 `boxes` `{ id, label }`, with arrows in their order.
   Task 16 re-exports it and draws it; it must not change its shape. Lesson diagrams may not use `dimension`, also not inside `compare` (numbers). Use the field name `type`, not `kind`, to tell the six apart; update the starter lessons, the reader, the fixtures and the tests to match.
2. **Lesson format** (extend `LessonContent` in `types.ts`): `recap: string` (2-4 sentences on the `requires` lessons; empty only when `requires` is empty); `objectiveBlocks: number[]` (for each objective, the index of the block that covers it); `Block` type `{ type: 'order'; heading: string; items: string[] }` (items in the right order); `diagram` blocks use `DiagramSpec`. This is the final format: tasks 16 and 21 only add ways to show and use it.
3. **Reader:** show `recap` as a "You should know" box at the top; show an `order` block as a numbered list for now (task 21 makes it interactive); show a `diagram` block as its heading and a plain list of labels and notes until task 16 draws it (through the existing `renderDiagram` property).
4. **Folders and loader:** lesson tasks write `content/academy/syllabus/<field>.json` (the `courses.json` shape, one field) and `content/academy/lessons/<field>/<slug>.<locale>.json` (task 09 already uses these lesson folders). The loader reads `courses.json` first; a field's syllabus file, when present, replaces that field's entries and must keep every slug, level and module that `courses.json` has for it (otherwise loading stops with a message naming the missing slugs). Then every lesson file, by slug and version, without touching progress. Loading twice changes nothing. A syllabus file for a field that `courses.json` does not have adds that field (tasks 41-58 do this); refuse only a field that is missing from `content/categories.json`. Lesson and module slugs are unique across all fields, not only within one. Task 09's loader reads only `courses.json`: extend `discoverDefaultAcademyFiles` and `loadAcademyContent` in `loader.ts` to find and read `content/academy/syllabus/*.json`. Loading also stops, naming the file, when a lesson file is not in the folder of its lesson's own field (for example `lessons/plumbing/auto-x.en.json`).
5. **`claims-lite.ts`**: until task 13's `scanClaims` exists, a strict pattern check: any number followed (with or without a space) by a unit of torque, pressure, electricity, temperature setting, dose, speed or capacity (Nm, N·m, kgf, bar, psi, kPa, MPa, V, A, mA, W, kW, Ω, ohm, °C, °F, rpm, ml/L, g/L, ppm, and their Arabic forms such as نيوتن متر، بار، فولت، أمبير، واط، درجة) is a hit, in Western and Arabic-Indic digits. Ordinary counts ("2 people", "3 steps") are allowed. Task 21 switches the checks to `scanClaims` later.
6. **Content checks** (`content-checks.ts`, pure code, no AI), for one field or all:
   - syllabus (the limits on the number of lessons and modules apply only to files in `content/academy/syllabus/`; `courses.json` is a shorter starting outline and gets every other check): schema; slugs unique, lower-case with hyphens; 40-90 lessons per field (agriculture up to 110); 3-6 lessons per module and 3-5 modules per level; existing slugs kept; every `requires` exists, is at the same or a lower level, and there are no cycles; no two lessons in a field with nearly the same title (word overlap after removing common words, Jaccard at or above 0.8; both named); in a field marked dangerous in `dangerous-topics.json`, level 3-4 titles and objectives contain none of its hands-on verbs.
   - lesson: schema; a file for each language; both languages have the same block types in the same order, the same number of quiz questions and options, the same answers and the same `objectiveBlocks`; English body 800-1,400 words; `recap` present when `requires` is not empty; one `objectiveBlocks` entry per objective, each pointing to an existing block; at least one `diagram` (not `dimension`) and one `terms` block; quiz of 5-6 questions, 3-4 options each, no duplicate options, answer positions not all the same; `claims-lite` on every text field (any hit fails); the exercise of a lesson in a dangerous field or module contains none of its hands-on verbs (watching or explaining only).
   - completeness: a lesson file whose slug is not in the syllabus fails; a syllabus lesson without files is reported as "not written yet", not failed.
7. **`dangerous-topics.json`**: fields `electrical` and `solar`; modules (matched by words in module titles, both languages) about gas, mains electricity, welding, heights and scaffolding, structural work, vehicle lifting, airbags, high-voltage hybrids, refrigerant, pesticides; for each, the hands-on verbs to refuse (English and Arabic).
8. **Content test** `tests/unit/academy/content.test.ts` runs the checks over everything in `content/academy/` in `npm run check`, failing with the file and reason for each problem, and over `tests/fixtures/academy/` to prove each check catches its broken example.
9. **Review sample** (`sample.ts`) and **`scripts/academy/check.ts [<field>] [--levels 1-2]`**: prints the check results, "not written yet" counts, and the review sample for the field and levels: every lesson with a warning, 1 in 3 lessons in dangerous fields and modules, 1 in 6 elsewhere, 2 Arabic lessons; picked with a fixed seed from the slug list, so the same files give the same sample.
10. Update the 20 starter lessons to the extended format (recap, objectiveBlocks, at least one diagram, an order block where it fits, and enough text to reach 800 English words) so they pass the content test. Fix two wording mistakes found in task 09's review:
    - `plumbing/plumb-home-water-flow.ar.json`: "أنابيب الصرف الأعراض" must be "أنابيب الصرف الأعرض".
    - `electrical/elec-breaker-panel-basics.en.json`: replace the safety line about the RCD test button with "Warn others in the household and make sure no important equipment is running before pressing the RCD test button."
11. Leave no temporary helper behind: `scripts/academy/update-starter.ts` from round 1 is not part of this task. List it in `.handoff/DELETE.txt` again so that it is removed.
12. Round 3 made only changes 1 to 3 of the review of round 2. Changes 4 to 7 are still open and belong to this task: units written as words in `claims-lite.ts`; Arabic whole-word matching and clearer dangerous-topic words; correct `objectiveBlocks` in the starter lessons; own text instead of the repeated "Observe, record, and verify" block.

## Interfaces
Provides `DiagramSpec` (for task 16), the final `LessonContent` and `Block`, `checkAcademyContent(dir, { field?, levels? })`, `reviewSample(...)`, `scripts/academy/check.ts`, `claimsLite(text)`, and the syllabus and lesson folders used by tasks 30-58 and 21.

## Done when
- The standard check passes, including the content test over the starter lessons.
- Tests prove: each check catches its broken fixture (dropped existing slug, duplicate title, `requires` cycle, `requires` to a higher level, hands-on level 4 module in a dangerous field, different structure between languages, different answer, "45 Nm" and "٤٥ نيوتن متر" in text fields, a hands-on exercise in a gas module, an objective mapped to a missing block, a `dimension` diagram in a lesson, a lesson file not in the syllabus); "2 people" and "3 steps" pass; a good fixture field passes; the review sample is the same on two runs; loading twice gives no duplicates and keeps progress; a syllabus that drops a slug from `courses.json` stops loading; lessons from a `syllabus/<field>.json` file are loaded; a lesson file in another field's folder stops loading.
- Browser test (add to `tests/e2e/academy.spec.ts`): a starter lesson shows its recap box, its order list and its diagram as a list, in both languages.

## Out of scope
Drawing diagrams (task 16), interactive blocks, module tests and the critic (task 21), `scanClaims` and safety rules (task 13), writing new lessons (tasks 30-58).

---
# AUTOMATIC CHECKS FAILED ON YOUR EARLIER WORK (round 3)
Your earlier work is already in the product folder. Fix the cause of every error below:

# Automatic checks, round 3

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
src/modules/academy/components/LessonBody.tsx(32,3): error TS2322: Type '{ id: string; label: string; note: unknown; }[]' is not assignable to type 'DiagramListItem[]'.
  Type '{ id: string; label: string; note: unknown; }' is not assignable to type 'DiagramListItem'.
    Types of property 'note' are incompatible.
      Type 'unknown' is not assignable to type 'string | undefined'.
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-1/" and /"fixture-solar-4-2-2/".",
+ ]

 ❯ tests/unit/academy/content.test.ts:106:80
    104|       writeJson(path.join(dir, 'syllabus', 'solar.json'), { version: 2…
    105|       const accepted = checkAcademyContent(dir, { field: 'solar' });
    106|       expect(accepted.issues.map((issue) => `${issue.file}: ${issue.re…
       |                                                                                ^
    107|       expect(accepted.notWrittenYet.count).toBe(40);
    108|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 23 passed (24)
      Tests  1 failed | 133 passed (134)
   Start at  23:11:14
   Duration  150.58s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > allows a new category-listed syllabus field and rejects one absent from categories,line=106,column=80::AssertionError: expected [ …(1560) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-1-0-0/" and /"fixture-solar-1-0-1/".",%0A+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-1-0-0/" and /"fixture-solar-1-0-1/".",%0A+  
````

- `npm run build`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 86ms
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 14.7s
  Running TypeScript ...
src/modules/academy/components/LessonBody.tsx(32,3): error TS2322: Type '{ id: string; label: string; note: unknown; }[]' is not assignable to type 'DiagramListItem[]'.
  Type '{ id: string; label: string; note: unknown; }' is not assignable to type 'DiagramListItem'.
    Types of property 'note' are incompatible.
      Type 'unknown' is not assignable to type 'string | undefined'.
Failed to type check.

Turbopack build encountered 2 warnings:
./src/db/migrate.ts:38:19
Warning: Dynamic filesystem access causes tracing of the whole project
  36 |
  37 | export function resolveProductPath(...segments: string[]): string {
> 38 |   const fromCwd = path.join(process.cwd(), ...segments);
     |                   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  39 |   if (fs.existsSync(fromCwd)) {
  40 |     return fromCwd;
  41 |   }

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [App Route]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #2 [Server Component]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/auth.ts
    ./src/app/[locale]/(public)/sign-up/page.tsx

  #3 [App Route]:
    ./src/db/migrate.ts
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts

  #4 [Instrumentation]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


./src/server/ai/scripted.ts:107:15
Warning: Dynamic filesystem access causes tracing of the whole project
  105 |     return { found: false };
  106 |   }
> 107 |   const dir = path.resolve(getFixturesDir());
      |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  108 |   const filePath = path.resolve(dir, `${purpose}.json`);
  109 |   if (!filePath.startsWith(`${dir}${path.sep}`)) {
  110 |     return { found: false };

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.resolve(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/storage.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/route.ts

  #2 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts


````


RESULT: FAILED

---
# REVIEW OF YOUR EARLIER WORK
Your earlier work is already in the product folder. Fix every required change below. In REPORT.md, list every one of them by its number and say what you did about it. The round is not finished while one is missing.

# Review: 59-lesson-kit, round 2

## Result in one sentence

Every "Done when" check passes. But the kit is not ready to be the base for the 29 lesson tasks: `DiagramSpec` does not have task 16's fields, the loader and the checks refuse any field that is not in `courses.json` (9 of the 14 fields), the checks miss slugs repeated across fields, `claims-lite` misses spelled-out units such as "230 volts", Arabic hands-on verbs are matched inside other words, and the starter lessons have wrong `objectiveBlocks` and a copied filler section.

## Checks I ran

All commands ran in `/home/user/rv-59b/.wt/sanad-59-lesson-kit/projects/sanad/product` with Node 24.24.0, after `npm ci --ignore-scripts`.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed (0 errors, 7 warnings, all in older account files) |
| Unit tests, including the content test over the starter lessons | `npm run test` | Passed: 24 files, 131 tests |
| Academy tests, one by one | `npx vitest run tests/unit/academy --reporter=verbose` | Passed: 31 tests. These cover all 13 broken-fixture cases, "2 people" and "3 steps", the good fixture, the same sample on two runs, loading twice keeping progress, a dropped slug stopping loading, syllabus lessons being loaded, and the wrong-folder stop |
| Content CLI | `npx tsx scripts/academy/check.ts` and `npx tsx scripts/academy/check.ts electrical --levels 1-2` | Both PASS with 0 errors. They report 110 and 10 lessons not written yet, and the sample is printed |
| Build | `npm run build` (started by the Playwright web server) | Passed (two older Turbopack tracing warnings only) |
| Browser test | `npx playwright test -c <temporary config> tests/e2e/academy.spec.ts` | Passed: 9 of 9 (phone, tablet, desktop). The new tests check the recap box, the order list and the diagram list in English and Arabic. I used the installed **Chromium** (`/opt/pw-browsers/chromium-1243`) instead of Microsoft Edge, through a temporary config that changed only the browser. I deleted that config afterwards |
| Wording fixes | grep in the two lesson files | Both present ("الأعرض"; the exact RCD sentence) |
| Temporary helper | `ls scripts/academy` | `update-starter.ts` is gone. Only `check.ts` is left |
| Probe: new field | temporary script: a 48-lesson `syllabus/carpentry.json` that is not in `courses.json` | The check fails with "absent from courses.json". The loader throws "has no matching field" |
| Probe: same slug in two fields | temporary script: one slug in both `syllabus/plumbing.json` and `syllabus/automotive.json` | No issue reported |
| Probe: claimsLite | temporary script | It misses "230 volts", "13 amps", "100 ohms", "1500 watts", "2 bars", "20 degrees Celsius", "45 newton metres", "5 litres", "٢٢٠ فولتاً", "٣ درجات". It flags "Take 2 a day" ("2 a") and "3 V-belts" |
| Probe: Arabic danger verbs | temporary script using the product `dangerous-topics.json` | Ordinary Arabic words fail the exercise check ("رش" inside "إرشادات", "المس" inside "المسافة", "ازل" inside "المنازل"). Modules titled "المبرد" (file, the tool), "تجهيز السطح" (preparing the surface) and "البذور الهجينة" (hybrid seeds) are marked dangerous |

The probe scripts and the test output were in ignored folders (`.data/`, `test-results`). I deleted them all, and `git status` is clean.

Log book and changes: the round 2 `LOGBOOK.md` matches `CHANGES.md` (`quiz.ts`, `content.test.ts`, deletion of `update-starter.ts`). The round 1 log book covers the other 37 files. There was no earlier review. Both round 1 automatic-check failures (the `LessonContentPublic` type error and the `ENOENT` in the test) are fixed.

## Reviewer fixes

None. The problems below are design and content changes, not small fixes.

## Required changes

1. **`src/lib/diagram-spec.ts` (whole file), `DiagramSpec` does not have the fields of task 16, step 3.**
   - **What is wrong:** the brief asks for "exactly the six types of task 16's brief, step 3 ... with the same fields and limits", and task 16 "must not change its shape". The schemas here are `.strict()` and keep only `{ id, label }` items:
     - `flow`: the node `kind` and `icon?`, the edge `kind` (`water|power|air|fuel|signal|mechanical`) and `direction` are missing.
     - `assembly`: the part `shape` (`cylinder|ring|plate|bolt|box|seal|pipe`), the axis order and `note?` are missing.
     - `section`: there are no layers with `thickness`.
     - `dimension`: it is a list of `{ value, unit }` nodes, not one shape with measured sides whose numbers carry a source (fact id, measurement or calculation).
     - `compare`: it is `nodes` with `side: left|right`, not two small diagrams marked Right and Wrong with a reason.
     - `sequence`: it allows 1-12 nodes, not 3-6 boxes.
   - **What happens:** tasks 30-58 will write hundreds of diagrams in this reduced shape. Task 16 then cannot draw shapes, flow kinds, layers or right-and-wrong pairs without changing the shape, which its brief forbids, or without editing every lesson file.
   - **How to fix:** model each type with the fields and limits of task 16, step 3. Fields that task 16 marks optional stay optional. Keep `id` on items, because `notes` is keyed by node or part id, and keep `notes`. Where task 16 lists a field but no values (for example the node `kind`, the flow `direction`), choose a small enum and document it in the file. Then update the 20 starter diagrams, the reader's diagram list (for `section` layers and `compare` sub-diagrams), the fixture, and the `kit.test.ts` cases, including the 3-6 limit for `sequence`.

2. **`src/modules/academy/loader.ts` lines 245-250 (`applySyllabusFiles`) and `src/modules/academy/content-checks.ts` lines 452-456 refuse a syllabus for a field that has no entries in `courses.json`.**
   - **What is wrong:** `courses.json` has only automotive, plumbing, appliances, electrical and agriculture. Tasks 41-58 (carpentry, metalwork, construction, gardening, solar, electronics, sewing, food, landscaping) each write `content/academy/syllabus/<field>.json`, and brief 41 says outright that "`courses.json` has no entries for this field yet". The fields are already listed in `content/categories.json`.
   - **What happens:** I confirmed with a probe. Loading stops with "has no matching field in the starting courses file". The check fails with "absent from courses.json", and `check.ts carpentry` also reports "Unknown field". 18 of the 29 lesson tasks cannot pass. The `solar` entry in `dangerous-topics.json` can never be used.
   - **How to fix:** in both places, accept a syllabus whose field is not in `courses.json`: add it as a new field, with nothing to keep. Keep the existing rules for fields that are in `courses.json`. If you want a guard, refuse only fields that are missing from `content/categories.json`. Add tests: a new-field syllabus is loaded and its lessons appear, and `checkAcademyContent(dir, { field })` passes for it.

3. **`src/modules/academy/content-checks.ts`: lesson and module slugs are checked only inside one file.**
   - **Where:** `checkSyllabusFile` (lines 200-230) uses a `seenSlugs` and `seenModules` set for one file only. The `locations` map (line 469) then overwrites silently.
   - **What happens:** two lesson tasks working in parallel can both use a slug such as `workshop-safety-basics`. I confirmed with a probe that the check reports nothing. `npm run check` passes, and then `loadAcademyContent` throws "Duplicate lesson slug" when the app seeds. Lesson and course slugs are unique in the database.
   - **How to fix:** after building the outline from `courses.json` plus every syllabus file, check that lesson slugs and module slugs are unique across all fields. Name both files. Do this always, also when `--field` is used, so that a field check sees a clash with another field. Add a broken-fixture test.

4. **`src/lib/claims-lite.ts` lines 6-30, 59-63: units written as words are missed, and single-letter units cause false hits.**
   - **What is wrong:** the pattern is followed by `(?![\p{L}...])`, so any letter after the unit stops the match. The English word forms are not in the list at all. The `i` flag makes `A`, `V`, `W` and `L` match lower case and other words.
   - **What happens:** "230 volts", "13 amps", "1500 watts", "100 ohms", "2 bars", "20 degrees Celsius", "45 newton metres", "5 litres", "٢٢٠ فولتاً" and "٣ درجات" all pass. "ohm" and "bar" are named in the brief, yet "100 ohms" and "2 bars" are not caught. These are the most likely ways for a lesson writer to put a critical value into a lesson. On the other side, "Take 2 a day" and "3 V-belts" are flagged.
   - **How to fix:**
     - Match the single-letter units (`V`, `A`, `W`, `L`, `mA`) case-sensitively and require a word end after them.
     - Add the English word forms, singular and plural: volt, amp, ampere, watt, kilowatt, ohm, bar, degree(s) (Celsius/Fahrenheit, or alone after a number), litre/liter, millilitre, newton metre/meter, psi.
     - Allow the common Arabic endings (تنوين, ات) on the Arabic units.
     - Add tests for each case and keep the "2 people" and "3 steps" tests.

5. **`src/modules/academy/content-checks.ts` lines 171-178 (`containsPhrase`) and `content/academy/dangerous-topics.json`: Arabic verbs are matched as substrings, and some module title words are too broad.**
   - **What is wrong:** any phrase that is not ASCII is matched with `includes`. Short verbs such as "فك", "رش", "المس", "ازل" and "طبق" match inside ordinary words: "فكرة", "إرشادات", "المسافة", "المنازل", "طبقة", "تطبيق". The title words "مبرد" (also "file", the tool), "السطح" (surface), "حامل" (stand, holder), "قاطع" (cutter) and "hybrid" (hybrid seeds) mark ordinary carpentry, finishing and gardening modules as dangerous.
   - **What happens:** I confirmed with a probe. A pesticide lesson that tells the learner to read "إرشادات الملصق" (the label instructions) fails. So do exercises that mention "المسافة" or "المنازل". Ordinary modules get the dangerous-module verb ban and are sampled more often. Lesson writers will be blocked by errors they cannot understand.
   - **How to fix:**
     - Match Arabic verbs as whole words. Split the text into words and allow only the usual attached prefixes (و، ف، ب، ل، ال) and, if needed, pronoun suffixes.
     - Replace the ambiguous title words with clearer phrases, for example "غاز التبريد" or "وسيط التبريد" instead of "مبرد"; "العمل على الأسطح" instead of "السطح"; "جدار حامل" or "الأحمال الإنشائية" instead of "حامل"; "قاطع كهربائي" or "القواطع الكهربائية" instead of "قاطع"; "hybrid vehicle" or "hybrid system" instead of "hybrid".
     - Add tests that these ordinary words pass and that the real verbs still fail.

6. **Starter lessons: `objectiveBlocks` is `[0,1,2]` in all 20 files, and several entries point to the wrong block.**
   - **Where:**
     - `plumbing/plumb-home-water-flow`: "Locate and test shut-off valves" points to block 1 "How waste water leaves safely", and "water traps" points to block 2 "Finding and using your shut-off valves".
     - `automotive/auto-main-car-parts`: "Locate the main under-bonnet components safely on a cold engine" points to block 0, but the order block 4 "How to orient yourself under a cold bonnet" covers it. "Distinguish routine check points from specialist assemblies" points to block 2 "The electrical system".
     - `agriculture/agri-drip-irrigation-basics`: "filtration and pressure regulation" points to block 1 "Distribution lines", and "Inspect a drip line" points to the diagram.
     - `agriculture/agri-soil-texture-hand-test`: "how texture controls infiltration" points to the order block "How to run the test".
   - **What happens:** the brief defines the field as "the index of the block that covers it". Task 21 uses this field, and these files are the model that tasks 30-58 copy.
   - **How to fix:** map each objective to the block that really covers it, in both languages (they must stay equal). Check the other six lessons the same way.

7. **Starter lessons: the same filler section, about 250-290 words, appears in both lessons of every field, in English and Arabic (10 pairs).**
   - **Where:** the text block "Observe, record, and verify" (block 6, or block 5 in `appl-safe-isolation`, `elec-breaker-panel-basics` and `elec-hazards-and-limits`). For example, `elec-breaker-panel-basics` and `elec-hazards-and-limits` have the same block.
   - **What happens:** a learner reads the same section twice, and it was clearly added only to reach the 800-word floor. Without it, `elec-hazards-and-limits` has about 770 words. The starter lessons are the example the lesson tasks follow.
   - **How to fix:** replace the copied block with text written for each lesson, so that each lesson reaches 800 English words with its own content. Keep the Arabic structure the same.

## Suggestions

- `countWords` (content-checks.ts lines 295-303) also counts `type`, `kind`, ids and edge `from`/`to` values, which adds about 20-30 words per lesson. Counting only the reader-visible text would make the 800-1,400 limit exact.
- No check ever produces a `warning`, so the "every lesson with a warning" part of the review sample can never select anything. Either make some soft checks warnings, or note that this part waits for task 21.
- The dangerous-exercise check also scans `exercise.safety`. Correct prohibitions such as "Do not open the panel" or "لا تفك الوصلات" therefore fail. This follows the brief literally, but you could skip the `safety` list or negated phrases.
- The level 3-4 title check for dangerous fields reports `courses.json` as the file when the lesson came from a syllabus file and no `--field` is given. Report the real source file.
- With a field filter, a lesson file of another field placed in this field's folder is skipped silently (lines 489-497). Only the all-fields run catches it.
- `sentenceCount` is fooled by "e.g." and decimals. Consider a smarter splitter for the recap's 2-4 sentences.
- Add a good fixture with a full `syllabus/<field>.json` (40+ lessons, 3-5 modules per level) to prove that a valid syllabus passes the limits.

VERDICT: CHANGES REQUIRED

---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, shared fix library, irrigation planner, five industries proven | 15-20, 29 |
| 4 Academy | complete pathways from beginner to near-professional in every field, written in full before release, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Academy lessons are AI-written and checked, not yet expert-approved.** They are all written before release by the Gemini worker under the owner's subscription (see "Academy lesson tasks"), checked by code on every lesson and by the supervisor on a sample. A human expert should read at least the high-risk fields before a public launch.
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide (a saved fix for the same problem is used first and fitted to this case; otherwise a new one is written and saved for next time) -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> start at the beginning, or jump to any level, module or lesson ("good to know first" links, never locked) -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| Academy content | Every lesson is written before release, not when a learner first opens it, by the Gemini worker as ordinary worker tasks under the owner's subscription, not through the app's paid API key (owner's decisions, 14 December 2026). Lessons are data files in the product, loaded at seed. Each field: 4 levels (Beginner, Intermediate, Advanced, Professional development), 3-5 modules per level, 3-6 lessons per module, about 900 lessons in all | Every lesson is checked before anyone reads it, nobody waits, both languages ready on day one |
| Fixes for real problems | Written on demand for the user's exact problem (task 14), then saved without personal data in a shared fix library; the same problem later uses the saved fix first and fits it to the new case (task 29, owner's decision, 14 December 2026) | Faster and cheaper the second time; fixes that worked rise, fixes that failed drop |
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Deleting an account must leave nothing that names the person. A task that stores personal data, or writes a user id into `audit_log.target` or another free text or jsonb column, makes `deleteAccount` (or its own `user-data.ts`) clear it and adds a row to the every-table test in `tests/unit/accounts/account-lifecycle.test.ts`.
- `rateLimit` windows are at most 24 hours, because older rows are cleared. For longer periods use `usage_counters`.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> fix library: a saved fix for the same problem? fit it to this case, then the same checks (else continue)
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version -> save a copy without personal data in the fix library
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Fix library (added by task 29, migration `0029_fix_library.sql`) | `fix_library` (category_slug, product_type, manufacturer, model_key nullable, fault_key, symptoms jsonb, topics jsonb, locale, content jsonb, risk_level, trust, source_user_id -> user, source_guide_id nullable (set null when the project is deleted), uses, solved, not_solved, status active/hidden/review, embedding vector(768), search tsvector, version); `fix_library_uses` (fix_id, project_id, guide_id, outcome); `user_profiles.share_fixes` boolean default true |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort; one course is one module); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb; `requires` jsonb and `minutes` added by task 09 in `0009_academy.sql`); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Fix library | `fixes/[id]` GET (shared, no personal data), `fixes/[id]/report` POST |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/progress` PUT, `courses/[id]/test` GET POST, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), IBM Plex Sans Arabic, IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="90m"` in `workflow.conf`. Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, field map with levels and modules, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 5 | 59-lesson-kit | Final lesson format, diagram format, content checks and loader for lesson files, so lesson tasks can start early | 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests; places for fix reuse | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 11 | 29-fix-library | Shared fix library: saved without personal data, used first for the same problem, ranked by outcomes | 14, 18 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned, fix reuse shown | 12, 17, 18, 19, 29 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | Full lesson format, content checks for lesson files, loader, interactive parts, module tests, optional critic script (no writing on first open) | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| 5-18 | 30-58 lessons for each field (29 tasks, two levels each, see "Academy lesson tasks"); fill free worker slots from wave 5 on | Writes the whole academy, both languages | 59; the levels 3-4 task of a field also its levels 1-2 task |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration | 26 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Which model does which task (the owner's decision, 14 December 2026)

Gemini finishes tasks 05 and 09, then writes only the lesson tasks (30-58). The app build tasks go to OpenCode. Each of the next six build tasks goes to a different model at high effort, so the owner can compare them:

| Task | Model (`--worker opencode --model opencode-go/NAME`) |
|---|---|
| 07-projects-home | glm-5.3 |
| 59-lesson-kit | kimi-k3.1-pro |
| 08-ai-expert | glm-5.4 |
| 11-documents | grok-4.7 |
| 10-identification | minimax-m4 |
| 13-safety-claims | qwen4-max |

- A task keeps its model for every round. If a model reaches its limit, tell the owner; do not switch models.
- For the comparison, record per task: minutes, rounds, quick check results, required changes in each review, and the OpenCode Go percentages that the owner reads from their usage page before and after the model's first round.
- Starting point, read by the owner on 14 December 2026 at 23:13: 0% used of the five-hour, weekly and monthly limits.
- Quick checks run one at a time: a single one already fills this computer (measured: processor 100%, 0.4 of 7.8 GB memory free).
- Small mistakes that the cloud reviewer fixes itself count against the model, the same as required changes.
- OpenCode never gets `product/.env`, and no script reads the owner's OpenCode key.

### Results of the comparison

| Task | Model | Minutes per round | Rounds | Quick check | Required changes | Reviewer fixes | OpenCode Go used |
|---|---|---|---|---|---|---|---|
| 07-projects-home | glm-5.3 | 21, 4 | so far 2 | round 1: 3 mistakes; round 2: passed | | | |
| 59-lesson-kit | kimi-k3.1-pro | 19, 1, 9 | so far 3 | round 1: 2 mistakes; round 2: passed; round 3: 2 mistakes | round 2: 7 (one partly caused by an unclear brief); round 3 made 3 of the 7 | | |
| 08-ai-expert | glm-5.4 | | | | | | |
| 11-documents | grok-4.7 | | | | | | |
| 10-identification | minimax-m4 | | | | | | |
| 13-safety-claims | qwen4-max | | | | | | |

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

**Review by the supervisor** (replaces the AI critic and quiz solver of a paid run): in the first task of a field, the whole syllabus. In every task, in full: every lesson the checks flag; 1 in 3 lessons in dangerous fields and in modules about gas, mains electricity, heights or lifting; 1 in 6 elsewhere; 2 Arabic lessons against the English. For each lesson read, the supervisor answers the quiz without the key first, and checks for factual errors, unsafe advice, steps a beginner could not follow, and wrong level. The script picks the sample with a fixed seed. A serious mistake in a sample means the whole module is read. Usual verdicts and rounds apply.

**Optional later:** once the app has its API key, `scripts/academy/critic.ts --max-usd <n>` (task 21) can run an AI critic and quiz solver over all lessons for roughly $15-30. Only with the owner's agreement.

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27, 29, 59. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (18) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20, 29) | 4.5-10 h | - / 11-40% | 2-6 h | 0.9-2.0 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Lesson tasks 30-58 (29, about 30 lessons each) | 15-30 h | - / 90-180% | 11-19 h | 2.5-4.5 million | 1-2 |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **33-70 h** | **- / 131-334%** | **22-42 h** | **6.6-13.7 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers for the build, plus about 8-15 for the lesson tasks that do not fit into free slots during the build (about 10-15 of the 29 should). With limit resets, expect several weeks: the weekly Gemini and Claude allowances, not free slots, are the main limit, so the saving in calendar days is smaller than in working hours.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The build needs one to two weekly allowances and the lessons one to two more, so it will pause several times.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Academy lessons:** no extra money; they use the subscriptions. The cost is time and allowance: roughly one to two more weekly Gemini allowances and 2.5-4.5 million more Claude tokens, so more pauses. Real rounds so far took 4-17 minutes, so these figures may come down after the first lesson tasks. (The paid alternative was about $70-150 through the app's API key.)
- **Fix library:** a fix used again costs roughly a third to half of a new guide.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $6-17 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**Changed by the owner, 14 December 2026 at 23:51** (this replaces smaller numbers below): run as many tasks at once as their dependencies allow, up to 4 app tasks on GitHub (OpenCode, `--github`) and up to 2 academy lesson tasks on this computer (Gemini). Quick checks on this computer stay one at a time. Stop at every checkpoint as before.

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The academy has every field at four levels in both languages, with all lesson tasks approved; the same problem asked twice uses the saved fix the second time.
3. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
4. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
5. Without an AI key the app starts and every AI feature explains what is missing.
6. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
7. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.
