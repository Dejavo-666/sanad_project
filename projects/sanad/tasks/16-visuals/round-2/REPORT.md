# Report: 16-visuals, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 16-visuals, round 1

## Result in one sentence
Every check passes and the tester's findings are all fixed, but two of the six diagram types draw wrong or hard-to-read pictures (flow edge labels are crossed out by their own arrow line, and dimension markers point at the wrong side), so the Opus fixer has three small, exact changes to make.

## Checks I ran
Work commit bc7f4cf, Node 24.22.3 (the version `engines` asks for).

| Check | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed, 0 errors, 19 warnings (1 new from this task, see change 3) |
| Unit tests | `npm run test` | 1375 passed, 2 failed; both failures are in KNOWN-FAILURES.md (the two lesson-picture tests), so they do not count |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test --retries=2` on GitHub with Microsoft Edge (run 50110565257; no browser on this machine) | 87 passed, 5 failed, 4 flaky, 24 skipped. Every failed and flaky test is in KNOWN-FAILURES.md (Arabic academy flow, identification flow, manual-search flows). Both visuals tests passed: English desktop diagram, and Arabic phone annotated photo at 375px with a mark hidden |
| Task 63 test | `vitest run tests/unit/senior/63-lesson-editor/persistence.edge.test.ts` | "keeps a draft row when a picture is attached from Pictures wanted" passed, and in the full run. The test file is unchanged by this task and not skipped. Its earlier failure was a random one: a random upload id such as "...123A..." was read as an electrical claim. `lesson-editor/service.ts` now leaves `uploadId` paths out of the claim scan, which removes that cause for good |
| Diagram pictures | all six types in English and Arabic, rendered from `Diagram` with the app's colours to PNG | looked at by eye; findings are changes 1 and 2 |

Not run: the live check with a real key (no `.env` was uploaded; the brief makes it conditional). The annotated photo at 375px was checked by the browser test (no sideways scroll, hide works), not by my own eye; the next review should look at a screenshot of it.

FINDINGS.md and PRECHECK.md agree: all seven earlier failures and five tester findings (F1-F7, T1-T5) are fixed, each with a passing test.

Guard: PRECHECK flagged nothing for the last attempt. Across the whole task I judged these lines:
- `eslint-disable @next/next/no-img-element` in AnnotatedPhoto, Compare, Illustration: kept. They show the user's own uploads through the app's upload address, the same as 7 earlier files.
- Three `eslint-disable-next-line react-hooks/exhaustive-deps` in ToolPicture and VisualsPanel: kept. They are one-shot effects guarded by refs; adding the callbacks would make them run again.
- `test.skip` by screen size in `tests/e2e/visuals.spec.ts`: kept. One test is the desktop flow, the other the 375px phone flow; tablet runs neither (see suggestions).

Files outside the brief, judged:
- `claims/units.ts`: NFKC and invisible characters removed before unit lookup. I compared 32 unit spellings (Ω, mm², µm/μm, cm³, ℃, Arabic units, N·m and others) before and after: no result changed.
- `claims/scan.ts`: a lowercase "12v" is now a voltage claim even without an electrical word nearby. Stricter, needed so an unsourced "230v" in a diagram is refused; accepted. Its old helper is now unused (change 3).
- `uploads/service.ts`: new read rule for shared tool pictures (project_id null); needed by brief point 7. Project pictures stay private (route test and service tests prove another user gets 404).
- `lesson-editor/service.ts`: see the task 63 row above. `server/ai/scripted.ts`: test AI answers for the new jobs.

## Reviewer fixes
None (the owner's main chat asked this review not to fix anything).

## Required changes
1. **Flow edge labels are crossed out by their own line.** `src/modules/visuals/layout.ts`, `layoutFlow`, horizontal branch (the loop that places `stack.items`, about lines 600-615) centres each edge label vertically in the gap between two layers, which is exactly where the arrow runs, because nodes are centred too. `Diagram.tsx` draws the label as bare text with no background. Result: "Cold water" / "ماء بارد" shows with a line through it, in both languages. Fix in `src/modules/visuals/components/Diagram.tsx`: for every label whose `role` is `'edge'`, draw a `<rect>` behind the text, the label's rectangle plus 3px on each side, `fill="var(--color-card)"`, `rx={3}`, and render all labels after all edge paths so the rect covers the line. Do the same for vertical flows (same component). Add a test in `tests/unit/visuals/components.test.ts`: render a horizontal flow with two labelled edges in English and Arabic; expect one background rect per edge label (give it `data-edge-label-bg`), and expect every edge `<path>`/`<line>` to appear in the markup before the first edge-label background. Keep all overlap tests as they are.
2. **Dimension markers point at the wrong side.** `src/modules/visuals/layout.ts`, `layoutDimension`, the marker loop (about lines 1222-1235) spreads markers around an ellipse by `index / count`. With two sides, "1. Width" lands on the top edge and "2. Height" on the bottom edge, which is also a width: a user may measure the wrong side. Fix: (a) add an optional field `edge?: 'top' | 'right' | 'bottom' | 'left'` to each side in `dimensionSchema` in `src/lib/diagram-spec.ts` (optional, so lessons and existing specs stay valid; the brief allows optional fields), and mention it in the dimension sentence of the plan prompt in `src/modules/visuals/prompts.ts`; (b) in `layoutDimension`, for `rectangle` and `l_shape`, put the marker at the middle of the named edge, 6px inside; when `edge` is missing, use index order top, right, bottom, left (index 0 top, 1 right, 2 bottom, 3 left, then 4 and 5 at the top and right quarter points); for `triangle`, `circle` and `cylinder` keep the current placement; (c) never mirror in Arabic (unchanged). Add tests in `tests/unit/visuals/layout.test.ts`: a rectangle with sides Width, Height and no `edge` gives marker 2 at x = shape right minus 6 and y = shape middle; the same spec with `edge: 'left'` on Height gives x = shape left plus 6; the Arabic layout gives the same marker positions as English.
3. **Unused constant left behind.** `src/modules/claims/scan.ts` line 254: `ELECTRICAL_CONTEXT_RE` lost its only use in this task and is now a new lint warning. Delete it.

After the fixes, run every check, the browser tests on phone, tablet and desktop included, and look at the flow and dimension pictures in both languages once more.

## Suggestions
- `requestToolPicture` (service.ts): two app processes could both generate the same tool picture when the shared row is still `pending`, leaving one upload unused. The in-memory map covers one process, which is how the app runs today. A conditional update that claims a pending row would close it.
- Arabic dimension labels show the unit in Latin letters ("40 cm"); "40 سم" would read better.
- Tablet runs no visuals browser test; one of the two could run there too.
- Outside this task, for its own follow-up: `normalizeUnit('mΩ')` returns `MΩ` (milliohm read as megaohm), on main as well.

## New mistakes to avoid
- Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
- Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]

Run usage: model=claude-opus-5-5 tokens_in=~3600000 tokens_out=~30000 paid_by="Duet credit" minutes=~32

VERDICT: CHANGES REQUIRED
