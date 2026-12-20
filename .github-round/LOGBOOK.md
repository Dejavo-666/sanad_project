# Logbook: task 64 lesson pictures, fix attempt 2

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/academy/pictures.ts | changed | Read dangerous-topics.json with fs at runtime; sorted step pictures by step in `lessonPictureSlots`; added singular protective-equipment and Arabic chemical/vest forms; added normalized topic phrase matching | Fix F4/T8, F5/T4, F6/T5, F7/T6, F8/T7 and the Playwright JSON-import failure |
| 2 | projects/sanad/product/src/modules/academy/picture-import.ts | changed | Re-read saved bytes and store their actual SHA-256; mark handled entries across job batches; check owner-edited/stale before file reads; log read failures | Fix F1/T1, F2/T2 |
| 3 | projects/sanad/product/src/modules/academy/jobs.ts | changed | Deduplicate combined failures and reuse handled keys across batches; catch global dedupe conflict and return the active job id | Fix F2/T2, F3/T3 |
| 4 | projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx | changed | Map import failure reasons through localized message keys with locale-formatted numbers | Fix T9 (Arabic raw English error reasons) |
| 5 | projects/sanad/product/messages/en/lessonEditor.json | changed | Added English import failure reason messages and separator | Fix T9 |
| 6 | projects/sanad/product/messages/ar/lessonEditor.json | changed | Added Arabic import failure reason messages and separator | Fix T9 |
| 7 | projects/sanad/product/scripts/academy/check.ts | changed | Removed extra field suffix from the `pictures:` output line | Brief step 2 exact line format |
| 8 | projects/sanad/product/scripts/academy/picture-sheets.ts | changed | Throw with manifest path instead of silently skipping invalid manifests under `--all` | M24 silent-error finding |
| 9 | projects/sanad/product/src/modules/academy/components/LessonPicture.tsx | changed | Added viewer overlay showing caption and credit on separate lines with test ids | Review finding on viewer credit/caption visibility |
| 10 | projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts | changed | Assert the viewer credit overlay is visible and exact | Prove localized credit line in browser tests |
| 11 | .handoff/QUICK-TESTS.txt | changed | Wrote quick test list, then emptied it for full check | wf-check quick/full workflow |
| 12 | .handoff/MISTAKES-CHECK.md | changed | Updated proof rows for this attempt's fixes and run results | Required mistakes gate |
| 13 | .handoff/REPORT.md | created | Wrote round report | Required handoff file |
| 14 | .handoff/LOGBOOK.md | created | Wrote this logbook | Required handoff file |
