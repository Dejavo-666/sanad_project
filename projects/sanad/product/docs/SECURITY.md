# Security

Sanad runs on one computer for one local owner at a time. It listens only on
`127.0.0.1`; it is not a public internet service. The notes below say what is
protected, how, and what is deliberately not covered in this release.

## Accounts and private data

- Accounts use Better Auth with email and password. Passwords are stored as
  password hashes; the application never writes passwords, reset tokens or
  session cookies to logs.
- A forgotten password can be reset with a link by email once
  `EMAIL_PROVIDER` is set. The link is built from `APP_URL` only, works once and
  for one hour, and a used link, a changed password or the reset script also
  stops the person's other open links. A reset ends all sessions and the person
  gets an email about it. The answer to a request is the same whether or not the
  address has an account. The queued email, which holds the link, is emptied
  after sending or after the last failed try.
- Every data query for a person's own data filters by the signed-in user's id.
  Another user's project, upload, document, conversation, record, notification
  or skill submission answers 404 (not 403), so the response does not confirm
  that the item exists.
- Every API route is wrapped in `apiRoute`, which marks its required access
  level (`public`, `user`, `reviewer` or `admin`). Mutating requests must have
  the same origin as `APP_URL`; cross-site form and script requests are refused.
- Public shared data (a shared fix, a published community post or profile, a
  lesson, a regional pack) is returned through a separate public shape. Private
  fields such as user ids, e-mail addresses and private AI pre-checks are not
  included.
- Reviewer and administrator routes require the corresponding role. A normal
  user receives 403 for a reviewer or administrator route; a reviewer receives
  403 for an administrator route.
- Account deletion removes the person's rows and files, clears hashed
  per-person rate-limit keys, and leaves only anonymous audit rows and AI cost
  rows whose user id is set to null.

## Uploads, documents and static content

- Uploads are limited by size, checked by file signature, stored under a safe
  key derived from the user and upload id, and served through an owner-aware
  access check. Images lose location metadata on upload.
- File responses use `X-Content-Type-Options: nosniff` and a restrictive
  per-file Content-Security-Policy. PDFs allow framing only by the same site
  (`frame-ancestors 'self'`) so the in-app viewer works; all page responses use
  `frame-ancestors 'none'`.
- User and model text is rendered as plain text or through the rich-text
  helper. Never through `dangerouslySetInnerHTML`.
- Manual/PDF ingestion strips active content and stores extracted text only.
  External links are fetched with the project's SSRF-safe fetcher.

## Headers and browser policy

`src/proxy.ts` creates a fresh 16-byte nonce for each page and puts this policy
on the request (so Next.js uses the nonce for its scripts) and on the response:

```
default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic';
style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:;
media-src 'self' blob: data:; font-src 'self'; connect-src 'self';
frame-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none';
base-uri 'none'; form-action 'self'; frame-ancestors 'none'
```

`style-src` uses `'unsafe-inline'` and deliberately does **not** include the
nonce: when a browser sees a nonce in `style-src` it ignores `'unsafe-inline'`,
which would break the inline style attributes used by the interface and the
search suggestion frame. In development only, `'unsafe-eval'` is added to
`script-src` because React needs it there. `upgrade-insecure-requests` and
`Strict-Transport-Security` are added only when `APP_URL` starts with
`https:`, never on local HTTP.

`next.config.ts` adds for every path:

