# Review: 60-arabic-font, round 1

## Result in one sentence
The worker switched the bundled Arabic font from IBM Plex Sans Arabic to Cairo in exactly the four allowed files, exactly as the brief described, and every check and the build pass.

## Checks I ran
All run in the worktree `projects/sanad/product`, with Node 24.22.3 (the project asks for `>=24`; this machine's default is 22, so I used the installed Node 24).

| Check | Command | Result |
|---|---|---|
| Lockfile entry is genuine | `npm view @fontsource/cairo@5.3.1 dist.integrity dist.tarball license` | Passed: integrity hash, tarball URL and licence (OFL-1.1) match the lockfile entry exactly |
| Clean install from the lockfile | `npm ci --ignore-scripts` | Passed: installs `@fontsource/cairo`; `@fontsource/ibm-plex-sans-arabic` is no longer installed |
| Standard check | `npm run check` (typecheck, lint, tests) | Passed: typecheck clean; lint 0 errors (10 old warnings, none in the changed files); 344 of 344 tests passed. On the first run one unrelated test (`tests/unit/documents/service-search.test.ts`, PDF ingestion) hit its 5-second time limit because this 4-core machine was busy; it passed when run alone and in a second full run. This task does not touch that code. |
| Build | `npm run build` | Passed |
| Font is bundled, not downloaded | inspected `.next/static` after the build | Passed: 18 Cairo font files are in `.next/static/media`, served from the app itself; the Arabic subset (`unicode-range: U+6??, ...`) is included |
| No IBM Plex Sans Arabic left | `grep -rni 'plex sans arabic\|ibm-plex-sans-arabic' --exclude-dir=node_modules .` | Passed: no matches anywhere in the product (so also none in the four files), and none in the built CSS |

Also checked by reading:
- `package.json`: `@fontsource/cairo` 5.3.1 sits in alphabetical order before `@fontsource/ibm-plex-mono`.
- `package-lock.json`: root dependencies and the package entry changed exactly as the brief said, valid JSON, nothing else touched.
- `layout.tsx`: the three Cairo imports (400, 500, 600) are in the place of the old ones.
- `globals.css`: `--font-sans: "IBM Plex Sans", "Cairo", ...`. Plex Sans is first, so Latin text stays Plex Sans; Plex Sans has no Arabic letters, so Arabic text falls through to Cairo. IBM Plex Mono for codes is unchanged.
- The change list made by git (`CHANGES.md`) matches the log book. The log book also lists the worker's own hand-off files (`.handoff/REPORT.md`, `.handoff/LOGBOOK.md`), which are workflow records, not product changes.

## Reviewer fixes
None

## Required changes
None

## Suggestions
- The PDF ingestion test in `tests/unit/documents/service-search.test.ts` (line 134) runs close to vitest's 5-second default limit on a busy machine. Giving that one test a longer time limit in a later task would stop rare false failures. Not part of this task.

VERDICT: APPROVED
