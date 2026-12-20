# Report: task 64 lesson pictures, fix attempt 2

## Summary

This round fixed all eight automatic-check failures and all nine senior-tester findings: changed picture files are now stored under the SHA-256 of the saved bytes, the batched import job returns one correct combined summary, simultaneous admin requests share one job, step slots are queued in step order, and `pictureSafety` covers the missing English/Arabic word forms and normalized dangerous-topic titles. It also localizes import error reasons in Arabic through the message files, makes the viewer credit visible on its own line, removes the extra check line wording, and fixes the Playwright JSON-import failure so all browser projects pass.

## Changes by problem

### Automatic-check failures

- **F1 / T1 — changed picture file stored under old SHA-256.** In `src/modules/academy/picture-import.ts`, the import loop now re-reads the picture bytes at the moment it saves them, computes the SHA-256 from those bytes, deduplicates against that hash, and writes that hash into `lesson_picture_files`. The re-check and save therefore use the same bytes, the loader can match the manifest hash to the saved row, and `countReadyPictures` returns 0 after the import. Verified by `tests/unit/senior/64-lesson-pictures/picture-import.test.ts` ("stores the hash of the bytes it saves when a picture changes during the import").
- **F2 / T2 — job summary recounted earlier batches and duplicated failures.** `src/modules/academy/jobs.ts` now shares a `handledKeys` set across the job's batch loop (passed into `importLessonPictures`), so entries imported, skipped or failed in an earlier batch are not counted again or retried in a later batch. Combined failures are deduplicated while retaining order. `src/modules/academy/picture-import.ts` marks every processed entry (imported, already imported, owner-edited, stale, failed) as handled. Verified by the senior test ("returns one combined job summary without recounting earlier batches or duplicate failures").
- **F3 / T3 — two admins requesting an import at once rejected one request.** `src/modules/academy/jobs.ts` now catches the `conflict` from `enqueueJob` caused by the global active dedupe index and looks up the active `academy.import-pictures` job regardless of which admin owns it, returning the same job id. Verified by the senior test ("deduplicates two administrators requesting an import at the same moment").
- **F4 / T8 — step pictures queued in array order instead of step order.** `lessonPictureSlots` in `src/modules/academy/pictures.ts` now sorts each `steps`/`order` block's pictures by `step` before building slots, so `scripts/academy/picture-queue.ts` emits `steps:0:0` before `steps:0:2`. Verified by `tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts` ("orders step picture slots by step number inside a lesson").
- **F5 / T4 — singular protective-equipment words missed.** Added `boot`, `earplug`, `earmuff`, `vest`, `overalls` (and their plural handling) to the English danger list in `src/modules/academy/pictures.ts`, plus Arabic `سترة` for vest. Verified by the senior test ("classifies singular protective equipment words as danger") and existing whole-word/safe tests.
- **F6 / T5 — Arabic plural `كيماويات` missed.** Added the Arabic chemical forms `كيماوي`, `كيماوية`, `كيماويات`, `كيمياوي`, `كيمياوية`, `كيمياويات`, `كيميائيات` to `AR_DANGER_WORDS` in `src/modules/academy/pictures.ts`. Verified by the senior test ("classifies the common Arabic plural for chemicals as danger").
- **F7 / T6 — dangerous topic title with bare alef missed.** `pictureSafety` in `src/modules/academy/pictures.ts` now matches module-title phrases with `topicTextMatches`, using `textTokens`/`normalizeToken` so Arabic alef forms (أ إ آ ا), taa marbuta/haa and yaa/alef maqsura are folded. Verified by the senior test ("matches a dangerous topic title written with an Arabic alef without hamza").
- **F8 / T7 — zero-width mark inside dangerous topic title split the phrase.** The same normalized token matching strips invisible/bidi characters via `textTokens` and `invisibleChars`. Verified by the senior test ("ignores zero-width marks inside a dangerous topic title").

### Senior-tester findings

- **T1** covered with F1 above.
- **T2** covered with F2 above.
- **T3** covered with F3 above.
- **T4** covered with F5 above.
- **T5** covered with F6 above.
- **T6** covered with F7 above.
- **T7** covered with F8 above.
- **T8** covered with F4 above.
- **T9 — Arabic import panel showed raw English server reasons.** `src/modules/lesson-editor/components/PicturesImportPanel.tsx` now maps known import failure reasons (size, dimensions, alpha, metadata, WebP format, unreadable, missing, read failure, plus a plain generic fallback) through new keys in `messages/en/lessonEditor.json` and `messages/ar/lessonEditor.json`, using the locale's number format and `dir="auto"`. Arabic now shows natural Arabic messages instead of raw English server text.

### Other brief/review gaps fixed

- **Playwright JSON-import failure.** `src/modules/academy/pictures.ts` no longer statically imports `content/academy/dangerous-topics.json` (which Node/Playwright ESM rejected without an import attribute); it reads and parses the file with `fs` through `resolveProductPath` at module load. `npm run e2e` now loads and runs the lesson-pictures spec.
- **Viewer caption/credit visibility.** `PhotoViewer`'s title line truncates and collapses newlines, so `src/modules/academy/components/LessonPicture.tsx` adds a readable overlay inside the viewer showing the caption and credit on separate lines (`lesson-picture-viewer-caption` / `lesson-picture-viewer-credit`), without modifying `PhotoViewer`. `tests/e2e/lesson-pictures-import.spec.ts` now asserts the credit element is visible and exact in English and Arabic.
- **Check script line format.** `scripts/academy/check.ts` now prints exactly `pictures: <made> of <slots> slots, <stale> stale` without the extra parenthesized field suffix.
- **Contact sheets silent manifest skip.** `scripts/academy/picture-sheets.ts` now throws an error naming the manifest path when `--all` finds an invalid manifest instead of silently skipping it.

## Checks

Quick check run 1 (`wf-check`, with `.handoff/QUICK-TESTS.txt` listing the four senior picture tests, the three academy picture/viewer tests and `tests/unit/messages.test.ts`):

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED
```

Full check run 2 (`wf-check`, after emptying `.handoff/QUICK-TESTS.txt`):

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed

RESULT: PASSED
```

## Unfinished, uncertain, or different from the brief

- `runImportPicturesJob` continues to run repeated `importLessonPictures` batches inside one job instead of enqueueing a follow-up job; this is the existing design expected by the senior combined-job-summary test, and `limit` still caps each `importLessonPictures` call (default 200). The job reports one combined result and audit counts.
- `src/modules/lesson-editor/components/PicturesImportPanel.tsx` remains an extra split component beyond the brief's explicit new-file list (introduced in the earlier attempt and kept to avoid making `PicturesWantedClient.tsx` too large); this round only changed its error-reason rendering.
- `PhotoViewer.tsx` was not modified (as required by M25); the separate caption/credit line visible fix lives in `LessonPicture.tsx` as an overlay.
- No other product files, lesson files, or picture files were changed.


## Note added by the orchestrator after Opus fix 1 (befa988)

The viewer's own caption overlay was removed (review item 4): it covered the bottom of every picture and zoomed with it. `PhotoViewer`'s title is one truncated line, so the caption and the credit now show there on one line; `PhotoViewer` itself was not changed.
