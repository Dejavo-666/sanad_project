# Database: all tables, migrations and categories

Depends on: 01-foundation

## Goal
Every table in the plan exists, through one connection function that works with the built-in PGlite database and with an ordinary PostgreSQL server.

## Files
`db/migrations/0001_extensions.sql`, `0002_core.sql`, `0003_projects.sql`, `0004_documents.sql`, `0005_learning.sql`, `0006_community.sql`; `src/db/{client,migrate,seed,lock,text}.ts`, `src/db/schema/*.ts` (one per area plus `index.ts`), `content/categories.json`, `content/manufacturer-domains.json`, `scripts/{migrate,make-admin}.ts`, `tests/unit/db/*.test.ts`; two small corrections in `next.config.ts`, `src/lib/env.ts` and `tests/unit/env.test.ts` (step 12). Do not edit `package.json`; scripts are run with `npx tsx scripts/<name>.ts`.

## Approach
1. Migrations are plain SQL that runs unchanged on PGlite and PostgreSQL 16+. `0001` runs `CREATE EXTENSION IF NOT EXISTS vector`. Follow the plan's table list exactly, snake_case. Every foreign key has an explicit `ON DELETE`: cascade from user and project to their own rows; set null for `reviewer_id`, `verified_by`, `actor_id` and for `posts.project_id`. Status and kind columns are `text` with a `CHECK` listing the plan's values.
2. Better Auth tables keep the names `user`, `session`, `account`, `verification`, with the library's camelCase fields stored as snake_case columns and the drizzle property names in camelCase:
   - user: id, name, email (unique), emailVerified (boolean, default false), image, createdAt, updatedAt
   - session: id, expiresAt, token (unique), createdAt, updatedAt, ipAddress, userAgent, userId
   - account: id, accountId, providerId, userId, accessToken, refreshToken, idToken, accessTokenExpiresAt, refreshTokenExpiresAt, scope, password, createdAt, updatedAt
   - verification: id, identifier, value, expiresAt, createdAt, updatedAt
3. Indexes: every foreign key; `projects(user_id, updated_at desc)`; `messages(conversation_id, created_at)`; `jobs(status, created_at)`; unique `jobs(dedupe_key)` where status is queued or running; `ai_calls(created_at)`; GIN on every `search` column; HNSW `vector_cosine_ops` on every `embedding`; unique `guide_progress(guide_id, step_key)`, `checklist_items(guide_id, kind, item_key)`, `bookmarks(user_id, target_type, target_id)`, `follows(follower_id, followed_id)`, `reactions(post_id, user_id)`, `lesson_progress(user_id, lesson_id)`, `lesson_contents(lesson_id, locale, version)`, `usage_counters(user_id, metric, period)`, `community_profiles(handle)`.
4. `text.ts`: `normalizeSearch(text)`: lower case, remove Arabic diacritics and tatweel, unify أإآ to ا, ى to ي, ة to ه, and Arabic-Indic digits to 0-9. `search` columns are written by the app with `to_tsvector('simple', <normalised text>)`. Export the small SQL helpers `toSearchVector(text)` and `toSearchQuery(text)` (websearch_to_tsquery with 'simple').
5. `client.ts`: `getDb()` keeps one promise on `globalThis` so reloads in development do not open a second database. With `DATABASE_URL`: `pg` Pool and `drizzle-orm/node-postgres`. Without: `new PGlite({ dataDir: <DATA_DIR>/db, extensions: { vector } })`, `vector` from `@electric-sql/pglite-pgvector`, and `drizzle-orm/pglite`. Create the folder first. On first opening, run the migrations, then the seed. `Db` is one type that both drivers satisfy: use drizzle's `PgDatabase` with the schema. If opening fails, clear the stored promise so the next call can retry.
6. `lock.ts` (PGlite only): before opening, create `<DATA_DIR>/db.lock` exclusively, holding the process id. If it exists and that process is alive, throw an error saying that Sanad or one of its tools is already running. If the process is gone, take over. Remove it on normal exit, SIGINT and SIGTERM.
7. `migrate.ts`: table `_migrations(name primary key, sha256, applied_at)`. Apply files in name order, each in its own transaction. If an applied file's hash has changed, stop with a clear error. On PostgreSQL take an advisory lock first. SQL is sent as whole files (PGlite `exec`, pg simple query), never split on semicolons.
8. `seed.ts`: upserts categories, manufacturer domains and the three plans (`free`, `premium`, `business`, with `limits` `{}` for now). Safe to run repeatedly.
9. `content/categories.json`: 16 top categories (automotive, appliances, plumbing, electrical, carpentry, metalwork, construction, agriculture, gardening, solar, electronics, workshop-business, sewing, food, landscaping, home-maintenance) and 4-10 subcategories each; agriculture has at least 15, covering every item in this list: crops, soil, irrigation, water infrastructure, greenhouses, machinery, pumps, water storage, filtration, fertigation, drainage, livestock, poultry, orchards, greenhouse automation, hydroponics, pests and diseases, farm planning, farm economics. Each has slug, lucide icon name, name and one-sentence description in English and Arabic, and sort. Vehicle: engine, transmission, brakes, electrical, cooling, suspension, tyres, maintenance.
10. `content/manufacturer-domains.json`: about 40 official domains you are certain of (for example bosch-home.com, lg.com, samsung.com, toyota.com, grundfos.com, netafim.com). Leave out any you doubt.
11. `createTestDb()`: in-memory PGlite, migrated and seeded, not shared. `make-admin.ts <email> [role]` sets the role in `user_profiles` (creating the row if missing), writes to `audit_log`, and prints a clear message if the email is unknown.
12. Two corrections left over from task 01:
   - `next.config.ts`: add `agentRules: false` and, under `experimental`, `agentUpgrade: false`, so that `next dev` does not write an `AGENTS.md` into the product folder.
   - `src/lib/env.ts`: `APP_URL` must start with `http://` or `https://`: use `z.url({ protocol: /^https?$/ })` and keep the default. Add a unit test that `localhost:3000` is refused with a clear message.

## Interfaces
Provides `getDb`, `Db`, `closeDb`, `createTestDb`, the schema exports (camelCase plural names, for example `projects`, `documentChunks`), `normalizeSearch`, `toSearchVector`, `toSearchQuery`.

## Done when
- The standard check passes, and `next build` creates no `.data` folder.
- Tests prove: migrations run twice without change; a changed migration file is refused; every drizzle table and column exists in the database with matching nullability (compare with `information_schema` by looping over the schema exports); deleting a user removes their projects, documents and guides; a vector nearest-neighbour query returns the right row; Arabic search finds "مضخة" when the text has diacritics; categories have unique slugs, valid parents and both languages; a second process holding the lock gives the clear error; a stale lock is taken over.
- `npm run dev` creates no `AGENTS.md`; `APP_URL=localhost:3000` is refused.
- `npx tsx scripts/migrate.ts` creates the database in a temporary `DATA_DIR` whose path contains a space.

## Out of scope
Feature queries, screens, API routes.
