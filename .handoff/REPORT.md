# Report — task 22 skills, fix attempt

## Summary

The fixes for the automatic-check failures (F1/F2/F3) and the senior tester findings (T1/T2/T3/T4) were already present in `projects/sanad/product` when this continuation started; I verified them against the named tests and searched the product for any remaining occurrence. This continuation fixed the two mistakes-gate proof rows R17 and R20 in `.handoff/MISTAKES-CHECK.md`, then ran the quick check and the final full `wf-check`; the full check passed. No product files were changed in this continuation.

## Gate problems fixed in this continuation

- **R17**: Replaced the proof row in `.handoff/MISTAKES-CHECK.md` with the exact affected test files used by the quick check (`tests/unit/senior/22-skills/profile-achievements.edge.test.ts`, `tests/unit/senior/22-skills/ui-and-messages.edge.test.ts`, `tests/unit/senior/22-skills/certificates.edge.test.ts`, `tests/unit/skills/submissions.test.ts`, `tests/unit/skills/access.test.ts`, `tests/unit/skills/reviews.test.ts`, `tests/unit/skills/achievements.test.ts`, `tests/unit/skills/rules.test.ts`) and stated that the final full `wf-check` run 2 passed, including `tests/e2e/skills.spec.ts`. The quick check was run first and the full check once at the end.
- **R20**: Replaced the proof row in `.handoff/MISTAKES-CHECK.md` with the product files and tests implementing and verifying every listed problem/finding (F1/T1, F2/T2, F3/T3, T4) and stated that the full `wf-check` run 2 passed. No listed case was left out.

No product files were changed in this continuation.

## What was wrong and what is in place

### F1 / T1 — certificate and learning-record dates
`src/modules/skills/service-achievements.ts` loads the real completion facts for each module: the latest `lessonProgress.completedAt` (falling back to `updatedAt`/`createdAt`) for finished modules and the earliest passed `courseTests.submittedAt` for tested-out modules. `syncAchievements` writes that date into `data.earnedAt` for `course` and `skill` achievements instead of the synchronisation time. `src/modules/skills/service-certificates.ts`, `src/modules/skills/service-profile.ts` and `src/modules/skills/components/RecordDocument.tsx` all display `data.earnedAt` (falling back to `createdAt` only for old rows without it).

Search checked every `earnedAt` use in `src/modules/skills`; no `new Date().toISOString()` remains as the earned date for courses, levels or practicals. `tests/unit/senior/22-skills/profile-achievements.edge.test.ts` ("dates a module certificate from when the module was completed, not from when it was first synchronised") passes.

### F2 / T2 — tested-out module later finished
`upsertAchievementFacts` in `src/modules/skills/service-achievements.ts` updates an existing achievement when its stored facts change (status and/or date) using a guarded conditional `UPDATE ... WHERE id = ... AND data->>key IS DISTINCT FROM ...`, instead of only `ON CONFLICT DO NOTHING`. A module first recorded as `tested_out` and later completed now changes to `status: 'finished'` with the later completion date, so `getLearningRecord` lists it under modules finished and not modules tested out. `tests/unit/senior/22-skills/profile-achievements.edge.test.ts` ("records a module tested out and later finished as finished in the learning record") passes.

### F3 / T3 — public code grouping on the skills page
`src/modules/skills/components/SkillCategoryCard.tsx` renders `formatPublicCode(task.publicCode)` inside `<Tech mono>` (the shared `bdi dir="ltr"` wrapper), while the link href keeps the raw stored 12-character code. The card path is the only place that showed a raw code; `RecordDocument.tsx` already uses `entry.publicCodeFormatted ?? entry.publicCode` in `<Tech>` and certificate/verify pages use the formatted code. `tests/unit/senior/22-skills/ui-and-messages.edge.test.ts` ("shows certificate codes in groups of four on the skills page") passes.

### T4 — realistic learner notes in unit tests
The placeholder notes in the worker unit tests were replaced with realistic first-person notes containing concrete tyre markings:
- `tests/unit/skills/helpers.ts` — `LEARNER_TYRE_NOTES` (2016 Hyundai Elantra, 205/55 R16 91V, DOT 2319) and `seedApprovedSubmission` uses it.
- `tests/unit/skills/submissions.test.ts` — the video submission and valid submission use realistic multi-sentence notes with the same concrete markings.
- `tests/unit/skills/access.test.ts` — learner A uses `LEARNER_TYRE_NOTES`, learner B has realistic notes for a 2014 Toyota Corolla (195/65 R15 91H, DOT 1842).

A product-wide search for the old placeholder strings ("Only one photo", "Duplicate upload ids", "Mixed photos and video", "Someone else photos", "Second open submission", "Real notes for the tyre practical task", "Seeded approved practical submission with real notes", "My own tyre photo notes for learner") returns no matches.

## Files searched for the same problems

- `earnedAt` / certificate and record dates: `src/modules/skills/service-achievements.ts`, `service-certificates.ts`, `service-profile.ts`, `components/RecordDocument.tsx`, `achievement-views.ts`.
- public code display: `src/modules/skills/components/SkillCategoryCard.tsx`, `components/RecordDocument.tsx`, `src/app/[locale]/(app)/skills/certificate/[code]/page.tsx`, `src/app/[locale]/(public)/verify/[code]/page.tsx`, `achievement-views.ts`, `rules.ts`.
- placeholder test notes: `tests/unit/skills/helpers.ts`, `submissions.test.ts`, `access.test.ts`, `reviews.test.ts` (no old placeholder left).

## Checks

Quick check (run 1, after listing the affected test files in `.handoff/QUICK-TESTS.txt`):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: Outside links not checked in a quick check (they are checked in every full run).
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED

Full check (run 2, `.handoff/QUICK-TESTS.txt` empty; product folder as it was at 2026-12-20 13:05:49 UTC):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed

RESULT: PASSED

## Unfinished / uncertain / different from the brief

- Nothing is unfinished and no check is left failing.
- The product-file fixes for F1/F2/F3/T1/T2/T3/T4 were already in the product folder when this continuation started (left by the earlier stopped run of this round); this continuation verified them against the failing senior tests, searched for further occurrences, fixed the R17/R20 gate proof rows, and ran the quick and full checks without needing further product edits.
- The files listed in `LOGBOOK.md` rows 1–6 are the product files from that earlier run of this round; rows 7–10 are hand-off files from the earlier continuation; rows 11–14 are the hand-off files written or updated in this continuation.
