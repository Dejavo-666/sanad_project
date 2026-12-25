# Report: 28-hardening, round 3 (by the reviewer of round 2)

The reviewer of round 2 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 28-hardening, round 2

## Result in one sentence
Sanad now starts, stops, backs up and restores safely, every page works with large text and has its own title, and the whole browser suite passes in about half the earlier time; every problem found was fixed in this review.

## Checks I ran
All on the fix commit named below, on a cloud Linux machine (4 cores, Intel Xeon 2.10 GHz, 15 GB, Node 24.24.0). Playwright's Chromium was used, because Microsoft Edge is not installed here.

| Check | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | exit code 0 |
| Lint | `npx eslint .` | exit code 0; 0 errors, 17 warnings, all of them already on main |
| Unit tests | `npx vitest run` (time limit 60 s, 4 workers, as in `scripts/wf.sh`) | Test Files 371 passed (371); Tests 3240 passed (3240); 1400 s |
| Build | `npm run build` | exit code 0 |
| Browser tests, phone, tablet and desktop | `npx playwright test` with Chromium, no retries | 200 passed, 61 skipped (18.7m); no failure |
| Packages | `npm audit --omit=dev` | found 0 vulnerabilities |
| Guard | PRECHECK.md, section "Guard", and the locked tests of TESTER-GUARD.md | nothing flagged; all 8 locked test files have the id written there |
| Real first start | copy without libraries, `.env` or data, in a folder named `Sanad test (1) & co`; `node scripts/start.ts` | 80 seconds with `npm ci` and the build; `.env` made with its own secret |
| Real daily use | the same copy: second start, Ctrl+C, doctor, backup, new account, restore, sign in | the second start only opens the browser; after the restore the old account signs in and the later one is gone; the replaced data is kept |
| Real failure cases | damaged backup, "no" at the question, backup while running, port 3000 busy, wrong value in `.env`, refused AI key | each stops with one plain line and changes nothing |

Browser suite, minutes of test time per device set (two files run side by side, so the set takes about half of the sum): phone 13.6, tablet 8.7, desktop 13.8; the whole suite took 18.7 minutes of real time.
Before the fixes the phone set alone took 15.1 minutes with one worker here, and GitHub stopped the suite at 40 minutes during desktop. I expect it to fit in 30 minutes on GitHub, but only GitHub can show that. No page, language, size or accessibility rule was dropped. The 61 skips are tests written for one named size (such as "English desktop"), plus the two kinds named next. Two things that do not depend on the screen size (the security file and the reduced-motion test) now run once, on phone; the sweep of every page for refused content runs on all three sizes, together with axe.

Page speed: 300 projects, 5,000 passages, 200 posts; production build; phone size; five loads each without cache; median; on the machine above, not the owner's computer.

| Page | First byte | Largest element shown | Loaded | Scripts (compressed) |
|---|---|---|---|---|
| Home | 295 ms | 396 ms | 457 ms | 197 KB (limit 250) |
| Project page | 108 ms | 432 ms | 433 ms | 426 KB (no limit set) |

Both are below the limit of 1.5 seconds. They were measured shortly before the final commit; only the page title component and test files changed after that.

