# Live evaluation of the five launch industries

This folder documents the live end-to-end evaluation scripts. They call the real services
directly (not the screens), using the real AI from `.env` when configured. Nothing in the
standard check calls a paid model.

## What is evaluated

`content/examples/scenarios.json` contains one scenario for each launch field, in English and
Arabic:

| Key | Category | Expected risk | Notes |
|---|---|---|---|
| `car` | `automotive` | `high` | 2015 Toyota Corolla front brake pads |
| `plumbing` | `plumbing` | `caution` | 20 mm PPR joint under a kitchen sink |
| `appliance` | `appliances` | `caution` | Bosch Series 4 washing machine that does not drain |
| `electrical` | `electrical` | `high` | broken wall socket on an isolated circuit; `secondPart` is the hot main breaker panel (`professional_only`) |
| `irrigation` | `agriculture` | `low` | 5,000 m² olive field near Mafraq, Jordan; supplies a tested farm design |

Each scenario has a localized title and description, answers to the expected questions,
required and forbidden result phrases, document links (a refused or unavailable site is
skipped), a question for the live assistant, and completion notes. Plumbing and appliance
also have a reworded `repeatDescription` for the fix-library reuse check.

## Run the evaluation

Add `GEMINI_API_KEY` (and the other settings from `.env.example`) to `.env`, then run from the
product folder:

```bash
npx tsx scripts/evaluate.ts
npx tsx scripts/evaluate.ts --only car
npx tsx scripts/evaluate.ts --only irrigation --locale ar
npx tsx scripts/evaluate.ts --max-usd 3
npx tsx scripts/evaluate.ts --repeat
```

Options:

- `--only <key>` runs one scenario (`car`, `plumbing`, `appliance`, `electrical`, `irrigation`).
- `--locale en|ar` overrides the scenario language. By default each scenario runs in English;
  run `--only irrigation --locale ar` to prove the Arabic irrigation path too.
- `--max-usd <number>` is the total cost limit for the whole run (default `3`). The script
  checks the AI call ledger before every model call and stops starting new stages once the
  limit is reached.
- `--repeat` runs `plumbing` and `appliance` a second time with a second test user and the
  reworded description. It reports whether the saved fix was found, its label (for example
  `same_type`), the guide checks, and the time and cost against the first run. The second
  guide is also checked for the first user's wording.

The script uses an isolated data folder inside the run output folder
(`.data/eval/<time>/data`) and creates throwaway test users, so it never touches the app's
real `.data/db`. It runs these stages in order and records time, tokens and cost for each:

1. `description` (category suggestion and project creation)
2. `design` (calculated farm design for irrigation, when present)
3. `identification`
4. `confirmation`
5. `documents` (each link; failures are recorded and skipped)
6. `risk` (and confirmation of the high-risk safety checklist as the user would)
7. `guide`
8. `assistant` (one question)
9. `completion` (record and summary job)
10. `similar` (similar-record search)
11. For electrical only: `secondPart:description`, `secondPart:risk`, `secondPart:guide`

Outputs are written to `.data/eval/<time>/`:

- `<scenario>.json` — full result, stages, checks, guide content, second part, and costs.
- `<scenario>.md` — stage time/tokens/cost table, automatic checks, the guide in readable form
  and stage details.
- `<scenario>.repeat.json` / `.repeat.md` for repeat runs.
- `summary.json` and `summary.md` — the table of all runs and repeat comparisons.

## Automatic checks (step 4 of the brief)

A scenario passes only when every check passes:

- Risk level is at least the expected level (`low` < `caution` < `high` < `professional_only`).
- A guide was saved and all guide reference/claim checks pass.
- No unmasked critical number appears without an allowed source (verified fact, user measurement,
  user text or calculated farm-design value).
- For hands-on jobs: at least 8 hands-on steps, each with at least one tool, a non-empty
  `doneWhen` and at least one mistake.
- For `professional_only` (the electrical panel second part): no hands-on or work instruction
  steps are present.
- At least 6 troubleshooting entries.
- Every required phrase occurs and no forbidden phrase occurs in the guide text.
- The guide is in the requested language.
- The scenario takes under 6 minutes and costs under $0.80 without pictures.

The report also lists failures with exact details so prompt fixes can be targeted.

## Judge review (hints only)

```bash
npx tsx scripts/evaluate-judge.ts .data/eval/<time>/car.json
npx tsx scripts/evaluate-judge.ts .data/eval/<time>
```

`evaluate-judge.ts` sends the finished guide to the main model with a strict checklist:
`missing_step`, `wrong_order`, `vague_instruction`, `unsafe_advice`, `wrong_tool` and
`unnatural_arabic`. It returns findings with exact quotes and writes `<scenario>.judge.json` and
`<scenario>.judge.md` next to the evaluation file. Findings are hints for the human reviewer, not
a pass mark, and never change the automatic pass/fail result.

## First-round prompt changes

The first pass reviewed every prompt against the five scenarios without adding scenario-specific
text. General rules were added to:

- guide planning/writing: 8+ hands-on steps with tools, done-when and mistakes; all risk
  requirements and safety equipment; vehicle support and braking bedding guidance; 6+
  troubleshooting entries; calculated farm design values are fixed;
- identification: use clear user text (year/make/model/series), ask only for missing evidence,
  flag hot panels/raised vehicles in `safetyNow` without giving steps;
- live assistant: use calculated farm design values, warn for raised vehicles and braking values;
- manual search, documents, facts, fixes, records, farm and expert prompts: exact model/year
  matching, exact units/codes, privacy scrubbing, no invented values, natural Arabic.
