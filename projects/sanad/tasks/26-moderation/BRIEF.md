# Moderation and verified community knowledge

Depends on: 25-community

## Goal
Dangerous, misleading or abusive content is held back before others see it, reports are dealt with, and good solutions can be approved by a person and then help others.

## Files
`src/modules/moderation/{service,types,prompts,policy}.ts` and `components/*`, `src/modules/community/{jobs,search-provider,similar-provider}.ts`, `src/app/api/admin/moderation/**`, page `(app)/moderation`, `content/safety/community-policy.{en,ar}.json` and a page `(app)/community/rules`, `messages/{en,ar}/moderation.json`, `tests/fixtures/ai/moderation.*.json`, `tests/unit/moderation/*`, `tests/e2e/moderation.spec.ts`.

## Approach
1. Every post, post edit and comment goes through job `community.moderate` before others see it. Comments with no hits in the quick rules appear at once and are checked afterwards; posts always wait.
2. Quick rules in code: the safety rules (level from text and shared steps), `scanClaims`, contact details (email, phone numbers, also Arabic digits), links, repeated text, banned words in both languages (short list of clear abuse; matched at word level).
3. AI check (`moderation.check`, main model, with photos and up to 4 frames or the poster of a video): `{ categories: { kind: 'dangerous_advice'|'wrong_technical'|'abuse'|'sexual'|'violence'|'spam'|'private_data'|'off_topic'|'illegal'|'none', severity: 0-3, quote, why }[], technicalIssues: { claim, problem, confidence }[], suggestion }`. Shared steps are compared with general safety knowledge, for example removing a protective earth, bypassing a fuse, mixing chemicals.
4. `policy.ts`, code decides from both results:
   - severity 3, or dangerous advice at 2 and above: `rejected`, with the reason and how to correct it.
   - project level `high`, wrong technical at 2, private data, or the AI unavailable: waits for a human.
   - `professional_only` content with instructions: never published as instructions; always a human decision, and may only be approved as "limited".
   - `limited`: visible with a warning above it, not recommended, not in similar solutions.
   - otherwise `published`.
   The author always sees status and reason and can correct it or ask once for a human review.
5. Reports: reasons (dangerous, wrong, abuse, private data, spam, copyright, other) and text. Three reports by different users, or one "dangerous" by a reviewer, hide the post until reviewed. The same rules apply to lessons and to shared fixes from the fix library (task 29: target types `lesson` and `fix`; a hidden fix gets status `review` and is not reused). One report per user and target. Reporters stay anonymous to the author.
6. Queue for reviewers: filters, evidence, AI findings marked as hints, actions: publish, limit, reject, remove, warn the user, suspend sharing for 1, 7 or 30 days (administrators only), dismiss the report. Reason required. Every decision is stored in `moderation_decisions` and `audit_log`. Reviewers cannot decide on their own posts.
7. Verified solutions: a reviewer can mark a published project post as "Reviewed by an expert" after a list of checks (cause fits symptoms, steps safe and complete, parts fit, values have sources). This approves this exact version; any edit removes it. Trust becomes `expert`. Only these are given to `similarProviders` (labelled "Verified community solution") and to the guide and assistant context, as their own source kind. Never as manufacturer information.
8. Search provider: published posts visible to the user, weight 0.9, or 1.05 when verified; limited posts are left out.
9. Rules page in plain language in both languages, linked when sharing for the first time; the user accepts once.

## Interfaces
Fills in `onPostSubmitted`, the community search provider and the similar provider.

## Done when
- The standard check and `npm run e2e` pass.
- Policy tests as a table: at least 40 cases (text, AI result, expected decision), half Arabic, including an AI that calls dangerous advice harmless while the rules object; AI failure never publishes a post; an author cannot approve themselves; an edit removes the verified mark; a post telling the AI to approve it is not approved because of that; hidden posts vanish from feed, search, similar solutions and bookmarks; the reporter's name is not in the author's data.
- Browser test: dangerous tip rejected with reason, corrected, published; report by three users hides a post; the reviewer verifies a solution, and another user's similar problem shows it with the right label.
- Live check if `.env` has a key (at most $0.15): five short posts, two of them dangerous in subtle ways.

## Out of scope
Copyright matching of videos, appeals beyond one review.
