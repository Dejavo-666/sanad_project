# THE BUILD FAILED ITS CHECKS: YOU FIX IT (the owner's rule, 20 December 2026)
The worker built this task once and does not get a second try. Your tests from the build's run are in your folder; the problems below come from the automatic checks and from your own findings. Fix the product's code so that every real problem is gone.

### What the task is for
Users show finished and running projects, short videos and tips, learn from each other, and decide exactly what others can see. Nothing is public by accident.

### What the build changed (files)
- projects/sanad/product/db/migrations/0025_community.sql
- projects/sanad/product/messages/ar/community.json
- projects/sanad/product/messages/en/community.json
- projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/layout.tsx
- projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx
- projects/sanad/product/src/app/api/bookmarks/route.ts
- projects/sanad/product/src/app/api/community/activity/route.ts
- projects/sanad/product/src/app/api/community/blocks/route.ts
- projects/sanad/product/src/app/api/community/comments/[id]/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/comments/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/like/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/publish/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/react/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/route.ts
- projects/sanad/product/src/app/api/community/posts/preview/route.ts
- projects/sanad/product/src/app/api/community/posts/route.ts
- projects/sanad/product/src/app/api/community/profile/route.ts
- projects/sanad/product/src/app/api/community/profiles/[handle]/route.ts
- projects/sanad/product/src/app/api/community/videos/route.ts
- projects/sanad/product/src/app/api/follows/route.ts
- projects/sanad/product/src/app/api/reports/route.ts
- projects/sanad/product/src/components/shell/AppShell.tsx
- projects/sanad/product/src/components/shell/BottomNav.tsx
- projects/sanad/product/src/components/shell/MoreSheet.tsx
- projects/sanad/product/src/components/shell/SideNav.tsx
- projects/sanad/product/src/components/ui/page-header.tsx
- projects/sanad/product/src/config/nav.ts
- projects/sanad/product/src/db/schema/community.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/modules/community/activity.ts
- projects/sanad/product/src/modules/community/comments.ts
- projects/sanad/product/src/modules/community/components/ActivityList.tsx
- projects/sanad/product/src/modules/community/components/AdminActions.tsx
- projects/sanad/product/src/modules/community/components/CommentSection.tsx
- projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx
- projects/sanad/product/src/modules/community/components/PostActions.tsx
- projects/sanad/product/src/modules/community/components/PostCard.tsx
- projects/sanad/product/src/modules/community/components/PostContent.tsx
- projects/sanad/product/src/modules/community/components/ProfileActions.tsx
- projects/sanad/product/src/modules/community/components/ProfileForm.tsx
- projects/sanad/product/src/modules/community/components/ReportDialog.tsx
- projects/sanad/product/src/modules/community/components/SavedPostsSection.tsx
- projects/sanad/product/src/modules/community/components/ShareFields.tsx
- projects/sanad/product/src/modules/community/components/ShareForm.tsx
- projects/sanad/product/src/modules/community/components/SharePreview.tsx
- projects/sanad/product/src/modules/community/components/share-form-utils.ts
- projects/sanad/product/src/modules/community/components/useSharePreview.ts
- projects/sanad/product/src/modules/community/feed.ts
- projects/sanad/product/src/modules/community/follows.ts
- projects/sanad/product/src/modules/community/hooks.ts
- projects/sanad/product/src/modules/community/http-client.ts
- projects/sanad/product/src/modules/community/http-posts.ts
- projects/sanad/product/src/modules/community/http-social.ts
- projects/sanad/product/src/modules/community/http-types.ts
- projects/sanad/product/src/modules/community/http.ts
- projects/sanad/product/src/modules/community/post-admin.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (their failures could not be split into lines; the end of each failed check's output):
- `npm run test`: FAILED (exit code 124). End of its output:

````

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | `createPost` trusts the stored `durationS` of a video upload. The generic uploads path accepts `durationS` from the client, so a 61-second MP4 can be posted as a video without its container header being re-read. | 61-second MP4 created with `createUpload({ userId, data: makeMp4(61), durationS: 30 })`, a JPEG poster, then `createPost(kind: 'video', videoDescription: 'A short clip showing the mixer valve leaking under the sink.', videoUploadId, posterUploadId)`. | Rejected with `bad_request` / `too_long`, because the brief says video duration is read on the server from the MP4 `mvhd` or WebM `Duration`, never from the client, and over 60.0 s is refused. | `tests/unit/senior/25-community/video.test.ts`: "refuses to post a 61-second video whose stored upload duration was supplied as 30" |
T2. | low | A valid sub-second video upload succeeds, but the stored duration is rounded to 0, so `createPost` later rejects it as `unknown_length`. | `uploadCommunityVideo` with MP4 duration 0.4 s and a JPEG poster, then `createPost` with the returned `videoUploadId` and `posterUploadId` and a valid 10+ character description. | Upload succeeds and the post becomes `pending`; the brief refuses only unknown, zero, negative, NaN or over 60.0 s durations, and 0.4 s is positive and under 60 s. | `tests/unit/senior/25-community/video.test.ts`: "accepts a positive sub-second clip all the way through upload and posting" |
T3. | medium | Community search does not use the shared Arabic/digit search normaliser (used by the other search providers), so it misses natural spelling variants and Arabic-Indic/Persian digits in both feed search and global search. | Feed search `q=اصلاح الخلاط` for title `إصلاح الخلاط في المطبخ`; feed search `q=تنظيف فلتر الغساله` for title `تنظِيف فلتر الغسّالة`; global `search(user, 'اصلاح الخلاط', { type: 'community' })`; feed search `q=٢٥` and `q=۲۵` for a post containing `25 N·m`. | Matching community post returned for every query; the edge-case rules require folding alef forms, taa marbuta/haa, harakat/tatweel and Arabic-Indic/Persian digits, and task 24's shared normaliser defines the project standard. | `tests/unit/senior/25-community/feed-search.test.ts`: "normalises Arabic alef forms, taa marbuta and harakat in feed search"; "finds normalised Arabic community posts through the global search service"; "matches Arabic-Indic and Persian digits against Latin digits in feed search" |
T4. | medium | Community search matches structural JSON keys in `posts.share`, so a post that never shows a word can be found by searching metadata keys. | `searchCommunityPostRows(viewer, 'outcome', 10, { db })` against a post whose title is `Wrap thread tape clockwise on the fitting` and whose share is `{ title: 'Wrap thread tape clockwise on the fitting', outcome: 'solved' }` with no description. | No rows; the brief says word search is on the title, the share snapshot's text and `video_description`, not on serialised JSON field names. | `tests/unit/senior/25-community/feed-search.test.ts`: "does not match structural JSON keys from the stored share snapshot" |
T5. | medium | Feed search ignores `cursor` and always returns `nextCursor: null`, so search results cannot be paged past the first 20 posts. | 22 published posts titled `Thread tape note 1` … `Thread tape note 22`; `listFeed(viewer, { q: 'thread tape', limit: 20 })`, then a second call with the returned cursor. | First page has 20 items and a non-null `nextCursor`; the cursor page returns the remaining 2 items; the brief requires the feed to be paged by cursor of 20 and the API query takes `q` and `cursor`. | `tests/unit/senior/25-community/feed-search.test.ts`: "returns a next cursor and reads the cursor when searching the feed" |
T6. | medium | On the administrator pending tab, the search box query is silently ignored and all pending posts are returned. | Pending posts `Leaking kitchen mixer cartridge replacement` and `Garden gate hinge adjustment`; `listFeed(admin, { tab: 'pending', q: 'mixer' })`. | Only the mixer post is returned; the brief lists the pending tab with the feed search box, and the page shows the search controls on that tab. | `tests/unit/senior/25-community/feed-search.test.ts`: "filters the administrator pending tab by the feed search query" |
T7. | medium | A project post with an unknown `categorySlug` reaches the database foreign key and throws a raw Drizzle query error instead of a handled bad-request error (the API route answers 500). | `createPost(userId, { kind: 'project', projectId: ownedProjectId, title: 'Replaced the leaking kitchen mixer cartridge', audience: 'everyone', categorySlug: 'not-a-real-category' })`. | Rejected with an `AppError` `bad_request` (400); the edge-case list covers IDs that do not exist, and all API routes must use the project's AppError codes, not raw database errors. | `tests/unit/senior/25-community/share-privacy.test.ts`: "rejects a project post that names an unknown category as a bad request" |
T8. | low | User-written titles, step titles, tool names, problem/solution text and product/item names bypass `RichText` and render as plain React text, so RichText formatting is not applied there. | `PostContent` with title `**Mixer cartridge replacement**`, step title `**Isolate the supply**`, tool name `**Hex key**`, problems `**Hot side drip**` / `**Replace the cartridge**`, product `**Grohe Eurosmart**`. | Each renders with RichText emphasis (`<strong>…</strong>`); brief approach 8 says "All user text through RichText" and the project rule requires user-written text to use plain text or RichText. | `tests/unit/senior/25-community/ui-post-content.test.ts`: "renders user-written titles, steps, tools, problems and item names through RichText" |
T9. | medium | The public profile page prints the raw English skill-level enum (`advanced`, `beginner`, …) instead of a translated level label, so Arabic profiles show an English value. | Public profile `/u/rana-fixes` with public skill category `plumbing`, level `advanced`, rendered in English and Arabic. | English shows `Advanced`, Arabic shows `متقدّم`; visible text must come from the message files in both languages (M4), using the existing `skills.levels.*` messages. | `tests/unit/senior/25-community/ui-profile-page.test.ts`: "shows the chosen skill level in the page language, not as a raw enum value" |
T10. | low | When a profile has no public skills, the Skills section shows the posts message "No published posts yet". | Public profile `/u/rana-fixes` with `getPublicSkills` returning `categories: []`, rendered in English. | The `profile-skills` section must not use `community.profile.noPosts`; it needs a skills-specific message or no empty text (M4, M21 wording must fit its section). | `tests/unit/senior/25-community/ui-profile-page.test.ts`: "does not use the no-published-posts message for an empty skills section" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work
1. Follow your rules above. Fix every problem above in the product's code; read only the files a problem points to and what they call.
2. Every place of a problem counts: search the whole product folder for the same code, pattern or text, and fix them all (or the one shared helper).
3. While you fix, test with the quick check (.handoff/QUICK-TESTS.txt, then wf-check). Before you hand back, run the FULL checks once (empty QUICK-TESTS.txt, then wf-check), fix what fails that is not a known failure, and copy the last full run's result lines into FINDINGS.md.
4. In FINDINGS.md, list every problem by its number (F1, T1, ...): fixed or not, and how.
