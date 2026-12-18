# Task 20, built by Opus for comparison (not for merging)

Built in one Claude session (Opus 5.5, high effort) on branch `claude/project-thread-2biumn`, cut from main at
f85d866, to compare cost and quality with the DeepSeek Flash build of the same task in the GitHub loop. Same brief,
plan, worker rules and MISTAKES-TO-AVOID.md. Nothing here touches the loop's task 20 branch, STATUS.md, HANDOFF.md,
the review queue or COSTS.

## What was built (25 files, about 3,400 lines added)

- **Five worked examples** in `content/examples/scenarios.json` (car brake pads, PPR pipe leak, Bosch washer not
  draining, cracked wall socket, olive-field drip irrigation), English and Arabic, with answers, measurements, words
  the result must and must not contain, expected risk, an assistant question, a finish record and a repeat text
  (plumbing and appliance).
- **"Try an example"** cards: on the first-time home page (all five) and on each category page (its own example).
  One tap creates the project from the example (`POST /api/examples/[key]`). `src/modules/examples/*`,
  `messages/{en,ar}/examples.json`.
- **Evaluation script** `scripts/evaluate.ts`: runs each example through every stage (description, identification,
  confirmation, documents, farm design, risk, guide, assistant question, finish, "you repaired this before") with
  per-stage AI calls, time and cost, a spending cap (`--max-usd`, default 3), `--locale en|ar|both`, `--repeat`,
  `--only`, `--scripted`. Writes one JSON and one Markdown report per example plus `summary.md`; exits 1 on any
  failed check. Pass rules (risk within the expected level, guide checks, hands-on steps, required/forbidden words
  with Arabic prefixes and negation, right language, time, cost) are pure code in
  `src/modules/examples/evaluate.ts`.
- **Judge script** `scripts/evaluate-judge.ts`: a second AI reads each guide and lists missing steps, wrong order,
  vague instructions, unsafe advice, wrong tools and unnatural Arabic, each with a quote.
- **Assistant uses the farm design**: the live assistant gets the saved farm design and may quote its numbers,
  marked as calculated (`src/modules/assistant/context.ts`, prompt wording).
- **Prompt wording**: guide rules on step order, forgotten steps, splitting hands-on work and item-specific
  troubleshooting; plainer Arabic wording rule; assistant may use calculated farm numbers.
- **Tests**: 21 new unit tests (`tests/unit/examples/*`); browser journeys `tests/e2e/journeys.spec.ts`: the five
  examples end to end on desktop with live help and the finish record, one in Arabic, "you repaired this before"
  for appliance (English) and plumbing (Arabic), and "Try an example" from home and category page on phone, tablet
  and desktop in both languages. `tests/eval/README.md` explains how to run the evaluation.

## Checks

- Here: typecheck, lint (no new warnings) and all 1,864 unit tests pass; build passes.
- This session has no browser and cannot download one, so the full checks with every browser test ran on GitHub
  with the loop's own command (`wf.sh ci-checks` with `WF_E2E=1`), through a temporary workflow on this branch
  only (`.github/workflows/e2e-opus-compare.yml`; delete it with the branch).
- **Final run (4): RESULT PASSED.** Typecheck, lint, all unit tests, build and every browser test on phone, tablet
  and desktop pass; the only failure is the Arabic academy flow, already listed in KNOWN-FAILURES.md. All 12 new
  browser tests passed on the first try.
- It took four GitHub runs, all because of the new journeys (the rest passed every time):
  1. 4 journeys failed: the identification confirm click was lost before the page was ready (test fix).
  2. Car and electrical failed: high-risk jobs need the first step's safety gate and the "wrong signs" box ticked
     (test fix).
  3. Car and electrical failed: "Create guide" stayed locked after the safety checklist (app bug below).
  4. Passed.

## App bug found (on main too, not caused by this branch)

On a high-risk project, ticking the last box of the safety checklist shows "Safety check complete", but the
"Create guide" button stays disabled and the "confirm safety" notice stays until the person reloads the page.
`src/modules/safety/components/SafetyPanel.tsx` saves each tick (PATCH /api/projects/[id]/risk) but never refreshes
the page, and `src/modules/projects/components/sections/GuideSection.tsx` decides `canCreate` on the server when the
page is drawn. This branch changes neither file. Likely fix: `router.refresh()` in SafetyPanel once the checklist is
complete (as the identification panel does after confirming). The journeys reload the page after the ticks, with a
comment marking it as this bug, so they can be shortened once it is fixed. It needs its own task.

## Findings and known gaps

- **Safety rules give false alarms on two examples** (rules not changed, since the brief forbids loosening checks):
  the Arabic car text is "professional only" because "أساسي" (basic) matches the structural-work word "أساس" and
  "رافعة" (car jack) matches lifting equipment; the irrigation text (both languages) is "professional only" because
  a well or tank as a water source matches the confined-spaces rule. The evaluation flags both.
- Real-AI evaluation was not run: no Gemini key in this session. Dry runs with the scripted AI work end to end for
  all five, both languages, `--repeat` and the judge; content checks fail there as expected (tiny fixtures, and the
  scripted identification always answers "washing machine").
- Only the plumbing example has a checked manual link (Wavin PPR). The Bosch pages found were for other models and
  the Toyota owner's manual could not be verified, so they were left out rather than guessed.

## Cost and time

- Wall time: 06:40 to 09:30 UTC on 18 December 2026, about 2 h 50 min. Building and local checks took about 1 h 35
  min; the rest was the four GitHub browser-test runs (22 to 38 min each), with the test fixes made in between.
- Claude tokens: the session does not report exact counts. Rough estimate: about 15 to 25 million input tokens, most
  of them cached re-reads of the conversation, and about 100,000 output tokens. One context compaction.
- GitHub Actions: four runs, about 2 h 10 min in all, free on this public repository. The temporary workflow
  (`.github/workflows/e2e-opus-compare.yml`) was removed in the last commit so later pushes start nothing.
