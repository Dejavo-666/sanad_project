# Review: 01-foundation, round 3

## Result in one sentence
The retry fix works on both error pages in both languages, every check passes, and running everything I had only read before turned up no fault that blocks approval.

## Checks I ran
The standard checks ran in `.wt/sanad-01-foundation/projects/sanad/product` with Node v24.22.3.

| Check | Command | Result |
|---|---|---|
| Types, lint, unit tests | `npm run check` | Pass, exit 0, 12 tests |
| Build | `npm run build` | Pass, also from an empty `.next` |
| Browser tests | `npm run e2e` | Pass, exit 0, 18 of 18 |
| Install | `npm ci --ignore-scripts` | Pass, run in a fresh copy. `package.json` and the lock file are unchanged since round 2 |
| Log book against git | Compared `LOGBOOK.md` with commit `305641e` and `CHANGES.md` | Match, 2 of 2 files |
| Worktree afterwards | `git status --short` | Empty |

Faults and probe pages were put only in a throwaway copy inside `.wt`, which I deleted afterwards. The servers I started are stopped. No check was blocked by the computer.

### The required change from round 2: confirmed
I made the server fail for real, pressed the button while it was still failing, let the server recover, and pressed it again.

| Page | Language | Button | Still failing | After recovery |
|---|---|---|---|---|
| `global-error.tsx` | English | both | stays on the error page | home page |
| `global-error.tsx` | Arabic | both | stays on the error page | Arabic home page, right to left |
| `[locale]/error.tsx` | English | one | stays on the error page | page shown |
| `[locale]/error.tsx` | Arabic | one | stays on the error page | page shown, right to left |

The other change this round, the title on the global error page, also works: the accessibility check no longer reports anything on either error page. The "Back to home" link on the Arabic error page leads to `/ar`.

### Things I had only read before, now run
| Part | Result |
|---|---|
| Libraries inside the built server | PGlite with pgvector through Drizzle, sharp, unpdf, node-html-parser and Better Auth all did a small real job. `pg` loads and tries to connect (there was no server to connect to). `@google/genai` loads (no live call). Outside the server, tsx ran a script and lucide-react drew an icon |
| New message files | A new file in `messages/` appeared without any list being changed. Arabic plurals are correct |
| Time zone and formats | Asia/Amman, and all date and number formats, work in both languages |
| Navigation | `Link`, `useRouter`, `usePathname` and `redirect` keep the language. The switch keeps a deeper path (`/en/probe/deep` to `/ar/probe/deep`) |
| Design tokens | All 18 colours, 7 text sizes, line heights, both corner sizes, shadow and weights match the plan |
| Focus ring and reduced motion | 3px petrol; transitions are switched off |
| Fonts | No request went to another site |
| Settings | Wrong budget, provider and address values are refused with a clear message, with one exception (suggestion 2). The command for creating a secret works |
| `AppError`, `isAppError`, `cn` | Correct |
| Message test | Fails as it should for a missing key, extra key, empty text, renamed or dropped placeholder, a file in one language only, and an error code without text |
| Guards | Lint refuses `any`. The build refuses `server-only` in a browser file |
| `next dev` and `next start` | Both work, `next start` on port 3000 |
| Browser language | An Arabic browser opening `/` gets `/ar`; English and French browsers get `/en` |

**Not run, because it needs things outside this task:** a live Gemini call (no key until checkpoint A) and a connection to a real PostgreSQL server.

## Required changes
None

## Suggestions
These do not block approval. The first two are one-line changes and best made before the next tasks start.

1. **`next.config.ts`: `npm run dev` creates a file that git does not ignore.** Next 16.5.1 writes `AGENTS.md` into the product folder in development mode. It contains instructions for AI tools, including to follow Next's upgrade reminders, while the plan fixes the library versions. It would show up as a change nobody logged. Adding `agentRules: false` and `experimental: { agentUpgrade: false }` stops it; I tested this, and the types still pass.
2. **`src/lib/env.ts:16`: `APP_URL=localhost:3000` is accepted.** Without `http://` it is not a usable web address, so the later check that a request comes from our own site would fail. `z.url({ protocol: /^https?$/ })` refuses it and still accepts `http://localhost:3000`; I tested that rule on its own.
3. The language switch drops anything after `?` in the address. This will matter once pages have filters or searches.
4. The browser asks for `/favicon.ico` and gets a 404. Add an icon with the design.

VERDICT: APPROVED
