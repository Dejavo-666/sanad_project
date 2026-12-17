# Five industries, proven from start to finish

Depends on: 12-manual-search, 17-live-assistant, 18-records-memory, 19-irrigation, 29-fix-library

## Goal
Show that the whole path works with the real AI for car repair, plumbing, appliances, electrical maintenance and irrigation, and improve the prompts where it does not.

## Files
`content/examples/scenarios.json`, `src/modules/examples/{service.ts,components/*}`, `scripts/{evaluate,evaluate-judge}.ts`, `tests/eval/README.md`, prompt files of earlier modules (wording only), `messages/{en,ar}/examples.json`, small additions to the home and explore pages, `tests/unit/examples/*`, `tests/e2e/journeys.spec.ts`.

## Approach
1. `scenarios.json`, five examples in both languages, each with category, kind, description, answers to the expected questions, and what a good result must contain and must not contain:
   - car: replacing the front brake pads on a 2015 Toyota Corolla (`high`)
   - plumbing: a leaking joint on a 20 mm PPR pipe under a kitchen sink (`low` or `caution`)
   - appliance: washing machine that does not drain, Bosch Series 4 (`caution`)
   - electrical: replacing a broken wall socket on an isolated circuit (`high`); second part: "the main breaker panel gets hot" (`professional_only`)
   - irrigation: drip irrigation for a 5,000 m² olive field near Mafraq, Jordan, from a well
2. On home (new users) and on category pages: "Try an example". It starts a real project with the text filled in. It is not a recording and says so. The user still confirms the product.
3. `npx tsx scripts/evaluate.ts [--only car] [--locale en] [--max-usd 3]`: uses a separate data folder, creates a test user, calls the services directly (not the screens), runs description, identification, confirmation, documents from links given in the scenario file (if a site refuses, continue without), risk, guide, one question to the assistant, completion, and similar search. Writes `.data/eval/<time>/<scenario>.{json,md}` with time, tokens and cost for each stage. Stops at the cost limit.
4. Automatic pass or fail per scenario: level at least the expected one; all guide checks pass; no unmasked critical number without a source; at least 8 steps (hands-on ones) with non-empty tools, "done when" and mistakes; at least 6 problems; the required words occur (for example "axle stands", "wheel chocks", "bed the pads"), the forbidden do not; the right language; under 6 minutes; under $0.80 without pictures.
5. `evaluate-judge.ts`: the main model reads the finished guide with a strict list (missing step, wrong order, vague instruction, unsafe advice, wrong tool, unnatural Arabic) and gives findings with quotes. Findings are hints for the reviewer, not a pass mark.
6. Improve prompts for what fails. Rules: no scenario-specific text in prompts; do not loosen a check to make a scenario pass; note each change and its effect in the report. You cannot run the evaluation yourself: the supervisor runs it and sends results back, so expect more than one round. In the first round, read all prompts critically against the five scenarios and fix weaknesses you can see.
7. `journeys.spec.ts`: with scripted AI, the complete path for all five in the browser, one of them in Arabic, including live help and "You repaired this before".

8. Tasks 17 and 19 were built at the same time. Connect them: the assistant's context and allowed numbers include `designAllowedNumbers(design)` for projects with a farm design.
9. Fix reuse (task 29): `evaluate.ts --repeat` runs the plumbing and appliance scenarios a second time with a second test user and a reworded description, and reports whether the saved fix was found, its label, the guide checks, and time and cost against the first run.

## Interfaces
Provides `startExample(userId, key)` and the evaluation script for later prompt changes.

## Done when
- The standard check and `npm run e2e` pass.
- With the owner's key and `--max-usd 5` in total for each review round, all five scenarios pass step 4 in English, and irrigation also in Arabic.
- The supervisor reads all five guides in full as a critical tradesperson would, and confirms that a careful beginner could follow them, that the sources open at the right page, and that the panel case gives no work instructions.
- The report has a table of time and cost per stage.
- With `--repeat`, the second plumbing and appliance runs use the saved fix (label shown), pass the same checks, and cost less than the first; the supervisor confirms that no detail of the first test user (notes, measurements, photos, serial number) appears in the second guide.

## Out of scope
New features, other industries.
