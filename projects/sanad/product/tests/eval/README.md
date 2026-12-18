# Evaluating the five example scenarios

The five examples in `content/examples/scenarios.json` (car brakes, a leaking
PPR joint, a washing machine that does not drain, a wall socket with a hot
breaker panel as a second part, and drip irrigation for an olive field) can be
run end to end with the real AI. The same examples back "Try an example" on the
home page and the field pages.

## Run

```bash
npx tsx scripts/evaluate.ts                    # all five, English, stop at US$3
npx tsx scripts/evaluate.ts --only car --locale ar
npx tsx scripts/evaluate.ts --locale both --max-usd 5
npx tsx scripts/evaluate.ts --repeat           # plumbing and appliance, then again as a second user
npx tsx scripts/evaluate-judge.ts              # second opinion on the newest run's guides
```

`GEMINI_API_KEY` must be set (in `.env` or the environment). `--scripted` runs
the same path with the test AI, for checking the script itself; its guides are
small fixtures, so its pass/fail results mean nothing.

The script keeps its own database and files in `.data/eval-db`, never the
app's. Each run makes a new test user and writes
`.data/eval/<time>/<scenario>.<language>.{json,md}` and `summary.md`. Every
stage (description, identification, confirmation, documents, farm design, risk,
guide, assistant question, completion, similar search) has its time, AI calls,
tokens and cost. The run stops before the next stage once `--max-usd` is spent.
The app's daily AI budget is raised for the script's own process only.

## Pass rules

A scenario passes when all of these hold:

- the risk level is within the expected range in the scenario file;
- every guide check passed, and no critical number is left without a source
  (user measurement, calculation, document fact or `{{check}}` mask);
- at least 8 hands-on steps, each with tools, a "done when" and mistakes, and
  at least 6 problems (not for a "call a professional" guide);
- every required word group is present (one of its alternatives), and no
  forbidden word is used except in a negated sentence ("do not open the panel");
- the guide is in the right language;
- the run took under 6 minutes and, without pictures, cost under US$0.80.

`--repeat` runs plumbing and the washing machine again as a second test user
with a reworded description, and reports whether the saved fix was found, its
label, the guide checks, and time and cost against the first run.

## Judge

`evaluate-judge.ts` has the main model read each finished guide against a
strict list (missing step, wrong order, vague instruction, unsafe advice, wrong
tool, unnatural Arabic) and writes findings with quotes next to each result.
The findings are hints for improving prompts; they do not change pass or fail.
Do not change prompts with text written for one scenario, and do not loosen any
check to make a scenario pass.
