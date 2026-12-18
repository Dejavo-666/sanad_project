# Report: sanad 17-live-assistant, fix attempt 4

## Summary

I fixed the four problems left from attempt 3 (F1, F2, F3 and the F4/T4 remainder) without touching anything else. The gas-leak proximity rule no longer swallows real gas leaks when a location or competing-substance word sits between "gas" and the leak word, the chemical-contact rule now understands contact described outside the pair (body part first, or contact verb outside the gap), and past fire-alarm tests now stay non-emergencies in English possessive and Arabic plural forms in both the assistant detection and the safety rules. All unit tests, typecheck, lint, the build and the browser tests pass; the only e2e failure is the pre-existing known failure in KNOWN-FAILURES.md.

## Steps

1. Read the failing tests `tests/unit/senior/17-live-assistant/fix-a3.test.ts` and the related `fix-a2.test.ts`, `emergency.edge.test.ts` and safety tests, then read the two places that implement the checks: `src/modules/assistant/service.ts` (`detectEmergencyActions`, `EMERGENCY_TRIGGERS`, `EMERGENCY_EXCEPTIONS`, `EMERGENCY_PROXIMITY`, `GAS_PROXIMITY_*`, `CHEMICAL_CONTACT_CONNECTORS`, `matchesEmergencyProximity`, `nearbyHasCompetitor`) and `content/safety/rules.json` (`fire_emergency` rule) read by `src/modules/safety/rules.ts` (`evaluateRules`).
2. Searched the whole product for every place of each problem before fixing (results below).
3. Fixed the three problems (details below), only in the two files that hold them.
4. Wrote `.handoff/QUICK-TESTS.txt` with the named test files plus the tests of the code I changed, and ran `wf-check` (quick check): typecheck, lint and the 11 listed test files all passed.
5. Emptied `.handoff/QUICK-TESTS.txt` and ran the full `wf-check`: typecheck, lint, every unit test, the build and every browser test passed (only the pre-existing known e2e failure remains, which is listed in KNOWN-FAILURES.md).
6. Searched again for every fixed pattern; no place is left.

## Fixes, per problem

### F1 — gasSmell missed when a location or competitor word sits between "gas" and the leak word

Places found by search (the whole product):
- `src/modules/assistant/service.ts`: `GAS_PROXIMITY_BLOCKERS` (location words + `...GAS_PROXIMITY_COMPETITORS`), used by the `gasSmell` entry of `EMERGENCY_PROXIMITY`; `nearbyHasCompetitor` checked the two tokens before the leak word in both directions.
- No other module has gas-leak proximity logic (searched for `gasSmell`, `GAS_PROXIMITY`, `leak` triggers across `src/`).

What I changed in `service.ts`:
- Split `GAS_PROXIMITY_BLOCKERS` into hard blockers (negations and conjunctions: with/without/and/but/or/while/…/لا/لم/لن/مع/بدون/لكن/او) and new `GAS_PROXIMITY_SOFT_BLOCKERS` (location words near/next/under/تحت/قرب/… plus the competitors water/sink/ماء/…).
- `EmergencyProximityRule` gained `softBlockers` and `connectorWindow` (see F2).
- In `matchesEmergencyProximity` the soft blockers apply only when the nearby (leak) word comes before the anchor: "a water leak near the gas stove" still yields nothing, while "the gas pipe under the sink is leaking", "the gas water heater is leaking", "the gas pipe near the sink is leaking" and "أنبوب الغاز تحت الحوض فيه تسريب" now all raise `gasSmell`.
- `nearbyHasCompetitor` checks the second-previous token only when the leak word comes first, so "…near the sink is leaking" no longer drops the alert.

Result: all four F1 inputs return `gasSmell`; the must-not-raise cases from `fix-a2.test.ts` and `emergency.edge.test.ts` still return `[]`.

### F2 — chemicalContact missed when no contact connector sits between the substance and the body part

