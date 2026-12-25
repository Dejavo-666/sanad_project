# Going online

This release runs on one computer for one person (or a few people on that computer). Moving Sanad to a public server is a later project. This document lists what must be changed, what is already designed for it, and what is **not ready**.

## Not ready yet

- Only the local file storage driver exists in `src/server/storage.ts`. There is no S3 client in the product yet.
- The database is PGlite in `DATA_DIR/db` by default. `DATABASE_URL` selects PostgreSQL, but the public deployment has not been tested with a real server.
- The job runner runs inside the web process. The AI daily budget uses an in-memory reservation counter, which is not safe across two processes.
- Email is off until you set it up (see "Email" below), and sending through a real service has not been tested yet. Until then, password reset is the command `npx tsx scripts/reset-password.ts <email>` on the computer running Sanad.
- There is no payment provider; an administrator assigns plans. There is no email verification at sign-up and no second factor.
- Backups are local folders and are not encrypted (see below).
- No legal review has happened, there is no public privacy policy or terms, and the public launch gates below are still open.

## PostgreSQL

1. Create a PostgreSQL database and a user that can create tables.
2. Set `DATABASE_URL` in `.env` (and keep it secret; it includes the password). Leave it empty to use the embedded PGlite folder.
3. Run the migrations with `npx tsx scripts/migrate.ts` (or start Sanad; `getDb()` in `src/db/client.ts` runs migrations and seeds on start). `src/db/migrate.ts` takes an advisory lock on PostgreSQL, so two processes cannot migrate at the same time.
4. For local PGlite, the data folder is locked by `acquireDbLock` in `src/db/lock.ts`. PGlite allows one process only; once you run more than one web or worker process, move to PostgreSQL, which uses row locks (`FOR UPDATE SKIP LOCKED` in `src/server/jobs.ts`) instead.
5. Backup: `npm run backup` saves only the files folder when `DATABASE_URL` is set and says clearly that the database needs `pg_dump`. Use `pg_dump` (or your hosting provider's managed backups) on the same schedule and test a restore into a new database. Keep `.env` out of backups and in your secret manager.

## Storage: S3-compatible object storage

`src/server/storage.ts` defines the `Storage` interface and currently implements only `LocalStorage` under `DATA_DIR/files`. To use an S3-compatible service (for example an S3 bucket or a compatible object store), add an implementation in `src/server/storage.ts` (or a new file next to it) and return it from `getStorage()` based on new settings in `.env.example` and `src/lib/env.ts`.

The implementation must provide the same contract as `LocalStorage`:

- `put(key, data, mime)`: store bytes under the key and atomically replace any previous object. The MIME type may be kept as object metadata.
- `get(key)`: return the whole object as a `Buffer`; throw `AppError('not_found', 404)` when it does not exist.
- `delete(key)`: remove the object; deleting a missing object is harmless.
- `exists(key)`: return whether the object exists without downloading it.
- `getRange(key, start, end)`: return the inclusive byte range. Uploads and the PDF viewer use ranges for media and documents, so this must be accurate.
- `size(key)`: return the byte length without downloading the whole object (used by storage quotas and headers).

Also keep these properties:

- Keep the existing key layout (safe `userId/uploadId/fileName` segments built by `buildUploadStorageKey`). Reject path traversal and control characters as `LocalStorage` does.
- Objects are private. Do not make buckets public and do not put signed URLs in logs. Access always goes through the app's authenticated routes.
- Store every object of all users in one private bucket/prefix; the database still keeps `uploads`, `documents` and `storage_key` rows.
- Backups must cover the bucket (versioning/replication or a snapshot). The local `npm run backup` copies `DATA_DIR/files`; it does not copy an S3 bucket, so add a bucket backup step.
- Use a server-side credential from the environment/secret manager, never one in `content/` or the browser. Add its settings to `.env.example` and validate them in `src/lib/env.ts`.

## HTTPS

1. Put a TLS-terminating reverse proxy (or the host's managed HTTPS) in front of Sanad and forward to the local port on `127.0.0.1`.
2. Set `APP_URL` to the public `https://...` address. The auth cookies in `src/server/auth-instance.ts` become secure when `APP_URL` starts with `https://`, and the security headers add HSTS and `upgrade-insecure-requests` only for an https `APP_URL`. The HSTS header is fixed while building: run `npm run build` again after changing `APP_URL`.
3. Camera and microphone access in the browser needs a secure context, so use HTTPS for real users. Keep `APP_URL` exactly equal to the public origin: the same-origin check in `src/server/http.ts` and Better Auth `trustedOrigins` compare against it.
4. Do not expose the Node port directly. Keep the CSP nonce middleware (`src/proxy.ts`) and the headers in `next.config.ts` in place. Remove `RELAX_AUTH_LIMITS` and `ALLOW_TEST_AI` from the production environment; they are test-only settings.
5. Set a strong, unique `BETTER_AUTH_SECRET` in the production environment (never commit it) and rotate sessions if it leaks.
6. Set `CLIENT_IP_HEADER` to the name of the header in which your own proxy or host gives the visitor's address, for example `x-real-ip` or `x-forwarded-for`. The limits on sign-up, sign-in, password resets and certificate checks then count each visitor separately.
   - Leave it empty when nothing in front of the app sets that header: visitors could fake it.
   - If the header holds a list, the last address counts. It must be the visitor's, not that of another proxy of yours: otherwise all visitors share one count again, with the low limit.
   - While it is empty, all visitors together share one, 20 times higher limit, and somebody could use it up for everybody. The log line `rate_limit.address_unknown` says that the app cannot tell its visitors apart: `header_not_set` means the setting is empty, `header_without_address` means the header held no valid address.

## Email

Sanad sends two emails: the link to choose a new password, and the note that a password was changed with such a link. Both are off until you do the steps below. While email is off, the sign-in page shows a note about the script; once it is on, it shows the link "Forgot your password?" instead.

1. Create an account with Resend, or with a service that accepts the same requests (then also set `EMAIL_API_URL`). Prove there that the sender's domain is yours.
2. Set `EMAIL_API_KEY` (keep it secret) and `EMAIL_FROM`, an address on that domain, for example `Sanad <hello@example.com>`.
3. Set `EMAIL_PROVIDER=resend` and restart Sanad.
4. Check that `APP_URL` is the public address, because the link is built from it, and that `CLIENT_IP_HEADER` is set (see "HTTPS").
5. A reset link holds its secret in the page address, after `/reset-password?token=`. Set your proxy or host to leave out of its access log what follows the `?`: whoever reads an unused link there can use it for up to an hour.
6. Reset the password of an account of your own once, from the link on the sign-in page to signing in.

Never set `EMAIL_PROVIDER=file` on a live site: it only writes the emails, with addresses and working links, to `DATA_DIR/mail`. People would be told to check their email and nothing would arrive.

When an email does not arrive, look in the log for `email.send_failed`. Its `reason` is a code: `service_unreachable`, or `service_answered_` with the number of the service's answer (401 or 403: check the key and the sender's domain). The person can ask again. The script `npx tsx scripts/reset-password.ts <email>` works without email; with the built-in database, stop Sanad first.

Not there yet: sign-up does not verify an email address, and there are no other notifications. The sending code is in `src/server/email/`, the reset in `src/modules/accounts/password-reset.ts`, and the auth library is configured in `src/server/auth-instance.ts`. Keep addresses, tokens and links out of the log in anything you add.

## Separate job worker

Jobs are queued in the `jobs` table by `enqueueJob` in `src/server/jobs.ts` and claimed with `UPDATE ... FOR UPDATE SKIP LOCKED` by `claimNextQueuedJob`. That claim is safe with several workers: two processes do not get the same queued job.

What is safe to run in a separate worker process:

- Claiming, running, heartbeating and finishing different jobs from `jobs` (the database functions in `src/server/jobs.ts`).
- Reclaiming stale jobs with `reclaimStaleJobs` when a worker dies; it requeues or fails jobs older than the stale timeout defined in `src/server/jobs.ts`.
- Running the job modules imported by `src/server/jobs-runner.ts` (they register their handlers on import).

What is **not** safe with two processes yet:

- `src/server/ai/budget.ts` keeps the daily reservation counter (`activeReservedMicros`, cached spent amount) in process memory. Two processes can both pass the budget check and overspend the daily limit. Move the reservation to the database (or use PostgreSQL advisory locks/row counters) before running two workers that call AI.
- `getAi()` / `getEnv()` cache values per process; changes to `.env` need a restart.
- `DATA_DIR/files` local storage is on one machine; a worker on another machine cannot see it without shared storage (implement the S3-compatible storage above first).
- PGlite cannot be opened by two processes at once; use PostgreSQL first.
- In-memory registries (job handlers, event listeners) are per process. `enqueueJob` works across processes because the worker polls the database, but direct in-process notifications are not shared.
- Schedule once-only maintenance jobs in one place (or make them idempotent), not independently in every worker.

To run a separate worker, start a process that calls `getEnv()` after loading `.env`, imports the job registration modules in `src/server/jobs-runner.ts`, and calls `createJobRunner().start()` from `src/server/jobs.ts`; make the web process skip starting its own runner with a new setting added to `.env.example` and `src/lib/env.ts`. Add the settings and the startup path to this document and to the security document.

## Backups online

- PostgreSQL: use managed snapshots plus `pg_dump` into a separate storage account/region, and test a restore into a fresh database periodically.
- Object storage: enable versioning or a replication/snapshot policy; keep a copy outside the app's bucket credentials.
- Keep `.env` (secrets) in a secret manager, not in the same backup as private user data.
- Local backups (`npm run backup`, `npm run restore`, `npm run doctor`) hold private data in readable form and are not encrypted. If you copy them off the machine, encrypt them with the host's disk encryption or an encrypted archive; limit who can read the folder.

## Legal and launch checks from the plan

The plan's "No public launch" list is still open. Before a public launch:

1. Hosting: choose and secure the server, domain, TLS and monitoring.
2. Email delivery: set up the sending service (see "Email"), set SPF/DKIM/DMARC, and handle bounces and abuse reports.
3. Privacy terms: publish a privacy notice and terms of use; add a lawful basis for processing, data retention and deletion, and a way to contact the operator. Name the email service in it: it receives people's addresses.
4. Legal review of safety advice: have a qualified person review the safety rules and high-risk academy content before it is public.
5. Legal review of search and manual rules: review the Google Search and manual copyright rules (stored manuals are private working copies; quotes are limited; downloads respect robots.txt; no paywall/login bypass) with a lawyer for the launch country.
6. Payments: none exist in this release; plans are assigned by an administrator. Do not publish the pricing page as an offer until payments and tax handling are reviewed.
7. Age: Sanad is for adults (18+); keep the sign-up confirmation and age terms in the public terms.
8. Regional content: check the licences and source terms for every country pack, supplier list and emergency number before enabling it publicly.
9. Run the full checks (unit, build, browser tests, accessibility, security headers, backups) against the production-like setup.
