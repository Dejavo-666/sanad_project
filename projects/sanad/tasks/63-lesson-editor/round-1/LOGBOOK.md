# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/lesson-editor/service.ts | Changed | Trimmed valid picture upload ids in normalization; preserved malformed step-picture entries, term entries, objectiveBlocks arrays, non-array blocks and null/non-object exercises; added field-level validation guards; changed diagram-shape matching to reject shape swaps while allowing moves. | Fix all seven senior tester failures from automatic checks round 1. |
