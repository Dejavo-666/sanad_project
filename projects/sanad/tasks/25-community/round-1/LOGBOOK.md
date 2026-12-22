# Logbook — task 25-community

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | db/migrations/0025_community.sql | Created | Added profile visibility values/seen_at, posts audience/parent_post_id/share/video_description, comments parent_comment_id, community_post_media, blocks and indexes | Brief section 2 data model |
| 2 | src/db/schema/community.ts | Changed | Updated visibility/post kinds, added audience/parent/share/videoDescription/seenAt, communityPostMedia and blocks tables and indexes | Match migration 0025 types and queries |
| 3 | src/db/schema/index.ts | Changed | Exported blocks, communityPostMedia and new community types | Schema barrel exports for app/tests |
| 4 | src/modules/community/types.ts | Changed | Added community DTO/feed/section/share types, limits, reserved handles, validation helpers | Shared types and constants for community |
| 5 | src/modules/community/service.ts | Changed | Re-exported all community service functions for routes/pages | Shared service entry point |
| 6 | src/modules/community/share.ts | Created | Allow-list snapshot builder excluding secrets/quotes/ids and building facts safely | Brief section 3 copy-by-allow-list |
| 7 | src/modules/community/share-data.ts | Created | Loads project, record, photo roles, confirmed product and verified facts for sharing | Brief section 3 sources |
| 8 | src/modules/community/feed.ts | Created | canView, SQL twin visiblePostsWhere, visibleCommentsWhere, block/follow helpers | Brief section 5 one visibility rule everywhere |
| 9 | src/modules/community/profile.ts | Created | Profile create/update/read, handle/visibility validation, relation and DTO privacy | Brief section 4 profile and privacy |
| 10 | src/modules/community/post-create.ts | Created | Preview and post creation by kind, profile/audience/photo/video checks, daily limit, copied media, hooks | Brief sections 3,4,6,7 |
| 11 | src/modules/community/post-helpers.ts | Created | Choice normalization, title/audience/locale validation, photo copy, video upload validation | Keep post creation logic small and focused |
| 12 | src/modules/community/post-read.ts | Created | Feed, post detail, timeline, comments loading, moderation lookup, cursor paging | Brief sections 5,7,9 |
| 13 | src/modules/community/post-admin.ts | Created | Admin publish/reject/remove and post deletion with media cleanup | Brief sections 2,6 |
| 14 | src/modules/community/post-extra.ts | Created | Profile posts, home slot posts, own project posts, following ids | Brief sections 7,8,9 |
| 15 | src/modules/community/view-helpers.ts | Created | Author/media/count/card/section view builders | Shared view mapping without leaking private fields |
| 16 | src/modules/community/comments.ts | Created | Comment creation/reply limits/char count/visibility/delete rights and list hiding blocked comments | Brief section 7 comments |
| 17 | src/modules/community/reactions.ts | Created | Like/unlike/bookmark helpers with unique-index idempotent writes and saved posts query | Brief sections 5,7 |
| 18 | src/modules/community/follows.ts | Created | Follow/unfollow/block/unblock with cap 200 and follow cleanup in block transaction | Brief section 7 social rules |
| 19 | src/modules/community/reports.ts | Created | Report content for post/comment/profile with visibility/own/block checks | Brief section 7 reports |
| 20 | src/modules/community/social.ts | Created | Re-export follow/block/report/activity service functions | Service grouping |
| 21 | src/modules/community/social-common.ts | Created | Shared social target resolution and options | Avoid duplicate target lookup in social modules |
| 22 | src/modules/community/activity.ts | Created | Activity count/list from comments/replies/follows and seen_at handling | Brief section 8 notifications |
| 23 | src/modules/community/hooks.ts | Created | onPostSubmitted hook list and logged hook runner | Brief interface for task 26 |
| 24 | src/modules/community/jobs.ts | Created | Community jobs placeholder module | Files list in brief |
| 25 | src/modules/community/schemas.ts | Created | Zod request validation for posts/comments/profiles/reports/feeds | Validate all community API bodies/queries |
| 26 | src/modules/community/search-provider.ts | Created | Word search on visible posts with plainto_tsquery bound parameters and search provider adapter | Brief section 9 |
| 27 | src/modules/community/upload-access.ts | Created | Upload access rule for community_post_media of visible posts with logged failures | Brief section 5 direct file access |
| 28 | src/modules/community/user-data.ts | Created | Community account export and deletion of rate-limit keys | Brief section 8 account lifecycle |
| 29 | src/modules/community/video-duration.ts | Created | Pure MP4 mvhd and WebM EBML duration parser/validator | Brief section 6 server duration check |
| 30 | src/modules/community/video.ts | Created | Community video upload validation and storage (poster, type, size, duration) | Brief section 6 videos |
| 31 | src/modules/community/http.ts | Created | Barrel for community route handlers | API route wiring |
| 32 | src/modules/community/http-types.ts | Created | Route dependency types for tests | Testable route factories |
| 33 | src/modules/community/http-posts.ts | Created | Community post/preview/video/comment/react/publish/delete route handlers | Brief API routes |
| 34 | src/modules/community/http-social.ts | Created | Profile/follow/block/bookmark/activity route handlers | Brief API routes |
| 35 | src/modules/community/http-client.ts | Created | Safe JSON response reader with logged parse failure | Shared client fetch error handling |
| 36 | src/modules/community/components/ActivityList.tsx | Created | Activity list UI with translated items | Brief section 8 activity tab |
| 37 | src/modules/community/components/AdminActions.tsx | Created | Admin publish/reject/remove buttons and status notices | Brief section 2 admin publish |
| 38 | src/modules/community/components/CommentSection.tsx | Created | Comment/reply forms, RichText rendering, delete, profile form retry, mapped errors | Brief section 7 comments |
| 39 | src/modules/community/components/CommunityFeedControls.tsx | Created | Feed search box and category/kind filters | Brief section 7 feed controls |
| 40 | src/modules/community/components/PostActions.tsx | Created | Like/bookmark/follow/copy/report/delete/start-similar/progress actions | Brief section 7 post page |
| 41 | src/modules/community/components/PostCard.tsx | Created | Feed card/PostCardList with trust-safe RichText snippet and test ids | Feed/profile/saved/home cards |
| 42 | src/modules/community/components/PostContent.tsx | Created | Section renderer for result/description/photos/steps/tools/problems/notes/product/facts/video with trust badges | Shared preview and post page |
| 43 | src/modules/community/components/ProfileActions.tsx | Created | Follow/unblock/block/edit actions with profile-required flow | Profile page actions |
| 44 | src/modules/community/components/ProfileForm.tsx | Created | Profile create/edit form with handle/display/bio/visibility and message-only labels | Brief section 4 profile form |
| 45 | src/modules/community/components/ReportDialog.tsx | Created | Report reason/details dialog using /api/reports | Brief section 7 report |
| 46 | src/modules/community/components/SavedPostsSection.tsx | Created | Saved posts section for Saved page | Brief section 8 saved page |
| 47 | src/modules/community/components/ShareFields.tsx | Created | Kind/project/title/tip/update/video/field choices/audience/photo reminder/guidelines UI | Brief section 3 sharing form |
| 48 | src/modules/community/components/ShareForm.tsx | Created | Share form state, preview API use, profile gate retry, video upload and submit | Brief section 3 sharing |
| 49 | src/modules/community/components/SharePreview.tsx | Created | Preview wrapper rendering PostContent same as post page | Brief section 3 exact preview |
| 50 | src/modules/community/components/share-form-utils.ts | Created | Share field choices and preview section mapping | Shared share form helpers |
| 51 | src/modules/community/components/useSharePreview.ts | Created | Client hook for /api/community/posts/preview with abort handling/logging | Live exact preview |
| 52 | src/modules/home/components/slots/CommunitySlot.tsx | Changed | Fetches up to 3 visible newest posts and renders home community section | Brief section 8 home slot |
| 53 | src/app/[locale]/(app)/community/page.tsx | Created | Community feed page with tabs/filters/search/cursor/pending/admin/activity | Brief section 7 feed |
| 54 | src/app/[locale]/(app)/community/[id]/page.tsx | Created | Post detail page with timeline, content, admin actions, post actions, comments, pending note | Brief section 7 post page |
| 55 | src/app/[locale]/(app)/community/new/page.tsx | Created | Share page loading projects/photos/earlier posts into ShareForm | Brief section 3 sharing page |
| 56 | src/app/[locale]/(app)/u/[handle]/page.tsx | Created | Public profile page with visibility gate, portfolio, public skills, followers and actions | Brief section 7 profile page |
| 57 | src/app/api/community/activity/route.ts | Created | GET activity list/count and mark seen | Brief API/activity |
| 58 | src/app/api/community/blocks/route.ts | Created | POST/DELETE block routes | Brief section 7 blocks |
| 59 | src/app/api/community/comments/[id]/route.ts | Created | DELETE comment route | Brief section 7 comments |
| 60 | src/app/api/community/posts/route.ts | Created | GET feed / POST create post routes | Brief API posts |
| 61 | src/app/api/community/posts/preview/route.ts | Created | POST share preview route | Brief section 3 preview |
| 62 | src/app/api/community/posts/[id]/route.ts | Created | GET detail / DELETE post routes | Brief API posts |
| 63 | src/app/api/community/posts/[id]/comments/route.ts | Created | GET/POST comments routes | Brief section 7 comments |
| 64 | src/app/api/community/posts/[id]/like/route.ts | Created | POST like route alias | Compatibility with existing like path |
| 65 | src/app/api/community/posts/[id]/publish/route.ts | Created | POST admin publish/reject/remove route | Brief section 2 moderation |
| 66 | src/app/api/community/posts/[id]/react/route.ts | Created | POST react route | Brief section 7 likes |
| 67 | src/app/api/community/profile/route.ts | Created | GET/POST/PATCH own community profile routes | Brief section 4 profile |
| 68 | src/app/api/community/profiles/[handle]/route.ts | Created | GET public profile route | Profile API |
| 69 | src/app/api/community/videos/route.ts | Created | POST multipart video+poster upload route | Brief section 6 videos |
| 70 | src/app/api/bookmarks/route.ts | Changed | Routed GET/POST/DELETE bookmarks through community handlers | Brief files/API bookmarks |
| 71 | src/app/api/follows/route.ts | Changed | POST/DELETE follow route through community handlers | Brief files/API follows |
| 72 | src/app/api/reports/route.ts | Changed | Sent post/comment/profile reports to community reportContent, kept lesson/fix branches | Brief section 7 reports |
| 73 | src/modules/uploads/service.ts | Changed | Added communityPostUploadAccessRule to uploadAccessRules and community reference to findUploadReferences | Brief section 5 upload access/deletion |
| 74 | src/app/[locale]/(app)/layout.tsx | Changed | Computes community activity count for signed-in user and passes to AppShell | Brief section 8 nav badge |
| 75 | src/components/shell/SideNav.tsx | Changed | Shows community activity badge on community nav item | Brief section 8 badge desktop |
| 76 | src/components/shell/BottomNav.tsx | Changed | Shows community activity badge on More button for mobile | Brief section 8 badge phone/tablet |
| 77 | src/components/shell/MoreSheet.tsx | Changed | Shows community activity badge in More sheet community item | Brief section 8 badge |
| 78 | src/components/shell/AppShell.tsx | Changed | Threads communityActivityCount prop to nav components | Badge wiring |
| 79 | src/config/nav.ts | Changed | Set community nav item enabled: true (phonePrimary stays false) | Brief section 8 nav |
| 80 | src/app/[locale]/(app)/saved/page.tsx | Changed | Loads saved posts and renders SavedPostsSection under documents | Brief section 8 saved page |
| 81 | src/components/ui/page-header.tsx | Changed | Added dir="auto" to title/description so cross-language profile/user names render correctly | M4 bidi-safe visible user text |
| 82 | src/modules/search/providers.ts | Changed | Registered communitySearchProvider in search providers | Brief section 9 search integration |
| 83 | src/modules/search/types.ts | Changed | Kept community group/hit/provider keys available to community provider | Brief section 9 search integration |
| 84 | src/modules/search/ranking.ts | Changed | Community search weight for provider results | Brief section 9 search integration |
| 85 | src/modules/search/service.ts | Changed | Includes community in search type/group routing | Brief section 9 search integration |
| 86 | src/modules/accounts/export-registry.ts | Changed | Registered community export/deleteFiles loader | Brief section 8 account export/delete |
| 87 | src/server/jobs-runner.ts | Changed | Imports community jobs module so task job registration loads | Community jobs file wired |
| 88 | messages/en/community.json | Created | English community messages (all CONTENT-BRIEF keys, fixed wordings verbatim) | Brief section 1 text |
| 89 | messages/ar/community.json | Created | Arabic community messages (same keys/placeholders, natural Arabic, plural forms) | Brief section 1 text |
| 90 | tests/unit/community/helpers.ts | Created | Test DB/storage/profile/project/share seeds | Shared community test fixtures |
| 91 | tests/unit/community/share-privacy.test.ts | Created | Allow-list snapshot privacy, stored row secret scan, pending/media copy/delete project/delete post tests | Brief Done-when privacy tests |
| 92 | tests/unit/community/visibility.test.ts | Created | Feed/post/profile/saved/search visibility, followers, nobody, block and interaction rules tests | Brief Done-when visibility tests |
| 93 | tests/unit/community/interactions.test.ts | Created | Comments/replies/limits/likes/follows/activity/block cleanup/report tests | Brief section 7 tests |
| 94 | tests/unit/community/video-duration.test.ts | Created | MP4/WebM duration parser tests (30/60/61/no mvhd/no Duration/unknown segment/truncated) | Brief section 6 tests |
| 95 | tests/unit/community/routes-privacy.test.ts | Created | Route gates, DTO privacy, direct upload file/thumb 404/200 and admin publish route tests | Brief Done-when route/privacy tests |
| 96 | tests/unit/community/account-delete.test.ts | Created | Export and account deletion removes rows/comments/uploads/files/rate-limit keys tests | Brief section 8 tests |
| 97 | tests/unit/community/search.test.ts | Created | Community search provider visibility/follower/block/search integration tests | Brief section 9 tests |
| 98 | tests/e2e/community.spec.ts | Created | Two-language/three-viewport Rana/Omar/Huda share-publish-like-comment-follow-bookmark-report-block journey with axe check | Brief section 10 browser test |
| 99 | tests/unit/db/migrations.test.ts | Changed | Lists 0025_community.sql in expected migration order | Migration coverage |
| 100 | tests/unit/db/schema.test.ts | Changed | Updated Drizzle table count to 63 for new community tables | Schema integrity test |
| 101 | tests/unit/accounts/account-lifecycle.test.ts | Changed | Seeds community profile/post/comment/reaction/bookmark/rate-limit rows in the every-table deletion scan | R37/account cleanup coverage |
| 102 | .handoff/QUICK-TESTS.txt | Created/Changed | Listed affected community/db/account/upload/search tests for quick checks, then emptied it for the final full check | wf-check workflow |
| 103 | .handoff/REPORT.md | Created | Hand-off report: changes, checks result and unfinished/not-run notes | Required hand-off |
| 104 | .handoff/LOGBOOK.md | Created | This logbook | Required hand-off |
| 105 | .handoff/MISTAKES-CHECK.md | Created | Answers every M/R item with proof or reason | Required gate |
| 106 | .handoff/MISTAKES-CHECK.md | Changed | Rewrote the 14 gate-rejected proof rows (M12, M13, M14, M24, M25, M26, M27, R17, R20, R22, R49, R52, R54, R56) with existing product file paths and verified wording | Fix mistakes gate failures |
| 107 | .handoff/REPORT.md | Changed | Added the gate fix round section and updated the review note | Record required hand-off corrections |
| 108 | .handoff/LOGBOOK.md | Changed | Added rows for the gate fix round handoff updates | Keep logbook current |
