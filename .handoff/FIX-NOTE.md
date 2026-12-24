# THE BUILD FAILED ITS CHECKS: YOU FIX IT (the owner's rule, 20 December 2026)
The worker built this task once and does not get a second try. Your tests from the build's run are in your folder; the problems below come from the automatic checks and from your own findings. Fix the product's code so that every real problem is gone.

### What the task is for
The whole product is safe, accessible, quick, easy to start by double-click, easy to back up, and documented for a later move online.

### What the build changed (files)
- projects/sanad/product/.gitattributes
- projects/sanad/product/.gitignore
- projects/sanad/product/README.md
- projects/sanad/product/docs/ARCHITECTURE.md
- projects/sanad/product/docs/GOING-ONLINE.md
- projects/sanad/product/docs/GUIDE.ar.md
- projects/sanad/product/docs/GUIDE.en.md
- projects/sanad/product/docs/SECURITY.md
- projects/sanad/product/messages/ar/workspace.json
- projects/sanad/product/messages/en/workspace.json
- projects/sanad/product/next.config.ts
- projects/sanad/product/package.json
- projects/sanad/product/playwright.config.ts
- projects/sanad/product/public/icons/icon-192.png
- projects/sanad/product/public/icons/icon-512.png
- projects/sanad/product/public/icons/icon-maskable-512.png
- projects/sanad/product/public/icons/icon.svg
- projects/sanad/product/scripts/academy/critic.ts
- projects/sanad/product/scripts/academy/import-pictures.ts
- projects/sanad/product/scripts/ai-check.ts
- projects/sanad/product/scripts/backup.ts
- projects/sanad/product/scripts/doctor.ts
- projects/sanad/product/scripts/evaluate-judge.ts
- projects/sanad/product/scripts/evaluate.ts
- projects/sanad/product/scripts/icons.ts
- projects/sanad/product/scripts/lib/backup-format.ts
- projects/sanad/product/scripts/lib/backup.ts
- projects/sanad/product/scripts/lib/doctor-support.ts
- projects/sanad/product/scripts/lib/doctor.ts
- projects/sanad/product/scripts/lib/env.ts
- projects/sanad/product/scripts/lib/fs-utils.ts
- projects/sanad/product/scripts/lib/lock-utils.ts
- projects/sanad/product/scripts/lib/migrations.ts
- projects/sanad/product/scripts/lib/restore.ts
- projects/sanad/product/scripts/lib/script-log.ts
- projects/sanad/product/scripts/lib/start-runtime.ts
- projects/sanad/product/scripts/lib/start-steps.ts
- projects/sanad/product/scripts/make-admin.ts
- projects/sanad/product/scripts/migrate.ts
- projects/sanad/product/scripts/performance-data.ts
- projects/sanad/product/scripts/reset-password.ts
- projects/sanad/product/scripts/restore.ts
- projects/sanad/product/scripts/start.ts
- projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/layout.tsx
- projects/sanad/product/src/app/api/account/export/route.ts
- projects/sanad/product/src/app/api/health/route.ts
- projects/sanad/product/src/app/api/search/photo/route.ts
- projects/sanad/product/src/app/api/search/route.ts
- projects/sanad/product/src/app/apple-icon.png
- projects/sanad/product/src/app/globals.css
- projects/sanad/product/src/app/manifest.ts
- projects/sanad/product/src/components/shell/TopBar.tsx
- projects/sanad/product/src/components/ui/button.tsx
- projects/sanad/product/src/components/ui/dialog.tsx
- projects/sanad/product/src/components/ui/empty-state.tsx
- projects/sanad/product/src/components/ui/page-header.tsx
- projects/sanad/product/src/components/ui/section.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits project category suggestions (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:96:7): AssertionError: project category suggestions call the AI with no rate limit: expected 0 to be greater than 0
F2. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits AI risk assessments (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:130:7): AssertionError: risk assessment calls the safety AI with no rate limit: expected 0 to be greater than 0
F3. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits similar-record searches (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:165:7): AssertionError: similar-record search embeds the query with no rate limit: expected 0 to be greater than 0
F4. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits document passage searches (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:202:7): AssertionError: document passage search embeds the query with no rate limit: expected 0 to be greater than 0
F5. test: tests/unit/senior/28-hardening/ai-rate-limits.test.ts > user-callable AI features consume a per-user rate limit > rate-limits global search meaning embeddings (at tests/unit/senior/28-hardening/ai-rate-limits.test.ts:220:7): AssertionError: global search embeds the query with no rate limit: expected 0 to be greater than 0
F6. test: tests/unit/senior/28-hardening/headers-and-matcher.test.ts > security headers and page CSP > keeps the CSP matcher on every locale catch-all page address (at tests/unit/senior/28-hardening/headers-and-matcher.test.ts:137:9): AssertionError: /en/missing.js must not skip the page CSP middleware: expected false to be true // Object.is equality
F7. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > enforces every exported rate-limit key helper through rateLimit or enforceRateLimit (at tests/unit/senior/28-hardening/leftovers.test.ts:31:7): AssertionError: these exported rate-limit key helpers are never enforced: expected [ 'getManualSearchRateLimitKey' ] to deeply equal []
F8. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > does not claim a manual-search rate limit in the job table when no code enforces it (at tests/unit/senior/28-hardening/leftovers.test.ts:53:7): AssertionError: documents.manual-search is documented with a manual-search rate limit but no code enforces one: expected true to be false // Object.is equality
F9. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src (at tests/unit/senior/28-hardening/leftovers.test.ts:66:65): AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []
F10. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > treats a value that is only a comment after spaces as empty (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:14:57): AssertionError: expected '# generate this before signing in' to be '' // Object.is equality
F11. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > recognizes an empty quoted secret followed by an inline comment (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:21:7): AssertionError: expected false to be true // Object.is equality
F12. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > parses quoted values with a trailing comment and hashes inside quotes (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:31:7): AssertionError: expected '"http://localhost:4123"' to be 'http://localhost:4123' // Object.is equality
F13. test: tests/unit/senior/28-hardening/start-env-parsing.test.ts > start script dotenv parsing and secret writing > fills an empty secret line after a UTF-8 BOM without adding a second line (at tests/unit/senior/28-hardening/start-env-parsing.test.ts:52:50): AssertionError: expected '/ufeffBETTER_AUTH_SECRET=/nAPP_URL=ht…' to be '/ufeffBETTER_AUTH_SECRET=start-genera…' // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | [app] `POST /api/projects/suggest-category` calls the AI (`project.classify`) without consuming any per-user rate limit; `rate_limits` stays at 0 rows. | Authenticated POST with `{"goal":"The kitchen tap drips and the pipe under the sink is wet"}`. | Brief Approach 3 and note 4: every user AI call is rate-limited with `enforceRateLimit`, so the call inserts or increments a per-user rate-limit row. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts`: "rate-limits project category suggestions" |
T2. | high | [app] `POST /api/projects/[id]/risk` calls the safety AI without consuming any per-user rate limit; `rate_limits` stays at 0 rows. | Authenticated POST with `{"text":"The hot kitchen tap drips at the spout base onto the worktop"}` for an owned project. | Brief Approach 3 and note 4: every user AI call is rate-limited with `enforceRateLimit`, so the call inserts or increments a per-user rate-limit row. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts`: "rate-limits AI risk assessments" |
T3. | high | [app] `POST /api/records/similar` embeds the query without consuming any per-user rate limit; `rate_limits` stays at 0 rows. | Authenticated POST with `{"text":"Kitchen mixer tap drips at the spout base","categorySlug":"plumbing"}` with one visible solved record. | Brief Approach 3 and note 4: every user AI call is rate-limited with `enforceRateLimit`, so the call inserts or increments a per-user rate-limit row. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts`: "rate-limits similar-record searches" |
T4. | high | [app] `POST /api/documents/search` embeds the query without consuming any per-user rate limit; `rate_limits` stays at 0 rows. | Authenticated POST with `{"query":"drain pump filter cleaning"}` with one ready owned document. | Brief Approach 3 and note 4: every user AI call is rate-limited with `enforceRateLimit`, so the call inserts or increments a per-user rate-limit row. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts`: "rate-limits document passage searches" |
T5. | high | [app] Global `search()` embeds the query for meaning without consuming any per-user rate limit; `rate_limits` stays at 0 rows. It is called by `/api/search`, the server-rendered search page and the photo job. | `search({ id: userId, locale: 'en' }, 'washing machine drain pump filter', {}, { db, ai, now: 2026-12-20T00:00:00Z })`. | Brief Approach 3 and note 4: every user AI call is rate-limited with `enforceRateLimit`, so the call inserts or increments a per-user rate-limit row. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts`: "rate-limits global search meaning embeddings" |
T6. | medium | [app] The proxy matcher skips any path ending in a static extension, so locale catch-all page addresses such as `/en/missing.js` bypass the middleware and receive no CSP/nonce header. This also contradicts the matcher comment and `SECURITY.md` ("No page address can contain a dot"). | Request path `/en/missing.js`; the test also checks `.json`, `.css`, `.png`, `.pdf`, `.txt` and control paths `/api/health`, `/_next/static/chunk.js`, `/manifest.webmanifest`, `/icons/icon-192.png`. | Brief note 2: a locale catch-all page can contain a dot, so the matcher must keep real static files and `_next` out without skipping such page addresses; no page may be without a CSP. | `tests/unit/senior/28-hardening/headers-and-matcher.test.ts`: "keeps the CSP matcher on every locale catch-all page address" |
T7. | medium | [around the app] A `.env` value that is only an inline comment after spaces is parsed as a non-empty secret (`"# generate this before signing in"`), so `isMissingOrEmptySecret` is false and the launcher does not generate a random secret. | `BETTER_AUTH_SECRET=   # generate this before signing in\nGEMINI_API_KEY=\n` | Brief note 5 item 3: a missing or empty `BETTER_AUTH_SECRET` is replaced with 32 random bytes; a comment is not a value. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts`: "treats a value that is only a comment after spaces as empty" |
T8. | medium | [around the app] An empty quoted secret followed by an inline comment is not recognized as missing/empty. | `BETTER_AUTH_SECRET="" # fill me\n` and `BETTER_AUTH_SECRET='' # fill me\n` | Brief note 5 item 3 and normal dotenv quoting: an empty quoted value with a trailing comment is empty and must be replaced. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts`: "recognizes an empty quoted secret followed by an inline comment" |
T9. | medium | [around the app] Quoted values with trailing comments are returned with quotes (and hashes inside quotes are treated as comments), producing invalid settings. | `APP_URL="http://localhost:4123" # local only\n`, `GEMINI_API_KEY="secret # not a comment" # note\n`, `DATA_DIR='data # folder' # note\n` | Standard dotenv quoting/comment rules and the existing start-steps dotenv contract: strip a comment only outside quotes, preserve `#` inside quotes, and return the unquoted value. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts`: "parses quoted values with a trailing comment and hashes inside quotes" |
T10. | medium | [around the app] `setAuthSecretInEnv` does not match the secret line after a UTF-8 BOM; it leaves the empty first line and appends a second `BETTER_AUTH_SECRET=` line instead of changing only that line. | `\uFEFFBETTER_AUTH_SECRET=\nAPP_URL=http://localhost:3000\n` | Brief note 5 item 3: write the secret into that line only; every other line and byte stays the same. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts`: "fills an empty secret line after a UTF-8 BOM without adding a second line" |
T11. | low | [around the app] `docs/SECURITY.md`'s registered job table claims `documents.manual-search` has a manual-search rate limit, but no code calls `getManualSearchRateLimitKey` through `rateLimit`/`enforceRateLimit`; only a delete hook references it. | Reading the `documents.manual-search` row (`Plan counter manual_searches (daily) plus manual-search rate limit.`) and scanning `src` for enforcement. | Brief note 4 requires a true job-type limits table; note 14 says the old manual-search rate limit is gone, so the row must not claim an unenforced rate limit. | `tests/unit/senior/28-hardening/leftovers.test.ts`: "does not claim a manual-search rate limit in the job table when no code enforces it" |
T12. | low | [joining] Exported `getManualSearchRateLimitKey` in `src/modules/manual-search/service.ts` is leftover unused code: no call enforces it (only `documents/user-data.ts` deletes its key). | Scanning all exported `get*RateLimitKey` helpers in `src` for `rateLimit`/`enforceRateLimit` calls finds only `getManualSearchRateLimitKey`. | Brief note 12 removes unused code, and note 14 explicitly names `getManualSearchRateLimitKey` as the leftover to check; it should be removed (or enforced if intentionally kept). | `tests/unit/senior/28-hardening/leftovers.test.ts`: "enforces every exported rate-limit key helper through rateLimit or enforceRateLimit" |
T13. | low | [joining] The comment-only placeholder module `src/modules/search/components/SearchBoxSuspense.tsx` (`export {};`) remains in `src` and is not imported anywhere. | Scanning `src` for files whose non-comment code is empty or only `export {};` returns `src/modules/search/components/SearchBoxSuspense.tsx`. | Brief note 12 removes unused files; the file's own comment says intentionally unused. | `tests/unit/senior/28-hardening/leftovers.test.ts`: "leaves no placeholder-only source module in src" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work
1. Follow your rules above. Fix every problem above in the product's code; read only the files a problem points to and what they call.
2. Every place of a problem counts: search the whole product folder for the same code, pattern or text, and fix them all (or the one shared helper).
3. While you fix, test with the quick check (.handoff/QUICK-TESTS.txt, then wf-check). Before you hand back, run the FULL checks once (empty QUICK-TESTS.txt, then wf-check), fix what fails that is not a known failure, and copy the last full run's result lines into FINDINGS.md.
4. In FINDINGS.md, list every problem by its number (F1, T1, ...): fixed or not, and how.
