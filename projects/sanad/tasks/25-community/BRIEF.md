# Community: sharing projects and tips

Depends on: 22-skills, 24-global-search

## Goal
Users show finished and running projects, short videos and tips, learn from each other, and decide exactly what others can see. Nothing is public by accident.

## Files
`src/modules/community/{service,types,share,feed,jobs,user-data}.ts` and `components/*`, `src/modules/home/components/slots/CommunitySlot.tsx`, `src/app/api/{community/**,bookmarks,follows,reports}/route.ts`, pages `(app)/community`, `(app)/community/[id]`, `(app)/community/new`, `(app)/u/[handle]`, community line in `nav.ts`, additions to `(app)/saved`, `messages/{en,ar}/community.json`, `tests/unit/community/*`, `tests/e2e/community.spec.ts`.

## Approach
1. Visible only to signed-in users of this installation. A community profile is created when the user first shares, comments or follows: handle (3-20 characters, a-z 0-9 and dash, reserved names refused), display name, short text. The account email and real name are never shown. Visibility: everyone, followers, nobody.
2. Posts: kinds `project`, `video`, `tip`, `progress` (an update to an earlier project post, shown as a timeline from beginning to end). Status starts as `pending`. Until task 26 is in place, nothing becomes `published` by itself: an administrator publishes with a small service function and a button visible to administrators.
3. Sharing a project (`share.ts`): a copy is made, never a live view. The user chooses, all off at first except title and result: description, before photos, after photos, steps, tools and materials, problems and solutions, notes, product name. The preview shows exactly what others will see. Never shared: serial numbers, VINs, location, original files, manuals, conversation, prices unless chosen. Facts appear as "value from the manual, page X of Y" with the number, trust label and document title only; quotes are left out. Before publishing, a reminder to look for faces, number plates, addresses and documents in photos.
4. Photos are copied as new uploads for the post (so removing the project does not break it and access stays simple). Access rule: readable if the post is published and visible to this user. Deleting a post deletes its copies.
5. Videos: up to 60 seconds and 50 MB, MP4 or WebM, with the poster frame; duration is checked on the server by reading the container's header (MP4 `mvhd`, WebM `Duration`); unknown duration is refused. No automatic playing with sound; controls; text description required for accessibility.
6. Feed: newest, following, by category, by kind; paged by cursor; search box uses the community provider (task 26). Post page: content, trust label `community` with "Not verified by Sanad", comments (one level of replies, 1,000 characters), like, bookmark, follow, share link, report, "Start a project like this" (new project with the description filled in, where identification and checks still apply).
7. Profile page: portfolio of published projects, chosen skills (`getPublicSkills`), followers count. Users can block another user: neither sees the other's posts and comments.
8. Limits: 10 posts and 60 comments a day, 200 follows. Links in comments are shown as text. All user text through `RichText`.
9. Notifications inside the app only: a number at the community item for new comments and followers, with a simple list (`community_profiles.seen_at`, computed from existing tables; add the column and the `blocks` table in migration `0025_community.sql`).
10. Deleting the account removes posts, comments, likes and follows. Comments by others under a deleted post go too.

## Interfaces
Provides `publishPost(actor, postId, status)`, `listPublishedPosts`, `getPostForModeration(postId)`, hook list `onPostSubmitted` for task 26.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: a shared post contains none of the fields not chosen (go through the whole stored object for serial number, city, notes, quotes); pending, rejected and removed posts and their photos are unreachable for others, also by direct file address; follower-only and blocked rules hold in feed, post, comments, search and profile; a 61-second video is refused; HTML in a comment is shown as text; deleting a project leaves the post working; deleting the account leaves nothing.
- Browser test in both languages with two users: share, administrator publishes, like, comment, follow, bookmark, report, block.

## Out of scope
Automatic moderation, verified knowledge, private messages, public pages on the internet.
