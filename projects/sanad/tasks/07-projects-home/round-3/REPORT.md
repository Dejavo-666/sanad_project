# Report: 07-projects-home, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 07-projects-home, round 2

## Result in one sentence

The round-2 fixes are correct and the standard check and build now pass, but `npm run e2e` fails: the new projects browser test has two broken locators and never got past the new-project page, and the new home page removed the profile link that the existing accounts browser test needs. Review also found a false "photos are removed" delete message and two links that lead nowhere.

## Checks I ran

All commands were run in `/home/user/rv-07b/.wt/sanad-07-projects-home/projects/sanad/product` at commit df4467928b64fee362ef8ea5b5c3cb2598d2aead with Node 24.24.0.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed |
| Standard check | `npm run check` (typecheck, lint, vitest) | passed: 26 files, 140 tests. Lint shows 0 errors and 10 warnings; 3 of the warnings come from this task |
| Build | `npm run build` | passed |
| Browser tests | `npm run e2e`, run as `npx playwright test -c <temp config>`. The config file is a temporary one that only swaps Microsoft Edge for the installed Chromium headless shell at /opt/pw-browsers; it has since been deleted | **FAILED: 51 passed, 7 failed, 8 skipped.** Failing: all 4 runs of `projects.spec.ts` (phone and desktop, en and ar) and `accounts.spec.ts:22` at phone, tablet and desktop |
| Projects browser test, longer timeout, with trace | same, `tests/e2e/projects.spec.ts --project=desktop --timeout=240000 --trace=on` | failed at `projects.spec.ts:144`. The `<label>` intercepts the click on the hidden radio input, or the input is reported outside the viewport. This is not a slowness problem |
| Diagnosis only (not a fix) | I changed the two locators at lines 144 and 148 in my local copy, ran projects.spec.ts at phone and desktop, then restored the file with `git checkout` | 4 of 4 passed. The rest of the flow works: home, photo, AI suggestion, history search, rename, pause, delete |
| Log book against git | every file in CHANGES.md checked against LOGBOOK.md (rounds 1 and 2) | all 47 product files are logged |

Chromium was used instead of Microsoft Edge, as instructed. The failures do not come from Linux or Chromium: the other 51 tests passed in the same run, and both causes are in the test code and the page markup.

## Reviewer fixes

None. Several problems below are outside the small-fix limits: one is in a file this task did not change (`tests/e2e/accounts.spec.ts`), and one is about personal data. So I fixed nothing and am sending everything back together.

## Required changes

1. **`tests/e2e/projects.spec.ts:144` and `:148`: the browser test cannot pass.**
   - Line 144 is `page.getByLabel(texts.kindLabel).click()`. It targets the visually hidden radio input inside `RadioCards`. The surrounding `<label>` intercepts the pointer, so the click retries until the test times out after 30 s, in both languages and at both sizes.
   - Line 148 is `page.getByLabel(texts.goalLabel)`. In strict mode it matches 2 elements: the `region "Describe the work"` section and the textbox.
   - Result: the brief's required browser test never gets past the new-project page, so `npm run e2e` fails. The round-1 report said that no command was ever run.
   - Fix: click the visible label text, for example `page.getByText(texts.kindLabel, { exact: true }).click()`, or use `.check()` on the radio. Use `page.getByRole('textbox', { name: texts.goalLabel })` for the description. With exactly these two changes the whole flow passed 4 of 4 for me.
   - Then run the whole `npm run e2e`, not only this file.

2. **`src/app/[locale]/(app)/home/page.tsx` (whole file) breaks `tests/e2e/accounts.spec.ts:90` and `:106`.**
   - The old temporary home page had a "Manage profile and settings" link to `/profile` (`accounts.home.manageProfile`). This task replaced the page without it.
   - Result: `accounts.spec.ts:22`, the English sign-up / export / deletion flow from task 04, now fails at phone, tablet and desktop, so `npm run e2e` cannot pass.
   - Fix, either one:
     - keep a clearly labelled link to the profile on the new home page with that exact accessible name; or
     - update `accounts.spec.ts` to reach the profile another way that works at every size. Note that on phones the profile menu item is not a primary item.
   - Either way, say in the report and log book that this cross-task test was touched or relied on.

3. **`messages/en/projects.json:32` and `messages/ar/projects.json:32`: the delete confirmation tells the user something false about their personal data.**
   - The text says "The project, its photos and its timeline are removed." But `deleteProject` only removes the `project_uploads` links. Your own test at `tests/unit/projects/service.test.ts:350` asserts that "The upload file itself survives".
   - Result: the user's photos (often of their home) stay on disk and in `uploads` after the user was told they were deleted. No screen in the app shows them or lets the user delete them any more.
   - Preferred fix: when a project is deleted, also delete each attached upload that no other record uses, meaning the row, the file and the thumbnail. Follow the same checks as `deleteUpload`/`findUploadReferences`, and add a unit test for it.
   - The minimum acceptable fix is wording in both languages that is true.

4. **`src/app/[locale]/(app)/projects/[id]/page.tsx:171`: the document links on the project page lead to a "not found" page.**
   - They use the localised `Link` from `@/i18n/navigation` with `href={document.url}`, which is `/api/uploads/<id>`. With `localePrefix: 'always'`, next-intl turns this into `/en/api/uploads/<id>` (I checked `applyPathnamePrefix` in next-intl). That path is caught by `[locale]/[...rest]`, which calls `notFound()`.
   - Result: every attached PDF or document shown on the project page is a button that leads nowhere, which breaks the brief's "No button on these screens leads nowhere". The browser test uploads only a photo, so it never clicks this link.
   - Fix: use a plain `<a href={document.url} target="_blank" rel="noopener noreferrer">`, as `UploadGrid` already does.

5. **`src/app/[locale]/(app)/explore/[slug]/page.tsx:76`: the subcategory chips always lead to an empty list.**
   - Each chip links to `/projects?category=<subcategory slug>`. But `createProject`/`updateProject` only accept top-level fields (`requireTopCategory`), so no project can ever carry a subcategory slug.
   - Result: every chip opens "No projects match these filters". This is another button that leads nowhere.
   - Fix, either one:
     - show the subcategories as plain labels; or
     - link them to something that really has content.
   - Then remove the now-misleading subcategory handling and comment in `src/app/[locale]/(app)/projects/page.tsx` (around the "A subcategory can arrive through ?category=" block).

## Suggestions

- Home "Upload a photo" (`HomeSearchBar.tsx`) only opens the new-project page with a notice, and the user picks the photo there. The brief reads "with the photo attached". Picking the file on the home page and arriving with it already attached would match the brief more closely.
- `src/app/[locale]/(app)/projects/page.tsx`: a broken or edited `?cursor=` in the URL makes `listProjects` throw `bad_request`, and the page shows the error screen. Ignoring an invalid cursor, or showing page 1, would be friendlier.
- `src/app/[locale]/(app)/explore/[slug]/page.tsx`: opening a subcategory slug directly works, but its "Start a project in this field" button then fails with `unknown_category`. Consider answering 404 for slugs that are not top-level fields.
- `updateProject` reads the status and writes it without a guard. Two status changes sent at the same moment can both pass the table check. Adding `eq(projects.status, row.status)` to the UPDATE condition, and answering `conflict` when no row changes, would close that gap.
- Remove the lint warnings this task added: the unused `ProjectKind` import in `ProjectHeaderActions.tsx:19`, and the `_props` parameters in `SkillsSlot.tsx`/`CommunitySlot.tsx`.
- In the new-project form, a suggestion stays on screen after the description is edited. Consider clearing it when the text changes.

VERDICT: CHANGES REQUIRED
