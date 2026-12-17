# Report: Arabic font Cairo instead of IBM Plex Sans Arabic

## Summary
Replaced the bundled IBM Plex Sans Arabic font with bundled Cairo in the four specified product files, while keeping IBM Plex Sans for Latin text and IBM Plex Mono for codes. No other mentions of IBM Plex Sans Arabic or `ibm-plex-sans-arabic` remained in the product outside the four files.

## Steps
1. **`projects/sanad/product/package.json`**: Under `"dependencies"`, replaced `"@fontsource/ibm-plex-sans-arabic": "5.3.1"` with `"@fontsource/cairo": "5.3.1"` and placed it in alphabetical order directly before `"@fontsource/ibm-plex-mono"`.
   - Result: dependency list now contains `@fontsource/cairo` at version `5.3.1` and no IBM Plex Sans Arabic entry.

2. **`projects/sanad/product/package-lock.json`**:
   - Updated the root package entry (`"packages" > "" > "dependencies"`) with the same replacement and ordering.
   - Replaced the `"node_modules/@fontsource/ibm-plex-sans-arabic"` entry with the specified `"node_modules/@fontsource/cairo"` entry, placed directly before `"node_modules/@fontsource/ibm-plex-mono"`, preserving valid JSON commas and indentation.
   - Result: lockfile references `@fontsource/cairo` version `5.3.1` with the supplied resolved URL, integrity hash, license and funding metadata; no IBM Plex Sans Arabic entries remain.

3. **`projects/sanad/product/src/app/[locale]/layout.tsx`**: Replaced the three imports of `@fontsource/ibm-plex-sans-arabic/400.css`, `500.css`, and `600.css` with `@fontsource/cairo/400.css`, `@fontsource/cairo/500.css`, and `@fontsource/cairo/600.css` in the same position.
   - Result: layout imports Cairo at weights 400, 500 and 600.

4. **`projects/sanad/product/src/app/globals.css`**: In `--font-sans`, replaced `"IBM Plex Sans Arabic"` with `"Cairo"`, keeping `"IBM Plex Sans"` first.
   - Result: `--font-sans: "IBM Plex Sans", "Cairo", ui-sans-serif, system-ui, sans-serif;`.

5. **Product search**: Searched `projects/sanad/product` for `ibm-plex-sans-arabic` and `IBM Plex Sans Arabic`. Before edits, matches were only in the four files listed above (including the lockfile root entry and package entry). After edits, the search returned no matches. Nothing else needed changing.

## Checks
The run rules prohibited running any shell command, so none of the brief's checks were run. The supervisor should run these in `projects/sanad/product`:
- `npm ci --ignore-scripts` — not run
- `npm run check` (which runs `npm run typecheck && npm run lint && npm run test`) — not run
- `npm run build` — not run
- `npm run e2e` (part of the final check, if applicable) — not run

Manual review performed with file tools:
- Confirmed no remaining `ibm-plex-sans-arabic` or `IBM Plex Sans Arabic` mentions in `projects/sanad/product` after the edits.
- Inspected the edited regions of `package.json`, `package-lock.json`, `layout.tsx`, and `globals.css` for correct commas, indentation and positioning.

## Unfinished, uncertain, or different from the brief
- Nothing is known to be unfinished or different from the brief.
- The checks could not be run because of the run's no-command rule.
- No review was received in this run.
