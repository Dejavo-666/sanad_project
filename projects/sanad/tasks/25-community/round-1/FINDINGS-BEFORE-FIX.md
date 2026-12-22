# Senior tester findings, 25-community, round 1

## Summary

The core privacy, visibility, media-copy, moderation and interaction rules look solid: 33 of the 45 added tests pass, including the allow-list snapshot privacy checks, follower/blocked file access, copied-photo cleanup, comments, reports, activity and profile DTO privacy. I found 10 problems (12 failing tests): one high (a client-supplied upload duration lets a 61-second video be posted), several medium search, validation and localisation gaps, and two low wording/formatting issues.

## Problems found

| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | `createPost` trusts the stored `durationS` of a video upload. The generic uploads path accepts `durationS` from the client, so a 61-second MP4 can be posted as a video without its container header being re-read. | 61-second MP4 created with `createUpload({ userId, data: makeMp4(61), durationS: 30 })`, a JPEG poster, then `createPost(kind: 'video', videoDescription: 'A short clip showing the mixer valve leaking under the sink.', videoUploadId, posterUploadId)`. | Rejected with `bad_request` / `too_long`, because the brief says video duration is read on the server from the MP4 `mvhd` or WebM `Duration`, never from the client, and over 60.0 s is refused. | `tests/unit/senior/25-community/video.test.ts`: "refuses to post a 61-second video whose stored upload duration was supplied as 30" |
| 2 | low | A valid sub-second video upload succeeds, but the stored duration is rounded to 0, so `createPost` later rejects it as `unknown_length`. | `uploadCommunityVideo` with MP4 duration 0.4 s and a JPEG poster, then `createPost` with the returned `videoUploadId` and `posterUploadId` and a valid 10+ character description. | Upload succeeds and the post becomes `pending`; the brief refuses only unknown, zero, negative, NaN or over 60.0 s durations, and 0.4 s is positive and under 60 s. | `tests/unit/senior/25-community/video.test.ts`: "accepts a positive sub-second clip all the way through upload and posting" |
| 3 | medium | Community search does not use the shared Arabic/digit search normaliser (used by the other search providers), so it misses natural spelling variants and Arabic-Indic/Persian digits in both feed search and global search. | Feed search `q=اصلاح الخلاط` for title `إصلاح الخلاط في المطبخ`; feed search `q=تنظيف فلتر الغساله` for title `تنظِيف فلتر الغسّالة`; global `search(user, 'اصلاح الخلاط', { type: 'community' })`; feed search `q=٢٥` and `q=۲۵` for a post containing `25 N·m`. | Matching community post returned for every query; the edge-case rules require folding alef forms, taa marbuta/haa, harakat/tatweel and Arabic-Indic/Persian digits, and task 24's shared normaliser defines the project standard. | `tests/unit/senior/25-community/feed-search.test.ts`: "normalises Arabic alef forms, taa marbuta and harakat in feed search"; "finds normalised Arabic community posts through the global search service"; "matches Arabic-Indic and Persian digits against Latin digits in feed search" |
| 4 | medium | Community search matches structural JSON keys in `posts.share`, so a post that never shows a word can be found by searching metadata keys. | `searchCommunityPostRows(viewer, 'outcome', 10, { db })` against a post whose title is `Wrap thread tape clockwise on the fitting` and whose share is `{ title: 'Wrap thread tape clockwise on the fitting', outcome: 'solved' }` with no description. | No rows; the brief says word search is on the title, the share snapshot's text and `video_description`, not on serialised JSON field names. | `tests/unit/senior/25-community/feed-search.test.ts`: "does not match structural JSON keys from the stored share snapshot" |
| 5 | medium | Feed search ignores `cursor` and always returns `nextCursor: null`, so search results cannot be paged past the first 20 posts. | 22 published posts titled `Thread tape note 1` … `Thread tape note 22`; `listFeed(viewer, { q: 'thread tape', limit: 20 })`, then a second call with the returned cursor. | First page has 20 items and a non-null `nextCursor`; the cursor page returns the remaining 2 items; the brief requires the feed to be paged by cursor of 20 and the API query takes `q` and `cursor`. | `tests/unit/senior/25-community/feed-search.test.ts`: "returns a next cursor and reads the cursor when searching the feed" |
| 6 | medium | On the administrator pending tab, the search box query is silently ignored and all pending posts are returned. | Pending posts `Leaking kitchen mixer cartridge replacement` and `Garden gate hinge adjustment`; `listFeed(admin, { tab: 'pending', q: 'mixer' })`. | Only the mixer post is returned; the brief lists the pending tab with the feed search box, and the page shows the search controls on that tab. | `tests/unit/senior/25-community/feed-search.test.ts`: "filters the administrator pending tab by the feed search query" |
| 7 | medium | A project post with an unknown `categorySlug` reaches the database foreign key and throws a raw Drizzle query error instead of a handled bad-request error (the API route answers 500). | `createPost(userId, { kind: 'project', projectId: ownedProjectId, title: 'Replaced the leaking kitchen mixer cartridge', audience: 'everyone', categorySlug: 'not-a-real-category' })`. | Rejected with an `AppError` `bad_request` (400); the edge-case list covers IDs that do not exist, and all API routes must use the project's AppError codes, not raw database errors. | `tests/unit/senior/25-community/share-privacy.test.ts`: "rejects a project post that names an unknown category as a bad request" |
| 8 | low | User-written titles, step titles, tool names, problem/solution text and product/item names bypass `RichText` and render as plain React text, so RichText formatting is not applied there. | `PostContent` with title `**Mixer cartridge replacement**`, step title `**Isolate the supply**`, tool name `**Hex key**`, problems `**Hot side drip**` / `**Replace the cartridge**`, product `**Grohe Eurosmart**`. | Each renders with RichText emphasis (`<strong>…</strong>`); brief approach 8 says "All user text through RichText" and the project rule requires user-written text to use plain text or RichText. | `tests/unit/senior/25-community/ui-post-content.test.ts`: "renders user-written titles, steps, tools, problems and item names through RichText" |
| 9 | medium | The public profile page prints the raw English skill-level enum (`advanced`, `beginner`, …) instead of a translated level label, so Arabic profiles show an English value. | Public profile `/u/rana-fixes` with public skill category `plumbing`, level `advanced`, rendered in English and Arabic. | English shows `Advanced`, Arabic shows `متقدّم`; visible text must come from the message files in both languages (M4), using the existing `skills.levels.*` messages. | `tests/unit/senior/25-community/ui-profile-page.test.ts`: "shows the chosen skill level in the page language, not as a raw enum value" |
| 10 | low | When a profile has no public skills, the Skills section shows the posts message "No published posts yet". | Public profile `/u/rana-fixes` with `getPublicSkills` returning `categories: []`, rendered in English. | The `profile-skills` section must not use `community.profile.noPosts`; it needs a skills-specific message or no empty text (M4, M21 wording must fit its section). | `tests/unit/senior/25-community/ui-profile-page.test.ts`: "does not use the no-published-posts message for an empty skills section" |