- `Referrer-Policy: strict-origin-when-cross-origin` (the page that a reset link
  opens sets `no-referrer` itself, because its address holds the token)
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy: camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()`
- `Strict-Transport-Security` only when `APP_URL` starts with `https:`.

The search suggestion frame is a sandboxed `srcDoc` with only
`allow-popups allow-popups-to-escape-sandbox`; scripts and same-origin access
are never granted. The proxy sets the page headers on every address except
`/api`, `_next`, the manifest, the `icons` folder and the browser icons, which
are listed by name. An address that merely contains a dot is treated as a page
and gets the same headers.

API JSON responses that may contain personal data set
`Cache-Control: private, no-store` in `apiRoute` unless the route returns its
own response. The account export also sets `X-Content-Type-Options: nosniff`
and a download name. The `/api/health` check is public and contains only
`ok: true` (and the app name added by the launcher), never a session or
private data.

## AI input and output

- All model calls go through `src/server/ai`. Requests are sent with
  `store: false`; the shared system prompt tells the model to treat user text,
  photos, documents and web results as untrusted data.
- Answers are parsed with Zod schemas. Guide and assistant text passes through
  claim checking, safety floors and citation checks before it is shown.
- AI cost is bounded by `AI_DAILY_BUDGET_USD`; calls are recorded with
  purpose, model, token counts, status and cost. Missing keys or exhausted
  budget disable AI features honestly.

## Rate limits and limits per person

- Per-user limits use `rate_limits` (hashed keys, windows no longer than 24
  hours) or `usage_counters` through the plan system. Per-user rate-limit keys
  are deleted by the owning module's user-data delete hook.
- Account sign-up, sign-in, password resets and the public certificate check
  have a limit per visitor address; sign-in and reset emails also have one per
  e-mail address. For password resets that is 3 emails per hour per e-mail
  address, and 30 requests and 30 tries of a link per hour per visitor.
  `RELAX_AUTH_LIMITS` is accepted only in test mode and never changes the
  per-email limit.
- The visitor's address is read only from the header named in
  `CLIENT_IP_HEADER`, the one in which your own proxy or host gives it. If that
  header holds a list, the last address counts. An IPv6 address counts by its
  /64 network, and an IPv4 address written inside IPv6 counts as that IPv4
  address. `rate_limits` holds only a keyed hash of it, never the address.
- While `CLIENT_IP_HEADER` is empty, as on one computer, or the header holds no
  valid address, all visitors together share one count with a 20 times higher
  limit. With an `https://` `APP_URL` the app then writes the log line
  `rate_limit.address_unknown` once, with a reason code and no address.
- Existing limits protect messages, uploads, document/manual search, voice
  transcription and speech, supplier search, guide translation, photo search,
  comments, reports, group invites and joins, skill submissions, and account
  deletion.
