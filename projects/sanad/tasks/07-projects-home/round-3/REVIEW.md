# Review: 07-projects-home, round 3

## Result in one sentence

All five required changes from the round-2 review are made correctly and the whole task meets the brief. One full browser-test run failed once because of a timing flake in the projects test: the page title is briefly missing while the page refreshes. I fixed that with a 3-line wait in the test, and after the fix every check passed.

## Checks I ran

All commands were run with Node 24.24.0 in `/home/user/rv-07c/.wt/sanad-07-projects-home/projects/sanad/product`, first at commit dccf7bf6ed111dafefe9f727014fe4196f502e84 and then after my fix at 7dc67426c085dc7e5abf7f3d8d80d59afbd197c7.

Chromium was used instead of Microsoft Edge, as instructed. I used a temporary copy of `playwright.config.ts` with `channel: 'msedge'` removed and `launchOptions: { executablePath: '/opt/pw-browsers/chromium' }` added, plus `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and `--trace off`. The copy is deleted and is not in the commit.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed |
| Standard check, before the fix | `npm run check` (typecheck, lint, vitest) | passed: 26 files, 140 tests. Lint: 0 errors, 10 warnings (3 of them from this task) |
| Browser tests, before the fix (includes `npm run build` through the webServer command) | `npx playwright test -c <temp config> --trace off` | **1 failed, 57 passed, 8 skipped.** The failure was the Arabic projects flow at phone size, `projects.spec.ts:238`. axe reported `document-title` (serious): `<html lang="ar">` had no `<title>` |
| Repeat of the projects flow, before the fix | same, `tests/e2e/projects.spec.ts --project=phone --project=desktop --repeat-each=4` | 16 of 16 passed, so the failure is intermittent |
| Cause | temporary probe spec (deleted): change the status 3 times on a project page and record `document.title` | After `router.refresh()`, the streamed `<title>` is empty for about 300 ms. In one probe run it was empty at the exact moment the "Paused" badge showed. This is how Next.js refreshes streamed metadata, not a mistake in this task's page code. The test ran axe in that gap |
| Standard check, after the fix | `npm run check` | passed: 26 files, 140 tests; 0 errors, 10 warnings |
| Browser tests, after the fix (includes the build) | `npx playwright test -c <temp config> --trace off` | **passed: 58 passed, 8 skipped** (the skips are the tablet runs and the phone-only upload runs, all skipped on purpose) |
| Repeat of the projects flow, after the fix | same, `projects.spec.ts --project=phone --project=desktop --repeat-each=5` | 20 of 20 passed |
| Log book against git | round-3 `LOGBOOK.md` against `CHANGES.md` and `git show --stat dccf7bf`; rounds 1 and 2 against the full file list | all 9 files of this round are logged, and all 47 files of the task are logged across the 3 rounds |
| Secrets | read the diff and the new files | none found. The only secret-like value is the existing e2e placeholder `BETTER_AUTH_SECRET` in `playwright.config.ts`, which this task did not change |

## Round-2 required changes: are they done?

1. **The broken test locators.** Done: `projects.spec.ts:147` and `:151-153` now click the visible kind label and find the description box by its textbox role. The flow passes in both languages at phone and desktop size.
2. **The profile link on the home page.** Done: `home/page.tsx:79-83` shows a link to `/profile` labelled with `accounts.home.manageProfile`, as brief item 8 decides. `accounts.spec.ts` is unchanged and passes at phone, tablet and desktop size.
3. **Deleting a project and its photos.** Done, the way brief item 8 decides.
   - `deleteProject` (`service.ts:455-491`) first reads the linked uploads, then deletes the project, then calls `deleteUpload` for each upload. `deleteUpload` checks ownership and `findUploadReferences`, and removes the row, the file and the thumbnail. An upload that is still used elsewhere answers `conflict` and is kept.
   - The confirmation text says exactly this in English and Arabic.
   - The old test that expected the file to survive was changed. It now proves both cases: the project's own photo loses its row and its file, and a photo shared with another project stays.
4. **The document links.** Done: they are plain `<a target="_blank" rel="noopener noreferrer">` links to `/api/uploads/<id>`, as in `UploadGrid`.
5. **The subcategory chips.** Done: they are plain labels, as brief item 8 decides, and the subcategory handling in `projects/page.tsx` was removed.

## Whole task against the brief

- **Service.** All functions are present. Every query is scoped to the user, and another user's project answers 404 for reading, changing and deleting.
  - The status table matches the brief exactly.
  - Search normalises Arabic in SQL with the same character sets as `normalizeSearch`.
  - Paging uses a cursor on `(updated_at, id)`, 20 per page.
  - Attaching someone else's upload answers 404.
  - A suggestion outside the list is discarded. The suggestion uses the lite tier with `purpose: 'project.classify'`.
- **The tests the brief asks for** are all in `tests/unit/projects/*`:
  - 404 for user B, in both the service and the routes
  - forbidden status changes
  - someone else's upload
  - Arabic diacritics
  - paging without repeats or skips
  - a suggestion outside the list
- **Project page.**
  - The slots come in the order the brief gives, and FarmSection shows only for agriculture.
  - Each slot is an async component that returns null and names its task.
  - The "saved" note uses the brief's exact text. Its link shows only when the expert menu item is enabled, which it is not yet.
  - Timeline sentences come from `messages`.
- **Home.**
  - Search bar, "Upload a photo", "Start a project", "Continue" (the 3 latest active, ready or paused projects), popular fields with the user's interests first, recent projects.
  - LessonsSlot is filled. SkillsSlot and CommunitySlot return null.
  - First-time users see the three-step explanation.
- **Explore.** Category cards. A category page with its subcategories, the user's projects in it, "Start a project in this field", and its courses.
- **Links.** Every link I checked goes to a page that exists. The expert link is hidden while the expert menu item is disabled.

## Reviewer fixes

1. **`tests/e2e/projects.spec.ts:103-106`, `expectAccessibleAndNoOverflow`.**
   - What was wrong: after `router.refresh()` the page `<title>` is briefly empty. The axe scan at line 238, which runs right after the "Pause" step, sometimes caught that moment and failed with `document-title`. The full `npm run e2e` failed once because of this.
   - What I changed: added `await expect(page).toHaveTitle(/\S/);` before the axe scan, with a two-line comment. The test now waits for the settled page. It still fails if the title never appears, and it still runs the same axe and overflow checks, so it proves at least as much as before.

Reviewer fix commit: 7dc67426c085dc7e5abf7f3d8d80d59afbd197c7

## Required changes

None.

## Suggestions

- **Home "Upload a photo" (`HomeSearchBar.tsx:53-60`).**
  - The brief says the button opens a new project "with the photo attached". Today it opens the new-project page with a notice, scrolled to the upload area, and the user picks the photo there.
  - The flow works, and the round-2 review and brief item 8 left it as it is. But it is still a literal gap against the brief.
  - Choosing the file on the home page and arriving with it already attached would close the gap.
- **`deleteProject` (`service.ts:469-488`).**
  - The project row is deleted before its uploads. An unexpected error (not `conflict` or `not_found`) while deleting one upload would answer 500 even though the project is already gone, and the uploads after it would stay.
  - Two ways to make this sturdier: log the error and continue with the next upload, or delete the uploads in the same transaction.
- **Thumbnails in the delete test.** The new delete test seeds uploads with `thumbKey: null`, so it does not show that thumbnails are removed. The removal happens inside `deleteUpload`, which task 05 tests. Seeding a `thumbKey` would prove it here as well.
- **Remove the 3 lint warnings this task added:**
  - the unused `ProjectKind` import in `ProjectHeaderActions.tsx:19`
  - the `_props` parameters in `SkillsSlot.tsx` and `CommunitySlot.tsx`
- **Earlier suggestions that are still open:**
  - Ignore a broken `?cursor=` on `/projects` instead of showing the error screen.
  - Answer 404 for an explore slug that is not a top-level field.
  - Guard the status UPDATE with the old status, so that two status changes sent at the same moment cannot both pass the table check.
  - Clear the field suggestion when the description is edited.

VERDICT: APPROVED
