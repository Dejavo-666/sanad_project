# Report

## Summary
This fix attempt resolves every failing check and senior-tester finding from the previous round: practical safety checks now inspect all visible fields and gas-specific actions, critic quote matching uses the claim scanner's normalisation, diagram DOM ids are unique, the report button uses its own message, and the stray Arabic wording in one practical is fixed. The oversized critic, content-check and service modules were split into focused files with the same public exports. The full check suite passes, including typecheck, lint, all unit tests, the build and every browser test.

## Steps
1. **Fixed the practical observe-and-record check (F1, F2, F3, T2, T3).**
   - Changed the shared practical check (`checkPracticalsFile`, now in `src/modules/academy/content-check-practicals.ts`, imported by `src/modules/academy/content-checks.ts`) so electrical and gas practicals are checked across title, description, instructions, required photos and marking list in both English and Arabic.
   - Added a gas-action layer in the same helper (`practicalTextIsHandsOn`) that maps gas heating/opening/lighting/operating actions in both languages onto the existing shared hands-on matcher, while preserving its negation handling. This catches "Open the gas valve and light the pilot burner." and its Arabic equivalents without duplicating a third general verb list.
   - Handled the known Arabic false positive `غير الواضحة` ("unclear") with a narrow phrase mask in the same helper so the existing safe practical (`elec-l1-circuits-breaker-map-record`) and the actual practicals file pass without editing the shared guides helper or bending content.
2. **Fixed critic quote normalisation (F4–F9, T1).**
   - `normalizeCriticText` in the new `src/modules/academy/critic-text.ts` now delegates to the shared `normalizeForComparison` from `src/modules/claims/numbers.ts`. Quote containment and finding filtering use it, so Arabic alef/taa/yaa forms, decimal commas, quotes/primes, multiplication signs, hidden marks, digits and line-end hyphenation match the claim scanner.
   - Updated one stale assertion in `tests/unit/academy/full-critic.test.ts` that expected taa marbuta to be preserved; the reviewer requirement is that critic normalisation equals the claim scanner, which folds it to haa.
3. **Fixed diagram DOM ids (F10, T4).**
   - `InteractiveDiagram.tsx` now builds part button and note-panel ids from the section/item position instead of sanitising the part id, and adds the button id. `aria-controls` points to the matching unique panel id, so ids such as `a:b` and `a-b` cannot collide.
4. **Fixed the lesson report button (F11, T5).**
   - `LessonReportForm.tsx` now renders `reportMistakeSubmit` ("Send report" / "إرسال البلاغ") on the submit button instead of repeating the heading message.
5. **Fixed the Arabic practical wording (T6).**
   - In `content/academy/practicals.json`, practical `plumb-l2-valves-angle-valve-operation` now reads `"وُصف موضع المقبض المغلق."` instead of the duplicated `"وُضع وُصف ..."`.
6. **Split oversized files (T7).**
   - `src/modules/academy/critic.ts` became a small facade re-exporting from `critic-types.ts`, `critic-prompts.ts`, `critic-text.ts`, `critic-lessons.ts`, `critic-report.ts`, and `critic-run.ts`.
   - `src/modules/academy/content-checks.ts` became a small orchestrator and re-export facade over `content-check-types.ts`, `content-check-utils.ts`, `content-check-syllabus.ts`, `content-check-pictures.ts`, `content-check-lesson.ts`, `content-check-exercises.ts`, and `content-check-practicals.ts`.
   - `src/modules/academy/service.ts` became a small facade re-exporting from `service-helpers.ts`, `service-data.ts`, `service-practicals.ts`, `service-catalog.ts`, `service-field-map.ts`, `service-lesson.ts`, `service-recommendations.ts`, `service-progress.ts`, `service-quiz.ts`, `service-academy-progress.ts`, `service-module-test.ts`, and `service-approval.ts`.
   - All existing public imports and exports are preserved.

## Checks
Quick check run 2 (17 relevant test files):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
RESULT: PASSED

Last full check (`wf-check` run 3, after emptying `.handoff/QUICK-TESTS.txt`):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
RESULT: PASSED

No failures remain.

## Review fixes by number
- **F1:** Electrical practical marking-list hands-on text is now rejected. Fixed in `src/modules/academy/content-check-practicals.ts` (`checkPracticalsFile` now includes both marking lists).
- **F2:** Electrical practical required-photo hands-on text is now rejected. Fixed in the same shared check by including both required-photo arrays.
- **F3:** Gas practicals telling the learner to open the gas valve/light the pilot burner are now rejected. Fixed with the gas-action mapping in `practicalTextIsHandsOn` in the same file, applied to all practical fields.
- **F4–F9:** Critic quote matching now uses claim-scanner normalisation. Fixed in `src/modules/academy/critic-text.ts` by delegating `normalizeCriticText` to `normalizeForComparison`; `quoteExistsInLesson` and `filterCriticFindings` benefit through that shared helper.
- **F10:** Unique diagram part/panel DOM ids and unambiguous `aria-controls` are fixed in `src/modules/academy/components/InteractiveDiagram.tsx`.
- **F11:** Lesson report submit button now uses `reportMistakeSubmit` in `src/modules/academy/components/LessonReportForm.tsx`.
- **T1:** Same fix as F4–F9; `normalizeCriticText` now matches `normalizeForComparison` exactly, including Arabic forms, decimal commas, primes, multiplication signs and line-break hyphens.
- **T2:** Same fix as F1/F2; `requiredPhotos` and `markingList` in both languages are checked by the shared practical observe-only path.
- **T3:** Same fix as F3; gas-specific dangerous actions are caught alongside the shared hands-on check, with negation handling for English and Arabic.
- **T4:** Same fix as F10; every part button and note panel has a unique DOM id even when sanitised part ids collide.
- **T5:** Same fix as F11; both visible report strings use their intended messages in both languages.
- **T6:** Fixed the stray duplicated Arabic verb in `content/academy/practicals.json` (`plumb-l2-valves-angle-valve-operation`, `markingList.ar[0]`). A search found no other occurrence of `وُضع وُصف` in the product.
- **T7:** Split `critic.ts`, `content-checks.ts` and `service.ts` into focused modules as listed in step 6, with no public API changes.

## Decisions and differences
- Updated the old unit expectation in `tests/unit/academy/full-critic.test.ts` for `normalizeCriticText('حَرَكَة')` from the taa-marbuta form to the folded haa form, because T1 requires exact equality with `normalizeForComparison`.
- To avoid editing the shared `guides/checks.ts` helper (explicitly out of bounds for task 21), the practical check handles the known `غير الواضحة` false positive locally and adds gas-only action detection locally, while still reusing `textHasProfessionalOnlyHandsOn` for the general hands-on rule.
- No lesson files were changed. No files were deleted or renamed.
- No unfinished or uncertain items remain. All required checks were run and passed.

## Search for repeated problems
- `reportMistakeSubmit` vs `reportMistake` was searched across `src` and `messages`; only `LessonReportForm.tsx` had the wrong submit key, now fixed.
- Hands-on practical rule was centralised in the one practical helper (`practicalTextIsHandsOn` inside `checkPracticalsFile`); no per-field duplicate checks remain.
- Critic normalisation is centralised in `normalizeCriticText` in `critic-text.ts`; all quote matching calls use it.
- Diagram panel/button id creation is only in `InteractiveDiagram.tsx`; all part buttons and panels now use the position-based ids.
- `وُضع وُصف` was searched in the product; only the reported practical line existed and it is fixed.
```
