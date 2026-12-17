# Farm planner and irrigation design

Depends on: 16-visuals

## Goal
A user describes a piece of land and gets a calculated irrigation design with assumptions shown, a drawing, a list of materials, and from there a normal project guide. The numbers come from tested formulas, not from the AI.

## Files
`src/lib/hydraulics/{pipes,pumps,crop-water,emitters,storage,units}.ts`, `src/modules/farm/{service,types,design,layout,bom,prompts,jobs,user-data}.ts` and `components/*`, `content/farm/{crops,pipes,soils}.json`, `src/modules/projects/components/sections/FarmSection.tsx`, `src/app/api/farm/calculate/route.ts`, `src/app/api/projects/[id]/farm-design/route.ts`, page `(app)/projects/[id]/farm`, `messages/{en,ar}/farm.json`, `tests/unit/{hydraulics,farm}/*`, `tests/e2e/farm.spec.ts`.

## Approach
1. Formulas, pure functions, SI units inside, units in every name (`flowM3h`, `diameterMm`):
   - friction (Hazen-Williams): `hf = 10.67 * L * Q^1.852 / (C^1.852 * d^4.8704)`, Q in m³/s, d (inside) and L in m, hf in m. C: PE and PVC 150, new steel 140, old steel 100.
   - velocity `v = Q / area`. Design range 0.6-1.5 m/s, warning above 1.5, refused above 2.0.
   - pipes with many outlets (Christiansen): `F = 1/(m+1) + 1/(2n) + sqrt(m-1)/(6n²)`, m = 1.852; for n = 1 use 1.
   - pump: hydraulic kW = `1000 * 9.80665 * Q * H / 1000`; shaft power divided by efficiency (default 0.60); recommended motor = next standard size above shaft power x 1.2 (0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22 kW).
   - total head = height difference + suction lift + friction in main and submain x 1.10 for fittings + filter loss (default 5 m) + pressure needed at the emitters. Warn when suction lift is above 6 m.
   - crop water `ETc = ETo x Kc`; gross = `ETc / efficiency` (drip 0.90, sprinkler 0.75, surface 0.60); daily volume = gross mm x area / 1000.
   - emitters: number, flow per plant, hours per day; zones = needed flow divided by available flow, rounded up; hours of all zones must fit into the available hours.
   - storage: daily volume x reserve days, less continuous supply.
2. Reference values that tests must reproduce within 0.5%: 10 m³/h, 57 mm, 100 m, C150: hf 2.105 m, v 1.089 m/s. 5 m³/h, 44 mm, 60 m, C150: 1.234 m, 0.913 m/s. 20 m³/h, 81.4 mm, 250 m, C140: 3.805 m, 1.068 m/s. Pump 10 m³/h at 35 m, 60%: 0.953 kW hydraulic, 1.589 kW shaft. F for n = 5, 10, 20: 0.4568, 0.4022, 0.3760. ETo 6.5, Kc 0.85, 5,000 m², drip 0.90: ETc 5.525 mm, gross 6.139 mm, 30.69 m³ a day.
3. Data files: `crops.json`, 25 crops including olives, tomatoes, cucumbers, citrus, date palms, wheat, potatoes, grapes, with Kc early, middle and late, and spacing, values from FAO Irrigation and Drainage Paper 56 (source noted on each; leave out crops you are not sure about). `pipes.json`: PE and PVC sizes with outside and typical inside diameter and pressure class, marked "typical, check the maker's table". `soils.json`: texture, infiltration rate and available water, typical ranges.
4. Wizard in plain words, one topic per page, each with "I do not know" and how to find out: land (sides or area and rough shape), height differences, water source, measured flow (bucket and stopwatch helper that calculates it), pressure or depth of water, water quality, crop and spacing, soil (hand test), method (recommendation with reasons), hours with water and electricity, local ETo (the user types it, or a labelled assumption: 7 mm/day for a hot dry summer, 5 mild, 4 cool).
5. `design.ts` chooses the smallest listed pipe that keeps velocity and loss within limits (main at most 1.5 m/s and 10% loss of head; laterals within 10% flow difference, about 20% of emitter pressure), zones, valves, filter type (drip: 120 mesh or 130 micron disc; sand filter for pond or canal water), pump. If there is no solution, it says which number blocks it and what could be changed.
6. Every result shows the formula in words, the inputs, and which are measured, assumed or typical. Trust label `calculated`. Red notice that cannot be hidden: "Preliminary design. Have it checked by an irrigation engineer before you buy or build", also on print. `approvedForConstruction` does not exist as a setting.
7. `layout.ts`: drawing from above as SVG: boundary, source, pump, filter, main, submains, zones in colour and pattern, valves, laterals (grouped when more than 40), slope arrow, north arrow if given, scale bar, sizes. Simple shapes: rectangle, L-shape, or up to 8 corners as distances. Legend and table next to it. Not mirrored in Arabic.
8. `bom.ts`: pipes by size with 10% extra, rounded up to coils or bars, fittings from the layout (tees, elbows, reducers, end caps, valves), filter, gauges before and after the filter, air valve at the high point, pump, emitters. Feeds the guide's materials directly: the guide engine receives design values as `AllowedNumber` with source `calculated`, and the assistant too.
9. Also in agriculture: a simple planner for other farm projects (greenhouse, hydroponics, poultry, orchard, crops, livestock): `farm.plan`, AI questions suited to the type and then the normal guide route; numbers only from users, documents or formulas. A farm cost sheet: user's own prices, quantities and yields; totals, cost per unit and break-even.
10. Chemicals, deep wells, tanks to enter, and grid connections follow the safety rules.

## Interfaces
Provides `calculateDesign(inputs)`, `getFarmDesign(projectId)`, `designAllowedNumbers(design)`. Uses `requestGuide`, `assessRisk`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: the reference values; properties (more flow means more loss, larger pipe means less); unit conversion with dunum (1,000 m²), feet, psi and gallons; impossible inputs explained; every quantity in the drawing equals the list of materials; the guide for a design contains no critical number outside the design.
- Browser test in Arabic at phone size: 50 x 100 m olive field from a well, through the wizard to the drawing, the material list and the start of the guide.
- The supervisor recalculates one complete design by hand with an independent script.

## Out of scope
Maps and satellite pictures, weather services, sprinkler overlap design, automatic control.