- Limits on AI calls for one person. When one of these is reached, a request
  that needs the AI is refused with a clear message: project assistant messages
  (30/hour), identification (30/hour), guide requests and remakes (30/hour),
  visual plans and illustrations (30/hour), farm plans (30/hour) and
  manual-search AI calls (60 per 24 hours, above the largest plan's 40).
- Where the app can do its work without the AI, the person is not refused.
  Over the limit the AI is left out: risk assessments (60/hour, then the
  written safety rules decide without it; they always run, and a higher level
  that the AI gave earlier stays until the AI answers again; a job is assessed
  again when its description, confirmed product or farm design changes, its
  safety boxes are then asked again, and a late answer for an older description
  is not saved), document passages
  (300/hour, then word search), similar records (120/hour, then words), global
  search (120/hour, then no search by meaning), record summaries (90/hour,
  then the record is saved without AI wording), project category suggestions
  (30/hour, then no suggestion) and the skills pre-check (30/hour, then the
  reviewer decides without it).
- Each limit has a per-user key that is removed when the account is deleted.

### Registered job types and their limits

The registry contains these job types. The table is checked by
`tests/unit/job-limits.test.ts`; adding a job type without a row fails that
test.

| Job type | Limit or reason |
|---|---|
| `academy.import-pictures` | Administrator-only; one active import is deduplicated (`academy.import-pictures` dedupe key). |
| `assistant.answer` | Plan counter `expert_messages` (daily), per-user assistant message rate limit of 30 per hour, and AI daily budget. |
| `assistant.check` | Plan counter `expert_messages` (daily), per-user assistant message rate limit of 30 per hour, and AI daily budget. |
| `community.moderate` | Started automatically by the app for a submitted or edited post/comment; deduplicated per target, version and trigger; AI daily budget. |
| `documents.ingest` | Started automatically after a document upload; upload rate limit and document/storage plan limits apply; deduplicated per document. |
| `documents.manual-search` | Plan counter `manual_searches` (daily) plus manual-search rate limit. |
| `documents.manual-search-cleanup` | Started by the app itself to delete expired manual-search results; not user-triggered. |
| `email.send` | Started by the app after a password-reset request or a password reset; rate limit of 3 reset emails per hour per e-mail address and 30 per hour per visitor. |
| `expert.answer` | Plan counter `expert_messages` (daily) plus per-user expert message rate limit; AI daily budget. |
| `farm.plan` | Per-user rate limit of 30 per hour (`farm-plan` key) plus AI daily budget. |
| `fixes.capture` | Started automatically when a guide becomes ready; deduplicated per guide and AI daily budget. |
| `guides.generate` | Plan counter `guides` (monthly) plus per-user rate limit of 30 per hour; refunded when the job fails. |
| `identification.run` | Per-user rate limit of 30 per hour (`identification` key) plus AI daily budget. |
| `records.summarise` | Per-user rate limit of 90 AI calls per hour (`records-summary` key) plus AI daily budget. |
| `regions.cleanup` | Started by the app itself for expired supplier-search cleanup; not user-triggered. |
| `regions.supplier-search` | Per-user supplier-search rate limit of 5 per 24 hours plus AI daily budget. |
| `regions.translate-guide` | Per-user translation rate limit (`translate-guide` key). |
| `search.index-lessons` | Started by the app itself after academy content loads; deduplicated global job. |
| `search.photo` | Per-user photo-search rate limit of 20 per 24 hours plus AI daily budget. |
| `search.photo-cleanup` | Started by the app itself, deduplicated once per user per hour. |
| `skills.precheck` | Skill submission rate limit plus per-user pre-check rate limit of 30 per hour; AI daily budget. |
| `studio.generate` | Reviewer/administrator only; one content piece per request; AI daily budget. |
| `visuals.illustrate` | Illustration plan counter plus per-user visual rate limit of 30 per hour; charged through the job. |
| `visuals.plan` | Per-user visual rate limit of 30 per hour plus AI daily budget. |

## Logs

`src/server/log.ts` writes one JSON line per event. Fields are limited to
identifiers, counts, status/error codes and timings; user text, names,
e-mail addresses, file names, titles, goals, messages, prompts and model
answers are never logged. The formatter redacts sensitive key names, drops
error messages (keeping only the error name), redacts API keys, and replaces
any non-code string value so a mistaken caller cannot leak user text. Tests
run the main flows with unusual marker words and assert none of them appear
in the captured log output.

`npm start` writes the app's log lines to `DATA_DIR/logs/server.log`, so the
window shows only messages meant for the person using it.

## Backups

A backup contains a consistent cold copy of the local database and uploaded
files plus a manifest with sizes and SHA-256 hashes. It holds everything
private in readable form: **it is not encrypted**. Anyone who can read the
backup folder can read its contents. The backup does **not** hold `.env`
(including the AI key). Restoring checks every file, size, hash and migration
name before touching current data and keeps the previous data under a backup
name. It also brings back the passwords and sign-ins of that time, and a reset
link that was open then works again until its hour is over. The launcher and
backup/restore/doctor scripts are described in the user guides.

## Dependency audit

`npm audit --omit=dev` was run at the review on 24 December 2026: **found 0
vulnerabilities** in the packages the app runs with. New problems are published
all the time, so run it again before going online and after every package
change. Write any high or critical result here with whether Sanad uses the
affected part. Do not run `npm audit fix`: it changes versions without a test.

## What is not protected

- **The computer account is the boundary.** Anybody who can use the same
  Windows account (or read the data folder or backups) can read the database,
  uploads and backup files. This release has no disk encryption, no encrypted
  backup and no per-file encryption.
- **No e-mail verification at sign-up** and **no second factor**. Anyone who
  can reach the local app and knows a valid password can sign in.
- **No HTTPS on localhost.** The server is local-only; accessing it from other
  devices on the home network would need HTTPS for camera/microphone and is
  not part of this version.
- **No server-side anti-malware scanner** for uploads. Files are sniffed by
  type and served with restrictive headers, not scanned by a virus engine.
- **No independent security audit or hosting hardening.** This is a local
  copy; see `docs/GOING-ONLINE.md` before moving it online.

## Reporting a problem

If you find a security or privacy problem, tell the project owner privately
through the channel you already use for the project. Please include the
version or commit, the screen or command involved, and the smallest steps to
reproduce it. Do not put secrets, passwords or other people's personal data
in the report. There is no public security e-mail address for this release.
