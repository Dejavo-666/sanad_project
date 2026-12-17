# Pictures for every step

Depends on: 15-workspace

## Goal
Each important step has a useful picture, always labelled for what it is: the user's own photo with marks, a technical drawing made by our code, a page of the manual, or an AI illustration.

## Files
`src/modules/visuals/{service,types,prompts,jobs,layout}.ts`, `src/modules/visuals/components/{AnnotatedPhoto,Diagram,ManualPage,Illustration,Compare,VisualCard,ToolPicture}.tsx`, `src/modules/guides/components/slots/StepVisuals.tsx`, a small addition to the tools list, `src/app/api/projects/[id]/visuals/route.ts`, the `renderDiagram` use in the lesson page, `messages/{en,ar}/visuals.json`, `tests/unit/visuals/*`, `tests/e2e/visuals.spec.ts`.

## Approach
1. Four kinds, chosen per step by the job `visuals.plan` (main model, `visuals.plan`), at most 2 per step, in this order of preference:
   a. `annotated_photo`: a project photo shows the part this step is about.
   b. `manual_page`: a passage used in this step stands on a page that mentions a figure ("Fig.", "Figure", "الشكل") or an exploded view.
   c. `diagram`: connections, order of parts, sizes, water or current flow, right and wrong.
   d. `illustration`: a hand position, a movement, or what a tool looks like in use. At most 8 for each guide; never for `professional_only`, and never to show an exact product.
2. Annotated photo: the AI returns marks `{ label, box: [y0, x0, y1, x1] in 0-1000, kind: 'part'|'look_here'|'danger'|'direction' }`, at most 6. Code refuses boxes outside the range, upside down, smaller than 1.5% or larger than 90% of the picture. Drawn as SVG over the photo with numbers and a legend below, so labels stay readable and can be translated. Caption: "Your photo. Marks were placed by AI and can be slightly off." The user can say "mark is wrong", which hides it.
3. `DiagramSpec` already exists in `src/lib/diagram-spec.ts` (task 59, also used in lessons). Re-export it from `types.ts` and draw it; do not change its shape or limits (you may add optional fields). Its six types, in short (the file has the exact fields):
   - `flow`: nodes `{ id, label, icon?, kind }`, edges `{ from, to, label?, kind: 'water'|'power'|'air'|'fuel'|'signal'|'mechanical' }`, direction.
   - `assembly`: ordered parts along an axis `{ label, shape: 'cylinder'|'ring'|'plate'|'bolt'|'box'|'seal'|'pipe', note? }` for an exploded view.
   - `section`: layers with thickness and label (wall, soil, pipe bed).
   - `dimension`: one simple shape with measured sides; every number comes from a fact id, a measurement or a calculation.
   - `compare`: two small diagrams of the types above with "Right" and "Wrong" and a reason.
   - `sequence`: 3-6 boxes with short text and arrows.
   Limits: at most 12 nodes or 10 parts; labels up to 40 characters.
4. `layout.ts` computes positions in code: layered layout for `flow`, fixed spacing for the others; labels wrap at measured widths and never overlap (widen the drawing instead). SVG only, from React elements, with token colours, `role="img"`, title and a text description. In Arabic, text is Arabic and the reading direction of `flow` and `sequence` turns, but left and right of a real object do not: `assembly`, `section` and `dimension` are never mirrored. Numbers in specifications are scanned with `scanClaims`.
5. `manual_page`: a frame with the user's own document at the page and the label "From the document you added", title, page. Only for PDF documents.
6. `illustration`: job `visuals.illustrate`, one picture each, 4:3, `gemini-3.1-flash-lite-image`. Prompt: plain instructional line-and-colour drawing, neutral background, no text, no numbers, no brand, correct protective equipment, only what the step says. Then a check by the main model (`visuals.check`): does it match, does it show something unsafe or wrong, does it contain text? If not good, one more try, then none. Stored with `saveGeneratedImage`. Always labelled "AI illustration, not your exact model". Started by default for the first 3 chosen steps after the guide is ready; the rest when the user opens the step or presses "Make pictures for all steps".
7. `ToolPicture`: one illustration per tool key and name, made on request and reused for all users, because it contains nothing personal (table `visuals` with `project_id` null; allow this in migration `0016_visuals.sql`, with a unique name key). Same label.
8. `Compare`: before and after, or expected and own photo, side by side or with a slider that also works with the keyboard and in Arabic.
9. While pictures are being made, the step is fully usable. Without budget, the illustration place explains it and the other kinds still work.

## Interfaces
Provides `DiagramSpec`, `Diagram`, `AnnotatedPhoto`, `Compare`, `getStepVisuals(projectId, guideId, stepKey)`, `requestIllustration`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: bad boxes are refused; no overlap of labels for 30 generated `flow` and `assembly` specifications with long Arabic and English labels (compare rectangles); a number without a source in a diagram is refused; an illustration failing the check twice is not shown; nobody else can open a project's pictures; a tool picture is made once for two users at the same time.
- The supervisor looks at screenshots of all six diagram types in both languages, and an annotated photo at 375px.
- Live check if `.env` has a key (at most $0.40): two illustrations and one annotated photo (a photo generated for the test). Judge whether the marks are in the right place and the labels are honest.

## Out of scope
Video generation, 3D, checking progress photos (17).
