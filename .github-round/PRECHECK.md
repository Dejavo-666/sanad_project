# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines
  - known: tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file
- `npm run build`: passed

RESULT: PASSED

## Guard: changes that can make the checks prove less

Nothing flagged.
