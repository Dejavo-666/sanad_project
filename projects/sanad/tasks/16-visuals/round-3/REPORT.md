# Report: 16-visuals, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 16-visuals, round 2

## Result in one sentence
Opus fix 1 (commit d704bc1) does all three required changes from round 1 exactly as asked, every check passes apart from tests already on the known-failures list, and the flow, measurement and annotated-photo pictures now read correctly in English and Arabic, so the task is approved.

## Checks I ran
Work commit d704bc1, Node 24.24.0 (the version `engines` asks for). There was no PRECHECK.md for this round (the fix was made outside the GitHub loop), so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed, 0 errors, 18 warnings (round 1 had 19; the warning from `ELECTRICAL_CONTEXT_RE` is gone, none new) |
| Unit tests | `npx vitest run` | 1377 passed, 2 failed. Both failures are the two lesson-picture tests (`academy/content.test.ts`, `senior/62-lesson-media/starter-lessons.test.ts`). Task 65 merged to main after this branch was made, so main no longer lists them in KNOWN-FAILURES.md, but this branch does not have task 65's pictures yet and they fail here for that reason only. I treated them as known for this review; they pass once main is merged into the task |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test --retries=2`, all three screen sizes, on GitHub with Microsoft Edge (temporary run 50118631936, branch since deleted) | 86 passed, 6 failed, 4 flaky, 24 skipped (not counting my 5 temporary screenshot tests). Every failed and flaky test is in KNOWN-FAILURES.md: the Arabic academy flow (phone, tablet, desktop), English and Arabic identification flow, and the English and Arabic manual-search flows. Both visuals tests passed (English desktop diagram; Arabic phone photo at 375px with a mark hidden) |
| Pictures | temporary Playwright screenshots on GitHub with Edge, the app's own fonts and colours (runs 50118631936 and 50121964667) | looked at by eye, see below |

What I looked at:
- **Flow, horizontal and vertical, English and Arabic:** every edge label ("Cold water", "Warm water", "ماء بارد", "ماء دافئ") sits on a card-coloured background; no line crosses the text. Arrows still point the right way in Arabic.
- **Measurement, rectangle and L shape, English and Arabic, with and without `edge`:** without `edge`, markers go top, right, bottom, left by list order; with `edge`, each marker sits at the middle of the named side (Width on the bottom, Height on the left, the L shape's top arm on its own top edge, the bottom arm on its own end). Every marker is on the drawn shape. Arabic positions equal English, not mirrored.
- **Annotated photo at 375px (phone), English and Arabic,** before and after hiding mark 1: the card fits (309px wide inside the 375px page), marks and numbers are on the photo, the legend rows and "Mark is wrong" / "العلامة غير صحيحة" buttons fit, the AI note reads in full, and hiding removes the mark and its legend row. This is the screenshot round 1 asked for.

Code read against the three instructions:
1. `Diagram.tsx` `SvgLabel`: a `rect` with `data-edge-label-bg`, the label rectangle plus 3px each side, `rx 3`, `fill="var(--color-card)"`, only for `role === 'edge'`. Labels are drawn after all edge paths, so the rect covers the line. The new test checks one background per edge label and that every edge path comes first, for both directions and both languages. Diagram.tsx is the only renderer (VisualCard and the academy LessonReader both use it), so no other place needs the change.
2. `diagram-spec.ts`: optional `edge` on each dimension side; existing specs and lessons stay valid. The AI's JSON schema is made from this zod schema, so the new field reaches the AI with no other change, and the plan prompt names it. `layoutDimension` places rectangle and L shape markers as asked; a second marker on the same edge goes to the quarter point. Triangle, circle and cylinder keep the old placement. `lShapeThickness` is now shared by layout and Diagram, so the marker and the drawn L shape agree. The new test checks order, `edge: 'left'`, and Arabic equals English.
3. `claims/scan.ts`: `ELECTRICAL_CONTEXT_RE` removed; nothing else used it.

Mistakes-to-avoid list: no new browser-test wording, no shared writes, no type errors, no new visible text (the change adds no strings), and the label fix is in the one shared component. Item 6 (full checks before handing back) was followed by the fixer and again here.

Not run: the live check with a real key (no `.env` was uploaded; the brief makes it conditional, as in round 1).

Guard: no check command, check setting or test was weakened. The fix adds two tests and deletes none.

## Reviewer fixes
None (the owner's main chat asked this review not to fix anything).

## Required changes
None.

## Suggestions
For the final review:
- Arabic measurement and legend lines put a Latin unit and a list number into right-to-left text, so they show as "cm 40" and "العرض .1". "40 سم" and an Arabic list number (or `dir`/bidi marks on the number) would read more naturally. Round 1 noted the unit; the list number is the same kind of slip.
- Round 1's other suggestions still stand: a conditional update for a `pending` shared tool picture, a visuals browser test on tablet, and `normalizeUnit('mΩ')` (outside this task).
- Merge main into task 16 before it merges, so the two lesson-picture tests pass with task 65's pictures.

Run usage: model=claude-opus-5-5 tokens_in=~1300000 tokens_out=~18000 paid_by="Duet credit" minutes=~35

VERDICT: APPROVED