## Brief items not covered by the code

- `Feed: ... paged by cursor ... GET /api/community/posts?tab=&category=&kind=&q=&cursor=` : when `q` is present, search results are capped at 20 and `cursor` is ignored with `nextCursor: null`.
- `Feed: tabs newest, following, (admins) pending, activity; ... search box` : the search box shown on the administrator pending tab has no effect because `listFeed` returns all pending posts for `tab: 'pending'`.
- `Videos ... duration is checked on the server by reading the container's header ... never from the client` : `createPost` accepts the stored `durationS` from an upload created through the generic uploads path, where the client supplies `durationS`.
- `All user text through RichText` : post title, step titles, tool names/specs, problems/solutions and product name are rendered as plain text.
- `Profile page: ... chosen skills (getPublicSkills)` : skill levels are shown as raw enum values, and the empty skills state uses the no-posts message.

## Report claims that do not hold

- "server-checked short videos" (Summary) and "Video MP4/WebM duration rules" (Step 4) : a 61-second MP4 whose upload row says `durationS: 30` is accepted as a pending video post, so duration can still come from the client through the uploads path.
- "Verified the full feature set against the brief" (Step 4) and "feed filters/cursor, search privacy" : search is not normalised for Arabic/Indic digits, matches JSON keys, ignores `cursor` when `q` is set, and ignores `q` on the pending tab; the profile skill badge and rich-text coverage gaps also remain.
- "Strengthened bidi/error/guideline handling" (Summary) : the Arabic profile page still renders the raw English skill-level enum and the skills empty state shows the posts message; unknown category input still throws a raw database error rather than a handled 400.

## Questions for the supervisor

- For an unknown client-supplied `categorySlug`, should the service answer 400 (as tested), or ignore it and fall back to the project's own category? Either way the current raw foreign-key error/500 is wrong.
- No `community.json` skeleton key exists for an empty skills section. Should the worker add a skills-specific empty message in both languages, or show nothing under the Skills heading?
- A positive sub-second video is currently rounded to `durationS = 0` by `createUpload` and then refused by `createPost`. Should durations stay fractional (e.g. 0.4 s), be clamped to 1 s, or is a sub-second clip to be refused at upload?
- Should the administrator pending tab search use a separate pending query, or should the search box be hidden there? The community provider only searches `published` posts per the builder notes.

## Tests written

