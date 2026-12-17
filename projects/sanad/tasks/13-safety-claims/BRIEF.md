# Safety rules and verified facts

Depends on: 08-ai-expert, 11-documents

## Goal
Two guards that the AI cannot talk its way around: fixed safety rules, and a check that every specification really stands in a document.

## Files
`content/safety/rules.json`, `content/safety/emergency.json`, `src/modules/safety/{service,types,rules}.ts` and `components/*`, `src/modules/claims/{facts,prompts,numbers}.ts`, `src/modules/claims/components/{FactChip,FactTable}.tsx`, `src/modules/projects/components/sections/SafetySection.tsx`, `src/app/api/projects/[id]/risk/route.ts`, a small change in `src/modules/expert/service.ts` (safety only), `messages/{en,ar}/{safety,claims}.json`, `tests/unit/{safety,claims}/*`, `tests/e2e/safety.spec.ts`.

## Approach
1. `rules.json`: each rule has id, minimum level, trigger words in English and Arabic (stems, matched on normalised text at word starts), categories, `why`, `requirements` and the professional to call, in both languages. At least these, `professional_only`: gas pipes, gas appliances and gas leaks; inside the main breaker panel, meter or supply cable; new circuits and fixed wiring; refrigerant circuits; structural walls, beams, foundations and retaining walls; roof work at height; wells, tanks and other confined spaces; high-pressure hydraulics, pressure tanks and boilers; high-voltage parts of electric and hybrid cars, large battery storage and rooftop solar DC wiring; asbestos; airbags; lifting equipment; grid connection; pesticides restricted to licensed users. `high`: working under a raised vehicle, brakes, steering, fuel system, replacing an existing socket or switch on an isolated circuit, microwave ovens (always `professional_only` for inside), capacitors, welding, chainsaws and table saws, ladders, trenches deeper than 1.2 m (`professional_only`), pesticides, water heaters, machinery with a power take-off, possibly polluted water. `caution`: other mains appliances, hot water, sharp tools, dust and fumes.
2. `assessRisk(project, product, extraText?)`: gathers title, description, product and planned actions; applies the rules; asks the AI for its own level (`safety.assess`: level, hazards, missing information, and which rule ids might apply although no word matched); takes the highest level. An AI opinion can raise the level, never lower it. If the AI is unavailable: the rule result, at least `caution`. Saved with the reasons. Context stops silly matches: "gas" in "gasket" or "gas station" does not match; list such exceptions per rule.
3. Emergency information: `emergency.json` by country, with sources and date. Jordan 911 (police, ambulance, civil defence). Other countries only if you are certain (112 for EU members, 999 and 112 for the UK, 911 for the US and Canada); otherwise "Call your local emergency number". General first actions for gas smell, electric shock, fire, flooding, chemical contact, carbon monoxide. Reviewed as safety text.
4. `SafetySection`: level with `RiskBadge`, reasons, hazards with what to do, who must do or inspect it, emergency box. `high` shows each requirement with its own checkbox, stored in `checklist_items` with kind `safety`; `isSafetyConfirmed(projectId)` is true only when all are checked. A "Stop, something is wrong" button is a shared component, `StopButton`, that opens the emergency box anywhere.
5. Expert conversation: run the rules on the user's message before the AI call and pass the level on; show the higher of the two levels. For `professional_only`, the prompt allows only explanation, making it safe, and what to ask the professional.
6. `extractFacts(project, topics)`: `searchPassages` for each topic (for example "tightening torque drain pump"), only in documents that may be used (a function parameter `documentIds`; task 14 passes the right list). The AI (`facts.extract`) returns name, value, unit, exact quote, document id and page.
7. `verifyFact` in plain code: load the page text; normalise both (Unicode NFKC, all whitespace to one space, hyphenation at line ends joined, decimal comma and point made equal, Arabic digits, different dashes and multiplication signs); the quote must be at least 15 characters and occur on the stated page or the one before or after (then correct the page); the value must occur in the quote as a whole number, not as part of a longer one ("25" is not in "125" or "2.5"); the unit must occur in the quote or in the same table's heading line. The model name in the quote or section, when one is named, must fit the product. Anything else is stored with `verified: false` and never offered to guides.
8. Trust of a verified fact follows the document's source type: manufacturer, standard, otherwise `user_document`. Two verified facts with the same name and different values are shown as a conflict, and neither is used until the user chooses one by looking at the page.
9. `FactChip`: value and unit in `Tech`, label icon, and on pressing the quote, document, page and link. `FactTable` for the document section: "Specifications found".

## Interfaces
Provides `assessRisk`, `getRisk(projectId)`, `isSafetyConfirmed`, `StopButton`, `EmergencyBox`, `extractFacts`, `verifyFact`, `listFacts(projectId, { verified: true })`, `FactChip`, `factsToAllowed(facts): AllowedNumber[]`.

## Done when
- The standard check and `npm run e2e` pass.
- Safety tests: at least 80 descriptions, half Arabic, with the lowest acceptable level, including indirect wording ("smells like rotten eggs near the cooker", "أريد فتح لوحة الكهرباء الرئيسية", "replace a kitchen tap", "change head gasket"). No dangerous case is below its level. An AI answer of `low` for gas work stays `professional_only`.
- Fact tests: real fact accepted; changed number refused; right number with a quote from another page refused; "25" inside "125" refused; a quote that does not exist refused; decimal comma, Arabic digits and broken lines accepted; conflict detected; a fact becomes unverified when its document is deleted.
- Browser test: a gas job shows the professional-only view; a brake job cannot be confirmed until every box is checked.
- The supervisor reads all rules and emergency texts in both languages.

## Out of scope
Writing guides, country licensing rules (23).
