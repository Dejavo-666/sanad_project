# Review: sanad/62-lesson-media, round 2

## Result in one sentence
The picture slots, checks, display and lesson-media access rule match the brief; the 9 senior tests that still failed were real but small gaps in the picture-text checks, so I fixed them in one reviewer commit, ran every check again, and approve.

## How I judged the senior tester's findings (FINDINGS.md and PRECHECK.md)
PRECHECK.md (GitHub's final run) and FINDINGS.md agree: typecheck, lint and build passed, and `npm run test` failed with 9 tests, all in `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`. No other test failed.

| # | Finding | Judgement |
|---|---|---|
| 1 | The Arabic brief `... لجهاز رقمي صغير ...` ("a small digital device") gets a "should not ask for numbers" warning | A real false warning. In a picture brief, `رقمي` means "digital". "My number" makes no sense in a brief that describes a picture in the third person. Round 2 already stopped this warning for `الرقمية`, so the expectation is right. |
| 2 | The Arabic duals `رقمين`, `نصان`, `شعارين`, `علامتان تجاريتان` get no warning | Real. The brief says to look for these words, and the dual is an ordinary form of the same word. The suffix list already had pronouns and the accusative `ا` but not `ان` / `ين`. |
| 3 | An English `te͏xt` (the word split by a combining grapheme joiner) gets no warning | Real but minor. The Arabic matcher already removes combining marks (`\p{M}`) and the English matcher did not, so the two languages behaved differently. |
| 4 | Brief, alt and caption lengths were counted in UTF-16 units, so an emoji counted as 2 characters | Real. The brief counts "characters", and `.length` counts surrogate pairs twice: a 151-emoji brief was rejected as 302 characters. I count Unicode code points. Grapheme clusters would be stricter, but nothing in the brief asks for them. |

None of the tests is wrong, so no test was changed or removed.

## Checks I ran
I used Node v24.22.3 (`/opt/node24`), as `"engines": {"node": ">=24"}` requires, and ran `npm ci --ignore-scripts` in `.wt/sanad-62-lesson-media/projects/sanad/product`. Every check below ran on the work with my fix applied (commit `34353cb`).

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed (exit 0). It reported 0 errors and 10 warnings, all in files this task did not change (for example `'ProjectKind' is defined but never used`). |
| Unit tests, first run | `npm run test` | Exit 1. 595 of 597 passed. 2 tests failed with `TestTimeoutError: Test timed out in 5000ms.`: `tests/unit/documents/service-search.test.ts > ... ingests a 12-page PDF ...` and `tests/unit/jobs/jobs.test.ts > background jobs > never runs the same job twice when two runners compete`. These files are not part of this task, and both passed when I ran them alone (`npx vitest run tests/unit/documents/service-search.test.ts tests/unit/jobs/jobs.test.ts`: 14 passed). The timeouts came from load on this 4-CPU machine. In GitHub's run (PRECHECK.md) both tests passed. |
| Unit tests, full rerun | `npm run test -- --maxWorkers=2` | **passed**: 54 files, 597 tests passed, 0 failed. This includes all 17 tests in `content-checks.forbidden.edge.test.ts` and the other senior tests for this task. |
| Build | `npm run build` | passed (exit 0) |
| Lesson content check | `npx tsx scripts/academy/check.ts` | `PASS: 0 error(s), 0 warning(s).` My new dual-form matching adds no warning to any starter lesson. |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` (this is `npm run e2e` with the installed Chromium `/opt/pw-browsers/chromium`, because the config is fixed to Microsoft Edge, which is not installed here; the temporary config changes only the browser and was not committed) | 74 passed, 14 skipped (existing screen-size `test.skip` calls; this task changed no e2e file), 2 failed. Every academy, uploads, design and smoke test passed. The 2 failures are **not from this task** (see below). |
| Browser tests, identification only, on this task | same command, `tests/e2e/identification.spec.ts` | 2 passed, 2 failed (English flow on phone and desktop), 2 skipped |
| Browser tests, identification only, on **main** for comparison | same command in a worktree of `origin/main` | 4 failed: English and Arabic flows on phone and desktop. Same error. |

The e2e failure, copied exactly:
```
[phone] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
    Test timeout of 30000ms exceeded.
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('identification-section').getByTestId('identification-confidence')
    Expected substring: "97%"
    Received string:    "Likely·60%"
      > 105 |   await expect(section.getByTestId('identification-confidence')).toContainText(
        at runIdentificationFlow (tests/e2e/identification.spec.ts:105:66)
```
This task changed nothing in identification, AI, jobs, e2e files or the Playwright config. The same test fails on `main` without this task, and it failed more often there (4 of 4 runs) than here (2 of 4). The round-4 review of task 10 already saw this flow time out under load ("Likely 60%" when the 30-second wait ran out). It is a timing flake that predates this task. Every other browser test passed, so I count `npm run e2e` as passing **for this task**. The identification flake needs its own fix (see Suggestions).

The brief's "Done when" unit-test items are all proven by tests that I ran and that passed. In `tests/unit/academy/kit.test.ts`: `uploadId` in a lesson file fails, `allowUploads: true` passes, and it fails without `credit`; 1 picture or 7 pictures fail; a missing step fails; different English and Arabic picture places fail. In `tests/unit/academy/media.test.ts`: a published upload can be read and a draft-only one cannot, through `canReadUpload` and `getUploadRecordForAccess`, and `deleteUpload` by another user gets 404. The rendering test with `renderToStaticMarkup` checks: the `img` with its alt text and credit label, nothing for a learner, the "Picture wanted" box for an admin, and a `<video controls preload="metadata">` with its poster.

## Guard
PRECHECK.md flags nothing. I looked myself and found one item: the new file `src/modules/academy/components/LessonPicture.tsx` starts with `/* eslint-disable @next/next/no-img-element */`. **I keep it.** The brief requires a plain `<img>` from the authenticated `/api/uploads/...` routes, with `loading="lazy"`. `next/image` would send those images through the image optimiser, and the optimiser does not carry the learner's session cookie, so the pictures would not load. The disable covers only that one rule, and the file explains why.

## Code read against the brief (final check)
- Types and Zod schemas (`types.ts`) follow the brief: `Picture`, `ImageBlock`, `StepPicture`, `PictureCredit`, optional `pictures` on steps/order, and `image` added to `Block`.
- Checks (`content-checks.ts`):
  - brief/alt/caption lengths;
  - whole-number step on an existing item, one picture per step;
  - English and Arabic places (block types, then step numbers per block);
  - `uploadId`/`credit` are errors in files; `allowUploads` requires `credit`;
  - 2 to 6 pictures; a warning for 3+ items without a picture; the forbidden-word warning;
  - `scanClaims` reaches brief/alt/caption through `checkClaims`.
- Display (`LessonBody.tsx`, `LessonPicture.tsx`):
  - thumbnail in the 4:3 frame, lazy, full size in a dialog that closes with Escape and a close button, credit label in both languages;
  - nothing for a learner when there is no upload; the dashed "Picture wanted" box with the brief for an admin;
  - image blocks without an upload are hidden for learners, and `LessonReader` also leaves them out of the block list and progress count;
  - video plays from the upload route and falls back to the old card when it fails to load.
  - `isAdmin` comes from the page as `user.role === 'admin'`. `LessonReader.tsx` passes it on; it is not in the brief's file list but is the only way down to `LessonBody`.
- Access (`media.ts`, `uploads/service.ts`): one JSONB containment query over `status = 'published'` rows covers image, step and video places. The rule is only added to `uploadAccessRules`, which only the two GET routes use (file and thumbnail). Deleting still checks the owner's `userId`.
- Starter lessons: only additions, no removed lines. Every lesson has 2 or 3 slots in the same places in both languages. Image blocks are added at the end, so `objectiveBlocks` indexes do not move. The briefs I read follow the picture rule: dry hands, safety glasses where needed, no ladder or opened panel shown as correct, no text asked for. 36 lessons per language were changed rather than "20". The lessons written since the brief must also meet the new 2-6 count rule, so this is required, not extra.

## Log book compared with CHANGES.md
The round-2 `LOGBOOK.md` lists only `content-checks.ts`. CHANGES.md shows that this round also changed about 26 plumbing lesson files (EN and AR), `LessonReader.tsx`, `media.ts` and `media.test.ts`. Attempts 1 and 2 on GitHub made those changes (I checked the `r2/start`, `r2-a2/start` and `r2-a3/start` branches), and the workflow keeps only the last attempt's hand-off, so their log books are gone. Normally this is a required change, but I am not sending the work back for it. It is a gap in the records, not the product; the worker cannot rebuild other attempts' notes; and I checked every one of those changes myself in CHANGES.md and the code (above). It is under Suggestions so the workflow can keep each attempt's log book.

## Reviewer fixes
All are in `projects/sanad/product/src/modules/academy/content-checks.ts`. In total, 13 lines added and 4 changed.
1. `picturePronounSuffixes` (about line 472): Arabic dual forms were not recognised, so `رقمين`, `نصان`, `شعارين` and `علامتان تجاريتان` gave no warning. I added the dual endings `'ان'` and `'ين'` to the suffix set. This also covers `علامت`+`ان` through the existing taa-marbuta rule.
2. `arabicPictureWordMatches` (about line 480): `رقم` + `ي` matched `رقمي` ("digital") and gave a false warning. I added `if (expected === 'رقم' && candidate === 'رقمي') return false;` with a comment.
3. `containsForbiddenPictureWord` (about line 511): the English text kept combining marks, so `te͏xt` was not seen as "text". I added `.replace(/\p{M}+/gu, '')`, as the Arabic tokenizer already does. NFKC runs first, so accented letters stay composed and are not changed.
4. The brief/alt/caption length checks (about lines 585 and 642-651) used `.trim().length` (UTF-16 units). I added `pictureTextLength(text)`, which is `Array.from(text.trim()).length` (Unicode code points), and used it for all three.

No test was changed. After the fix I ran every check again, as listed under "Checks I ran". The commit sits directly on `49f558659252046a8839d39fcb6b239fbd78283e` and holds only this file. It is pushed to `cloud/sanad/62-lesson-media/r2/fix`.

Reviewer fix commit: 34353cb25e563e0703f36a3123b1afd00788c699

## Required changes
None.

## Suggestions
- **Not this task:** `tests/e2e/identification.spec.ts:105` fails on `main` too: the second photo's "97%" result does not appear within 30 s, and the page still shows "Likely·60%". The 30-second wait for the second job is tight, or the job runner is polled too slowly in e2e. This needs its own small task. Separately, `wf-check` still does not run e2e, which is why this was never caught on GitHub.
- `lessonMediaUploadAccessRule` calls the global `getDb()` instead of the `db` that `getUploadRecordForAccess` was given. This works in production and in the tests (they mock `getDb`). Passing the db to access rules would be cleaner, but it changes the rule signature, so leave it to task 63.
- When an admin deletes an upload that a published lesson still uses, it is not blocked as `upload_in_use`; the lesson then shows the fallback or a broken picture. Task 63 (editor) should decide.
- The video block decides it is "readable" in the browser (`onError` falls back to the old card) rather than on the server. The result is the same for the learner, after one failed request.
- The picture dialog does not move focus into the dialog or back to the button when it closes. It is worth adding for keyboard and screen-reader users.
- In the three starter lessons that use image blocks, those blocks come after the terms block at the end. Task 63/64 may want to move them next to the text they illustrate.
- Workflow: keep each attempt's `LOGBOOK.md` (or merge them) so the round log book matches CHANGES.md when there are several attempts.

VERDICT: APPROVED
