# Round 3 Report — 32-lessons-plumbing-1-2

## Summary

All required changes from the Round 2 review are in place for the 26 new Level 1–2 Plumbing lessons (52 English and Arabic files). Every quiz question in those lessons now has four serious, plausible beginner-mistake options of comparable length and detail, with varied answer keys and matching English/Arabic answer positions. The Arabic grammar errors in `plumb-toilet-anatomy-care.ar.json` and `plumb-toilet-seat-seal-care.ar.json` are fixed, and I also corrected a few related Arabic vocabulary slips in other new Arabic lessons. The two starter lessons (`plumb-home-water-flow` and `plumb-pipe-materials`), the course-count test fix, and all other fields/levels are untouched.

## Required changes from Round 2 review

### 1. Quizzes in all 26 new lessons could be passed without understanding the lesson
- **What I did:** Verified and finalized all 5 quiz questions in every one of the 26 new Level 1–2 lessons in both `*.en.json` and `*.ar.json` (130 English questions and 130 Arabic questions across 52 files). All four options per question are plausible, serious beginner beliefs or mistakes; there are no jokes or absurd distractors left.
- **Length and key balance:** All options in a question have similar detail and length; the right answer is not the longest option in most questions of any lesson. The answer keys are varied across lessons instead of repeating `[1,2,0,3,1]`, and every English/Arabic pair has the same option count and the same answer index for each question.
- **Content constraints:** Each right answer remains technically correct with an explanation matching it; no numbers with units were introduced. The two starter lessons (`plumb-home-water-flow` and `plumb-pipe-materials`) were left unchanged as required.
- **Files:** All 26 lessons × 2 languages are listed in `.handoff/LOGBOOK.md`.

### 2. Arabic grammar slips in `plumb-toilet-anatomy-care.ar.json` and `plumb-toilet-seat-seal-care.ar.json`
- **`plumb-toilet-anatomy-care.ar.json`:**
  - Block 0 (`body`): changed `يتصرف الماء الزائد بأمان داخل الوعاء` to `ينصرف الماء الزائد بأمان داخل الوعاء`; the same correction was applied in the q1 explanation.
  - `compare.good`: replaced the incorrect passive `تُنتفخ وتُتلف` with `تسبب انتفاخ جلدة الطرد المطاطية وتلفها`.
  - Quiz q4: changed the wording to `تسبب المواد الكيميائية المركزة انتفاخ جلدة الطرد المطاطية والأغشية وتلفها`.
  - `exercise.doneWhen`: corrected `وتحققّت` to `وتحقّقت`.
  - Also cleaned up the related key-point wording from `تُتلف الجلد والأغشية المطاطية` to `تُتلف جلدة الطرد المطاطية والأغشية`.
- **`plumb-toilet-seat-seal-care.ar.json`:**
  - `exercise.doneWhen`: corrected `وتحققّت` to `وتحقّقت`.
- **Extra Arabic polish in the same new lessons:** corrected `يتصرف` to `ينصرف` in the bathtub trap quiz question and `الجلد المطاطية` to `الجلدة المطاطية` in the angle-valve explanation, hidden-leak bad item, and toilet-anatomy wording.

## Review suggestions addressed

- **Suggestion 2 (`plumb-roof-tank-float.en.json` and `.ar.json`, order steps 3–4):** Close the tank inlet isolation valve and confirm inflow has stopped before unscrewing a waterlogged float ball or opening/replacing the valve.
- **Suggestion 3 (`plumb-gas-flue-ventilation.en.json` and `.ar.json`, block 0):** Clarified that classic balanced-flue units move air by natural balance and that an electric fan is used on fan-assisted models.
- **Suggestion 4 (`content/academy/syllabus/plumbing.json`, `plumb-gas-heater-isolation` objective 2):** Aligned the Arabic objective with the English to mention scorched casing and yellow lifting flames.
- **Suggestion 6 (Repeated answer key):** Varied answer keys across all 26 new lessons; English and Arabic keys match in every pair.
- **Suggestion 5 (Level 1 module order):** Left `plumb-l1-everyday-care` before `plumb-l1-toilets-taps-basics` because the latter module's lessons list `requires` prerequisites (`plumb-aerator-cleaning`, `plumb-finding-hidden-leaks`) from the earlier module; reordering would place some lessons before their prerequisites. This is a non-blocking suggestion and the original `courses.json` module order is preserved.

## Steps taken

1. Read the full brief and Round 2 review in `.handoff/PROMPT.md`.
2. Read every English and Arabic quiz block for all 26 new lessons and checked the two starter lessons were left alone.
3. Checked the required Arabic grammar fixes in both flagged files and verified the review suggestions already present in the syllabus and lessons.
4. Made final Arabic wording corrections in five new Arabic lesson files (listed in the log book) without changing structure, answers, or option counts.
5. Wrote `.handoff/REPORT.md` and `.handoff/LOGBOOK.md`.

## Checks not run

Command execution is disabled in this run, so I could not run any checks. The supervisor should run these in `projects/sanad/product`:

- `npx tsx scripts/academy/check.ts plumbing --levels 1-2`
- `npx tsx scripts/academy/check.ts plumbing`
- `npx tsx scripts/academy/check.ts`
- `npm run check`
- `npx vitest run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4` (if needed for the slow Linux machine)
- `npm run build`

## Unfinished, uncertain, or different from the brief

- No automated checks were run because all shell commands are forbidden in this run; JSON syntax, EN/AR answer parity, option counts, and Arabic wording were checked by reading the files.
- `plumb-gas-flue-ventilation.en.json` received a small clarification in block 0; its English word count should still be inside the 800–1,400 range, but the supervisor's content check should confirm it (estimated around 1,230 words).
- Suggestion 5 (module reordering) was intentionally left unchanged for the prerequisite reason above.
- The existing correctly rewritten quizzes and suggestion fixes were preserved, not reverted; only the additional Arabic polish edits were newly applied in this pass.