Places found by search:
- `src/modules/assistant/service.ts`: `CHEMICAL_CONTACT_CONNECTORS` and the first `chemicalContact` rule of `EMERGENCY_PROXIMITY` (connectors were required strictly between anchor and body word).
- No other module has chemical-contact logic (searched for `bleach`, `chlorine`, `كلور`; the only other match is the claim scanner's chemical dose list, which is unrelated).

What I changed in `service.ts`:
- Added connector words for exposure: `expose/exposes/exposed/exposing/exposure`, `contact/contacts/contacted/contacting`, `affect/affects/affected`, and Arabic `تعرض/تعرضت/تعرضوا/تعرضنا/تعرضتم`.
- The contact rule now uses `connectorWindow: 3`: a connector may sit between the pair, or within 3 tokens before its start or after its end. Blockers and the negated-command check still run first.

Result: "My eyes were exposed to bleach.", "My eye hurts after bleach splashed in it." and "تعرضت عيني للكلور." now raise `chemicalContact`; "Keep bleach away from your eyes." still returns `[]`.

### F3 / F4-T4 — past fire-alarm tests still treated as fire emergencies

Places found by search (the whole product):
- `src/modules/assistant/service.ts`: `EMERGENCY_EXCEPTIONS` (used by `stripExceptions` in `detectEmergencyActions`).
- `content/safety/rules.json`: `fire_emergency` rule's `exceptions` (used by `evaluateRules` in `src/modules/safety/rules.ts`, shared by the assistant route, safety service and expert service).
- No other exception lists exist (searched `fire alarm`, `جرس الحريق`, `إنذار الحريق`, `انذار الحريق`).

What I changed:
- English, both files: added the possessive forms that were missing — `test/tested/testing/check/checked/checking/inspect/inspected/inspecting` × `our/your/his/her/its/their` + `fire alarm` and the plural `fire alarms` variants for `our/your/their`.
- Arabic, both files: added the missing `جرس الحريق` verb forms `اختبرنا/جربنا/فحصنا/اختبروا/جربوا/فحصوا/اختبرتم/جربتم/فحصتم`, and the plural-person forms `اختبروا/جربوا/فحصوا/اختبرتم/جربتم/فحصتم` for `إنذار الحريق` (the assistant list already had the `اختبرنا جرس الحريق` form; the safety rules list had none of the جرس past-test forms).

Result: "We tested the fire alarm today.", "We tested our fire alarm today." and "اختبرنا جرس الحريق أمس." now return no emergency from `detectEmergencyActions` and no `fire_emergency` from `evaluateRules`.

## Checks

Exact command and output (nothing else was run):

1. `wf-check` with `.handoff/QUICK-TESTS.txt` listing the 11 test files (quick check):
```
QUICK CHECK: typecheck, lint and only these test files: tests/unit/senior/17-live-assistant/fix-a3.test.ts tests/unit/senior/17-live-assistant/fix-a2.test.ts tests/unit/senior/17-live-assistant/emergency.edge.test.ts tests/unit/assistant/rules.test.ts tests/unit/safety/rules.test.ts tests/unit/safety/rules-review.test.ts tests/unit/safety/service.test.ts tests/unit/senior/13-safety-claims/rules-edge.test.ts tests/unit/senior/13-safety-claims/rules-round2.test.ts tests/unit/senior/13-safety-claims/rules-round3.test.ts tests/unit/guides/checks.test.ts. No build and no other tests; the full checks run again at the end.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
RESULT: PASSED
```

2. `wf-check` with an empty `.handoff/QUICK-TESTS.txt` (full run; waited while it said "Still running"):
```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
RESULT: PASSED
```

The one e2e failure is the pre-existing known failure from `KNOWN-FAILURES.md`, not caused by this attempt.

## Anything unfinished, uncertain or different from the brief

- Nothing unfinished. The three problems and the tester finding are fixed and the full checks pass.
- Trade-off worth noting (no test covers it): "a leak under the gas stove" (leak word first, location word between) still returns no `gasSmell` because it is ambiguous whether the leak is of gas; the brief's rule 4 direction (safety rules stronger than the AI) is preserved for the unambiguous gas-first forms, and every existing must-not-raise case still passes.
- I did not change any test file; no tester test contradicted the brief.
- No files were deleted or renamed, so `.handoff/DELETE.txt` was not needed.
