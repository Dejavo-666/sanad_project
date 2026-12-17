# Review: 02-database, round 4

## Result in one sentence
The database layer is complete and works: I ran every "Done when" check myself and all passed. The migrations also run unchanged, and concurrently, on a real PostgreSQL 16 server with pgvector. I found no required changes, only a few points for the owner and some suggestions.

## Checks I ran
All commands ran in `.wt/sanad-02-database/projects/sanad/product` with Node v24.24.0 (official Linux tarball, SHA-256 checked, first on PATH). The worker ran no checks in this round (its run limits did not allow it), so every result below is my own.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | OK |
| Standard check | `npm run check` (next typegen + tsc, eslint, vitest) | Pass. Typecheck clean, lint clean, 7 files / 26 tests passed |
| Build creates no `.data` | `npm run build`, then `ls -a` | Build OK. No `.data` folder and no `AGENTS.md` afterwards |
| Dev creates no `AGENTS.md` | `PORT=3124 npm run dev`, then GET `/ar` (200) and GET `/en` and `/api/health` on a second run with `npx next dev -p 3123` | No `AGENTS.md` written |
| Proof that the flags matter | Same dev run in a scratch copy under /tmp with `agentRules`/`agentUpgrade` removed | `AGENTS.md` **was** written there, so the fix in `next.config.ts` is what prevents it |
| `APP_URL=localhost:3000` refused | `APP_URL=localhost:3000 npx tsx scripts/migrate.ts`, plus the unit test in `tests/unit/env.test.ts` | Exit 1: `Invalid environment configuration: APP_URL: Must be a valid URL starting with http:// or https://`. Test passes |
| Migrate with a space in `DATA_DIR` | `DATA_DIR="/tmp/sanad migrate test rQdb" npx tsx scripts/migrate.ts` (run twice) | Exit 0 both times. `db/` created inside the spaced folder, `db.lock` removed on exit |
| Real second process holds the lock | A small tsx script holding `getDb()` open, then `scripts/migrate.ts` on the same `DATA_DIR` | `Migration failed: Sanad or one of its tools is already running (PID 1391) using "...". Close the other process before starting again.`, exit 1 |
| Lock released on SIGINT | `kill -INT <holder pid>` | Holder exited and `db.lock` was removed |
| make-admin, unknown email | `npx tsx scripts/make-admin.ts nobody@example.com` | Clear message, exit 1 |
| PostgreSQL 16 path (extra) | Temporary PostgreSQL 16.15 + pgvector 0.6.0 under /tmp, `DATABASE_URL=... npx tsx scripts/migrate.ts` run twice | Exit 0 both times. 51 tables + `_migrations`, 6 migrations recorded, 107 categories, 49 domains, 3 plans |
| Advisory lock (extra) | Two `scripts/migrate.ts` started at the same time on a fresh PostgreSQL database | Both succeeded. Exactly 6 rows in `_migrations` |
| FK delete rules and indexes (extra) | Script listing `pg_constraint` FKs, their `ON DELETE` and index coverage after migrating PGlite | Every FK has an explicit rule and a leading-column index. GIN on both `search` columns, HNSW `vector_cosine_ops` on both `embedding` columns |
| Lucide icons (extra) | Every `icon` in `categories.json` compared with `node_modules/lucide-react/dist/esm/icons` | All 107 exist |
| Tests prove something (extra) | In a scratch copy: made `documents.publisher` notNull in drizzle; removed diacritic stripping from `normalizeSearch`; changed `posts.project_id` to CASCADE | Schema test, search test and cascade test each failed as they should |
| Secrets | grep of all changed files for keys and passwords | None. Only test placeholders |
| Log book vs git | `LOGBOOK.md` rows compared with the 31 files in `CHANGES.md` | All 31 files logged. `package.json` untouched. Only files allowed by the brief were changed |

## Required changes
None.

## Suggestions
1. **Owner decision: `ai_calls` uses SET NULL, not CASCADE** (`db/migrations/0002_core.sql:142`, `db/migrations/0003_projects.sql:31-33`). The brief says to cascade from user and project to their own rows, and it lists the SET NULL exceptions; `ai_calls` is not among them. The worker reports this deviation openly. The reason given is sound: task 06's budget is the sum of `ai_calls.cost_micros` since midnight, so a cascade would let someone reset today's spend by deleting an account. I am not blocking on it. The owner should confirm the choice, or ask for CASCADE if account deletion must remove these rows too.
2. **Plan says every table has `id text primary key`.** `categories` (slug, `0002_core.sql:83`), `manufacturer_domains` (domain, `0004_documents.sql:4`) and `rate_limits` (`(key, window_start)`, `0002_core.sql:167`) use natural keys instead. This fits the plan's `category_slug` foreign keys and task 04's single atomic upsert, and I found no later brief that needs an `id` on these tables. Note it for the owner.
3. `user_profiles.experience` allows `beginner/intermediate/advanced` (`0002_core.sql:72`). Task 04's onboarding words are "new, some, experienced", so task 04 has to map them. A hint in task 04's brief would help.
4. `src/db/client.ts:36,63,123`: the `as unknown as Db` casts are not needed. In a scratch copy I removed them and added a probe file that assigns both `NodePgDatabase<typeof schema>` and `PgliteDatabase<typeof schema>` to `Db`. `tsc` passed. Without the casts, the compiler actually proves that both drivers fit the shared type.
5. `src/db/lock.ts:128`: if a stale lock's PID has been reused by an unrelated program (common on Windows after a restart), the user gets "already running" and is stuck. The message could name the `db.lock` file and say it can be deleted when no Sanad window or tool is open.
6. `src/db/lock.ts:40,46`: the SIGINT/SIGTERM handlers call `process.exit` straight away, without closing PGlite and possibly before other shutdown handlers run (for example Next's). PostgreSQL recovers on the next open, so this is safe, but calling `closeDb()` before exiting would be cleaner.
7. The lock test (`tests/unit/db/lock.test.ts:39-81`) simulates the "second process" by writing a sleeping child's PID into `db.lock`. That child never opens the database. It is acceptable, and I confirmed the real two-process behaviour by hand. A test that starts a child running `getDb()` would prove it directly.
8. `createTestDb()` (`src/db/client.ts:117-126`) never closes its in-memory PGlite. This is harmless at today's test count. A `close` handle, or closing in `afterAll`, would avoid build-up as later tasks add many DB tests.

VERDICT: APPROVED
