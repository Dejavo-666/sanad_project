# Safety word list fix (18 December 2026, owner's request "Fix the word list")

## What was wrong

The safety matcher only checked where a word STARTS, never where it ends, and it
let "ك" (like) stick to the front of any word. So:

- "أساس" (foundation) matched "أساسيات" (basics) and "الأساسية" (main);
- "under the car" matched "under the cartridge";
- "ك" + "بير" made "كبير" (big) a match for "بئر" (well);
- bare "خزان" / "water tank" / "storage tank" made every tank a confined space;
- "parking brake", "brake lights", "fuel flap", "fuel type", "السطح الخارجي" (outer
  surface) and "car fuse box" raised harmless lesson steps to high or professional-only.

Result: 32 of 64 academy lesson pairs (59 hands-on steps) failed the
"professional-only topic with hands-on steps" check.

## What changed

- New shared helper `product/src/modules/safety/word-match.ts`: a trigger matches only
  as whole words, with Arabic attached prefixes (و ف ب ل ال لل وال بال ...; lone ك
  removed), Arabic dual, plural, adjective and pronoun endings, and English plural and
  verb endings on the last word and on a leading verb of 4+ letters. Patterns are built
  lazily and checked against a substring anchor first (about 0.3 ms per message).
- `rules.ts` uses the helper for triggers and allOf words (the old token passes are gone).
- `content/safety/rules.json`: bare tank triggers replaced by specific ones (cleaning,
  washing, sanitising, entering a water or storage tank, EN and AR) plus an allOf
  (tank / well / pit + climb in, go down, sludge, النزول، سأدخل، أعقم ...); narrow,
  lesson-worded exceptions for parking brake, brake lights, fuel flap and fuel-type label,
  car fuse box, main battery, أساسيات/الأساسية/على أساس يومي, السطح الخارجي للأنبوب etc.;
  a brakes allOf for "parking brake does not hold / car rolls back / still moves";
  new triggers for missed dangers: "wrong fuel", "rooftop", "onto the roof", "فوق السطح",
  "اللوحة الكهربائية", "dig wells", "electrician", "drainage", "عجلة", "exposed wiring".
- Tests: `product/tests/unit/safety/word-match.test.ts`, 120 cases both ways (dangers
  that must keep their rule and a high level, in several forms per rule, EN and AR; and
  lesson false alarms that must not match).

## Safety proof

Every unit-test sentence and every example/guide text (8,695 texts) was run through the
old and the new rule list. Every danger the old list caught is still caught, apart from
accepted cases where nobody enters a tank ("the gas pipe near the water tank leaks":
the gas rule still makes it professional-only; "the tanks are on the roof"). The new list
also catches dangers the old missed ("climb inside it" after a farm tank, "well water,
I will climb down", "removing the wall", "repairing the roof", "climbing the roof",
"braking", "مكبح", "dig wells", the main electrical panel in Arabic).

Two fresh Opus reviews hunted for missed dangers. Review 1 found 7 (cleaning a water
tank, a parking brake that does not hold, a leaking fuel cap, على أساسات, roof wording,
rooftop); review 2 found more word forms (clean a water tank, أعقم الخزان, wrong fuel,
car still moves). All were fixed and added as tests (fix 2 of 3). 395 safety tests pass.

## Lessons still flagged (16 pairs, 31 steps) and why

True topic, correct to stay flagged (the lesson itself is about a professional-only
system; task 21 should keep these lessons observation-only, or the hands-on check needs
an exception for observation steps):
- auto-brake-wear-inspection, auto-dashboard-warning-lights (brake warning symbol),
  auto-high-risk-systems-awareness, auto-steering-fluid-and-feel, auto-tyre-inspection
  ("turn the steering wheel"), auto-four-stroke-engine-basics (timing belt),
  auto-air-cabin-filters (SRS harness nearby), plumb-water-heater-types (gas heater),
  plumb-fittings-threads-basics and plumb-pipe-materials ("near the water heater": an
  exception would also hide "a leak near the water heater").
- appl-safe-isolation and plumb-filter-pump-overview: "exposed wires" next to water or
  as an inspection item.

Wording fixes that would clear them (lesson content, not the word list):
- plumb-toilet-anatomy-care: "inside the tank" -> "inside the cistern".
- plumb-bathtub-floor-traps: "inside the well" -> "inside the trap body".
- appl-rating-plate, appl-safe-isolation: "الغلاية" -> "الغلاية الكهربائية" (kettle;
  bare غلاية is a boiler in the rules and tests).
- auto-fuses-relays-basics: "Map your fuse boxes" -> "Map your car's fuse boxes".
- auto-steering-fluid-and-feel: "إحساسه الأساسي" -> "إحساسه العام".

Also seen: the hands-on detector in `guides/checks.ts` counts "without loosening" as a
hands-on step. That is in the guide checks, not the word list; left for a later task.

Follow-up gaps from task 20 (OPUS-PARTS-FOLLOW-UP.md): "well water ... climb down" and
"... storage tank. I will climb inside it" are now caught. "Reset the breaker" after a
hand-off and Arabic second-person verbs after قبل are in the hand-off logic of
`guides/checks.ts`, not in the word list, so they are not part of this fix.

## Run usage

Run usage: model=claude-opus-5-5 tokens_in=~5500000 tokens_out=~110000 paid_by="Duet credit" minutes=~75 (helper, including 2 fixes)
Run usage: model=claude-opus-5-5 tokens_in=~200000 tokens_out=~8000 paid_by="Duet credit" minutes=~4 (fresh review 1, CHANGES REQUIRED)
Run usage: model=claude-opus-5-5 tokens_in=~205000 tokens_out=~8000 paid_by="Duet credit" minutes=~9 (fresh review 2, CHANGES REQUIRED, fixes then applied)
