# Review: 01-foundation, round 1

## Result in one sentence
Every check in the brief passes and the skeleton is sound, but three things need correcting before other tasks build on it: the line heights do not reach the text, the last-resort error page is English only, and the message test rejects correct translations that use plurals.

## Checks I ran
All run in `.wt/sanad-01-foundation/projects/sanad/product` with Node v24.22.3.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Pass, exit 0, 509 packages, 0 vulnerabilities |
| sharp loads | `node -e "require('sharp')"` | Pass, exit 0 |
| Types, lint, unit tests | `npm run check` | Pass, exit 0, 8 tests in 2 files |
| Build | `npm run build` | Pass, exit 0 |
| Browser tests | `npm run e2e` | Pass, exit 0, 15 of 15 (5 tests in 3 screen sizes) |
| Ignored files | `git check-ignore -v .env .data` (also `.next`, `node_modules`, `.data-e2e`, `test-results`) | Pass, all ignored |
| No other changes after the checks | `git status --short` in the worktree | Pass, empty |
| Secrets | Read all the files except the lock file, and searched for key patterns | None found. The secret in `playwright.config.ts` is an obvious test-only value, as the brief asks |
| Lock file sources | Searched `resolved` addresses | All from registry.npmjs.org |
| Log book against git | Compared `LOGBOOK.md` with the files in commit `a6a1bde` | Match, 38 of 38 |
| Running app | Own server on port 3177 (stopped afterwards), Edge at 375 and 1280 px on `/en`, `/ar`, `/en/nope`, `/ar/nope` | Direction, fonts, titles and 404 pages correct; no sideways scrolling; no axe violations. **Line heights wrong, see change 1** |

No check was blocked by the computer. I did not trigger the two error pages (`error.tsx`, `global-error.tsx`) in a browser; I reviewed them by reading.

`.gitkeep` is still there because the worker cannot delete files. This is not counted as a fault.

## Required changes

1. **`src/app/globals.css:34-40` (with lines 56 and 61-63): the 1.6 and 1.8 line heights are not applied to text.**
   - **What is wrong:** the `@theme` block sets the sizes `--text-xs` to `--text-3xl` but not their line heights. Tailwind's own defaults therefore remain, and every `text-*` class sets its own `line-height`, which overrides the value inherited from `html` or `[lang="ar"]`. The built CSS contains `.text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}` and `--text-base--line-height:calc(1.5 / 1)`.
   - **What happens:** measured in Edge on `/en` and `/ar`, the 16px description has line height **1.50** in both languages, instead of 1.6 and 1.8. The 14px link has 1.43. Every later screen would inherit this, and Arabic would be cramped everywhere.
   - **How to fix:** in `@theme`, next to each size, add its line height: `--text-xs--line-height`, `--text-sm--line-height`, `--text-base--line-height` and `--text-lg--line-height`, all `1.6`. Set sensible values for the heading sizes `xl`, `2xl` and `3xl` too (for example 1.3). Then in the existing `[lang="ar"]` rule, set the same variables again: `1.8` for `xs`, `sm`, `base` and `lg`, and a roomier heading value (for example 1.5). Keep the plain `line-height` lines for text without a size class.
   - **Prove it:** in `tests/e2e/smoke.spec.ts`, check the computed line height divided by the font size of the description paragraph (`main p`): about 1.6 on `/en` and about 1.8 on `/ar`.

2. **`src/app/global-error.tsx:17-34`: text written in the component, in English only.**
   - **What is wrong:** "Something went wrong", "A critical error occurred while loading the application." and "Try again" are in the component. The plan says: "All visible text comes from `messages/`. No text in components."
   - **What happens:** when the root layout fails, an Arabic user gets a left-to-right English page. The message test cannot notice it.
   - **How to fix:** this page replaces the root layout, so `useTranslations` is not available. Import the two catalogues directly (`../../messages/en/common.json` and `../../messages/ar/common.json`; `resolveJsonModule` is already on) and use the existing `error.title`, `error.description` and `error.retry`. The simplest reliable form shows both languages, one block with `lang="en" dir="ltr"` and one with `lang="ar" dir="rtl"`, each with its own retry button. Choosing the language from the address is also fine if it falls back to English and does not cause a hydration mismatch. This file must not depend on `src/i18n/request.ts`, since that may be what failed.

3. **`tests/unit/messages.test.ts:45-59`: `extractPlaceholders` mistakes translated words for placeholders.**
   - **What is wrong:** the pattern `/\{([a-zA-Z0-9_]+)\s*(?:,|\})/g` also matches the one-word text branches of plural and select messages. I ran it on a correct pair:
     - English `{count, plural, =0 {None} other {# projects}}` gives `['None', 'count']`
     - Arabic `{count, plural, =0 {لا شيء} other {# مشروع}}` gives `['count']`
   - **What happens:** the test fails with "Placeholder mismatch" although both messages are right. All later tasks rely on this test, and counts need plurals, especially in Arabic, so a later worker would be pushed to weaken a correct translation or the test.
   - **How to fix:** replace the pattern with a small function that follows the braces. At a `{` in message text, read the argument name up to `,` or `}` and record it. If its type is `plural`, `select` or `selectordinal`, go through its branches: skip the branch name (`one`, `other`, `=0`), then read the text inside the branch's braces as a message in the same way, so that real placeholders inside a branch are still found. Do not add a library.
   - **Prove it:** add unit tests for the function: the pair above gives the same names; `{name}` against `{nam}` differs; `{count, plural, one {{name} has one} other {{name} has #}}` gives `count` and `name`.

## Suggestions
These do not block approval.

- **`playwright.config.ts:7` and `tests/e2e/global-setup.ts`:** this follows the brief, but Playwright starts `webServer` *before* it runs the global setup (`createGlobalSetupTasks` in the installed Playwright lists the server first). So `.data-e2e` is deleted while the server is already running. Nothing uses the folder yet. Once a later task opens the database or starts background jobs at server start, the delete could fail on Windows or remove a database in use. A safer order is to delete the folder at the start of the `webServer` command, before the build.
- **`src/lib/env.ts:7-10` and `81-91`:** a secret that is too short makes `getEnv()` fail with a message that does not say how to create a good one, and the length check in `getAuthSecret()` can never be reached. Adding the same "Generate one with" hint to the schema message would help a beginner.
- **`tests/e2e/smoke.spec.ts:22`:** the language switch is tested only on the home page, so "keeps the current path" is not proven. Test it on a deeper page once one exists.
- The browser asks for `/favicon.ico` and gets a 404, which shows as a console error. Add an icon when the design is done.

VERDICT: CHANGES REQUIRED
