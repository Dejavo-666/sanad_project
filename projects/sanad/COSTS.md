# Cost of every run

Made by `scripts/costs.py` (see its top for where each number comes from); the data is in `COSTS.csv`.
Tokens in = fresh + cached input; tokens out = output + reasoning. "Cost" is what the provider charged;
plans that show no price leave it empty and name the plan. "List price" is the DeepSeek list price of the
same tokens at the peak price, for comparison (DeepSeek charges half off-peak). Times: GitHub runs in UTC.
For Claude runs it is the Anthropic API list price (Opus: $8 per 1M new input, saved to the one-hour cache,
$0.20 cached, $20 output); the Claude plan or Duet credit pays, not this. "~" marks an estimate; rows with
no cached-input split price all input at $4 and can be far off, too high or too low.
"Min" is a step's running time; "Wait" is how long it waited before it started: for GitHub jobs, from being
queued (once the jobs it needs ended) to starting; for Opus reviews and fixes, from the round being ready (review
request, or the review asking for changes) to the start, ~ when the start is worked out from the end and minutes.
Empty where it cannot be measured (rounds on the owner's computer, Opus runs with no minutes). The "checks" rows
are the checks job on GitHub; its result says which ran: full (whole suite plus all browser tests), quick (after
a fresh tester pass that added only tests: typecheck, lint and those tests) or quick, then full (the quick failed).
"tester (fixing)" is the senior tester fixing a failed build (the owner's rule of 20 December 2026; no second worker try).
"Tests" counts new it()/test() cases
in the round's own commit: the senior tester's (tests/unit/senior/<task>/), the worker's (the rest), or the Opus
fixer's in a round made by the reviewer. Empty for rounds still running or older than this repository.

## Where the usage goes

What every run was for, the most expensive first. "List price" is what the tokens would cost at API prices, so
that plans and credits can be compared; it is not a bill. "No numbers" counts runs whose tokens nobody recorded:
they are missing from the sums. A Claude review that fixes what it finds counts as review.

| Who | What for | Runs | No numbers | Tokens in | of which cached | Tokens out | List price ($) | Share |
|---|---|---|---|---|---|---|---|---|
| Claude | review | 144 | 69 | 292,094,627 | 185,836,568 | 3,144,097 | 582.50 | 49% |
| Claude | one-off jobs (older rows, not split) | 12 | 0 | 36,400,000 | 0 | 622,000 | 158.04 | 13% |
| Claude | fixes | 54 | 34 | 35,905,036 | 3,181,837 | 648,099 | 145.29 | 12% |
| Claude | project chat | 8 | 0 | 78,146,028 | 73,960,070 | 201,259 | 49.71 | 4% |
| Claude | orchestrating (older rows, not split) | 4 | 0 | 82,113,359 | 78,573,601 | 246,037 | 48.96 | 4% |
| Claude | task start | 5 | 0 | 13,500,000 | 4,000,000 | 105,000 | 42.90 | 4% |
| Claude | workflow change | 10 | 0 | 57,501,618 | 54,788,770 | 447,851 | 40.72 | 3% |
| OpenCode models | building | 106 | 37 | 3,048,327,921 | 3,022,899,968 | 10,263,524 | 39.02 | 3% |
| Claude | records and merge | 1 | 0 | 18,300,000 | 14,030,000 | 85,500 | 38.68 | 3% |
| Claude | side request | 3 | 0 | 19,895,652 | 17,170,111 | 162,208 | 22.58 | 2% |
| OpenCode models | testing | 85 | 21 | 1,090,996,180 | 1,073,523,324 | 6,758,392 | 19.79 | 2% |
| Claude | following a build | 2 | 0 | 9,263,521 | 8,255,004 | 25,015 | 10.23 | 1% |
| Claude | wake-up | 1 | 0 | 614,182 | 612,235 | 372 | 0.14 | 0% |
| Gemini | writing | 44 | 44 | 0 | 0 | 0 | 0.00 | 0% |
| GitHub | checks | 51 | 0 | 0 | 0 | 0 | 0.00 | 0% |

## Totals per task

| Task | Runs | Tokens in | Tokens out | Cost charged ($) | DeepSeek list price ($) | Minutes | Checks minutes | Queue wait (min) | Worker tests | Tester tests | Fixer tests | Paid by |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01-foundation | 6 | 0 | 0 | 0.00 | 0.00 | 14 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 02-database | 5 | 0 | 0 | 0.00 | 0.00 | 37 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 03-design-shell | 4 | 0 | 0 | 0.00 | 0.00 | 21 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 04-accounts | 4 | 0 | 0 | 0.00 | 0.00 | 25 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 05-uploads | 6 | 0 | 0 | 0.00 | 0.00 | 25 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 06-ai-core | 4 | 0 | 0 | 0.00 | 0.00 | 18 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 07-projects-home | 5 | 0 | 0 | 0.00 | 0.00 | 25 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 08-ai-expert | 10 | 0 | 0 | 0.00 | 0.00 | 28 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 09-academy-basics | 4 | 0 | 0 | 0.00 | 0.00 | 32 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 10-identification | 12 | 2,500,000 | 30,000 | 0.00 | 10.60 | 167 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Duet credit, OpenCode Go plan |
| 11-documents | 6 | 0 | 0 | 0.00 | 0.00 | 32 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan |
| 12-manual-search | 17 | 0 | 0 | 0.00 | 0.00 | 197 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 13-safety-claims | 17 | 0 | 0 | 0.00 | 0.00 | 122 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 14-guide-engine | 14 | 0 | 0 | 0.00 | 0.00 | 244 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 15-workspace | 18 | 131,684,790 | 764,976 | 0.00 | 2.50 | 255 | 22 | 0 | 10 | 81 | 12 | Duet credit (owner's main chat; tokens not recorded), GitHub Actions (free, public repo), OpenCode Go plan |
| 16-visuals | 19 | 133,187,211 | 857,175 | 1.10 | 32.87 | 334 | 40 | 1 | 27 | 114 | 2 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 17-live-assistant | 16 | 119,415,073 | 804,312 | 1.40 | 6.96 | 319 | 86 | 256 | 18 | 76 | 4 | DeepSeek API, Duet credit, Duet credit (tokens counted in round 2 review line), GitHub Actions (free, public repo) |
| 18-records-memory | 15 | 96,907,569 | 595,970 | 0.86 | 7.76 | 238 | 38 | 1 | 13 | 71 | 0 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 19-irrigation | 19 | 108,062,654 | 958,916 | 1.20 | 15.81 | 502 | 101 | 183 | 25 | 61 | 7 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 20-five-industries | 11 | 109,088,693 | 534,881 | 0.80 | 12.57 | 270 | 38 | 22 | 24 | 57 | 2 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 20-five-industries-opus-parts | 4 | 6,245,000 | 136,000 | 0.00 | 27.70 | 111 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| 21-academy-full | 15 | 198,073,514 | 966,823 | 1.35 | 33.49 | 416 | 39 | 2050 | 15 | 44 | 0 | Claude (plan not recorded), DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 21-word-list-fix | 3 | 5,905,000 | 126,000 | 0.00 | 26.14 | 88 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| 22-skills | 17 | 221,270,919 | 1,060,975 | 1.54 | 7.13 | 568 | 147 | 26 | 26 | 105 | 18 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 22-skills+24-global-search | 2 | 5,500,000 | 31,000 | 0.00 | 22.62 | 31 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| 23-regional | 11 | 161,708,874 | 764,287 | 1.02 | 32.14 | 310 | 37 | 2116 | 21 | 74 | 3 | Claude (plan not recorded), DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 24-global-search | 14 | 195,566,038 | 906,394 | 1.31 | 21.63 | 383 | 45 | 3 | 32 | 43 | 4 | Claude (plan not recorded), DeepSeek API, Duet credit, GitHub Actions (free, public repo), on the review's row |
| 25-community | 10 | 189,368,610 | 842,379 | 0.00 | 33.92 | 513 | 84 | 2 | 12 | 47 | 1 | Duet credit, GitHub Actions (free, public repo), OpenCode Go plan, on the review's row |
| 26-moderation | 14 | 361,539,854 | 1,390,257 | 0.00 | 50.79 | 757 | 87 | 144 | 19 | 51 | 21 | Claude plan (Project Sanad thread), GitHub Actions (free, public repo), OpenCode Go plan, on the review's row |
| 27-studio-plans | 17 | 785,491,518 | 1,939,450 | 0.00 | 65.27 | 898 | 130 | 1 | 44 | 54 | 26 | Claude plan, Claude plan (Project Sanad thread), GitHub Actions (free, public repo), OpenCode Go plan, on the review's row |
| 28-hardening | 34 | 1,121,369,893 | 3,553,808 | 0.00 | 248.82 | 2412 | 147 | 74 | 77 | 26 | 68 | Claude plan, Claude plan (Project Sanad thread), GitHub Actions (free, public repo), OpenCode Go plan, on the review's row |
| 29-fix-library | 15 | 169,060,532 | 878,171 | 1.26 | 7.46 | 391 | 81 | 200 | 6 | 93 | 11 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 30-lessons-automotive-1-2 | 8 | 0 | 0 | 0.00 | 0.00 | 89 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan, OpenCode Go plan |
| 31-lessons-automotive-3-4 | 2 | 18,042,436 | 143,389 | 0.13 | 37.65 | 56 | 0 | 0 | 0 | 0 | 0 | DeepSeek API, Duet credit |
| 32-lessons-plumbing-1-2 | 10 | 0 | 0 | 0.00 | 0.00 | 95 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Gemini plan, OpenCode Go plan |
| 33-lessons-plumbing-3-4 | 2 | 14,458,231 | 180,181 | 0.13 | 33.66 | 72 | 0 | 0 | 0 | 0 | 0 | DeepSeek API, Duet credit |
| 34-lessons-appliances-1-2 | 3 | 14,361,601 | 255,322 | 0.16 | 30.52 | 81 | 0 | 0 | 0 | 0 | 0 | DeepSeek API, Duet credit, Google AI plan (Antigravity) |
| 35-lessons-appliances-3-4 | 5 | 14,475,168 | 255,618 | 0.00 | 9.39 | 36 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 36-lessons-electrical-1-2 | 3 | 21,663,860 | 322,572 | 0.21 | 35.21 | 93 | 0 | 37 | 0 | 0 | 0 | DeepSeek API, Duet credit, Google AI plan (Antigravity) |
| 37-lessons-electrical-3-4 | 4 | 9,210,028 | 160,461 | 0.00 | 5.83 | 31 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 38-lessons-agriculture-1 | 3 | 19,606,855 | 366,899 | 0.24 | 21.48 | 144 | 0 | 0 | 0 | 0 | 0 | DeepSeek API, Duet credit, Google AI plan (Antigravity) |
| 39-lessons-agriculture-2 | 4 | 16,087,217 | 206,153 | 0.00 | 7.20 | 37 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 40-lessons-agriculture-3-4 | 4 | 18,998,692 | 183,903 | 0.00 | 11.28 | 47 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 41-lessons-carpentry-1-2 | 4 | 34,735,590 | 244,266 | 0.17 | 13.66 | 59 | 0 | 201 | 0 | 0 | 0 | Claude plan, DeepSeek API, Google AI plan (Antigravity) |
| 42-lessons-carpentry-3-4 | 4 | 16,801,590 | 225,521 | 0.00 | 6.87 | 40 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 43-lessons-metalwork-1-2 | 4 | 39,765,670 | 257,442 | 0.17 | 14.55 | 55 | 0 | 212 | 0 | 0 | 0 | Claude plan, DeepSeek API, Google AI plan (Antigravity) |
| 44-lessons-metalwork-3-4 | 4 | 12,014,246 | 182,923 | 0.00 | 7.06 | 30 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 45-lessons-construction-1-2 | 4 | 12,466,584 | 191,709 | 0.00 | 8.10 | 41 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), Claude plan, Google AI plan (Antigravity), OpenCode Go plan |
| 59-lesson-kit | 8 | 0 | 0 | 0.00 | 0.00 | 41 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 60-arabic-font | 2 | 0 | 0 | 0.00 | 0.00 | 1 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 61-font-choice | 5 | 0 | 0 | 0.00 | 0.00 | 49 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 62-lesson-media | 9 | 0 | 0 | 0.00 | 0.00 | 196 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 63-lesson-editor | 12 | 0 | 0 | 0.00 | 0.00 | 302 | 0 | 0 | 0 | 0 | 0 | Claude (plan not recorded), OpenCode Go plan |
| 64-lesson-pictures | 12 | 107,973,372 | 646,493 | 0.79 | 12.28 | 340 | 38 | 6 | 24 | 38 | 16 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| 65-lesson-picture-slots | 9 | 39,151,158 | 328,871 | 0.46 | 11.02 | 138 | 41 | 0 | 0 | 51 | 0 | DeepSeek API, Duet credit, GitHub Actions (free, public repo) |
| _orchestration | 3 | 75,813,359 | 226,037 | 0.00 | 44.96 | 65 | 0 | 0 | 0 | 0 | 0 | Claude plan (Project Sanad thread) |
| _project-chat | 8 | 78,146,028 | 201,259 | 0.00 | 49.71 | 0 | 0 | 0 | 0 | 0 | 0 | Claude plan |
| _workflow | 11 | 68,625,697 | 503,561 | 0.00 | 54.93 | 18 | 0 | 0 | 0 | 0 | 0 | Claude plan |
| canada-911-note | 2 | 1,650,000 | 28,000 | 0.00 | 7.16 | 46 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| codespaces-setup | 2 | 2,810,000 | 40,000 | 0.00 | 12.04 | 46 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| emergency-links-fix | 2 | 2,160,000 | 35,000 | 0.00 | 9.34 | 42 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| lessons-all-to-antigravity | 1 | 800,000 | 12,000 | 0.00 | 3.44 | 10 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| lint-warnings-check | 1 | 2,200,000 | 25,000 | 0.00 | 9.30 | 15 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| mistakes-gate-habits-audit | 2 | 9,595,000 | 205,000 | 0.00 | 42.48 | 58 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| opener-check | 1 | 1,500,000 | 20,000 | 0.00 | 6.40 | 10 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| practicals-all-fields | 1 | 1,800,000 | 25,000 | 0.00 | 7.70 | 15 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| quality-rules-briefs-22-24 | 1 | 1,100,000 | 15,000 | 0.00 | 4.70 | 12 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| quiz-balance-check | 1 | 2,500,000 | 30,000 | 0.00 | 10.60 | 50 | 0 | 0 | 0 | 0 | 0 | Duet credit |
| repeat-checks | 1 | 2,600,000 | 50,000 | 0.00 | 3.86 | 20 | 0 | 0 | 0 | 0 | 0 | Claude plan (Project Sanad thread) |

## Every run

| Task | Round | Attempt | Role | Model | Started | Min | Wait (min) | Tests | Tokens in | Tokens out | Cost ($) | Paid by | List price ($) | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01-foundation | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 01-foundation | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 15:48 PC time | 8 |  |  |  |  |  | Gemini plan |  | finished |
| 01-foundation | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 01-foundation | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 16:02 PC time | 4 |  |  |  |  |  | Gemini plan |  | finished |
| 01-foundation | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 01-foundation | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 16:25 PC time | 2 |  |  |  |  |  | Gemini plan |  | finished |
| 02-database | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 17:38 PC time |  |  |  |  |  |  | Gemini plan |  |  |
| 02-database | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 17:48 PC time | 15 |  |  |  |  |  | Gemini plan |  | finished |
| 02-database | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 18:15 PC time | 16 |  |  |  |  |  | Gemini plan |  | finished |
| 02-database | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 02-database | 4 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 18:37 PC time | 6 |  |  |  |  |  | Gemini plan |  | finished |
| 03-design-shell | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 03-design-shell | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 19:09 PC time | 13 |  |  |  |  |  | Gemini plan |  | finished |
| 03-design-shell | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 03-design-shell | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 19:36 PC time | 8 |  |  |  |  |  | Gemini plan |  | finished |
| 04-accounts | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 04-accounts | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 19:53 PC time | 17 |  |  |  |  |  | Gemini plan |  | finished |
| 04-accounts | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 04-accounts | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 20:25 PC time | 8 |  |  |  |  |  | Gemini plan |  | finished |
| 05-uploads | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 05-uploads | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 21:09 PC time | 16 |  |  |  |  |  | Gemini plan |  | finished |
| 05-uploads | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 05-uploads | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 22:42 PC time | 7 |  |  |  |  |  | Gemini plan |  | finished |
| 05-uploads | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 05-uploads | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 23:04 PC time | 2 |  |  |  |  |  | Gemini plan |  | finished |
| 06-ai-core | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 06-ai-core | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 19:35 PC time | 14 |  |  |  |  |  | Gemini plan |  | finished |
| 06-ai-core | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 06-ai-core | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 19:58 PC time | 4 |  |  |  |  |  | Gemini plan |  | finished |
| 07-projects-home | 1 | 1 | worker | opencode-go/glm-5.3 | 2026-12-14 22:29 UTC | 21 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 07-projects-home | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 07-projects-home | 2 | 1 | worker | opencode-go/glm-5.3 | 2026-12-14 22:56 UTC | 4 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 07-projects-home | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 07-projects-home | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 01:51 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 08-ai-expert | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 08-ai-expert | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 02:38 PC time | 19 |  |  |  |  |  | Gemini plan |  | finished |
| 08-ai-expert | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 08-ai-expert | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 09:01 PC time | 7 |  |  |  |  |  | Gemini plan |  | finished |
| 08-ai-expert | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 08-ai-expert | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 09:44 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 08-ai-expert | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 08-ai-expert | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 10:00 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 08-ai-expert | 5 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 08-ai-expert | 5 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 10:27 PC time | 2 |  |  |  |  |  | Gemini plan |  | finished |
| 09-academy-basics | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 09-academy-basics | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 22:43 PC time | 25 |  |  |  |  |  | Gemini plan |  | finished |
| 09-academy-basics | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 09-academy-basics | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-14 23:39 PC time | 7 |  |  |  |  |  | Gemini plan |  | finished |
| 10-identification | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 10-identification | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 09:03 UTC | 26 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 09:29 UTC | 14 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 10-identification | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 11:36 UTC | 20 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 2 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 11:56 UTC | 16 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 10-identification | 3 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 12:27 UTC | 11 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 3 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 12:39 UTC | 30 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 10-identification | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 10-identification | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 19:35 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 10-identification | 4 |  | Opus fixer (follow-up) | claude-opus-5-5 | 2026-12-18 11:19 UTC (logged) | ~50 |  |  | ~2500000 | ~30000 |  | Duet credit | ~10.60 | flaky step fixed, 5 known failures cleared |
| 11-documents | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 02:39 PC time | 18 |  |  |  |  |  | Gemini plan |  | finished |
| 11-documents | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 08:58 PC time | 1 |  |  |  |  |  | Gemini plan |  | finished |
| 11-documents | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 11-documents | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 09:01 PC time | 6 |  |  |  |  |  | Gemini plan |  | finished |
| 11-documents | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 11-documents | 4 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 09:25 PC time | 7 |  |  |  |  |  | Gemini plan |  | finished |
| 12-manual-search | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 12-manual-search | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 18:09 UTC | 52 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 12-manual-search | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 19:03 UTC | 50 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 12-manual-search | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 20:00 UTC | 45 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 12-manual-search | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 20:46 UTC | 22 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 12-manual-search | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 21:18 UTC | 12 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 12-manual-search | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 21:31 UTC | 16 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 12-manual-search | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 12-manual-search | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 22:51 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 1, recorded as this round |
| 12-manual-search | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 12-manual-search | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 23:28 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 12-manual-search | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 12-manual-search | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 23:53 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 12-manual-search | 5 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 12-manual-search | 5 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 00:17 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 4, recorded as this round |
| 12-manual-search | 6 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 12-manual-search | 6 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 00:59 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 5, recorded as this round |
| 13-safety-claims | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 13-safety-claims | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 09:05 UTC | 42 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 09:47 UTC | 7 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 13-safety-claims | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 11:36 UTC | 18 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 2 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 11:55 UTC | 12 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 13-safety-claims | 3 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 12:27 UTC | 16 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 3 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 12:43 UTC | 27 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 13-safety-claims | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 13-safety-claims | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 19:35 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 13-safety-claims | 5 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 13-safety-claims | 5 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 18:30 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 4, recorded as this round |
| 13-safety-claims | 6 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 13-safety-claims | 6 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 22:35 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 5, recorded as this round |
| 13-safety-claims | 7 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 13-safety-claims | 7 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 23:13 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 6, recorded as this round |
| 14-guide-engine | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 14-guide-engine | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 23:29 UTC | 46 |  |  |  |  |  | OpenCode Go plan |  | stopped (exit code 124) |
| 14-guide-engine | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 00:16 UTC | 28 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 14-guide-engine | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 00:45 UTC | 45 |  |  |  |  |  | OpenCode Go plan |  | stopped (exit code 124) |
| 14-guide-engine | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 01:42 UTC | 15 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 14-guide-engine | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 01:57 UTC | 33 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 14-guide-engine | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 02:38 UTC | 34 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 14-guide-engine | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 03:13 UTC | 43 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 14-guide-engine | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 14-guide-engine | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 04:47 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 1, recorded as this round |
| 14-guide-engine | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 14-guide-engine | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 05:13 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 14-guide-engine | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 14-guide-engine | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 05:32 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 15-workspace | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-17 03:56 UTC | 74 | 0.1 |  | 51813908 | 248241 |  | OpenCode Go plan | 0.9566 | finished; checks FAILED |
| 15-workspace | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-17 05:10 UTC | 34 | 0.0 |  | 25100085 | 185952 |  | OpenCode Go plan | 0.5364 | finished; checks FAILED |
| 15-workspace | 1 | 1 | checks |  | 2026-12-17 05:45 UTC | 7 | 0.3 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 15-workspace | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-17 05:52 UTC | 35 | 0.0 |  | 13899834 | 71897 |  | OpenCode Go plan | 0.2657 | finished; checks FAILED |
| 15-workspace | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-17 06:28 UTC | 25 | 0.1 |  | 14682942 | 93445 |  | OpenCode Go plan | 0.3058 | finished; checks FAILED |
| 15-workspace | 1 | 2 | checks |  | 2026-12-17 06:53 UTC | 8 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 15-workspace | 1 | 3 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-17 07:02 UTC | 26 | 0.0 |  | 8201768 | 47582 |  | OpenCode Go plan | 0.2095 | finished; checks FAILED |
| 15-workspace | 1 | 3 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-17 07:29 UTC | 29 | 0.0 | 81 | 10357905 | 66309 |  | OpenCode Go plan | 0.2270 | finished; checks FAILED |
| 15-workspace | 1 | 3 | checks |  | 2026-12-17 07:58 UTC | 7 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 15-workspace | 1 | 4 | worker (stronger model) | opencode-go/grok-4.7 | 2026-12-17 08:05 UTC | 9 | 0.0 |  | 7628348 | 51550 |  | OpenCode Go plan |  | stopped (exit code 1) |
| 15-workspace | 1 | 4 | worker (stronger model) | opencode-go/grok-4.7 | 2026-12-17 08:15 UTC | 0 | 0.0 |  | 0 | 0 |  | OpenCode Go plan |  | stopped (exit code 1) |
| 15-workspace | 1 | 4 | worker (stronger model) | opencode-go/grok-4.7 | 2026-12-17 08:16 UTC | 1 | 0.0 |  | 0 | 0 |  | OpenCode Go plan |  | stopped (exit code 1) |
| 15-workspace | 1 | 4 | worker (stronger model) | opencode-go/grok-4.7 | 2026-12-17 08:18 UTC | 0 | 0.0 | 10 | 0 | 0 |  | OpenCode Go plan |  | stopped (exit code 1) |
| 15-workspace | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-17 15:09 UTC (logged) |  |  |  |  |  |  | Duet credit (owner's main chat; tokens not recorded) |  | CHANGES REQUIRED |
| 15-workspace | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-17 15:09 UTC (logged) |  |  | 5 |  |  |  | Duet credit (owner's main chat; tokens not recorded) |  | fix of round 1, recorded as this round |
| 15-workspace | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-17 15:09 UTC (logged) |  |  |  |  |  |  | Duet credit (owner's main chat; tokens not recorded) |  | CHANGES REQUIRED |
| 15-workspace | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-17 15:09 UTC (logged) |  |  | 7 |  |  |  | Duet credit (owner's main chat; tokens not recorded) |  | fix of round 2, recorded as this round |
| 15-workspace | 3 |  | Opus reviewer | claude-opus-5-5 | 2026-12-17 15:09 UTC (logged) |  |  |  |  |  |  | Duet credit (owner's main chat; tokens not recorded) |  | APPROVED |
| 16-visuals | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~32 | ~0 |  | ~3600000 | ~30000 |  | Duet credit | ~15.00 | CHANGES REQUIRED |
| 16-visuals | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 13:15 UTC | 44 | 0.0 |  | 53298955 | 275533 | 0.3834 | DeepSeek API | 0.7667 | finished; checks FAILED |
| 16-visuals | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 14:01 UTC | 41 | 0.0 |  | 23007851 | 139761 | 0.1918 | DeepSeek API | 0.3837 | finished; checks FAILED |
| 16-visuals | 1 | 1 | checks |  | 2026-12-17 14:42 UTC | 10 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 16-visuals | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 14:53 UTC | 6 | 0.2 |  | 4433886 | 40598 | 0.0642 | DeepSeek API | 0.1285 | finished; checks FAILED |
| 16-visuals | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 15:00 UTC | 4 | 0.2 |  | 2567995 | 37496 | 0.0490 | DeepSeek API | 0.0979 | finished; checks FAILED |
| 16-visuals | 1 | 2 | checks |  | 2026-12-17 15:04 UTC | 7 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 16-visuals | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-17 15:12 UTC | 21 | 0.0 |  | 11935499 | 66350 | 0.1032 | DeepSeek API | 0.2064 | finished; checks PASSED |
| 16-visuals | 1 | 3 | tester | deepseek/deepseek-flash | 2026-12-17 15:33 UTC | 3 | 0.1 |  | 746120 | 13402 | 0.0189 | DeepSeek API | 0.0378 | finished; checks PASSED |
| 16-visuals | 1 | 3 | checks |  | 2026-12-17 15:36 UTC | 8 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 16-visuals | 1 | 3 (fresh pass) | fresh tester | deepseek/deepseek-flash | 2026-12-17 15:46 UTC | 42 | 0.1 |  | 27824972 | 167702 | 0.2304 | DeepSeek API | 0.4608 | finished; checks FAILED |
| 16-visuals | 1 | 3 (fresh pass) | checks |  | 2026-12-17 16:28 UTC | 7 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 16-visuals | 1 | 4 | worker | deepseek/deepseek-flash | 2026-12-17 16:37 UTC | 3 | 0.0 | 27 | 1247285 | 12346 | 0.0255 | DeepSeek API | 0.0510 | finished |
| 16-visuals | 1 | 4 | fresh tester | deepseek/deepseek-flash | 2026-12-17 16:41 UTC | 3 | 0.0 | 114 | 874648 | 19987 | 0.0294 | DeepSeek API | 0.0587 | finished |
| 16-visuals | 1 | 4 | checks |  | 2026-12-17 16:44 UTC | 8 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 16-visuals | 2 |  | Opus reviewer | claude-opus-5-5 |  | ~35 | ~0 |  | ~1300000 | ~18000 |  | Duet credit | ~5.56 | APPROVED |
| 16-visuals | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-17 17:46 | ~25 | ~0 | 2 | ~1500000 | ~20000 |  | Duet credit | ~6.40 | fix of round 1, recorded as this round |
| 16-visuals | 3 |  | Opus reviewer | claude-opus-5-5 |  | ~15 | ~0 |  | ~150000 | ~6000 |  | Duet credit | ~0.72 | APPROVED |
| 16-visuals | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-17 18:30 | ~20 | ~0 | 0 | ~700000 | ~10000 |  | Duet credit | ~3.00 | fix of round 2, recorded as this round |
| 17-live-assistant | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~12 | ~255 |  | ~180000 | ~9000 |  | Duet credit | ~0.90 | CHANGES REQUIRED |
| 17-live-assistant | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 19:46 UTC | 53 | 0.1 |  | 59518895 | 289897 | 0.4210 | DeepSeek API | 0.8421 | finished; checks FAILED |
| 17-live-assistant | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 20:40 UTC | 31 | 0.0 |  | 15933180 | 129676 | 0.1603 | DeepSeek API | 0.3206 | finished; checks FAILED |
| 17-live-assistant | 1 | 1 | checks |  | 2026-12-17 21:11 UTC | 25 | 0.4 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 17-live-assistant | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 21:38 UTC | 28 | 0.0 |  | 18251728 | 81017 | 0.1461 | DeepSeek API | 0.2922 | finished; checks FAILED |
| 17-live-assistant | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 22:07 UTC | 3 | 0.0 |  | 1570986 | 26778 | 0.0389 | DeepSeek API | 0.0778 | finished; checks FAILED |
| 17-live-assistant | 1 | 2 | checks |  | 2026-12-17 22:10 UTC | 19 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 17-live-assistant | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-17 22:30 UTC | 30 | 0.0 |  | 9859541 | 89308 | 0.1065 | DeepSeek API | 0.2129 | finished; checks FAILED |
| 17-live-assistant | 1 | 3 | tester | deepseek/deepseek-flash | 2026-12-17 23:02 UTC | 4 | 0.3 |  | 1991034 | 44221 | 0.0475 | DeepSeek API | 0.0951 | finished; checks FAILED |
| 17-live-assistant | 1 | 3 | checks |  | 2026-12-17 23:06 UTC | 14 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 17-live-assistant | 1 | 4 | worker (stronger model) | deepseek/deepseek-v4-pro | 2026-12-17 23:21 UTC | 25 | 0.3 | 18 | 10114823 | 61895 | 0.4357 | DeepSeek API | 0.8715 | finished |
| 17-live-assistant | 1 | 4 | tester | deepseek/deepseek-flash | 2026-12-17 23:47 UTC | 3 | 0.1 | 76 | 1354886 | 37520 | 0.0427 | DeepSeek API | 0.0855 | finished |
| 17-live-assistant | 1 | 4 | checks |  | 2026-12-17 23:51 UTC | 28 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 17-live-assistant | 2 |  | Opus reviewer | claude-opus-5-5 |  | ~40 | ~0 |  | ~400000 | ~25000 |  | Duet credit | ~2.10 | APPROVED |
| 17-live-assistant | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 05:25 UTC (logged) |  |  | 4 |  |  |  | Duet credit (tokens counted in round 2 review line) |  | fix 1 of 3 |
| 17-live-assistant | 2 |  | Opus reviewer (second reader) | claude-opus-5-5 | 2026-12-18 05:25 UTC (logged) | ~4 |  |  | ~240000 | ~10000 |  | Duet credit | ~1.16 | found 3 gaps in the fix before hand-back |
| 18-records-memory | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~25 | ~0 |  | ~420000 | ~14000 |  | Duet credit | ~1.96 | CHANGES REQUIRED |
| 18-records-memory | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 13:16 UTC | 63 | 0.0 |  | 74105570 | 305491 | 0.4668 | DeepSeek API | 0.9337 | finished; checks FAILED |
| 18-records-memory | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 14:20 UTC | 33 | 0.1 |  | 15085863 | 127654 | 0.1623 | DeepSeek API | 0.3246 | finished; checks FAILED |
| 18-records-memory | 1 | 1 | checks |  | 2026-12-17 14:53 UTC | 8 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 18-records-memory | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 15:02 UTC | 6 | 0.0 |  | 2936282 | 37307 | 0.0526 | DeepSeek API | 0.1052 | finished; checks FAILED |
| 18-records-memory | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 15:09 UTC | 2 | 0.2 |  | 979383 | 29007 | 0.0360 | DeepSeek API | 0.0721 | finished; checks FAILED |
| 18-records-memory | 1 | 2 | checks |  | 2026-12-17 15:11 UTC | 11 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 18-records-memory | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-17 15:24 UTC | 2 | 0.0 |  | 769977 | 10279 | 0.0174 | DeepSeek API | 0.0349 | finished; checks FAILED |
| 18-records-memory | 1 | 3 | tester | deepseek/deepseek-flash | 2026-12-17 15:27 UTC | 2 | 0.0 |  | 532107 | 23285 | 0.0268 | DeepSeek API | 0.0536 | finished; checks FAILED |
| 18-records-memory | 1 | 3 | checks |  | 2026-12-17 15:29 UTC | 11 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 18-records-memory | 1 | 4 | worker (stronger model) | deepseek/deepseek-v4-pro | 2026-12-17 15:42 UTC | 5 | 0.1 | 13 | 842705 | 15673 | 0.0824 | DeepSeek API | 0.1647 | finished |
| 18-records-memory | 1 | 4 | tester | deepseek/deepseek-flash | 2026-12-17 15:48 UTC | 2 | 0.0 | 71 | 335682 | 9274 | 0.0146 | DeepSeek API | 0.0292 | finished |
| 18-records-memory | 1 | 4 | checks |  | 2026-12-17 15:50 UTC | 8 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 18-records-memory | 2 |  | Opus reviewer | claude-opus-5-5 |  | ~25 | ~0 |  | ~300000 | ~12000 |  | Duet credit | ~1.44 | APPROVED |
| 18-records-memory | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-17 16:41 | ~35 | ~0 | 0 | ~600000 | ~12000 |  | Duet credit | ~2.64 | fix of round 1, recorded as this round |
| 19-irrigation | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~30 | ~168 |  | ~450000 | ~30000 |  | Duet credit | ~2.40 | CHANGES REQUIRED |
| 19-irrigation | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 19:46 UTC | 62 | 0.0 |  | 50257978 | 318084 | 0.3908 | DeepSeek API | 0.7816 | finished; checks FAILED |
| 19-irrigation | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 20:50 UTC | 27 | 0.2 |  | 14446401 | 166308 | 0.1848 | DeepSeek API | 0.3696 | finished; checks FAILED |
| 19-irrigation | 1 | 1 | checks |  | 2026-12-17 21:17 UTC | 20 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 19-irrigation | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 21:38 UTC | 57 | 0.0 |  | 15014301 | 84421 | 0.1227 | DeepSeek API | 0.2453 | finished; checks FAILED |
| 19-irrigation | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 22:36 UTC | 4 | 0.1 |  | 1845008 | 40356 | 0.0464 | DeepSeek API | 0.0929 | finished; checks FAILED |
| 19-irrigation | 1 | 2 | checks |  | 2026-12-17 22:40 UTC | 13 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 19-irrigation | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-17 22:54 UTC | 38 | 0.1 |  | 8499608 | 63954 | 0.0850 | DeepSeek API | 0.1701 | finished; checks FAILED |
| 19-irrigation | 1 | 3 | tester | deepseek/deepseek-flash | 2026-12-17 23:34 UTC | 4 | 0.1 |  | 931816 | 31470 | 0.0348 | DeepSeek API | 0.0695 | finished; checks FAILED |
| 19-irrigation | 1 | 3 | checks |  | 2026-12-17 23:38 UTC | 16 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 19-irrigation | 1 | 4 | worker (stronger model) | deepseek/deepseek-v4-pro | 2026-12-17 23:55 UTC | 29 | 0.0 | 25 | 3625635 | 37090 | 0.1879 | DeepSeek API | 0.3757 | finished; checks PASSED |
| 19-irrigation | 1 | 4 | tester | deepseek/deepseek-flash | 2026-12-18 00:25 UTC | 2 | 0.1 |  | 610142 | 19490 | 0.0225 | DeepSeek API | 0.0450 | finished; checks PASSED |
| 19-irrigation | 1 | 4 | checks |  | 2026-12-18 00:27 UTC | 27 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 19-irrigation | 1 | 4 (fresh pass) | tester | deepseek/deepseek-flash | 2026-12-18 00:56 UTC | 8 | 0.0 | 61 | 10031765 | 86743 | 0.1213 | DeepSeek API | 0.2425 | stopped (exit code 1) |
| 19-irrigation | 1 | 4 (fresh pass) | checks |  | 2026-12-18 01:04 UTC | 25 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 19-irrigation | 2 |  | Opus reviewer | claude-opus-5-5 |  | ~40 | ~0 |  | ~400000 | ~20000 |  | Duet credit | ~2.00 | APPROVED |
| 19-irrigation | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 05:17 | ~55 | ~0 | 7 | ~1500000 | ~45000 |  | Duet credit | ~6.90 | fix of round 1, recorded as this round |
| 19-irrigation | 3 |  | Opus reviewer | claude-opus-5-5 |  | ~25 | ~0 |  | ~150000 | ~8000 |  | Duet credit | ~0.76 | APPROVED |
| 19-irrigation | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 06:05 | ~20 | ~14 | 0 | ~300000 | ~8000 |  | Duet credit | ~1.36 | fix of round 2, recorded as this round |
| 20-five-industries | 1 |  | Opus reviewer | claude-opus-5-5 |  | 14 | ~4 |  | ~420000 | ~9000 |  | Duet credit | ~1.86 | CHANGES REQUIRED |
| 20-five-industries | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-18 06:23 UTC | 50 | 0.1 |  | 64195109 | 189009 | 0.3951 | DeepSeek API | 0.7903 | finished; checks FAILED |
| 20-five-industries | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-18 07:14 UTC | 31 | 0.1 |  | 23124721 | 156987 | 0.2100 | DeepSeek API | 0.4200 | finished; checks FAILED |
| 20-five-industries | 1 | 1 | checks |  | 2026-12-18 07:46 UTC | 19 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 20-five-industries | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-18 08:06 UTC | 29 | 0.3 | 24 | 15563368 | 73410 | 0.1252 | DeepSeek API | 0.2504 | finished |
| 20-five-industries | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-18 08:37 UTC | 4 | 0.1 | 57 | 3805495 | 46475 | 0.0651 | DeepSeek API | 0.1303 | finished |
| 20-five-industries | 1 | 2 | checks |  | 2026-12-18 08:41 UTC | 19 | 0.3 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 20-five-industries | 2 |  | Opus reviewer | claude-opus-5-5 |  | 30 | ~0 |  | ~450000 | ~18000 |  | Duet credit | ~2.16 | CHANGES REQUIRED |
| 20-five-industries | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 09:52 | 45 | ~0 | 2 | ~900000 | ~25000 |  | Duet credit | ~4.10 | fix of round 1, recorded as this round |
| 20-five-industries | 3 |  | Opus reviewer | claude-opus-5-5 |  | 14 | ~0 |  | ~280000 | ~9000 |  | Duet credit | ~1.30 | APPROVED |
| 20-five-industries | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 10:30 | 15 | ~17 | 0 | ~350000 | ~8000 |  | Duet credit | ~1.56 | fix of round 2, recorded as this round |
| 20-five-industries-opus-parts | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-18 11:35 UTC (logged) | ~12 |  |  | ~90000 | ~6000 |  | Duet credit | ~0.48 | changes-required |
| 20-five-industries-opus-parts | 1 |  | Opus helper (build + 2 fixes) | claude-opus-5-5 | 2026-12-18 11:35 UTC (logged) | ~75 |  |  | ~6000000 | ~120000 |  | Duet credit | ~26.40 | Opus parts brought into main |
| 20-five-industries-opus-parts | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-18 11:35 UTC (logged) | ~12 |  |  | ~60000 | ~5000 |  | Duet credit | ~0.34 | changes-required |
| 20-five-industries-opus-parts | 3 |  | Opus reviewer | claude-opus-5-5 | 2026-12-18 11:35 UTC (logged) | ~12 |  |  | ~95000 | ~5000 |  | Duet credit | ~0.48 | approved |
| 21-academy-full |  |  | Opus brief sharpening | claude-opus-5-5 | 2026-12-18 11:33 UTC (logged) | ~7 |  |  | ~3500000 | ~12000 |  | Duet credit | ~14.24 | builder notes added to BRIEF.md |
| 21-academy-full | 1 |  | Opus reviewer | claude-opus-5-5 |  | 45 | ~2049 |  | ~1600000 | ~30000 |  | Duet credit | ~7.00 | CHANGES REQUIRED |
| 21-academy-full | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-18 12:26 UTC | 90 | 0.1 |  | 87605313 | 302500 | 0.5284 | DeepSeek API | 1.0568 | stopped (exit code 124) |
| 21-academy-full | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-18 13:57 UTC | 52 | 0.1 |  | 39647819 | 176520 | 0.2875 | DeepSeek API | 0.5749 | finished; checks FAILED |
| 21-academy-full | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-18 14:51 UTC | 39 | 0.3 |  | 43673990 | 239129 | 0.3404 | DeepSeek API | 0.6808 | finished; checks FAILED |
| 21-academy-full | 1 | 1 | checks |  | 2026-12-18 15:30 UTC | 19 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 21-academy-full | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-18 15:50 UTC | 36 | 0.1 | 15 | 16440719 | 100416 | 0.1381 | DeepSeek API | 0.2763 | finished |
| 21-academy-full | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-18 16:28 UTC | 4 | 0.1 | 44 | 3530673 | 44258 | 0.0592 | DeepSeek API | 0.1185 | finished |
| 21-academy-full | 1 | 2 | checks |  | 2026-12-18 16:33 UTC | 20 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 21-academy-full | 2 |  | Opus reviewer | claude-opus-5-5 |  | 15 | ~0 |  | ~180000 | ~12000 |  | Duet credit | ~0.96 | CHANGES REQUIRED |
| 21-academy-full | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 04:16 | 50 | ~0 | 0 | ~1300000 | ~35000 |  | Duet credit | ~5.90 | fix of round 1, recorded as this round |
| 21-academy-full | 3 |  | Opus reviewer | claude-opus-5-5 |  | 5 | ~0 |  | ~150000 | ~4000 |  | Duet credit | ~0.68 | CHANGES REQUIRED |
| 21-academy-full | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 04:21 |  |  | 0 |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 21-academy-full | 4 |  | Opus reviewer | claude-opus-5-5 |  | 4 | ~0 |  | ~45000 | ~3000 |  | Duet credit | ~0.24 | APPROVED |
| 21-academy-full | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 04:41 | 30 | ~0 | 0 | ~400000 | ~8000 |  | Duet credit | ~1.76 | fix of round 3, recorded as this round |
| 21-word-list-fix | 1 |  | Opus helper (fix + 2 review fixes) | claude-opus-5-5 | 2026-12-18 12:55 UTC (logged) | ~75 |  |  | ~5500000 | ~110000 |  | Duet credit | ~24.20 | word list fixed, merged |
| 21-word-list-fix | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-18 12:55 UTC (logged) | ~4 |  |  | ~200000 | ~8000 |  | Duet credit | ~0.96 | changes-required |
| 21-word-list-fix | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-18 12:55 UTC (logged) | ~9 |  |  | ~205000 | ~8000 |  | Duet credit | ~0.98 | changes-required, fixed |
| 22-skills | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 07:47 UTC | 61 | 0.1 |  | 95675601 | 349930 | 0.5502 | DeepSeek API | 1.1004 | finished |
| 22-skills | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 08:49 UTC | 13 | 0.1 |  | 1508301 | 17366 | 0.0250 | DeepSeek API | 0.0500 | finished; checks FAILED |
| 22-skills | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-20 09:03 UTC | 51 | 0.2 |  | 40561358 | 245112 | 0.3129 | DeepSeek API | 0.6258 | finished; checks FAILED |
| 22-skills | 1 | 1 | checks |  | 2026-12-20 09:55 UTC | 58 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 22-skills | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 10:54 UTC | 91 | 0.2 |  | 31149950 | 110682 | 0.1983 | DeepSeek API | 0.3966 | stopped (exit code 124) |
| 22-skills | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 12:25 UTC | 35 | 0.1 |  | 12874779 | 64511 | 0.1105 | DeepSeek API | 0.2211 | finished |
| 22-skills | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 13:02 UTC | 24 | 0.1 |  | 4274342 | 30030 | 0.0506 | DeepSeek API | 0.1012 | finished; checks PASSED |
| 22-skills | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-20 13:28 UTC | 3 | 0.1 |  | 2313159 | 24637 | 0.0382 | DeepSeek API | 0.0764 | finished; checks PASSED |
| 22-skills | 1 | 2 | checks |  | 2026-12-20 13:31 UTC | 29 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 22-skills | 1 | 2 (fresh pass) | fresh tester | deepseek/deepseek-flash | 2026-12-20 14:04 UTC | 38 | 0.2 |  | 28743613 | 140931 | 0.2143 | DeepSeek API | 0.4286 | finished; checks FAILED |
| 22-skills | 1 | 2 (fresh pass) | checks |  | 2026-12-20 14:42 UTC | 30 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 22-skills | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-20 15:13 UTC | 33 | 0.1 | 26 | 2720686 | 12081 | 0.0272 | DeepSeek API | 0.0544 | finished |
| 22-skills | 1 | 3 | fresh tester | deepseek/deepseek-flash | 2026-12-20 15:47 UTC | 2 | 0.1 | 105 | 724130 | 8695 | 0.0155 | DeepSeek API | 0.0311 | finished |
| 22-skills | 1 | 3 | checks |  | 2026-12-20 15:49 UTC | 30 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 22-skills | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20T15:16:20Z | 22 |  |  | ~230000 | ~14000 |  | Duet credit | ~1.20 | CHANGES REQUIRED |
| 22-skills | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-20T15:46:13Z | 42 | ~0 | 18 | ~420000 | ~38000 |  | Duet credit | ~2.44 | fix of round 1, recorded as this round |
| 22-skills | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20T16:55:35Z | 6 | ~24 |  | ~75000 | ~5000 |  | Duet credit | ~0.40 | APPROVED |
| 22-skills+24-global-search |  |  | Opus brief sharpening | claude-opus-5-5 | 2026-12-20 04:15 UTC (logged) | ~25 |  |  | ~4500000 | ~25000 |  | Duet credit | ~18.50 | builder notes added to both BRIEF.md files |
| 22-skills+24-global-search |  |  | Opus brief recheck after 21/23 merged | claude-opus-5-5 | 2026-12-20 05:36 UTC (logged) | ~6 |  |  | ~1000000 | ~6000 |  | Duet credit | ~4.12 | recheck notes added to both BRIEF.md files |
| 23-regional | 1 |  | Opus reviewer | claude-opus-5-5 |  | 45 | ~2113 |  | ~650000 | ~30000 |  | Duet credit | ~3.20 | CHANGES REQUIRED |
| 23-regional | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-18 12:32 UTC | 71 | 0.1 |  | 94991477 | 316936 | 0.5578 | DeepSeek API | 1.1156 | finished; checks FAILED |
| 23-regional | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-18 13:45 UTC | 53 | 0.1 |  | 51661704 | 240679 | 0.3568 | DeepSeek API | 0.7137 | finished; checks FAILED |
| 23-regional | 1 | 1 | checks |  | 2026-12-18 14:38 UTC | 20 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 23-regional | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-18 15:00 UTC | 29 | 0.1 | 21 | 6326646 | 40197 | 0.0650 | DeepSeek API | 0.1300 | finished |
| 23-regional | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-18 15:30 UTC | 3 | 0.2 | 74 | 1914047 | 24475 | 0.0403 | DeepSeek API | 0.0806 | finished |
| 23-regional | 1 | 2 | checks |  | 2026-12-18 15:34 UTC | 17 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 23-regional | 2 |  | Opus reviewer | claude-opus-5-5 |  | 6 | ~0 |  | ~120000 | ~8000 |  | Duet credit | ~0.64 | APPROVED |
| 23-regional | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 04:48 | 65 | ~0 | 3 | ~6000000 | ~100000 |  | Duet credit | ~26.00 | fix of round 1, recorded as this round |
| 23-regional | 3 |  | Opus reviewer | claude-opus-5-5 |  | 1 | ~2 |  | ~45000 | ~4000 |  | Duet credit | ~0.26 | APPROVED |
| 23-regional | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 05:21 |  |  | 0 |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 24-global-search | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 17:19 UTC | 91 | 0.1 |  | 124968685 | 424238 | 0.6957 | DeepSeek API | 1.3913 | stopped (exit code 124) |
| 24-global-search | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 18:50 UTC | 67 | 0.1 |  | 20149358 | 98607 | 0.1565 | DeepSeek API | 0.3129 | finished |
| 24-global-search | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 19:58 UTC | 1 | 0.1 |  | 731905 | 9709 | 0.0185 | DeepSeek API | 0.0370 | finished; checks FAILED |
| 24-global-search | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-20 20:00 UTC | 31 | 0.1 |  | 17635642 | 146401 | 0.1752 | DeepSeek API | 0.3503 | finished; checks FAILED |
| 24-global-search | 1 | 1 | checks |  | 2026-12-20 20:31 UTC | 22 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 24-global-search | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 20:54 UTC | 58 | 0.2 |  | 23069396 | 114661 | 0.1689 | DeepSeek API | 0.3378 | finished |
| 24-global-search | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 21:53 UTC | 25 | 0.2 | 32 | 2638410 | 17595 | 0.0336 | DeepSeek API | 0.0673 | finished |
| 24-global-search | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-20 22:19 UTC | 4 | 0.2 | 43 | 1822642 | 54183 | 0.0592 | DeepSeek API | 0.1184 | finished |
| 24-global-search | 1 | 2 | checks |  | 2026-12-20 22:24 UTC | 23 | 0.3 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 24-global-search | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 22:56 UTC | ~52 | 0 |  | ~4200000 | ~30000 |  | Duet credit | ~17.40 | APPROVED |
| 24-global-search | 2 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-20 23:38 |  |  | 4 |  |  |  | on the review's row |  | the round 1 review's own fix, recorded as this round |
| 24-global-search | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 23:40 UTC | ~6 | 1 |  | ~260000 | ~7000 |  | Duet credit | ~1.18 | APPROVED |
| 24-global-search | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-20 23:45 |  |  | 0 |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 24-global-search | 3 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 23:46 UTC | ~3 | 1 |  | ~90000 | ~4000 |  | Duet credit | ~0.44 | APPROVED |
| 25-community | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-21 12:39 UTC | 91 | 0.1 |  | 78613653 | 334311 |  | OpenCode Go plan | 1.0745 | stopped (exit code 124) |
| 25-community | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-21 14:11 UTC | 70 | 0.1 |  | 32695373 | 115645 |  | OpenCode Go plan | 0.4682 | finished |
| 25-community | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-21 15:22 UTC | 5 | 0.3 | 12 | 1857963 | 27533 |  | OpenCode Go plan | 0.0853 | finished; checks FAILED |
| 25-community | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-21 15:28 UTC | 75 | 0.1 |  | 40387589 | 202570 |  | OpenCode Go plan | 0.6581 | finished; checks FAILED |
| 25-community | 1 | 1 | checks |  | 2026-12-21 16:43 UTC | 22 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 25-community | 1 | 2 (tester fix) | tester (fixing) | opencode-go/deepseek-v4.1-flash | 2026-12-21 17:07 UTC | 90 | 0.1 | 47 | 28364032 | 90320 |  | OpenCode Go plan | 0.3928 | stopped (exit code 124) |
| 25-community | 1 | 2 (tester fix) | checks |  | 2026-12-21 18:38 UTC | 62 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 25-community | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-21 19:41 UTC | 82 |  |  | ~7000000 | ~60000 |  | Duet credit | ~29.20 | APPROVED |
| 25-community | 2 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-21 21:01 |  |  | 1 |  |  |  | on the review's row |  | the round 1 review's own fix, recorded as this round |
| 25-community | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-21 21:02 UTC | ~16 | 1 |  | ~450000 | ~12000 |  | Duet credit | ~2.04 | APPROVED |
| 26-moderation | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-21 21:24 UTC | 91 | 0.1 |  | 154582874 | 542121 |  | OpenCode Go plan | 2.0202 | stopped (exit code 124) |
| 26-moderation | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-21 22:55 UTC | 91 | 0.1 |  | 42890750 | 155004 |  | OpenCode Go plan | 0.6215 | stopped (exit code 124) |
| 26-moderation | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 00:26 UTC | 68 | 0.1 |  | 49608986 | 151448 |  | OpenCode Go plan | 0.6456 | finished |
| 26-moderation | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 01:35 UTC | 30 | 0.1 | 19 | 4572299 | 34036 |  | OpenCode Go plan | 0.1199 | finished; checks FAILED |
| 26-moderation | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-22 02:06 UTC | 84 | 0.1 |  | 48741664 | 184455 |  | OpenCode Go plan | 0.6822 | stopped (exit code 1) |
| 26-moderation | 1 | 1 | checks |  | 2026-12-22 03:30 UTC | 40 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 26-moderation | 1 | 2 (tester fix) | tester (fixing) | opencode-go/deepseek-v4.1-flash | 2026-12-22 04:13 UTC | 45 | 0.4 | 51 | 25543281 | 86193 |  | OpenCode Go plan | 0.3622 | finished |
| 26-moderation | 1 | 2 (tester fix) | checks |  | 2026-12-22 04:58 UTC | 47 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 26-moderation | 1 |  | Opus reviewer (stopped) | claude-opus-5-5 | 2026-12-22 05:49 UTC | ~61 |  |  | ~24000000 | ~95000 |  | Claude plan (Project Sanad thread) | ~16.06 | stopped at the Claude 5-hour limit before its verdict; made the first fixes, full checks passed (run 50986259859); on 5.5 by mistake. Its share of a measured difference (36.6M in, 34.8M cached, 134,799 out, USD 21.17 with the next row) is an estimate |
| 26-moderation | 1 |  | Opus reviewer | claude-opus-5-6 | 2026-12-22 08:07 UTC | ~105 | 140 |  | ~8000000 | ~95000 |  | Claude plan (Project Sanad thread) | ~22.22 | APPROVED; share of a measured total for the three reviews and this thread, 08:05-11:30 UTC: 13.69M in, 9.92M cached, 152,521 out, USD 25.88 at API prices; the split is an estimate |
| 26-moderation | 2 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-22 09:50 |  |  | 20 |  |  |  | on the review's row |  | the round 1 review's own fix, recorded as this round |
| 26-moderation | 2 |  | Opus reviewer | claude-opus-5-6 | 2026-12-22 09:52 UTC | 86 | 1 |  | ~3000000 | ~35000 |  | Claude plan (Project Sanad thread) | ~6.76 | APPROVED (lean re-review, one more fix); share of a measured total for the three reviews and this thread, 08:05-11:30 UTC: 13.69M in, 9.92M cached, 152,521 out, USD 25.88 at API prices; the split is an estimate |
| 26-moderation | 3 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-22 11:18 |  |  | 1 |  |  |  | on the review's row |  | the round 2 review's own fix, recorded as this round |
| 26-moderation | 3 |  | Opus reviewer | claude-opus-5-6 | 2026-12-22 11:20 UTC | ~9 | 2 |  | ~600000 | ~12000 |  | Claude plan (Project Sanad thread) | ~1.30 | APPROVED (lean check of the last fix); share of a measured total for the three reviews and this thread, 08:05-11:30 UTC: 13.69M in, 9.92M cached, 152,521 out, USD 25.88 at API prices; the split is an estimate |
| 27-studio-plans | 0 |  | brief sharpening | claude-opus-5-6 | 2026-12-22 05:11 UTC (logged) | ~7 |  |  | ~2800000 | ~38000 |  | Claude plan (Project Sanad thread) | ~3.66 | builder notes and content brief added; estimate (steps x conversation size, no usage data in this session); the first reads ran on Opus 5.5 |
| 27-studio-plans | 0 |  | following a build | claude-opus-5-6 | 2026-12-22 12:32 UTC (logged) |  |  |  | 609945 | 490 |  | Claude plan | 0.16 | owner's note that the text was started, 12:06 UTC (measured; conversation: Build Sanad phase 3 tasks) |
| 27-studio-plans | 0 |  | wake-up | claude-opus-5-6 | 2026-12-22 12:33 UTC (logged) |  |  |  | 614182 | 372 |  | Claude plan | 0.14 | 2 messages from other conversations, 12:19 and 12:22 UTC, one short answer each, with 307,000 tokens of history (still in the cache) (measured; conversation: Build Sanad phase 3 tasks) |
| 27-studio-plans | 0 |  | records and merge | claude-opus-5-6 | 2026-12-23 09:19 UTC (logged) |  |  |  | 18300000 | 85500 |  | Claude plan | 38.68 | 22 Dec 12:33 to 23 Dec 09:19 UTC: cost page clash fixed, reviews prepared and followed, merge; measured total less the three reviews' own estimates; last turn not included (conversation: Build Sanad phase 3 tasks) |
| 27-studio-plans | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 11:30 UTC | 90 | 0.1 |  | 184090236 | 489955 |  | OpenCode Go plan | 1.9962 | stopped (exit code 124) |
| 27-studio-plans | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 13:01 UTC | 90 | 0.1 |  | 128513852 | 262846 |  | OpenCode Go plan | 1.3914 | stopped (exit code 124) |
| 27-studio-plans | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 14:32 UTC | 91 | 0.1 |  | 152368957 | 255775 |  | OpenCode Go plan | 1.4874 | stopped (exit code 124) |
| 27-studio-plans | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-22 16:04 UTC | 71 | 0.1 | 44 | 90898901 | 172116 |  | OpenCode Go plan | 0.9436 | finished; checks FAILED |
| 27-studio-plans | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-22 17:16 UTC | 85 | 0.3 |  | 120945736 | 269345 |  | OpenCode Go plan | 1.2714 | finished; checks FAILED |
| 27-studio-plans | 1 | 1 | checks |  | 2026-12-22 18:41 UTC | 68 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 27-studio-plans | 1 | 2 (tester fix) | tester (fixing) | opencode-go/deepseek-v4.1-flash | 2026-12-22 19:50 UTC | 90 | 0.1 | 54 | 73949709 | 151051 |  | OpenCode Go plan | 0.7543 | stopped (exit code 124) |
| 27-studio-plans | 1 | 2 (tester fix) | checks |  | 2026-12-22 21:21 UTC | 62 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 27-studio-plans | 1 |  | Opus reviewer | claude-opus-5-6 | 2026-12-23 04:18 UTC | 163 | 0 |  | ~7800000 | ~160000 |  | Claude plan (Project Sanad thread) | ~8.66 | APPROVED |
| 27-studio-plans | 2 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-23 07:02 |  |  | 24 |  |  |  | on the review's row |  | the round 1 review's own fix, recorded as this round |
| 27-studio-plans | 2 |  | Opus reviewer | claude-opus-5-6 | 2026-12-23 07:03 UTC | 75 | 0 |  | ~4000000 | ~40000 |  | Claude plan (Project Sanad thread) | ~4.72 | APPROVED |
| 27-studio-plans | 3 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-23 08:14 |  |  | 2 |  |  |  | on the review's row |  | the round 2 review's own fix, recorded as this round |
| 27-studio-plans | 3 |  | Opus reviewer | claude-opus-5-6 | 2026-12-23 08:14 UTC | 6 | 0 |  | ~600000 | ~14000 |  | Claude plan (Project Sanad thread) | ~1.41 | APPROVED |
| 28-hardening | 0 |  | brief sharpening | claude-opus-5-6 | 2026-12-22 05:12 UTC (logged) | ~5 |  |  | ~1700000 | ~24000 |  | Claude plan (Project Sanad thread) | ~2.38 | builder notes and content brief added; estimate (steps x conversation size) |
| 28-hardening | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 15:54 UTC (logged) |  |  |  | 6171573 | 56498 |  | Claude plan | 4.51 | Two builders for task 28: role files, scripts, tests, pull request 16 (measured; conversation: Split Sanad task 28 between builders) |
| 28-hardening | 0 |  | following a build | claude-opus-5-6 | 2026-12-24 18:33 UTC (logged) |  |  |  | 8653576 | 24525 |  | Claude plan | 10.07 | taking over, brief compared and corrected, start, restart of the joining step, notices passed on (measured; conversation: Build Sanad hardening and user guides, from 23 Dec 14:12 UTC) |
| 28-hardening | 0 |  | review | claude-opus-5-6 | 2026-12-24 21:58 UTC (logged) |  |  |  | 25085899 | 184750 |  | Claude plan | 26.87 | round 2's review with its fixes and full checks, its start and its records; the review's own row (~12M tokens) is a rough guess of the same usage, so do not add both (measured; conversation: Build Sanad hardening and user guides, from 23 Dec 14:12 UTC) |
| 28-hardening | 0 |  | review | claude-opus-5-6 | 2026-12-25 02:10 UTC (logged) |  |  |  | 22554740 | 221387 |  | Claude plan | 24.94 | reviews of rounds 3 and 4, both Opus fixes with full checks, and their records; the reviews' and fixes' own rows are rough guesses of the same usage, so do not add both (measured; conversation: Build Sanad hardening and user guides, from 23 Dec 14:12 UTC) |
| 28-hardening | 0 |  | orchestrator | claude-opus-5-6 | 2026-12-25 03:30 UTC (logged) | ~15 |  |  | ~6300000 | ~20000 |  | Claude plan | ~4.00 | 25 Dec 02:10 to 03:30 UTC: rounds 5 and 6 started and followed, handover; estimate (steps x conversation size). The two reviews and the merge have their own rows |
| 28-hardening | 0 |  | review | claude-opus-5-6 | 2026-12-25 05:32 UTC (logged) |  |  |  | 17504683 | 83849 |  | Claude plan | 20.67 | rounds 5 to 7: reviews, merge with main, file split, records, handover; includes the estimated orchestrator row and the helpers' own rows, so do not add them (measured; conversation: Build Sanad hardening and user guides, from 23 Dec 14:12 UTC) |
| 28-hardening | 1 | 1 (builder 2) | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 14:15 UTC | 151 | 0.3 |  | 226006151 | 457553 |  | OpenCode Go plan | 2.2733 | stopped (exit code 124) |
| 28-hardening | 1 | 1 (builder 1) | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 14:15 UTC | 120 | 0.1 |  | 84764915 | 425312 |  | OpenCode Go plan | 1.1446 | finished |
| 28-hardening | 1 | 1 (builder 2) | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 16:15 UTC | 3 | 0.1 |  | 1213851 | 14130 |  | OpenCode Go plan | 0.0544 | finished |
| 28-hardening | 1 | 1 (builder 1) | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 16:46 UTC | 130 | 0.1 |  | 128374030 | 229600 |  | OpenCode Go plan | 1.2439 | finished |
| 28-hardening | 1 | 1 (builder 1) | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 18:57 UTC | 43 | 0.1 |  | 5970896 | 32792 |  | OpenCode Go plan | 0.1167 | finished |
| 28-hardening | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 19:41 UTC | 151 | 0.1 |  | 88601969 | 152515 |  | OpenCode Go plan | 0.8767 | stopped (exit code 124) |
| 28-hardening | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-23 22:13 UTC | 151 | 0.2 |  | 125895684 | 235550 |  | OpenCode Go plan | 1.2094 | stopped (exit code 124) |
| 28-hardening | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-24 00:44 UTC | 151 | 0.1 |  | 97626406 | 220115 |  | OpenCode Go plan | 1.0040 | stopped (exit code 124) |
| 28-hardening | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-24 03:18 UTC | 151 | 0.1 |  | 20733600 | 67066 |  | OpenCode Go plan | 0.2707 | stopped (exit code 124) |
| 28-hardening | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-24 05:49 UTC | 143 | 0.1 |  | 26580282 | 95063 |  | OpenCode Go plan | 0.3590 | finished |
| 28-hardening | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-24 08:13 UTC | 151 | 0.1 |  | 25522852 | 91439 |  | OpenCode Go plan | 0.3358 | stopped (exit code 124) |
| 28-hardening | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-24 10:44 UTC | 126 | 0.1 | 77 | 28115073 | 78750 |  | OpenCode Go plan | 0.3352 | finished; checks FAILED |
| 28-hardening | 2 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-24 12:52 UTC | 114 | 0.1 |  | 113696578 | 297338 |  | OpenCode Go plan | 1.2862 | finished; checks FAILED |
| 28-hardening | 2 | 1 | checks |  | 2026-12-24 14:46 UTC | 66 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 28-hardening | 2 | 2 (tester fix) | tester (fixing) | opencode-go/deepseek-v4.1-flash | 2026-12-24 15:54 UTC | 76 | 0.1 | 26 | 26397135 | 95576 |  | OpenCode Go plan | 0.3521 | finished |
| 28-hardening | 2 | 2 (tester fix) | checks |  | 2026-12-24 17:10 UTC | 81 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 28-hardening | 2 |  | Opus reviewer | claude-opus-5-6 | 2026-12-24 18:40 UTC | 198 | 5 |  | ~12000000 | ~150000 |  | Claude plan | ~51.00 | APPROVED |
| 28-hardening | 3 |  | Opus reviewer's own fix | claude-opus-5-5 | 2026-12-24 21:57 |  |  | 23 |  |  |  | on the review's row |  | the round 2 review's own fix, recorded as this round |
| 28-hardening | 3 |  | Opus reviewer | claude-opus-5-6 | 2026-12-24 22:00 UTC | 35 | 2 |  | ~5000000 | ~50000 |  | Claude plan | ~21.00 | CHANGES REQUIRED |
| 28-hardening | 4 |  | Opus fixer | claude-opus-5-6 | 2026-12-24 22:34 UTC | 103 | 0 | 6 | ~5000000 | ~50000 |  | Claude plan | ~21.00 | fix of round 3, recorded as this round |
| 28-hardening | 4 |  | Opus reviewer | claude-opus-5-6 | 2026-12-25 00:20 UTC | 6 | 0 |  | ~900000 | ~20000 |  | Claude plan | ~4.00 | CHANGES REQUIRED |
| 28-hardening | 5 |  | Opus fixer | claude-opus-5-6 | 2026-12-25 00:26 UTC | 105 | 0 | 25 | ~7000000 | ~95000 |  | Claude plan | ~29.90 | fix of round 4, recorded as this round |
| 28-hardening | 5 |  | Opus reviewer | claude-opus-5-6 | 2026-12-25 02:11 UTC | 6 | 1 |  | ~900000 | ~22000 |  | Claude plan | ~4.04 | APPROVED |
| 28-hardening | 6 |  | Opus fixer | claude-opus-5-6 | 2026-12-25 02:18 UTC | 66 | 0 | 0 | ~1200000 | ~16000 |  | Claude plan | ~5.12 | fix of round 5, recorded as this round |
| 28-hardening | 6 |  | Opus reviewer | claude-opus-5-6 | 2026-12-25 03:23 UTC | 5 | 0 |  | ~600000 | ~12000 |  | Claude plan | ~2.64 | APPROVED |
| 28-hardening | 7 |  | Opus fixer | claude-opus-5-6 | 2026-12-25 04:31 UTC | 53 | 63 | 14 | ~900000 | ~20000 |  | Claude plan | ~4.00 | fix of round 6, recorded as this round |
| 28-hardening | 7 |  | Opus reviewer | claude-opus-5-6 | 2026-12-25 05:24 UTC | 7 | 1 |  | ~400000 | ~11000 |  | Claude plan | ~1.82 | APPROVED |
| 29-fix-library | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~12 | ~194 |  | ~250000 | ~6000 |  | Duet credit | ~1.12 | CHANGES REQUIRED |
| 29-fix-library | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 19:47 UTC | 90 | 0.1 |  | 86799898 | 264513 | 0.4868 | DeepSeek API | 0.9736 | stopped (exit code 124) |
| 29-fix-library | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 21:18 UTC | 30 | 0.1 |  | 24014851 | 130899 | 0.1852 | DeepSeek API | 0.3704 | finished; checks FAILED |
| 29-fix-library | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 21:50 UTC | 28 | 0.4 |  | 20714662 | 163519 | 0.2018 | DeepSeek API | 0.4037 | finished; checks FAILED |
| 29-fix-library | 1 | 1 | checks |  | 2026-12-17 22:18 UTC | 22 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 29-fix-library | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 22:41 UTC | 20 | 0.1 |  | 3666717 | 37218 | 0.0488 | DeepSeek API | 0.0975 | finished; checks PASSED |
| 29-fix-library | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 23:02 UTC | 4 | 0.0 |  | 748419 | 32400 | 0.0328 | DeepSeek API | 0.0656 | finished; checks PASSED |
| 29-fix-library | 1 | 2 | checks |  | 2026-12-17 23:06 UTC | 19 | 0.3 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 29-fix-library | 1 | 2 (fresh pass) | fresh tester | deepseek/deepseek-flash | 2026-12-17 23:28 UTC | 35 | 0.0 |  | 24723569 | 134927 | 0.1991 | DeepSeek API | 0.3982 | finished; checks FAILED |
| 29-fix-library | 1 | 2 (fresh pass) | checks |  | 2026-12-18 00:03 UTC | 21 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 29-fix-library | 1 | 3 | worker | deepseek/deepseek-flash | 2026-12-18 00:25 UTC | 27 | 0.3 | 6 | 6347887 | 54402 | 0.0730 | DeepSeek API | 0.1459 | finished |
| 29-fix-library | 1 | 3 | fresh tester | deepseek/deepseek-flash | 2026-12-18 00:54 UTC | 4 | 0.1 | 93 | 974529 | 27293 | 0.0337 | DeepSeek API | 0.0674 | finished |
| 29-fix-library | 1 | 3 | checks |  | 2026-12-18 00:58 UTC | 19 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 29-fix-library | 2 |  | Opus reviewer | claude-opus-5-5 |  | ~35 | ~0 |  | ~420000 | ~12000 |  | Duet credit | ~1.92 | APPROVED |
| 29-fix-library | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-18 05:13 | ~25 | ~4 | 11 | ~400000 | ~15000 |  | Duet credit | ~1.90 | fix of round 1, recorded as this round |
| 30-lessons-automotive-1-2 | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 08:49 PC time | 36 |  |  |  |  |  | Gemini plan |  | finished |
| 30-lessons-automotive-1-2 | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 10:28 PC time | 15 |  |  |  |  |  | Gemini plan |  | stopped (exit code 3) |
| 30-lessons-automotive-1-2 | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 30-lessons-automotive-1-2 | 3 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 13:29 UTC | 1 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 30-lessons-automotive-1-2 | 3 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 13:31 UTC | 19 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 30-lessons-automotive-1-2 | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 14:13 PC time | 18 |  |  |  |  |  | Gemini plan |  | finished |
| 30-lessons-automotive-1-2 | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 30-lessons-automotive-1-2 | 4 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 14:13 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 3, recorded as this round |
| 31-lessons-automotive-3-4 |  | PR 3 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-20 12:36 UTC | 6 | 0 |  | 9042436 | 73389 | 0.1267 | DeepSeek API | 0.2534 | verdict FAIL (exit code 1) |
| 31-lessons-automotive-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 14:26 UTC | 50 |  |  | ~9000000 | ~70000 |  | Duet credit | ~37.40 | APPROVED |
| 32-lessons-plumbing-1-2 | 1 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 08:50 PC time | 31 |  |  |  |  |  | Gemini plan |  | finished |
| 32-lessons-plumbing-1-2 | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 32-lessons-plumbing-1-2 | 2 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 09:32 PC time | 2 |  |  |  |  |  | Gemini plan |  | finished |
| 32-lessons-plumbing-1-2 | 3 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 10:27 PC time | 16 |  |  |  |  |  | Gemini plan |  | stopped (exit code 3) |
| 32-lessons-plumbing-1-2 | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 32-lessons-plumbing-1-2 | 4 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 13:29 UTC | 6 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 32-lessons-plumbing-1-2 | 4 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 13:36 UTC | 23 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 32-lessons-plumbing-1-2 | 4 | 1 | worker | agy gemini-4-neon-high | 2026-12-15 14:14 PC time | 17 |  |  |  |  |  | Gemini plan |  | finished |
| 32-lessons-plumbing-1-2 | 5 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 32-lessons-plumbing-1-2 | 5 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 19:35 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 4, recorded as this round |
| 33-lessons-plumbing-3-4 |  | PR 2 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-20 12:37 UTC | 7 | 0 |  | 6458231 | 110181 | 0.1299 | DeepSeek API | 0.2598 | verdict FAIL (exit code 1) |
| 33-lessons-plumbing-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20T14:26Z | ~65 |  |  | ~8000000 | ~70000 |  | Duet credit | ~33.40 | APPROVED |
| 34-lessons-appliances-1-2 |  | 2026-12-20-34-lessons-appliances-1-2-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-20 20:20 UTC | 24 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 48; quota not visible (read Antigravity Settings > Models) |
| 34-lessons-appliances-1-2 |  | PR 4 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-20 22:44 UTC | 7 | 0 |  | 7361601 | 145322 | 0.1585 | DeepSeek API | 0.3171 | verdict FAIL (exit code 1) |
| 34-lessons-appliances-1-2 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 23:09 UTC | ~50 |  |  | ~7000000 | ~110000 |  | Duet credit | ~30.20 | APPROVED |
| 35-lessons-appliances-3-4 |  | 2026-12-22-35-lessons-appliances-3-4-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-22 14:04 UTC | 19 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 40; quota not visible (read Antigravity Settings > Models) |
| 35-lessons-appliances-3-4 | 0 |  | review | claude-opus-5-6 | 2026-12-23 16:09 UTC (logged) |  |  |  | 3656017 | 69162 |  | Claude plan | 5.59 | Opus review of the appliance lessons, levels 3-4; half of the conversation's measured total, as both sets were reviewed together (measured; conversation: Review Sanad appliance and electrical lessons) |
| 35-lessons-appliances-3-4 |  | PR 17 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-23 17:26 UTC | 17 | 0 |  | 7384115 | 133357 |  | OpenCode Go plan | 0.2911 | verdict FAIL (exit code 1) |
| 35-lessons-appliances-3-4 | 0 |  | fixes | claude-opus-5-6 | 2026-12-23 19:24 UTC (logged) |  |  |  | 3435036 | 53099 |  | Claude plan | 3.51 | 55 weak quiz questions in sets 35 and 37 rewritten and reviewed (measured; conversation: quiz fixes for sets 35 and 37) |
| 35-lessons-appliances-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 36-lessons-electrical-1-2 |  | 2026-12-21-36-lessons-electrical-1-2-1 | Gemini agent (lessons) | Gemini (Antigravity) | 2026-12-21 14:11 UTC | 22 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 48; quota not visible (read Antigravity Settings > Models) |
| 36-lessons-electrical-1-2 |  | PR 6 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-21 17:17 UTC | 11 | 0 |  | 13663860 | 182572 | 0.2066 | DeepSeek API | 0.4133 | verdict FAIL (exit code 1) |
| 36-lessons-electrical-1-2 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-21 18:05 UTC | ~60 | 37 |  | ~8000000 | ~140000 |  | Duet credit | ~34.80 | APPROVED |
| 37-lessons-electrical-3-4 |  | 2026-12-22-37-lessons-electrical-3-4-1 | Gemini agent (lessons) | Google Antigravity default Gemini model | 2026-12-22 14:04 UTC | 19 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 44; quota not visible (read Antigravity Settings > Models) |
| 37-lessons-electrical-3-4 | 0 |  | review | claude-opus-5-6 | 2026-12-23 16:10 UTC (logged) |  |  |  | 3656018 | 69162 |  | Claude plan | 5.59 | Opus review of the electrical lessons, levels 3-4; the other half; last turn not included (measured; conversation: Review Sanad appliance and electrical lessons) |
| 37-lessons-electrical-3-4 |  | PR 18 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-23 17:26 UTC | 12 | 0 |  | 5554010 | 91299 |  | OpenCode Go plan | 0.2364 | verdict FAIL (exit code 1) |
| 37-lessons-electrical-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 38-lessons-agriculture-1 |  | 2026-12-21-38-lessons-agriculture-1-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-21 14:12 UTC | 22 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 46; quota not visible (read Antigravity Settings > Models) |
| 38-lessons-agriculture-1 |  | PR 7 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-21 17:17 UTC | 12 | 0 |  | 15106855 | 216899 | 0.2410 | DeepSeek API | 0.4820 | verdict FAIL (exit code 1) |
| 38-lessons-agriculture-1 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-21 18:05 UTC | ~110 |  |  | ~4500000 | ~150000 |  | Duet credit | ~21.00 | APPROVED |
| 39-lessons-agriculture-2 |  | 2026-12-23-39-lessons-agriculture-2-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-23 16:04 UTC | 18 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 50; quota not visible (read Antigravity Settings > Models) |
| 39-lessons-agriculture-2 |  | PR 20 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-23 17:27 UTC | 19 | 0 |  | 10149231 | 132707 |  | OpenCode Go plan | 0.3221 | verdict FAIL (exit code 1) |
| 39-lessons-agriculture-2 | 0 |  | review | claude-opus-5-6 | 2026-12-23 18:14 UTC (logged) |  |  |  | 5937986 | 73446 |  | Claude plan | 6.88 | Opus review of the agriculture lessons, level 2: 25 lessons in English and Arabic; last short turn not included (measured; conversation: Review Sanad agriculture level 2 lessons) |
| 39-lessons-agriculture-2 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 40-lessons-agriculture-3-4 |  | 2026-12-23-40-lessons-agriculture-3-4-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-23 21:03 UTC | 35 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 100; quota not visible (read Antigravity Settings > Models) |
| 40-lessons-agriculture-3-4 |  | PR 25 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-23 21:59 UTC | 12 | 0 |  | 8737214 | 84870 |  | OpenCode Go plan | 0.2690 | verdict FAIL (exit code 1) |
| 40-lessons-agriculture-3-4 | 0 |  | review | claude-opus-5-6 | 2026-12-23 23:31 UTC (logged) |  |  |  | 10261478 | 99033 |  | Claude plan | 11.01 | Opus review of the advanced agriculture lessons, levels 3-4; last turn not included (measured; conversation: Review Sanad advanced agriculture lessons) |
| 40-lessons-agriculture-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 41-lessons-carpentry-1-2 |  | 2026-12-21-41-lessons-carpentry-1-2-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-21 19:30 UTC | 24 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 52; quota not visible (read Antigravity Settings > Models) |
| 41-lessons-carpentry-1-2 |  | PR 9 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-21 23:39 UTC | 8 | 0 |  | 10035590 | 137266 | 0.1690 | DeepSeek API | 0.3381 | verdict FAIL (exit code 1) |
| 41-lessons-carpentry-1-2 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-22 03:09 UTC | ~18 | 201 |  | ~21500000 | ~80000 |  | Claude plan | ~10.58 | APPROVED |
| 41-lessons-carpentry-1-2 | 1 |  | lesson review | claude-opus-5-6 | 2026-12-22 05:05 UTC (logged) | ~9 |  |  | ~3200000 | ~27000 |  | Claude plan | ~2.74 | merged; last read, waiting on checks, records and merge; estimate (steps x conversation size). The session's measured total up to 04:50 UTC, almost all Opus 5.5 and logged as the two review rows of 41 and 43: 48.66M in (47.30M cached), 178k out, 23.75 USD at API prices, paid by the plan |
| 42-lessons-carpentry-3-4 |  | 2026-12-23-42-lessons-carpentry-3-4-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-23 17:06 UTC | 20 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 40; quota not visible (read Antigravity Settings > Models) |
| 42-lessons-carpentry-3-4 |  | PR 22 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-23 17:45 UTC | 20 | 0 |  | 11761918 | 152782 |  | OpenCode Go plan | 0.3496 | verdict FAIL (exit code 1) |
| 42-lessons-carpentry-3-4 | 0 |  | review | claude-opus-5-6 | 2026-12-23 18:52 UTC (logged) |  |  |  | 5039672 | 72739 |  | Claude plan | 6.52 | Opus review of the advanced carpentry lessons, levels 3-4; last turn not included (measured; conversation: Review Sanad advanced carpentry lessons) |
| 42-lessons-carpentry-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 43-lessons-metalwork-1-2 |  | 2026-12-21-43-lessons-metalwork-1-2-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-21 20:16 UTC | 24 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 52; quota not visible (read Antigravity Settings > Models) |
| 43-lessons-metalwork-1-2 |  | PR 10 | lesson tester (agent PR) | deepseek/deepseek-flash | 2026-12-21 23:38 UTC | 9 | 0 |  | 11165670 | 145442 | 0.1750 | DeepSeek API | 0.3499 | verdict FAIL (exit code 1) |
| 43-lessons-metalwork-1-2 | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-22 03:20 UTC | ~15 | 212 |  | ~26600000 | ~97000 |  | Claude plan | ~12.72 | APPROVED |
| 43-lessons-metalwork-1-2 | 1 |  | lesson review | claude-opus-5-6 | 2026-12-22 05:06 UTC (logged) | ~7 |  |  | ~2000000 | ~15000 |  | Claude plan | ~1.48 | merged; records, merge with carpentry, combined-tree tests and cost log; estimate (steps x conversation size) |
| 44-lessons-metalwork-3-4 |  | 2026-12-24-44-lessons-metalwork-3-4-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-24 04:47 UTC | 19 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 40; quota not visible (read Antigravity Settings > Models) |
| 44-lessons-metalwork-3-4 |  | PR 26 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-24 05:24 UTC | 11 | 0 |  | 7006387 | 78196 |  | OpenCode Go plan | 0.2135 | verdict FAIL (exit code 1) |
| 44-lessons-metalwork-3-4 | 0 |  | review | claude-opus-5-6 | 2026-12-24 06:03 UTC (logged) |  |  |  | 5007859 | 104727 |  | Claude plan | 6.85 | Opus review of the advanced metalwork lessons, levels 3-4; last turn not included (measured; conversation: Review Sanad advanced metalwork lessons) |
| 44-lessons-metalwork-3-4 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 45-lessons-construction-1-2 |  | 2026-12-24-45-lessons-construction-1-2-1 | Gemini agent (lessons) | Gemini (Google Antigravity) | 2026-12-24 04:48 UTC | 27 | n/a |  |  |  |  | Google AI plan (Antigravity) |  | lessons written 52; quota not visible (read Antigravity Settings > Models) |
| 45-lessons-construction-1-2 |  | PR 27 | lesson tester (agent PR) | opencode-go/deepseek-v4.1-flash | 2026-12-24 05:34 UTC | 14 | 0 |  | 6096309 | 104867 |  | OpenCode Go plan | 0.2292 | verdict FAIL (exit code 1) |
| 45-lessons-construction-1-2 | 0 |  | review | claude-opus-5-6 | 2026-12-24 06:08 UTC (logged) |  |  |  | 6370275 | 86842 |  | Claude plan | 7.87 | Opus review of the basic construction lessons, levels 1-2; last turn not included (measured; conversation: Review Sanad basic construction lessons) |
| 45-lessons-construction-1-2 | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 59-lesson-kit | 1 | 1 | worker | opencode-go/kimi-k3.1-pro | 2026-12-14 22:19 UTC | 19 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 59-lesson-kit | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 59-lesson-kit | 2 | 1 | worker | opencode-go/kimi-k3.1-pro | 2026-12-14 22:44 UTC | 1 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 59-lesson-kit | 3 | 1 | worker | opencode-go/kimi-k3.1-pro | 2026-12-14 23:01 UTC | 9 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 59-lesson-kit | 4 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 59-lesson-kit | 4 | 1 | worker | opencode-go/kimi-k3.1-pro | 2026-12-14 23:25 UTC | 12 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 59-lesson-kit | 5 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 59-lesson-kit | 5 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 02:08 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 4, recorded as this round |
| 60-arabic-font | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 60-arabic-font | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 10:36 UTC | 1 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 61-font-choice | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 12:28 UTC | 36 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 61-font-choice | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 61-font-choice | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 18:09 UTC | 13 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 61-font-choice | 3 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 61-font-choice | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-15 22:09 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 2, recorded as this round |
| 62-lesson-media | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 13:30 UTC | 42 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 62-lesson-media | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 14:13 UTC | 31 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 62-lesson-media | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 62-lesson-media | 2 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 18:08 UTC | 41 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 62-lesson-media | 2 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 18:50 UTC | 26 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 62-lesson-media | 2 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 19:25 UTC | 11 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 62-lesson-media | 2 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 19:38 UTC | 19 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 62-lesson-media | 2 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 20:04 UTC | 10 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 62-lesson-media | 2 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-15 20:15 UTC | 16 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 63-lesson-editor | 1 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | CHANGES REQUIRED |
| 63-lesson-editor | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-15 23:54 UTC | 46 |  |  |  |  |  | OpenCode Go plan |  | stopped (exit code 124) |
| 63-lesson-editor | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 00:40 UTC | 46 |  |  |  |  |  | OpenCode Go plan |  | stopped (exit code 124) |
| 63-lesson-editor | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 01:27 UTC | 45 |  |  |  |  |  | OpenCode Go plan |  | stopped (exit code 124) |
| 63-lesson-editor | 1 | 1 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 02:13 UTC | 37 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 63-lesson-editor | 1 | 1 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 02:51 UTC | 44 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 63-lesson-editor | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 03:45 UTC | 19 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 63-lesson-editor | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 04:05 UTC | 25 |  |  |  |  |  | OpenCode Go plan |  | finished; checks FAILED |
| 63-lesson-editor | 1 | 2 | worker | opencode-go/deepseek-v4.1-flash | 2026-12-16 04:42 UTC | 15 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 63-lesson-editor | 1 | 2 | tester | opencode-go/deepseek-v4.1-flash | 2026-12-16 04:58 UTC | 25 |  |  |  |  |  | OpenCode Go plan |  | finished |
| 63-lesson-editor | 2 |  | Opus reviewer | claude-opus-5-5 |  |  |  |  |  |  |  | Claude (plan not recorded) |  | APPROVED |
| 63-lesson-editor | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-16 06:02 |  |  |  |  |  |  | Claude (plan not recorded) |  | fix of round 1, recorded as this round |
| 64-lesson-pictures | 1 | 1 | checks |  | 2026-12-20 13:15 UTC | 0 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks cancelled (full) |
| 64-lesson-pictures | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-20 13:16 UTC | 69 | 0.1 |  | 70161170 | 306708 | 0.4562 | DeepSeek API | 0.9123 | finished; checks FAILED |
| 64-lesson-pictures | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-20 14:28 UTC | 60 | 0.1 |  | 23455645 | 137541 | 0.1887 | DeepSeek API | 0.3774 | finished; checks FAILED |
| 64-lesson-pictures | 1 | 1 | checks |  | 2026-12-20 15:28 UTC | 11 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 64-lesson-pictures | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-20 15:40 UTC | 24 | 0.3 | 24 | 10270946 | 60261 | 0.0952 | DeepSeek API | 0.1905 | finished |
| 64-lesson-pictures | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-20 16:06 UTC | 3 | 0.1 | 38 | 1935611 | 36983 | 0.0479 | DeepSeek API | 0.0957 | finished |
| 64-lesson-pictures | 1 | 2 | checks |  | 2026-12-20 16:10 UTC | 27 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 64-lesson-pictures | 1 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20T16:43:19Z | 26 |  |  | ~380000 | ~30000 |  | Duet credit | ~2.12 | CHANGES REQUIRED |
| 64-lesson-pictures | 2 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 17:46 UTC | 8 | 1 |  | ~150000 | ~9000 |  | Duet credit | ~0.78 | APPROVED |
| 64-lesson-pictures | 2 |  | Opus fixer | claude-opus-5-5 | 2026-12-20T17:01:08Z | 45 | ~0 | 1 | ~900000 | ~45000 |  | Duet credit | ~4.50 | fix of round 1, recorded as this round |
| 64-lesson-pictures | 3 |  | Opus reviewer | claude-opus-5-5 | 2026-12-20 18:56 UTC | 4 | 1 |  | ~120000 | ~6000 |  | Duet credit | ~0.60 | APPROVED |
| 64-lesson-pictures | 3 |  | Opus fixer | claude-opus-5-5 | 2026-12-20T17:51:08Z | 63 | ~3 | 15 | ~600000 | ~15000 |  | Duet credit | ~2.70 | fix of round 2, recorded as this round |
| 65-lesson-picture-slots | 1 |  | Opus reviewer | claude-opus-5-5 |  | ~30 | ~0 |  | ~2400000 | ~25000 |  | Duet credit | ~10.10 | APPROVED |
| 65-lesson-picture-slots | 1 | 1 | worker | deepseek/deepseek-flash | 2026-12-17 15:12 UTC | 16 | 0.0 |  | 10616448 | 79929 | 0.1287 | DeepSeek API | 0.2575 | finished; checks FAILED |
| 65-lesson-picture-slots | 1 | 1 | tester | deepseek/deepseek-flash | 2026-12-17 15:29 UTC | 14 | 0.0 |  | 12463103 | 109198 | 0.1523 | DeepSeek API | 0.3047 | finished; checks FAILED |
| 65-lesson-picture-slots | 1 | 1 | checks |  | 2026-12-17 15:43 UTC | 12 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 65-lesson-picture-slots | 1 | 2 | worker | deepseek/deepseek-flash | 2026-12-17 15:56 UTC | 23 | 0.0 | 0 | 5562061 | 32008 | 0.0586 | DeepSeek API | 0.1172 | finished; checks PASSED |
| 65-lesson-picture-slots | 1 | 2 | tester | deepseek/deepseek-flash | 2026-12-17 16:21 UTC | 1 | 0.1 |  | 694918 | 7928 | 0.0175 | DeepSeek API | 0.0351 | finished; checks PASSED |
| 65-lesson-picture-slots | 1 | 2 | checks |  | 2026-12-17 16:23 UTC | 16 | 0.1 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| 65-lesson-picture-slots | 1 | 2 (fresh pass) | tester | deepseek/deepseek-flash | 2026-12-17 16:41 UTC | 13 | 0.1 | 51 | 7414628 | 74808 | 0.1007 | DeepSeek API | 0.2013 | finished |
| 65-lesson-picture-slots | 1 | 2 (fresh pass) | checks |  | 2026-12-17 16:54 UTC | 13 | 0.0 |  |  |  |  | GitHub Actions (free, public repo) |  | checks success (full) |
| _orchestration | 0 |  | orchestrator | claude-opus-5-6 | 2026-12-22 05:12 UTC | ~40 |  |  | ~12600000 | ~40000 |  | Claude plan (Project Sanad thread) | ~8.00 | lesson tests with stand-in lessons, stall alert, cost log prices, start of the 26 review; share of the same measured difference |
| _orchestration | 0 |  | orchestrator | claude-opus-5-5 + 5-6 | 2026-12-22 05:12 UTC (logged) |  |  |  | 61123359 | 175537 |  | Claude plan (Project Sanad thread) | 32.04 | measured: this thread's own running total at 22 Dec 05:12 UTC (USD 31.84 at API prices). It covers the work since 03:08 UTC (lock taken back, task 26 checks, PR #11, stall watch, cost log, lesson tests) and maybe earlier work too: the total does not say when it starts. Later rows add only what came after |
| _orchestration | 0 |  | orchestrator | claude-opus-5-6 | 2026-12-22 08:05 UTC | ~25 |  |  | ~2090000 | ~10500 |  | Claude plan (Project Sanad thread) | ~4.92 | 26 merged, 27 brief checked and started; share of a measured total for the three reviews and this thread, 08:05-11:30 UTC: 13.69M in, 9.92M cached, 152,521 out, USD 25.88 at API prices; the split is an estimate |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-22 12:30 UTC (logged) |  |  |  | 13191077 | 32605 |  | Claude plan | 7.89 | 22 Dec 03:08 to 08:06 UTC, whole conversation (measured; conversation: project chat, from 22 Dec 03:08 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-22 12:30 UTC (logged) |  |  |  | 3506606 | 10469 |  | Claude plan | 2.08 | 22 Dec 11:32 to 12:24 UTC (measured; conversation: project chat, from 22 Dec 11:32 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-23 14:14 UTC (logged) |  |  |  | 30865620 | 70219 |  | Claude plan | 14.16 | 22 Dec 12:24 to 19:16 UTC (measured; conversation: project chat, from 22 Dec 11:32 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-23 14:14 UTC (logged) |  |  |  | 1814128 | 6559 |  | Claude plan | 1.62 | 22 Dec 21:03 to 23 Dec 05:03 UTC, whole conversation (measured; conversation: project chat, from 22 Dec 21:03 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-23 14:15 UTC (logged) |  |  |  | 2011088 | 6441 |  | Claude plan | 2.35 | 23 Dec 05:09 to 10:15 UTC, whole conversation (measured; conversation: project chat, from 23 Dec 05:09 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-23 22:31 UTC (logged) |  |  |  | 18773314 | 44416 |  | Claude plan | 13.78 | 23 Dec 14:07 to 22:12 UTC, whole conversation (measured; conversation: project chat, from 23 Dec 14:07 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-25 03:28 UTC (logged) |  |  |  | 3571659 | 12974 |  | Claude plan | 3.25 | 23 Dec 22:30 to 24 Dec 06:13 UTC, whole conversation (measured; conversation: project chat, from 23 Dec 22:30 UTC) |
| _project-chat | 0 |  | project chat | claude-opus-5-6 | 2026-12-25 03:29 UTC (logged) |  |  |  | 4412536 | 17576 |  | Claude plan | 4.58 | 24 Dec 14:49 to 19:56 UTC (measured; conversation: project chat, from 24 Dec 14:49 UTC) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 12:48 UTC (logged) |  |  |  | 3378708 | 35039 |  | Claude plan | 3.19 | one fresh conversation per task, short handoff note, cost log split by activity, fewer wake-ups (measured; conversation: Cut Claude usage per Sanad task) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 12:56 UTC (logged) |  |  |  | 2721874 | 18148 |  | Claude plan | 1.34 | small reads: short CLAUDE.md, reading lists for tasks and reviews, quiet logs (measured; conversation: Cut Claude usage per Sanad task) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 12:57 UTC (logged) | ~8 |  |  | ~2300000 | ~14000 |  | Claude plan | ~1.13 | log of small updates (UPDATES.md); estimate (steps x conversation size), not in the meter |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 13:59 UTC (logged) |  |  |  | 5733010 | 67633 |  | Claude plan | 4.58 | scripts that merge approved work, combine lesson clashes and start the next app task; last turn not included (measured; conversation: Automate Sanad merges and task starts) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 14:02 UTC (logged) |  |  |  | 5506661 | 69322 |  | Claude plan | 4.80 | emergency check sees words joined by a hidden character (pull request 13): built, two independent reviews, merged; replaces the estimate logged at 12:14 UTC; last turn not included (measured; conversation: Fix missed gas smell emergencies) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-22 16:10 UTC (logged) | ~10 |  |  | ~1000000 | ~25000 |  | Claude plan | ~1.48 | time limit of a run raised from 90 to 150 minutes; estimate (steps x conversation size), not in the meter |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-23 14:09 UTC (logged) |  |  |  | 13000026 | 38877 |  | Claude plan | 8.99 | removed the owner's email address from the public history, check that keeps it out, lesson sets 35 and 37 moved to the cleaned history; last turn not included (measured; conversation: Automate Sanad merges and task starts) |
| _workflow | 0 |  | workflow change | claude-opus-5-6 | 2026-12-23 18:57 UTC (logged) |  |  |  | 15089766 | 73334 |  | Claude plan | 6.84 | Lesson tester repaired and moved to the OpenCode Go plan, sets 35, 37 and 39 tested, 11 text and picture findings fixed, review pack reads every draft; the reviewer helper is included, last turn not (measured; conversation: Find why the lesson tester fails) |
| _workflow | 0 |  | side request | claude-opus-5-6 | 2026-12-24 18:30 UTC (logged) |  |  |  | 3706957 | 37026 |  | Claude plan | 4.06 | Visitor limits fixed, reviewed and merged; password reset by email built and reviewed, waits for task 28; same limit fix in app-features; last turn not included (measured; conversation: Fix sign-up limit and password reset) |
| _workflow | 0 |  | side request | claude-opus-5-6 | 2026-12-25 09:32 UTC (logged) |  |  |  | 3169998 | 20557 |  | Claude plan | 3.72 | the AI's suggested field shows its real certainty (pull request 28): fixed, reviewed, checked with task 28 and merged; last turn not included (measured; conversation: Fix the Unsure 1% field label) |
| _workflow | 0 |  | side request | claude-opus-5-6 | 2026-12-25 11:50 UTC (logged) |  |  |  | 13018697 | 104625 |  | Claude plan | 14.80 | Password reset by email fitted to task 28, reviewed, fully checked and merged; last turn not included (measured; conversation: Fix sign-up limit and password reset) |
| canada-911-note | 1 |  | Opus helper (Canada note, checks, merge) | claude-opus-5-5 | 2026-12-18 14:59 UTC (logged) | ~45 |  |  | ~1500000 | ~25000 |  | Duet credit | ~6.50 | Canada 9-1-1 note merged; Jordan 199 held (no source that opens from GitHub) |
| canada-911-note | 1 |  | Opus reviewer (fresh review) | claude-opus-5-5 | 2026-12-18 14:59 UTC (logged) | ~1 |  |  | ~150000 | ~3000 |  | Duet credit | ~0.66 | approved, 2 wording fixes |
| codespaces-setup | 1 |  | Opus helper (setup, tests, merge) | claude-opus-5-5 | 2026-12-18 16:50 UTC (logged) | ~40 |  |  | ~2500000 | ~30000 |  | Duet credit | ~10.60 | Codespaces auto setup merged; real dev container ready in ~70 s; full checks incl. all browser tests passed |
| codespaces-setup | 1 |  | Opus reviewer (2 fresh reviews) | claude-opus-5-5 | 2026-12-18 16:50 UTC (logged) | ~6 |  |  | ~310000 | ~10000 |  | Duet credit | ~1.44 | 5 fixes asked, then approved |
| emergency-links-fix | 1 |  | Opus helper (fix, checks, merge) | claude-opus-5-5 | 2026-12-18 14:27 UTC (logged) | ~40 |  |  | ~2000000 | ~30000 |  | Duet credit | ~8.60 | 4 emergency links replaced, merged |
| emergency-links-fix | 1 |  | Opus reviewer (fresh review) | claude-opus-5-5 | 2026-12-18 14:27 UTC (logged) | ~2 |  |  | ~160000 | ~5000 |  | Duet credit | ~0.74 | approved |
| lessons-all-to-antigravity | 1 |  | Opus helper (move the 13 lesson tasks left on the PC to the Antigravity agent, owner's ask) | claude-opus-5-5 | 2026-12-21 20:22 UTC | ~10 |  |  | ~800000 | ~12000 |  | Duet credit | ~3.44 | merged to main; queue 0 min (started 13 s after the coordinator's brief, 20 s after the owner's ask); REMOTE-AGENT files for 13 tasks, 40 now depends on 39; opener test 7 passed; wf.sh work refuses the moved tasks; no product change, so no GitHub full checks |
| lint-warnings-check | 1 |  | Opus helper (lint warnings compared with main, owner's ask) | claude-opus-5-5 | 2026-12-20 21:28 UTC | ~15 |  |  | ~2200000 | ~25000 |  | Duet credit | ~9.30 | merged to main; queue 0 min (started 15 s after the owner's ask); selftest 125 passed; no product change, so no GitHub full checks |
| mistakes-gate-habits-audit | 1 |  | Opus helper (build + audit + 2 review fixes) | claude-opus-5-5 | 2026-12-18 13:32 UTC (logged) | ~50 |  |  | ~9000000 | ~180000 |  | Duet credit | ~39.60 | gate, habit checks and audit merged |
| mistakes-gate-habits-audit | 1 |  | Opus reviewer (3 fresh reviews) | claude-opus-5-5 | 2026-12-18 13:32 UTC (logged) | ~8 |  |  | ~595000 | ~25000 |  | Duet credit | ~2.88 | 2 rounds of changes, then approved |
| opener-check | 1 |  | Opus helper (Agent PR opener: GitHub skipped timed runs; opened PR #4; every 10 min plus watching, owner's ask) | claude-opus-5-5 | 2026-12-20 22:41 UTC | ~10 |  |  | ~1500000 | ~20000 |  | Duet credit | ~6.40 | merged to main; queue 0 min (started 12 s after the owner's ask); opener test 7 passed, selftest 128 passed (1 needs the product libraries, not installed here); no product change, so no GitHub full checks |
| practicals-all-fields | 1 |  | Opus helper (practice tasks in every field and in lesson briefs 41-57, owner's ask) | claude-opus-5-5 | 2026-12-21 19:01 UTC | ~15 |  |  | ~1800000 | ~25000 |  | Duet credit | ~7.70 | merged to main; queue 0 min (started 13 s after the owner's ask); typecheck, lint on changed files, 299 academy and skills unit tests passed; agent quick check lessons electrical passed; no GitHub full checks (tests, one schema line and briefs only) |
| quality-rules-briefs-22-24 | 1 |  | Opus helper (3 quality rules: checklist, mistakes list, briefs 22 and 24) | claude-opus-5-5 | 2026-12-20 07:40 UTC (logged) | ~12 |  |  | ~1100000 | ~15000 |  | Duet credit | ~4.70 | rules and 7 checked links added to main |
| quiz-balance-check | 1 |  | Opus helper (automatic quiz balance check, owner's ask) | claude-opus-5-5 | 2026-12-20 15:51 UTC | ~50 |  |  | ~2500000 | ~30000 |  | Duet credit | ~10.60 | merged to main; queue 0 min (started 8 s after the owner's ask); GitHub full checks incl. all browser tests passed, run 50649009580 (queue 0.4 min, 19.4 min running) |
| repeat-checks | 0 |  | workflow change (automatic checks for repeated mistakes, owner's ask) | claude-opus-5-6 | 2026-12-22 05:40 UTC (logged) | ~20 |  |  | ~2600000 | ~50000 |  | Claude plan (Project Sanad thread) | ~3.86 | on main; estimate (steps x conversation size, no usage data in this session); self-test 137 passed |