Mistakes check: rows M2, M4, M14, M19, M20 and M22 of MISTAKES-CHECK.md were compared with the code and are true. 
Log book: 44 changed source files are in CHANGES.md but not named in LOGBOOK.md (the tester's tests are named in TESTER-GUARD.md instead). I read each change; all are wanted: error names instead of error texts in logs, hourly limits, picture sizes and lazy loading, heading levels, and wrapping at large text. My commit may hold only this file, so they are recorded here (all under `src/`): `components/shell/TopBar.tsx`, `components/ui/empty-state.tsx`, `components/ui/page-header.tsx`, `modules/academy/components/LessonPicture.tsx`, `modules/academy/loader.ts`, `modules/academy/picture-import.ts`, `modules/academy/service-approval.ts`, `modules/assistant/components/AssistantPanel.tsx`, `modules/categories/components/CategoryCard.tsx`, `modules/claims/facts.ts`, `modules/community/components/PostCard.tsx`, `modules/community/components/PostContent.tsx`, `modules/community/components/useSharePreview.ts`, `modules/community/hooks.ts`, `modules/community/http-client.ts`, `modules/community/post-admin.ts`, `modules/community/post-create.ts`, `modules/community/reports.ts`, `modules/community/share-data.ts`, `modules/community/upload-access.ts`, `modules/community/video.ts`, `modules/documents/components/DocumentLink.tsx`, `modules/documents/search.ts`, `modules/guides/components/shopping-list.ts`, `modules/identification/components/IdentificationWorkspace.tsx`, `modules/lesson-editor/components/PictureSlotEditor.tsx`, `modules/moderation/verify-hash.ts`, `modules/projects/components/ProjectCard.tsx`, `modules/projects/components/SimilarPanel.tsx`, `modules/records/components/FinishClient.tsx`, `modules/records/components/RecordClient.tsx`, `modules/records/similar.ts`, `modules/regions/translate-ai.ts`, `modules/search/history.ts`, `modules/skills/components/ReviewEvidence.tsx`, `modules/skills/service-submissions.ts`, `modules/skills/upload-access.ts`, `modules/studio/reports.ts`, `modules/uploads/components/PhotoViewer.tsx`, `modules/uploads/components/UploadGrid.tsx`, `modules/visuals/components/AnnotatedPhoto.tsx`, `modules/visuals/components/Compare.tsx`, `modules/visuals/components/Illustration.tsx`, `server/jobs.ts`.

Judged as asked:
- PNG icons: the committed files were stand-ins. Real ones are now made with `npm run icons` and committed, so the `prebuild` and `pretest` hooks were not needed and are gone; `package.json` gains only the five scripts.
- `overflow-wrap: anywhere` on the whole page let tables and buttons shrink until ordinary words, Arabic ones too, were cut in the middle. It now applies only to text a person typed and to marked places.
- `htmlLimitedBots: /.*/` was a cure for late page titles. Each page now sends its own title, so it is removed.
- The authorization test covers all route files and all 56 pages. Nothing needed was removed as unused.

Not checked: the double-click on `start-sanad.cmd` on Windows, and answers from a real AI key (identification, guides, live help, manual search). Both are known separate steps on the owner's computer.

## Reviewer fixes
1. `src/modules/safety`, `documents/search.ts`, `records`, `search`, `skills`, `projects`, `manual-search`: over the new hourly limits Sanad refused work that needs no AI, even finishing a record or a risk assessment. Now the written safety rules, word search and saving always work and only the AI part is left out. Tests: `tests/unit/ai-over-limit.test.ts`, records, skills.
2. `manual-search/types.ts`: the limit of 30 a day was below the largest plan (40). Now 60.
3. `identification`, `farm`, `visuals`: a request counted against the limit even when no AI key is set. The key is checked first.
4. Every page had the same browser title, so a screen reader said nothing after a move. New `components/ui/document-title.tsx`; every page, also "not found" and errors, names itself.
5. Text at 200%: menu labels were cut off on every phone page, and the lesson editor, content list, people, lesson pictures, profile, sign-in, community and manual links scrolled sideways or hid text. Fixed in the components; checked on every page in both languages.
6. `globals.css`: a fixed 16 px ignored the text size chosen in the browser. Now 100%.
7. `components/ui/textarea.tsx`: a growing text box hid its last lines after turning the phone or enlarging text.
8. `components/ui/dialog.tsx`: long dialogs could not be scrolled with the keyboard.
9. `src/proxy.ts`: every address with a dot missed the page security headers. Only named files are left out now. Test: `tests/unit/start-up.test.ts`.
10. `src/instrumentation.ts`: a missing or short sign-in secret showed only at the first sign-in. It is checked at start.
11. `src/server/log.ts`: useful ids, times and error names were hidden; secrets still always are.
12. `academy/loader.ts`: every start rewrote all lessons. Opening the database fell from 2.9 to about 0.6 seconds, with equal contents. Test: `academy/loader-restart.test.ts`.
13. Step photos and later pictures load only when needed; the first picture stays immediate.
14. `scripts/backup.ts`, `restore.ts`, `doctor.ts` and their library: one rule for the data folder; the copy is compared again after copying; a backup of another kind of database, or too little disk space, is refused; a closed keyboard means "no". Tests: `backup-restore.test.ts`, `script-inputs.test.ts`.
15. `scripts/start.ts`: the app's log lines filled the start window. They go to `logs/server.log`; npm is started so that a folder name with spaces and `&` works (tried here on Linux, not on Windows).
16. `reset-password.ts` and `make-admin.ts` printed a confusing warning in code. Gone.
17. `scripts/performance-data.ts`: refuses a data folder that holds accounts, uses real small photos and says how to sign in.
18. `SearchBoxSuspense.tsx`, an empty leftover, deleted (the unit test that failed on GitHub).
19. Browser tests, two causes of chance failures found in the first full run of this review: the "limit reached" data was only for today, so a run across midnight in Jordan failed; and forms were filled before the page's scripts had started. Both now have a real cure (data for both days, a wait for the form), not a retry.
20. Browser tests: two files side by side with their own ports, one prepared database copied instead of built each time, one sweep instead of two; the PDF test no longer needs the internet.
21. `docs/GUIDE.en.md`, `docs/GUIDE.ar.md`: taken from pull request #24 (only these files). All names in bold were compared with the running app in both languages, or with the screen's code where they need a special state. Added: how to open a command window, quotation marks for folders with spaces, what restore refuses and keeps. A test compares names and commands in both.
22. `docs/SECURITY.md`, `ARCHITECTURE.md`, `GOING-ONLINE.md`, `README.md`: true limits, the audit result, the header rule, where logs are, and that `npm run build` is needed after changing `APP_URL`.

Reviewer fix commit: 7a87f1ba578a1921089d767b5594a8c3004e44fe

## Required changes
None

## Suggestions
- The project page loads 426 KB of scripts; loading its panels only when opened would help slow phones.
- The unit suite takes 27 minutes on this machine; many files build the same database and could copy a prepared one, as the browser tests now do.
- Backups are not encrypted. The guide says so; encryption would be a task of its own.

## New mistakes to avoid
- A limit on AI calls must never stop work that can be done without the AI, above all safety rules and saving.
- Give every page its own browser title, and check it with a test that opens every page.
- Check text at 200% on every page, not on a few chosen ones.
- Do not cure one layout problem with a rule for the whole page; fix the component.

Built in parts: findings app=13, around=9, joining=4, clashes=0
Run usage: model=claude-opus-5-6 tokens_in=~12000000 tokens_out=~150000 paid_by="Claude plan" minutes=198 started="2026-12-24 18:40 UTC"

VERDICT: APPROVED

## Fix commit message

sanad/28-hardening round 2: review fixes

Limits on AI calls no longer refuse work that Sanad can do without the AI,
large text and page titles work on every page, backup and restore refuse
unsafe cases, logs stay out of the start window, the browser tests take
about half the time, and the two user guides are in place and checked on
the running app.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>

