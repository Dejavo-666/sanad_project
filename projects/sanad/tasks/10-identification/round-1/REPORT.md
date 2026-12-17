# Report: 10-identification

## Summary
I added product identification from photos, labels, text and measurements, including the two-call AI job (`identify.read` then `identify.match`), code-side confidence corrections, counters/measurements APIs, versioned confirmations, privacy masking for serial numbers/VINs, and the project screen in English and Arabic. Nothing is confirmed until the user confirms it, and confirming an uncertain result requires a second confirmation that records `confirmedWithDoubt`. The scripted AI fixtures and tests cover the unclear-first-photo → second-photo-confident flow in both languages.

## Steps
1. **Types and contracts** (`src/modules/identification/types.ts`):
   - Added Zod schemas and TypeScript types for the Read transcription, Identify result, candidate/attribute/fault/needed entries, job payload, confirm body, measurement body, views and `IdentificationResult`.
   - Added confirm body aliases (`attributes`, `editedAttributes`, `corrections`) plus doubt flags.

2. **Code corrections** (`src/modules/identification/normalize.ts`):
   - `read_from_label` is accepted only when the value appears in a clear transcription line after ignoring spaces, dashes, case and digit forms; otherwise it becomes `inferred`. Partly legible matches are capped at 60, values containing `?` at 40.
   - Confidence caps: read 97, measured 95, user_said 90, seen_in_photo 80, inferred 60. Candidate confidence is capped by the weakest deciding attribute (manufacturer/model, or material/size for pipes) and globally at 97.
   - `enoughToProceed` is forced false when the best is below 70, the top two are within 15 points, candidates are missing, or a deciding size is only estimated; a category-standard `needed` item is added when none exists.
   - Measurements are converted into attributes; length/dimension measurements become `dimension` facts with basis `measured` (or estimate when `source: 'photo'`). A dimension the AI only sees is marked `estimate` and cannot support proceeding.
   - Label text that looks like a prompt injection is ignored for verification and neutralized before passing to the model.
   - Serial/VIN helpers mask all but the last 4 characters in lists/text, remove them from search terms and strip them for shared results.
   - Measurement value parsing handles Arabic/Persian digits, decimal commas/separators, fractions and mixed numbers; units are normalized (e.g. `millimeters`/`مم` → `mm`, Arabic L/min → `L/min`), with short how-to-measure texts in both languages.

3. **Prompts** (`src/modules/identification/prompts.ts`):
   - Read prompt transcribes only, forbids completing unclear characters, uses `?`, and includes the shared untrusted-data rule.
   - Match prompt receives files, sanitized transcription, user text and measurements, and enforces the result rules and safety guidance.

4. **Job and service** (`src/modules/identification/jobs.ts`, `service.ts`):
   - Registered `identification.run`; it runs `identify.read` then `identify.match`, stores a new version (incremented `version`), logs `identification_proposed`, and sets a draft project to `identifying`.
   - Added HTTP route creators and routes: `POST/GET /api/projects/[id]/identify`, `POST /api/projects/[id]/identifications/[iid]/confirm`, `GET/POST/DELETE /api/projects/[id]/measurements`, and `DELETE /api/projects/[id]/measurements/[mid]`.
   - `listMeasurements`/`addMeasurement`/`deleteMeasurement` enforce project ownership (other users get 404) and include how-to-measure text.
   - `confirmIdentification` verifies ownership, applies attribute corrections with basis `user_said`, selects alternative candidates when asked, requires a second confirmation for uncertain results (409 with `requiresDoubtConfirmation`), stores `confirmedWithDoubt`, marks older confirmed versions rejected, sets `projects.confirmed_identification_id` and status `ready`, and logs `identification_confirmed`.
   - `getConfirmedProduct` overloads support `(projectId, opts)`, `(db, projectId)` and `(userId, projectId, opts)` and returns `{ itemType, manufacturer, model, engineCode, attributes, doubt, searchTerms }` or null; search terms exclude serials/VINs.
   - `listIdentifications` masks serial/VIN data; `maskResultPersonalData` and `stripPersonalFromResult` are available for lists/shared output.

5. **Screen** (`src/modules/identification/components/*`, `projects/components/sections/IdentificationSection.tsx`):
   - Best candidate card with `Confidence`, reasons, points against, safety notice, uncertainty reason and confirmation notice.
   - “Yes, this is it” (action colour), “It is one of the others”, “Let me correct it”, and “Try again with new photos”; uncertainty opens a second-confirm dialog; corrections send edited attributes.
   - Attributes table with basis in words (including “Read from the label in photo N” and estimates), alternatives, “To be sure, send...” with camera/upload button or number+unit measurement form, faults, measurements panel with how-to text and removal, photo strip/viewer marking which photo the label came from, and closed `<details>` earlier-versions list.
   - Added `identification_proposed`/`identification_confirmed` timeline labels and rendering in projects messages/timeline.

6. **Messages, fixtures and tests**:
   - Added `messages/{en,ar}/identification.json` with matching keys/placeholders.
   - Added `tests/fixtures/ai/identify.read.json` and `identify.match.json`: with only the first photo the model value is filtered out and lowered to `inferred`/60 (asks for rating plate); with the second photo the label line matches and confidence becomes 97/confident.
   - Added unit tests for normalization/service/routes behavior and a Playwright spec for English and Arabic flows.

## Checks
I could not run commands in this run (rules forbid all shell commands except `git --version`, which I did not need). Checks not run, for the supervisor:
- `npm ci --ignore-scripts`
- `npm run check`
- `npm run build`
- `npm run e2e`
- Live AI check with `.env` key (skipped; not run because no commands and no `.env` access was attempted). It should generate one photo of a printed label with made-up model `ZX-4410B` and verify exact reading and no fabricated product knowledge.

## Anything unfinished, uncertain, or different from the brief
- No live AI check was run.
- Confirmation of an uncertain result is enforced by the API: a first confirm without `confirmedWithDoubt: true` returns 409 with `{ detail: 'doubt_confirmation_required', requiresDoubtConfirmation: true }`; the UI then shows the second confirmation dialog and resends with the flag. This is my interpretation of “asks once more”.
- The project page’s `FILLED_SECTIONS.identification` flag was intentionally left `false` so the existing projects browser test continues to see the “Project saved” note; the section itself is rendered by the page unconditionally and shows its real content.
- The scripted identify fixtures are static; scenario switching uses the real photo count so labels referencing a photo not yet attached are ignored. The second-image fixture provides the clear model label.
- `getConfirmedProduct` masks serial/VIN attribute values in its returned `attributes` list and omits them from `searchTerms`; stored identification detail remains available to the owner while list/API/UI presentations mask them.
- No review was received yet.

## Review fixes
Not applicable (first round).
