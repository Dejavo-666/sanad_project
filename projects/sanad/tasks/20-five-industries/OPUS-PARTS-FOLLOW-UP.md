# Follow-up: the Opus build's best parts brought into main (18 December 2026)

Asked by the owner ("Start that task", main chat, 18 Dec). Done by an Opus helper in the owner's main chat on Duet
credit, outside the worker loop, on branch `claude/project-thread-b5wh1n` from main (the comparison branch
`claude/project-thread-2biumn` was not merged). Fresh Opus reviews in separate agents; fix cap 3 (2 used).

## What changed
- **Examples** (`content/examples/scenarios.json`): richer, realistic problem texts in English and Arabic (car brakes,
  PPR pipe leak, Bosch washer E18, UK socket, hot breaker panel, Mafraq farm). Required words now accept several
  wordings (`["earth", "earthing", ...]`); each example has a highest expected safety level (`maxRiskLevel`).
- **Manual links:** only links checked to open the real manual page are kept (Wavin Ekoplastik PPR installation
  manual PDF, FAO-56 irrigation manual). The Toyota, Bosch, Schneider and Netafim home pages were dropped.
- **Try an example** now posts to `/api/examples/[key]` (signed-in user, locale, 201/404/400/401 tested) instead of a
  server action; the assistant logs `assistant.farm_design_failed` instead of ignoring a farm-design error.
- **Too-high level check:** the result checker fails a level above the example's highest expected one ("false alarm?").
- **False professional-only alarms fixed:** أساسي (basic socket set), رافعة (car jack), the farm's well and storage
  tank, sandy loam (رملية), "socket set". Exceptions use the examples' exact wording only; probes prove real lifting,
  structural, well and tank work is still professional-only. Arabic keeps well = بئر.
- **Professional-only clause check:** main's stronger check kept; "Only a licensed electrician may open or replace the
  panel" is no longer flagged, and "the electrician's apprentice" or "you ... and replace" still are.
- **Rules for later tasks:** six habits in `templates/WORKER-RULES.md` (rules 11-16), `templates/TESTER-RULES.md`
  (step 8) and `MISTAKES-TO-AVOID.md` (items 21-26). Owner's content-quality rule for reviewers in
  `.claude/agents/supervisor.md` (step 5) and `scripts/cloud-review.sh` (CONTENT QUALITY line).

## Reviews
1. Review 1 (fresh Opus): CHANGES REQUIRED: exceptions too broad ("from the well", "من الخزان", "رافعة مقص",
   "أساسي"), E18 code, loose required words, a self-contradicting answer, apostrophe hand-off gap. Fix 1: 84a60b9.
   Run usage: model=claude-opus-5-5 tokens_in=~90000 tokens_out=~6000 paid_by="Duet credit" minutes=~12
2. Review 2 (fresh Opus): CHANGES REQUIRED: well and tank exceptions still too wide; more Arabic wordings; E18
   sentence. Fix 2: a40efe0. Run usage: model=claude-opus-5-5 tokens_in=~60000 tokens_out=~5000 paid_by="Duet credit" minutes=~12
3. Review 3 (fresh Opus): **APPROVED**. One clarity fix applied ("as step 5 below says" in cloud-review.sh).
   Run usage: model=claude-opus-5-5 tokens_in=~95000 tokens_out=~5000 paid_by="Duet credit" minutes=~12

## Known gaps (not fixed, for the owner)
- The hazard detector misses some wordings, also on main: English "well" without "the/a" ("Well water is cloudy, I
  will climb down"); a pronoun after the farm sentence ("...fills a storage tank. I will climb inside it");
  "reset the breaker" after a hand-off; Arabic second-person verbs after قبل. A later step could reword the farm tank
  as a pond (بركة تجميع) so two exceptions can go.

## Checks
Affected unit tests, typecheck and lint pass locally. Full checks on GitHub (typecheck, lint, every unit test, build,
every browser test on phone, tablet and desktop): see the merge commit message.

Run usage: model=claude-opus-5-5 tokens_in=~6000000 tokens_out=~120000 paid_by="Duet credit" minutes=~75
