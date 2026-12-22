# Log book (task 26-moderation)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | db/migrations/0026_moderation.sql | Created | Added post/comment version, hold, moderation reason, review-request and verification fields; rules acceptance and suspension fields; reports deduplication and unique/target indexes; moderation_cases and moderation_notices tables; decision columns, backfill and widened decision kinds. | Store moderation cases, holds, verification and notices, and enforce one report per user and target. |
| 2 | src/db/schema/community.ts | Changed | Added new profile, post, comment, report fields/indexes and moderation reason type links. | Drizzle schema for the migration. |
| 3 | src/db/schema/moderation.ts | Created | Added moderation_cases, moderation_notices and updated moderation_decisions schema plus types. | Keep the moderation schema split into a small focused file. |
| 4 | src/db/schema/index.ts | Changed | Re-exported moderation tables/types and moderation reason data. | Make new tables available from @/db/schema. |
| 5 | src/modules/moderation/types.ts | Created | Added moderation schemas/types, job constants, request/decision schemas, queue shapes and edit types. | Shared pure contracts for moderation modules and tests. |
| 6 | src/modules/moderation/policy.ts | Created | Implemented quick rules (safety, claims, contacts, links, repeated text, banned words) and the pure decision policy/table behavior. | Fixed rules that run before the AI and never let the AI lower a rule hit. |
| 7 | src/modules/moderation/banned-words.ts | Created | Added short English/Arabic whole-word banned-word lists and matcher using the shared safety normalizer. | Detect clear insults without matching tools, animals or normal text. |
| 8 | src/modules/moderation/policy-content.ts | Created | Added zod loader/version/section ids for the community rules content files. | Load the rules page safely in either language. |
| 9 | src/modules/moderation/prompts.ts | Created | Added the moderation system/user prompts, markers, categories and shared safety examples. | Give the AI clear categories, safety comparison and prompt-injection protection. |
| 10 | src/modules/moderation/db.ts | Created | Added DB helpers for suspension, rule acceptance, target text, recent texts per user and project risk. | Share checks and moderation input building across callers. |
| 11 | src/modules/moderation/job-support.ts | Created | Added job payload schema, registration wrapper, case creation and queueing with dedupe key, and target loading. | Idempotent community.moderate job wiring. |
| 12 | src/modules/moderation/job-ai.ts | Created | Added AI moderation call with images, timeout, budget/user context, error handling and result validation. | Run the moderation check outside DB transactions and fail safely to waiting. |
| 13 | src/modules/moderation/job.ts | Created | Added runModerationJob: reload target/version, run quick rules, call AI outside transaction, save case/outcome/decisions/audit, guard target update by version/status. | The background moderation decision path. |
| 14 | src/modules/moderation/register.ts | Created | Registered moderation job and onPostSubmitted/onCommentSubmitted hooks once behind a global flag. | Hooks must fire from route handlers and job runner graphs without import cycles. |
| 15 | src/modules/moderation/service.ts | Created | Exported the moderation service API and shared types/helpers. | One service entry point for community, routes, tests and UI. |
| 16 | src/modules/moderation/decision.ts | Created | Added validated reviewer/admin decisions with conditional case claim, decisions/audit/notices/report resolution, suspension and professional_only guards. | One guarded writer for reviewer decisions and safe concurrent decisions. |
| 17 | src/modules/moderation/decision-targets.ts | Created | Added target loading and applying publish/limit/reject/remove/warn/suspend/dismiss/release outcomes for posts, comments, lessons and fixes. | Apply moderation decisions consistently across all reportable targets. |
| 18 | src/modules/moderation/decision-direct.ts | Created | Added moderatePostDirect for the existing publish buttons through the moderation service, including own-content checks and default reason. | Make task 25 publish buttons use the moderation path with reviewer support. |
| 19 | src/modules/moderation/reports.ts | Created | Added afterReport hold logic for 3 distinct reporters or reviewer/admin unsafe reports, lesson/fix/post/comment holds, case/decision/audit writes and lesson-hold helpers. | Hide reported content safely and open one report case per target/version. |
| 20 | src/modules/moderation/edit.ts | Created | Added author editPost/editComment with version bump, pending reset, verification clearing, strict snapshot text paths, length checks and edit rate limit. | Let authors correct content while rechecking and removing verification on edits. |
| 21 | src/modules/moderation/author.ts | Created | Added rules acceptance, one-time review request, notices listing and seen marking. | Author-side rules and review-request flow. |
| 22 | src/modules/moderation/verify.ts | Created | Added reviewer/admin post verification, unverification, hash storage, decisions, audit and own-content/status guards. | Approve exact indexed project versions and allow removal. |
| 23 | src/modules/moderation/verify-hash.ts | Created | Added canonical verification payload/hash computation and stale-hash validation. | Detect changed content even without the explicit edit path. |
| 24 | src/modules/moderation/queue.ts | Created | Added reviewer queue listing with filters, cursor pagination and default newest waiting 20/page. | Reviewer moderation queue API. |
| 25 | src/modules/moderation/queue-view.ts | Created | Added queue item builder with target, author handle, quick/AI evidence, report counts/reasons/texts without reporter ids, own flag and allowed actions. | Keep queue evidence complete and reporter ids private. |
| 26 | src/modules/moderation/queue-target.ts | Created | Added target view builders for post/comment/lesson/fix queue cards. | Show content as others would see it in the queue. |
| 27 | src/modules/moderation/http.ts | Created | Added API route handlers for rules accept, review request, notice seen, queue listing, decision and verify/unverify. | Route logic guarded by auth/role and testable with deps. |
| 28 | src/modules/moderation/format.ts | Created | Added locale-aware moderation date/number formatters. | Consistent Arabic/English dates and numbers (R54/M18). |
| 29 | src/modules/moderation/components/RulesPrompt.tsx | Created | Added accept/link/cancel rules prompt. | First-share rules acceptance UI. |
| 30 | src/modules/moderation/components/RulesAcceptButton.tsx | Created | Added rules page accept button and refresh. | Rules page acceptance action. |
| 31 | src/modules/moderation/components/AuthorModerationPanel.tsx | Created | Added author status/reason/AI words/how to fix panel, polling while checking, edit and request-review controls. | Author sees moderation status and can correct/request review. |
| 32 | src/modules/moderation/components/PostEditForm.tsx | Created | Added post correction form reusing share fields and sending PATCH. | Correct rejected/limited posts without nested forms. |
| 33 | src/modules/moderation/components/CommentModerationControls.tsx | Created | Added comment status/reason/edit/request-review controls. | Comment author correction flow. |
| 34 | src/modules/moderation/components/NoticesBox.tsx | Created | Added community notices box with dismiss. | Show warnings/suspensions/decisions until dismissed. |
| 35 | src/modules/moderation/components/VerifyPostPanel.tsx | Created | Added four-check verification checklist and remove mark button. | Reviewer verified-solution flow. |
| 36 | src/modules/moderation/components/ModerationQueueClient.tsx | Created | Added queue filters, action/reason form in place, done feedback and load more without reload. | Reviewer queue screen. |
| 37 | src/modules/moderation/components/ModerationQueueParts.tsx | Created | Added target/evidence renderer with AI hints, quick hits, reports and translated AI failure note. | Reviewer sees evidence clearly and safely. |
| 38 | src/modules/community/hooks.ts | Changed | Added onCommentSubmitted hooks, dynamic moderation registration load and error logging. | Call moderation from hooks in every module graph without cycles. |
| 39 | src/modules/community/jobs.ts | Changed | Registered community.moderate job. | Ensure jobs runner knows the moderation job type. |
| 40 | src/modules/community/feed.ts | Changed | Updated visiblePostsWhere for limited/held visibility rules. | Hide held/limited content from others where required. |
| 41 | src/modules/community/post-create.ts | Changed | Added profile/suspension/rules checks and post-submitted hook after insert. | New posts wait for moderation and respect suspension/rules. |
| 42 | src/modules/community/comments.ts | Changed | Added profile/suspension/rules checks, quick-rule status (published vs pending), comment hook and author moderation view. | Hitless comments show at once, hit comments wait; authors see status. |
| 43 | src/modules/community/types.ts | Changed | Added copyright report reason and moderation/author/verified/queue-related view fields. | Shared community view types for moderation and reports. |
| 44 | src/modules/community/http-posts.ts | Changed | Added post/comment PATCH routes, routed publish through moderatePostDirect, and kept feed/comment/video handlers. | Author edit API and moderator publish buttons through service. |
| 45 | src/modules/community/http.ts | Changed | Exported the new PATCH route creators. | Route wiring for community posts/comments PATCH. |
| 46 | src/modules/community/schemas.ts | Changed | Added strict edit post/comment schemas and optional publish reason. | Validate only allowed text paths and length limits. |
| 47 | src/modules/community/service.ts | Changed | Exported moderation services/edit/hook helpers and uploaded video service. | Keep community service as the module boundary. |
| 48 | src/modules/community/user-data.ts | Changed | Deleted community-edit rate-limit key in user-data delete hook. | R37: every new per-user rate-limit key is removed on account delete. |
| 49 | src/modules/community/post-read.ts | Changed | Added author moderation, verified/canVerify/canModerate fields and visibility rules for held/limited content. | Author status/reason and reviewer controls on post detail. |
| 50 | src/modules/community/post-extra.ts | Changed | Filtered profile/home post lists for limited/held visibility. | Keep limited out of home and hidden out of profile/home. |
| 51 | src/modules/community/view-helpers.ts | Changed | Added author moderation status/reason, effective verified trust and stale-hash handling to card views. | Correct status/badges and no reason leakage to others. |
| 52 | src/modules/community/video.ts | Changed | Added suspension check to community video upload. | Refuse video upload while sharing is suspended. |
| 53 | src/modules/community/search-provider.ts | Changed | Excluded limited/held posts, added verified trust and 1.05 vs 0.9 weights. | Search shows only public published posts and boosts verified posts. |
| 54 | src/modules/community/similar-provider.ts | Created | Added verified published visible project-post similar provider with word matching, score formula, product boost, threshold and result fields. | Verified community solutions as their own similar source. |
| 55 | src/modules/community/reports.ts | Changed | Added duplicate report guard (pre-check + onConflictDoNothing returning already_reported). | One report per user and target safely. |
| 56 | src/modules/community/components/ShareForm.tsx | Changed | Added rules prompt and profile prompt as siblings beside the share form, resubmitting after acceptance. | Rules acceptance flow without nested forms. |
| 57 | src/modules/community/components/CommentSection.tsx | Changed | Added comment rules prompt beside form, suspension/rules errors and own moderation updates. | Rules acceptance and moderation UX for comments. |
| 58 | src/modules/community/components/CommentItem.tsx | Changed | Rendered comment moderation controls for own comments/replies. | Authors can correct/request review on comments. |
| 59 | src/modules/community/components/PostCard.tsx | Changed | Added author moderation status/reason, verified badge and limited warning on cards. | Authors see status/reason in lists; readers see warnings/badges. |
| 60 | src/modules/community/components/PostContent.tsx | Changed | Added verified badge/badge help and kept post.notVerified away from verified posts. | Show expert-reviewed badge correctly. |
| 61 | src/modules/community/components/share-form-utils.ts | Changed | Handled moderation suspension/rules error mapping/date formatting. | Show localized suspension end date and rules prompt triggers. |
| 62 | src/modules/records/similar.ts | Changed | Initialized similarProviders with verified community provider and added verified community block to getUserHistoryPrompt. | Give verified community solutions to similar screen and guide prompts. |
| 63 | src/modules/records/prompts.ts | Changed | Added verified community prompt header and formatter. | One labeled community-experience block, never manufacturer information. |
| 64 | src/modules/records/types.ts | Changed | Added providerKey/verifiedCommunity source type fields. | Own source kind for verified community results. |
| 65 | src/modules/records/service.ts | Changed | Added verifiedCommunity source grouping in record summaries. | Keep the community source kind in records output. |
| 66 | src/modules/records/export.ts | Changed | Exported verifiedCommunity source group label/list. | Include verified community source kind in exports. |
| 67 | src/modules/records/components/RecordClient.tsx | Changed | Rendered verifiedCommunity source group in record view. | Keep source labels consistent in UI. |
| 68 | src/modules/assistant/context.ts | Changed | Added verifiedCommunity lookup and dedicated assistant context block. | Feed verified community solutions to assistant as their own source kind. |
| 69 | src/modules/academy/service-approval.ts | Changed | Made reportLesson enforce one report per user and target with onConflictDoNothing/409. | Same report rules for lessons. |
| 70 | src/modules/fixes/held.ts | Created | Added held fix summary lookup for the fix page notice. | Show heldNotice.fix on held shared fixes. |
| 71 | src/modules/search/providers/lessons.ts | Changed | Excluded held lesson cases from lesson word/meaning/exact search results. | Held lessons stay out of lessons search. |
| 72 | src/server/ai/scripted.ts | Changed | Added moderation fixture reader matching contains (NFKC/case-insensitive) then moderation.check fallback. | Deterministic moderation AI fixtures for tests and browser flow. |
| 73 | src/modules/projects/components/SimilarPanel.tsx | Changed | Added community post link/testid for verified community matches. | Link verified matches to their post and label community group. |
| 74 | src/app/[locale]/(app)/moderation/page.tsx | Created | Added reviewer/admin-only moderation queue page with 404 for others. | Queue screen entry. |
| 75 | src/app/[locale]/(app)/community/rules/page.tsx | Created | Added bilingual community rules page with acceptance state. | Rules page in both languages. |
| 76 | src/app/[locale]/(app)/community/page.tsx | Changed | Added notices box, rules link and reviewer queue link. | Author notices and reviewer navigation on community page. |
| 77 | src/app/[locale]/(app)/community/[id]/page.tsx | Changed | Added status badge, limited warning, author moderation panel, verify panel and verification display. | Author/reviewer moderation controls and limited warning on post page. |
| 78 | src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx | Changed | Added held lesson notice and hid lesson content from non-reviewers while held. | Held lessons show notice instead of content to learners. |
| 79 | src/app/[locale]/(app)/fixes/[id]/page.tsx | Changed | Added held fix notice when fix is in review status. | Show heldNotice.fix on held fixes. |
| 80 | src/app/api/community/posts/[id]/route.ts | Changed | Added PATCH export for author edits. | Author correction API. |
| 81 | src/app/api/community/comments/[id]/route.ts | Changed | Added PATCH export for comment edits. | Comment correction API. |
| 82 | src/app/api/community/rules/accept/route.ts | Created | Added rules acceptance POST route. | Save rules acceptance from rules prompt/page. |
| 83 | src/app/api/moderation/requests/route.ts | Created | Added author review-request POST route. | One-time human review request API. |
| 84 | src/app/api/moderation/notices/[id]/seen/route.ts | Created | Added notice seen POST route. | Dismiss author notices. |
| 85 | src/app/api/admin/moderation/cases/route.ts | Created | Added reviewer/admin queue GET route. | Queue API. |
| 86 | src/app/api/admin/moderation/cases/[id]/decision/route.ts | Created | Added reviewer/admin decision POST route. | Reviewer decision API. |
| 87 | src/app/api/admin/moderation/posts/[id]/verify/route.ts | Created | Added reviewer/admin verify POST/DELETE routes. | Verified solution API. |
| 88 | src/app/api/reports/route.ts | Changed | Added afterReport after new reports and copyright through report reasons. | Trigger report holds and support copyright reason. |
| 89 | src/app/api/lessons/[id]/report/route.ts | Changed | Added afterReport after lesson report. | Same hold rule for legacy lesson report endpoint. |
| 90 | src/app/api/fixes/[id]/report/route.ts | Changed | Added afterReport after shared fix report. | Same hold rule for shared fix reports. |
| 91 | messages/en/moderation.json | Created | Wrote all moderation UI strings in English, including five keys the code needed beyond the skeleton (author.saveEdit, queue.typeFilterLabel, queue.reasonFilterLabel, queue.loading, queue.commentOn). | New moderation screens and author/reviewer text. |
| 92 | messages/ar/moderation.json | Created | Wrote matching Arabic moderation strings, including the five added keys and Arabic plural branches showing the number. | Bilingual parity and R71/R35 plural forms. |
| 93 | messages/en/community.json | Changed | Added report.reasons.copyright. | New copyright report reason. |
| 94 | messages/ar/community.json | Changed | Added report.reasons.copyright. | New copyright report reason in Arabic. |
| 95 | content/safety/community-policy.en.json | Created | Wrote ten-section plain-language community rules. | Rules page content in English. |
| 96 | content/safety/community-policy.ar.json | Created | Wrote matching Arabic community rules with same ids/point counts. | Rules page content in Arabic. |
| 97 | tests/fixtures/ai/moderation.check.json | Created | Added clean moderation AI fallback fixture. | Scripted AI default result. |
| 98 | tests/fixtures/ai/moderation.cases.json | Created | Added realistic dangerous/wrong-technical case fixtures in English and Arabic. | Scripted moderation matching for browser flow and tests. |
| 99 | tests/unit/moderation/policy.test.ts | Created | Added 50-row EN/AR policy table and corrected-tip safety assertion. | Done-when policy table and safety of corrected e2e text. |
| 100 | tests/unit/moderation/quick-rules.test.ts | Created | Added contact/link/banned-word both-way tests and Arabic digit/mark cases. | Verify quick rules and false positives. |
| 101 | tests/unit/moderation/service.test.ts | Created | Added job/AI failure/professional-only/verification/edit/similar-provider tests. | Verify moderation job, verification and integration. |
| 102 | tests/unit/moderation/reports-and-author.test.ts | Created | Added report holds, race decisions, limits, suspension, rules, review request, notices, lesson/fix hold tests. | Verify holds, decisions and author flow. |
| 103 | tests/unit/moderation/reports-privacy.test.ts | Created | Added 3-reporter hold, visibility per place and reporter-anonymity JSON assertions. | Privacy and hidden-post checks. |
| 104 | tests/unit/moderation/routes.test.ts | Created | Added route tests for rules/request/queue/notice/decision/verify. | API route coverage. |
| 105 | tests/unit/moderation/policy-content.test.ts | Created | Added bilingual policy shape/id/point/no-link/no-adult-wording tests. | Content shape checks. |
| 106 | tests/e2e/moderation.spec.ts | Created | Added full EN/AR moderation journey with seeded accounts and no fixed waits/reloads. | Done-when browser test. |
| 107 | tests/e2e/moderation-seed.ts | Created | Added service-based seeding for moderation browser accounts/posts/project. | Browser test setup without bypassing services. |
| 108 | tests/e2e/community.spec.ts | Changed | Adapted task 25 journey: rules prompt acceptance and post text that waits for a person before admin publish; kept realistic comment measurement. | Section 13 behavior changes only. |
| 109 | tests/unit/community/helpers.ts | Changed | seedProfile now sets current rules acceptance/version. | Existing task 25 fixtures start with accepted rules. |
| 110 | tests/unit/community/routes-privacy.test.ts | Changed | Accepted community rules before creating a post in the route privacy test. | Section 13 rules requirement. |
| 111 | tests/unit/community/account-delete.test.ts | Changed | Accepted rules before creating content and asserted community-edit rate-limit key deletion. | Section 13 rules plus R37 rate-limit cleanup. |
| 112 | tests/unit/community/share-privacy.test.ts | Changed | Updated rules acceptance setup and moderation fields in share/privacy expectations. | Section 13 rules requirement. |
| 113 | tests/unit/accounts/account-lifecycle.test.ts | Changed | Added moderation cases/notices, reports and community-edit rate-limit key to account deletion every-table check. | Account deletion leaves no personal moderation data/rate key (R37). |
| 114 | tests/unit/db/migrations.test.ts | Changed | Added 0026_moderation.sql to expected applied migrations. | Migration coverage. |
| 115 | tests/unit/db/schema.test.ts | Changed | Updated Drizzle table count to include the two new moderation tables. | Schema/migration parity. |
| 116 | tests/unit/senior/25-community/route-access.test.ts | Changed | Used a separate admin account for the publish route where self-publish is forbidden. | Task 25 test adjustment for own-content rule. |
| 117 | tests/unit/senior/25-community/share-privacy.test.ts | Changed | Set accepted community rules in the task 25 privacy setup. | Section 13 rules requirement. |
