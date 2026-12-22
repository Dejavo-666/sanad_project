# THE BUILD FAILED ITS CHECKS: YOU FIX IT (the owner's rule, 20 December 2026)
The worker built this task once and does not get a second try. Your tests from the build's run are in your folder; the problems below come from the automatic checks and from your own findings. Fix the product's code so that every real problem is gone.

### What the task is for
Dangerous, misleading or abusive content is held back before others see it, reports are dealt with, and good solutions can be approved by a person and then help others.

### What the build changed (files)
- projects/sanad/product/content/safety/community-policy.ar.json
- projects/sanad/product/content/safety/community-policy.en.json
- projects/sanad/product/db/migrations/0026_moderation.sql
- projects/sanad/product/messages/ar/community.json
- projects/sanad/product/messages/ar/moderation.json
- projects/sanad/product/messages/en/community.json
- projects/sanad/product/messages/en/moderation.json
- projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/community/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/community/rules/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/moderation/page.tsx
- projects/sanad/product/src/app/api/admin/moderation/cases/[id]/decision/route.ts
- projects/sanad/product/src/app/api/admin/moderation/cases/route.ts
- projects/sanad/product/src/app/api/admin/moderation/posts/[id]/verify/route.ts
- projects/sanad/product/src/app/api/community/comments/[id]/route.ts
- projects/sanad/product/src/app/api/community/posts/[id]/route.ts
- projects/sanad/product/src/app/api/community/rules/accept/route.ts
- projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
- projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
- projects/sanad/product/src/app/api/moderation/notices/[id]/seen/route.ts
- projects/sanad/product/src/app/api/moderation/requests/route.ts
- projects/sanad/product/src/app/api/reports/route.ts
- projects/sanad/product/src/components/ui/notice.tsx
- projects/sanad/product/src/db/schema/community.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/moderation.ts
- projects/sanad/product/src/modules/academy/service-approval.ts
- projects/sanad/product/src/modules/assistant/context.ts
- projects/sanad/product/src/modules/community/comments.ts
- projects/sanad/product/src/modules/community/components/CommentItem.tsx
- projects/sanad/product/src/modules/community/components/CommentSection.tsx
- projects/sanad/product/src/modules/community/components/PostCard.tsx
- projects/sanad/product/src/modules/community/components/PostContent.tsx
- projects/sanad/product/src/modules/community/components/ShareForm.tsx
- projects/sanad/product/src/modules/community/components/share-form-utils.ts
- projects/sanad/product/src/modules/community/feed.ts
- projects/sanad/product/src/modules/community/hooks.ts
- projects/sanad/product/src/modules/community/http-posts.ts
- projects/sanad/product/src/modules/community/http.ts
- projects/sanad/product/src/modules/community/jobs.ts
- projects/sanad/product/src/modules/community/post-create.ts
- projects/sanad/product/src/modules/community/post-extra.ts
- projects/sanad/product/src/modules/community/post-read.ts
- projects/sanad/product/src/modules/community/reports.ts
- projects/sanad/product/src/modules/community/schemas.ts
- projects/sanad/product/src/modules/community/search-provider.ts
- projects/sanad/product/src/modules/community/service.ts
- projects/sanad/product/src/modules/community/similar-provider.ts
- projects/sanad/product/src/modules/community/types.ts
- projects/sanad/product/src/modules/community/upload-access.ts
- projects/sanad/product/src/modules/community/user-data.ts
- projects/sanad/product/src/modules/community/video.ts
- projects/sanad/product/src/modules/community/view-helpers.ts
- projects/sanad/product/src/modules/fixes/held.ts
- projects/sanad/product/src/modules/fixes/service.ts
- projects/sanad/product/src/modules/moderation/author.ts
- projects/sanad/product/src/modules/moderation/banned-words.ts
- projects/sanad/product/src/modules/moderation/components/AuthorModerationPanel.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/26-moderation/quick-rules.edge.test.ts > senior moderation quick-rule edges > flags insults even when an invisible mark splits the word (at tests/unit/senior/26-moderation/quick-rules.edge.test.ts:76:71): AssertionError: expected [] to not deeply equal []
F2. test: tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports, queue and decisions > offers only limit, reject and remove for a professional-only post after review is requested (at tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:206:41): AssertionError: expected [ 'publish', 'limit', 'reject', …(5) ] to deeply equal [ 'limit', 'reject', 'remove' ]
F3. test: tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports, queue and decisions > refuses to publish a limited professional-only post again (at tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:454:8): AssertionError: promise resolved "{ …(25) }" instead of rejecting
F4. test: tests/unit/senior/26-moderation/reports-route.edge.test.ts > senior reports API route > answers 404 for a missing or non-active fix report and stores no orphan report (at tests/unit/senior/26-moderation/reports-route.edge.test.ts:160:28): AssertionError: expected 201 to be 404 // Object.is equality
F5. test: tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > uses one digit system across the Arabic queue evidence (at tests/unit/senior/26-moderation/ui.edge.test.ts:139:58): AssertionError: expected false to be true // Object.is equality
F6. test: tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > shows the reason for a removed post to its author (at tests/unit/senior/26-moderation/ui.edge.test.ts:162:18): AssertionError: expected '<section class="flex flex-col gap-4 r…' to contain 'Repeated advertising in comments.'
F7. test: tests/unit/senior/26-moderation/verified-community.test.ts > senior verified community solutions > finds Arabic verified solutions when query and post both use the definite article (at tests/unit/senior/26-moderation/verified-community.test.ts:174:50): AssertionError: expected [] to include 'post:f5a573c0-f6fb-4ff5-b80b-5ad26454…'
F8. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ──────────────────────
F9. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ───────────────────────
F10. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ────────────────────────

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work
1. Follow your rules above. Fix every problem above in the product's code; read only the files a problem points to and what they call.
2. Every place of a problem counts: search the whole product folder for the same code, pattern or text, and fix them all (or the one shared helper).
3. While you fix, test with the quick check (.handoff/QUICK-TESTS.txt, then wf-check). Before you hand back, run the FULL checks once (empty QUICK-TESTS.txt, then wf-check), fix what fails that is not a known failure, and copy the last full run's result lines into FINDINGS.md.
4. In FINDINGS.md, list every problem by its number (F1, T1, ...): fixed or not, and how.
