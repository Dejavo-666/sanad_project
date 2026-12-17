# Regional knowledge and translation

Depends on: 20-five-industries

## Goal
Guides, tools and materials fit the user's country, unknown local facts are admitted, and a guide can be switched between English and Arabic without losing meaning or sources.

## Files
`content/regions/packs/{jo,generic}.json`, `src/modules/regions/{service,types,prompts,jobs,user-data}.ts` and `components/*`, `src/lib/units.ts`, `src/app/api/{suppliers,prices}/route.ts`, `src/app/api/regions/[country]/route.ts`, `src/app/api/translate/guide/route.ts`, page `(app)/region`, small additions in guide, identification and assistant prompts, `messages/{en,ar}/regions.json`, `tests/unit/regions/*`, `tests/e2e/regions.spec.ts`.

## Approach
1. Pack schema: country, currency, languages, units, electricity (voltage, frequency, plug types, notes), emergency, climate notes, water notes, pipe and building practices, agriculture notes, authorities `{ name, role, url }[]`, licensed work `{ work, rule, source }[]`, local terms `{ key, en, ar, local: string[] }[]`. Every statement has `{ source: { title, url } | null, checkedOn, certainty: 'official'|'reported'|'general' }`. A statement without a source is `general` and shown as such.
2. Jordan (`jo.json`). Use only these facts as `reported`, with the CIA World Factbook travel facts for Jordan as the source: 230 V, 50 Hz, plug types listed there as C, D, F, G and J, with the note that sources differ and the user must look at the actual socket. Emergency 911. Currency JOD with 3 decimals. Metric. Land is often measured in dunum, 1,000 m². Local terms: about 40 common tools and materials in Jordanian usage next to standard Arabic, only where you are sure. Climate: hot dry summers, differences between Jordan Valley, highlands and desert, scarce water (general). Authorities by name, without a link unless you are certain of it: Jordan Standards and Metrology Organization (JSMO), Energy and Minerals Regulatory Commission (EMRC), Jordan National Building Council, Ministry of Agriculture, Water Authority of Jordan. Licensing rules were not confirmed during planning: `licensedWork` contains one entry saying that the local authority must be asked before electrical, gas, well and structural work. Do not invent code numbers, rules or prices.
3. Every other country uses `generic.json` plus its currency and units, and a clear line: "We do not have a checked country profile for X yet". `service.ts` finds packs by file name, so adding a country needs no code.
4. Use in AI: `regionContext(profile)` gives a short text with the certainty of each statement. Guides then say local names, sizes sold locally as "often", and which rules must be asked about. The risk check adds the licensing note.
5. `units.ts`: metric and imperial for length, area (with dunum and acre), volume, flow, pressure, torque, temperature, power, mass. Shows the original value first and the converted one in brackets, marked as converted, with sensible rounding that never changes a specification: facts always keep the document's value and unit first.
6. Suppliers: users and administrators add shops (name, city, what they sell, website, phone). Added ones are visible to their author at once and to others only after administrator approval. Start empty; say so. "Search online for suppliers" uses `ai.search` for item, city and country, with exactly the same display and storage rules as in task 12; put the shared display into one component taken from task 12's module.
7. Prices: users note what they paid (item, amount, currency, shop, date). The materials table shows the user's own or approved notes with date, or "No price known". Total only over known prices, saying how many are missing. Nothing is estimated by AI.
8. Guide translation: job `regions.translate-guide`. Translate text fields in groups with the main model, keeping keys, tokens such as `{{fact:ID}}`, numbers and original terms. Code compares: same structure, same tokens in every field, same set of numbers, warnings not shortened below 60% of the original length (compare characters). On failure, one retry for that field, then the field stays in the original language with a mark. The result is a new `guides` row with the same version, other `locale`, and shared progress (progress is by step key). Switch on the guide page.
9. Region page under Profile: shows what the app assumes about the user's country, with sources, and a way to report a mistake.

## Interfaces
Provides `regionContext`, `getRegionPack(country)`, `formatMoney`, `formatMeasure`, `translateGuide`, `listSuppliers`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: no statement in a pack is `official` or `reported` without a source; JOD shows 3 decimals; conversion of 25 Nm, 2.5 bar, 10 dunum and 20 mm is right both ways; a translation that loses a warning, a number or a fact token is caught; an unapproved shop is invisible to others; an unknown country gets the generic pack and the notice.
- Browser test: switch a running guide to Arabic in step 4 and go on; progress is the same.
- Live check if `.env` has a key (at most $0.30): translate one complete guide to Arabic; the supervisor compares three steps and all warnings.

## Out of scope
More detailed country packs, more interface languages, live exchange rates.
