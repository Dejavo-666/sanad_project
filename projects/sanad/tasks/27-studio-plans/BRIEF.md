# Content studio, plans and administration

Depends on: 26-moderation

## Goal
Administrators grow the knowledge base under control, people with the reviewer role approve it, and the app is ready for paid plans, without taking payments yet.

## Files
`src/modules/studio/{service,types,prompts,jobs}.ts` and `components/*`, `src/modules/plans/{service,types,limits,payments}.ts` and `components/*`, `src/app/api/admin/{content,users,plans,usage}/**`, pages `(app)/admin`, `(app)/admin/content`, `(app)/admin/users`, `(app)/admin/usage`, `(app)/plans`, `content/plans.json`, limit checks in the services named below, `messages/{en,ar}/{studio,plans,admin}.json`, `tests/unit/{studio,plans}/*`, `tests/e2e/admin.spec.ts`.

## Approach
1. Studio creates, as drafts: single lessons (to add to or replace part of the academy written by the lesson tasks; the main model writes one lesson in the format of task 21, and task 21's content checks and, with a key, its critic run on it), tool guides, component explanations, troubleshooting guides and general project guides. Form: kind, category, level, title, objectives, language, optional documents as sources. Job `studio.generate` uses the existing lesson and guide engines; tool, component and troubleshooting guides use the lesson format with fitting prompts. Batches: up to 10 at once, with the expected cost shown before starting, taken from the average in `ai_calls`.
2. Steps of every piece: draft -> automatic checks -> waiting for review -> published or returned. Automatic checks: the same claims, safety, structure and quiz checks, plus an independent critic (`studio.critic`: errors, gaps, unsafe advice, unsupported statements, each with a quote). Published without human approval is possible only for `low` risk and only with the label `general_ai`. `expert` needs a reviewer's list: correct, complete, safe, sources checked, language natural.
3. Also in the content list: academy lessons reported by readers, and shared fixes from the fix library (task 29) with their uses, solved and not-solved counts and reports; actions: edit (new version), hide, approve (`expert`), send back to the queue.
   Versions: each edit is a new version; compare with the previous one (changed blocks side by side); go back to an earlier version. Reports by readers are shown next to the piece. "Outdated after" date (default 12 months) puts it back into the queue.
4. `content/plans.json`: free, premium, business, farm, school. Names and descriptions in both languages and limits: `guides_per_month`, `expert_messages_per_day`, `manual_searches_per_day`, `illustrations_per_month`, `documents_total`, `storage_mb`, `members`. Free keeps everything essential: all lessons, safety information, 3 guides and 20 messages. Safety information, emergency boxes, and already created guides are never limited. No prices are invented: `price: null` is shown as "Price not set".
5. `consume(userId, metric, amount)`: atomic counter for the period in the user's time zone; `limit_reached` carries metric, limit and when it starts again. Put it in: guides, expert and assistant messages (the assistant in `high` projects that are running is not limited), manual search, illustrations, documents, uploads. Lessons are written in advance, so reading them is never limited and there is no lesson-writing limit. A guide made from a shared fix counts as a guide. A failed job gives the amount back. Administrators choose plans for users. The total daily AI budget still applies to all.
6. `payments.ts`: interface `PaymentProvider { createCheckout, handleWebhook, cancel }` and no implementation. The plans page shows limits, own use and, where a payment button would be, "Payment is not set up in this version". No dead button.
7. Groups for business and school plans: an owner invites existing users by email address with a code to copy (no email is sent); members use the group's plan; the owner sees members' names, finished courses and approved tasks, only after each member agrees when joining. Tables `organizations` and `organization_members` in migration `0027_studio_plans.sql`.
8. Administration: users (search, role, plan, suspend sharing, not their private projects or conversations), suppliers and price notes waiting for approval, manufacturer domains (add after checking, with a note), document source confirmation, AI use (cost by day, purpose and model, failures, budget), counts of projects, outcomes and masked values. Simple bars made in SVG with a table below. Every administrator action is in the audit log. The last administrator cannot remove their own role.

Also (the owner's wish, 15 December 2026): on the admin page, a setting for the app-wide default Arabic font, one of the five ids in `src/modules/preferences/fonts.ts` (task 61). It is stored with the other app settings and used when a person has no `sanad_ar_font` cookie.

## Interfaces
Provides `consume`, `getUsage(userId)`, `getEntitlements(userId)`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: 20 requests at once cannot pass a limit of 10; a failed job gives back; the month changes correctly in Asia/Amman; free users keep safety features at the limit; an administrator cannot read a private conversation or project through any admin route; every admin route refuses users and reviewers where not allowed; content above `low` is not published without a human; a new version loses the `expert` label; an organisation owner sees only what members agreed to.
- Browser test: create a lesson, review it, publish it, read it as a user; reach a limit and see a helpful message in Arabic.

## Out of scope
Real payments, invoices, marketplace purchases (supplier links from task 23 are the starting point).
