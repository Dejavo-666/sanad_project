# Logbook — task 28-hardening, builder 1

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/proxy.ts | Changed | Nonce + CSP on next-intl request/response; matcher skips static extensions and keeps locale dot pages | Builder note 2; catch-all dot address CSP fix |
| 2 | projects/sanad/product/src/server/security-headers.ts | Created | CSP builder, static security headers, Permissions-Policy and https-only HSTS | Builder note 2 |
| 3 | projects/sanad/product/next.config.ts | Changed | `headers()` applies static security headers to every path | Builder note 2 |
| 4 | projects/sanad/product/src/instrumentation.ts | Changed | Calls `getEnv()` before the jobs runner; one-line error and exit 1; skips build/Vitest | Builder note 3 (start-up settings) |
| 5 | projects/sanad/product/src/server/http.ts | Changed | Marks `apiRoute` handlers with non-enumerable auth symbol; private/no-store default cache | Builder notes 2 and 3 |
| 6 | projects/sanad/product/src/server/log.ts | Changed | Central redaction of sensitive keys, non-code strings, API keys, errors and buffers | Builder note 4 |
| 7 | projects/sanad/product/src/server/rate-limit.ts | Changed | Shared atomic rate-limit key helpers and safe deletion helper used by new limits | Builder note 4 |
| 8 | projects/sanad/product/src/app/api/account/export/route.ts | Changed | `nosniff`, download filename and private/no-store headers | Builder note 2 |
| 9 | projects/sanad/product/src/app/[locale]/layout.tsx | Changed | Passes selected client message namespaces to `NextIntlClientProvider` | Builder note 8 |
| 10 | projects/sanad/product/src/i18n/client-messages.ts | Created | Constant client namespace list and selector | Builder note 8 |
| 11 | projects/sanad/product/src/app/globals.css | Changed | Visible focus ring and reduced-motion media query | Builder note 7 |
| 12 | projects/sanad/product/messages/en/workspace.json | Changed | Added `step.photoAlt` | Builder note 7 (AI/person photo alt text) |
| 13 | projects/sanad/product/messages/ar/workspace.json | Changed | Added `step.photoAlt` in Arabic | Builder note 7 |
| 14 | projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx | Changed | Photo alt uses note or `step.photoAlt`; workspace step picture eager (`loading="eager"`) | Builder notes 7 and 8 |
| 15 | projects/sanad/product/src/modules/search/service.ts | Changed | Explicit page-locale override for search caller/results | Builder note 14 |
| 16 | projects/sanad/product/src/modules/search/photo-job.ts | Changed | Photo-search job uses payload locale for prompts and follow-up search | Builder note 14 |
| 17 | projects/sanad/product/src/modules/search/photo.ts | Changed | Accepts and stores locale in photo-search job payload | Builder note 14 |
| 18 | projects/sanad/product/src/modules/search/types.ts | Changed | Optional locale field on photo-search job payload | Builder note 14 |
| 19 | projects/sanad/product/src/modules/search/suggestions.ts | Changed | Supports explicit page-locale option for suggestions | Builder note 14 |
| 20 | projects/sanad/product/src/app/api/search/route.ts | Changed | Reads explicit query locale or `x-locale` and passes to search/suggestions | Builder note 14 |
| 21 | projects/sanad/product/src/app/api/search/photo/route.ts | Changed | Reads `x-locale` and passes locale to photo-search job | Builder note 14 |
| 22 | projects/sanad/product/src/app/[locale]/(app)/search/page.tsx | Changed | Passes page locale into server-side search | Builder note 14 |
| 23 | projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx | Changed | Sends `x-locale` for "Show all" request | Builder note 14 |
| 24 | projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx | Changed | Sends `x-locale` for photo search and re-search | Builder note 14 |
| 25 | projects/sanad/product/src/modules/search/components/SearchBox.tsx | Changed | Sends `x-locale` for suggestion requests | Builder note 14 |
| 26 | projects/sanad/product/src/modules/assistant/service.ts | Changed | Per-user assistant message rate limit key and enforcement | Builder note 4 |
| 27 | projects/sanad/product/src/modules/identification/service.ts | Changed | Per-user identification rate limit key and enforcement | Builder note 4 |
| 28 | projects/sanad/product/src/modules/guides/service.ts | Changed | Per-user guide request/remake rate limit key and enforcement | Builder note 4 |
| 29 | projects/sanad/product/src/modules/records/service.ts | Changed | Per-user record summary rate limit key and enforcement | Builder note 4 |
| 30 | projects/sanad/product/src/modules/skills/service-precheck.ts | Changed | Per-user skills pre-check rate limit key and enforcement | Builder note 4 |
| 31 | projects/sanad/product/src/modules/visuals/service.ts | Changed | Per-user visual plan/illustration rate limit key and enforcement | Builder note 4 |
| 32 | projects/sanad/product/src/modules/farm/service.ts | Changed | Per-user farm plan rate limit key and enforcement | Builder note 4 |
| 33 | projects/sanad/product/src/modules/projects/user-data.ts | Changed | Deletes assistant, identification and visual rate-limit keys on user-data deletion | R37 / builder note 4 |
| 34 | projects/sanad/product/src/modules/guides/user-data.ts | Changed | Deletes guide rate-limit key on user-data deletion | R37 / builder note 4 |
| 35 | projects/sanad/product/src/modules/records/user-data.ts | Changed | Deletes record-summary rate-limit key on user-data deletion | R37 / builder note 4 |
| 36 | projects/sanad/product/src/modules/farm/user-data.ts | Changed | Deletes farm-plan rate-limit key on user-data deletion | R37 / builder note 4 |
| 37 | projects/sanad/product/src/modules/skills/user-data.ts | Changed | Deletes skills pre-check rate-limit key on user-data deletion | R37 / builder note 4 |
| 38 | projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts | Changed | Seeds and checks the new per-user rate-limit keys are removed | R37 / builder note 4 |
| 39 | projects/sanad/product/docs/SECURITY.md | Created | Protection model, headers, AI, limits/job table, logs, backups, what is not protected and reporting | Builder note 10 |
| 40 | projects/sanad/product/scripts/performance-data.ts | Created | Seeded test data (300 projects, 5,000 passages, 200 posts) and script runner | Builder note 8 |
| 41 | projects/sanad/product/tests/unit/authorization-table.ts | Created | Expected access for every API route file/method, with documented exceptions | Builder note 3 |
| 42 | projects/sanad/product/tests/unit/authorization-fixtures.ts | Changed | Expanded shared ownership fixture (group/member, invite, notice/case, practical submission, guide/measurement/identification/record/link, studio piece/report) | Builder notes 3 and 14 |
| 43 | projects/sanad/product/tests/unit/authorization-owned-cases.ts | Created | Names every owner route's fixture and supplies all 68 owner-method cases | Builder note 3 |
| 44 | projects/sanad/product/tests/unit/authorization.test.ts | Changed | Route registry checks, role/cross-site/ownership cases and owner-fixture coverage check | Builder note 3 |
| 45 | projects/sanad/product/tests/unit/job-limits.test.ts | Created | Checks job registry against documented limits/reasons table | Builder note 4 |
| 46 | projects/sanad/product/tests/unit/log-privacy.test.ts | Created | Marker privacy test for log formatter/upload/API failure | Builder note 4 |
| 47 | projects/sanad/product/tests/unit/performance.test.ts | Created | Fixed query-count test for main list pages at 10 and 300 rows | Builder note 8 |
| 48 | projects/sanad/product/tests/unit/client-messages.test.ts | Created | Checks every client-reachable `useTranslations` namespace is in the constant list | Builder note 8 |
| 49 | projects/sanad/product/tests/unit/search/page-language-route.test.ts | Created | English/Arabic profile-versus-page language and explicit override tests | Builder note 14 |
| 50 | projects/sanad/product/tests/unit/stubs/next-intl-setup.ts | Changed | Gives each Vitest worker an isolated temporary `DATA_DIR` | Avoid cross-worker PGlite lock race found by fresh-page/guide-page tests |
| 51 | projects/sanad/product/tests/e2e/page-list.ts | Created | Builds page list from files with test addresses/roles and fails on mismatch | Builder notes 7 and 13 |
| 52 | projects/sanad/product/tests/e2e/hardening-env.ts | Changed | Own port-3106 server/env helpers, reusable role sign-in cookie cache and profile-language redirect wait | Builder notes 2 and 7; test reliability |
| 53 | projects/sanad/product/tests/e2e/hardening-helpers.ts | Created | Re-exports hardening environment and seed helpers | Builder notes 2 and 7 |
| 54 | projects/sanad/product/tests/e2e/hardening-seed.ts | Changed | Prepared hardening data set; corrected certificate code to valid 12-character code | Builder notes 2 and 7 |
| 55 | projects/sanad/product/tests/e2e/security.spec.ts | Changed | Headers/CSP/all-pages/dotted unknown address/XSS/viewers/audio/suggestion frame/first-load script budget | Builder notes 2 and 8 |
| 56 | projects/sanad/product/tests/e2e/accessibility-helpers.ts | Created | Axe, heading, alt, iframe-title and focus-outline helpers | Builder note 7 |
| 57 | projects/sanad/product/tests/e2e/accessibility-keyboard.ts | Changed | Keyboard journey with profile-locale sign-in redirect handling | Builder note 7 |
| 58 | projects/sanad/product/tests/e2e/accessibility.spec.ts | Changed | Page axe sweep, pressed-part checks, keyboard, 200% text, reduced motion; cached sign-in for More menu | Builder note 7 |
| 59 | projects/sanad/product/src/server/instrumentation-placeholder.ts | Deleted (listed in DELETE.txt) | Removed empty leftover file | Earlier attempt cleanup |
| 60 | .handoff/DELETE.txt | Created | Lists the old path of the leftover placeholder file | Rule 10 |
| 61 | .handoff/QUICK-TESTS.txt | Created | Temporary list for quick targeted check, then emptied before the full run | Worker check workflow |
| 62 | .handoff/REPORT.md | Created | Hand-off report for builder 1 | Required hand-off file |
| 63 | .handoff/LOGBOOK.md | Created | This logbook | Required hand-off file |
| 64 | .handoff/MISTAKES-CHECK.md | Changed | Completed/updated proof rows for every mistake item | Required hand-off file |
| 65 | .handoff/MISTAKES-CHECK.md | Changed | Replaced the gate-flagged proof text with existing product file paths and wf-check pass evidence for all 14 items | MISTAKES-CHECK gate fix |
| 66 | .handoff/REPORT.md | Changed | Recorded the latest passing wf-check output and the proof-only gate fix | Required hand-off report update |
