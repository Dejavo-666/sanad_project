| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/visuals/types.ts | changed | `normalizeFallbackUnit` no longer lower-cases unknown units; keeps NFKC, micro-sign folding and whitespace removal | F1: case-distinct unknown units such as `MF` vs `mF` must not match |
| 2 | projects/sanad/product/src/modules/lesson-editor/service.ts | changed | Excluded `uploadId` fields from claim scanning in `validateLessonEditorContent` | F2: random upload UUIDs could be misread as unsupported numeric claims when attaching a picture |
| 3 | .handoff/QUICK-TESTS.txt | created | Listed the test files for the quick check | Run targeted checks for the fixes |
| 4 | .handoff/REPORT.md | created | Wrote the handoff report | Required handoff file |
| 5 | .handoff/LOGBOOK.md | created | Wrote the change log | Required handoff file |