- `tests/unit/senior/25-community/helpers.ts`: support file with the temporary test DB/storage fixture and MP4/WebM byte builders (no tests).
- `tests/unit/senior/25-community/share-privacy.test.ts`: 7 tests covering the share allow-list and forbidden tell-tale strings, facts/trust/page handling, preview matching stored snapshot, profile/project/photo-check requirements, unknown category handling, copied-photo access/deletion and progress-child deletion.
- `tests/unit/senior/25-community/profile-social.test.ts`: 7 tests covering handle validation/reserved names, profile creation and update rules, profile DTO privacy, visibility changes, blocks hiding comments both ways, bookmark idempotence/ownership, report target rules and activity counts with blocked actors.
- `tests/unit/senior/25-community/feed-search.test.ts`: 9 tests covering feed filters and cursor paging, tied timestamps, search privacy/video descriptions/whole numbers, search cursor paging, Arabic and digit normalisation in feed and global search, JSON key matching and pending-tab search.
- `tests/unit/senior/25-community/video.test.ts`: 6 tests covering MP4/WebM duration parsing edges, upload validation, client-supplied duration bypass, sub-second videos and video post ownership/description rules.
- `tests/unit/senior/25-community/ui-post-content.test.ts`: 5 tests covering the video player attributes, community trust label/facts, comment HTML/link escaping, RichText description and RichText coverage for other user-authored fields.
- `tests/unit/senior/25-community/ui-profile-page.test.ts`: 3 tests covering localised skill levels, empty-skills message and hidden-profile rendering.
- `tests/unit/senior/25-community/ui-shell-digits.test.ts`: 1 test covering phone and more-sheet activity badge count consistency.
- `tests/unit/senior/25-community/messages-and-nav.test.ts`: 3 tests covering bilingual keys/fixed wording/safety wording, no links/age wording and Arabic plurals, and the community nav item.
- `tests/unit/senior/25-community/route-access.test.ts`: 2 tests covering direct upload file/thumb access for follower-only and blocked posts, and community profile route privacy.
- `tests/unit/senior/25-community/moderation-hooks.test.ts`: 2 tests covering admin-only moderation, published date preservation, hiding moderated posts and `onPostSubmitted` hook failure handling.

## Check results

Final run: `wf-check` run 3 (quick check of the 10 senior test files; product copy started 2026-12-21 16:39:14 UTC):

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: Outside links not checked in a quick check (they are checked in every full run).
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
  Test Files  5 failed | 5 passed (10)
       Tests  12 failed | 33 passed (45)
- lint warnings compared with main: no new warnings

RESULT: FAILED
```

Failing tests and first error lines:

- `feed-search.test.ts` — "returns a next cursor and reads the cursor when searching the feed": AssertionError: expected null not to be null
- `feed-search.test.ts` — "normalises Arabic alef forms, taa marbuta and harakat in feed search": AssertionError: expected [] to include '76c62fab-32b2-4137-add8-895d8d97f744'
- `feed-search.test.ts` — "finds normalised Arabic community posts through the global search service": AssertionError: expected [] to include '09f6f150-ce11-4ef6-8235-169a77487e48'
- `feed-search.test.ts` — "matches Arabic-Indic and Persian digits against Latin digits in feed search": AssertionError: ٢٥: expected [] to include '55ef3569-21e6-48fb-b0e9-906afd2afb33'
- `feed-search.test.ts` — "does not match structural JSON keys from the stored share snapshot": AssertionError: expected [ { …(18) } ] to deeply equal []
- `feed-search.test.ts` — "filters the administrator pending tab by the feed search query": AssertionError: expected [ …(2) ] to deeply equal [ Array(1) ]
- `share-privacy.test.ts` — "rejects a project post that names an unknown category as a bad request": AssertionError: expected Error: Failed query: insert into "posts" … { …(2) } to match object { code: 'bad_request', status: 400 }
- `ui-post-content.test.ts` — "renders user-written titles, steps, tools, problems and item names through RichText": AssertionError: expected '<article class="flex flex-col gap-5" …' to match /<strong[^>]*>Mixer cartridge replacement<\/strong>/
- `ui-profile-page.test.ts` — "shows the chosen skill level in the page language, not as a raw enum value": AssertionError: en: expected '<div class="flex flex-col gap-8" data…' to contain 'Advanced'
- `ui-profile-page.test.ts` — "does not use the no-published-posts message for an empty skills section": AssertionError: expected 'id="profile-skills" aria-labelledby="…' not to contain 'No published posts yet'
- `video.test.ts` — "refuses to post a 61-second video whose stored upload duration was supplied as 30": AssertionError: promise resolved "{ …(26) }" instead of rejecting
- `video.test.ts` — "accepts a positive sub-second clip all the way through upload and posting": AppError: bad_request

Earlier full `wf-check` run 1 ran all checks: its `npm run typecheck` failed only because of two mistakes in the new test files (a wrong import and string values on numeric fact fields), which were fixed before run 3; its `npm run test` step hit the existing 20-minute suite timeout (exit code 124) with no failure summary, and its build failed on those same test type errors. Run 3 passed typecheck, lint, habit checks and lint-warning comparison; no build is run in a quick check.
