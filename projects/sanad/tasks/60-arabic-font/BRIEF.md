# Arabic font: Cairo instead of IBM Plex Sans Arabic

Depends on: 03-design-shell

## Goal
The owner chose Cairo as the app's Arabic font (15 December 2026). Latin text keeps IBM Plex Sans, codes keep IBM Plex Mono. The font stays bundled with the app (no download from Google at run time).

## Files
`package.json`, `package-lock.json`, `src/app/[locale]/layout.tsx`, `src/app/globals.css`. Nothing else.

## Approach (exact; you cannot run npm, so edit the files by hand exactly as below)
1. `package.json`, under `"dependencies"`: replace the line `"@fontsource/ibm-plex-sans-arabic": "5.3.1",` with `"@fontsource/cairo": "5.3.1",` and move it to its alphabetical place, directly before `"@fontsource/ibm-plex-mono"`.
2. `package-lock.json`:
   a. In the root package entry (`"packages" > ""` > `"dependencies"`), make the same change as in step 1.
   b. Replace the whole entry `"node_modules/@fontsource/ibm-plex-sans-arabic": { ... }` with this entry, placed directly before the entry `"node_modules/@fontsource/ibm-plex-mono"`:
      ```
          "node_modules/@fontsource/cairo": {
            "version": "5.3.1",
            "resolved": "https://registry.npmjs.org/@fontsource/cairo/-/cairo-5.3.1.tgz",
            "integrity": "sha512-cjV/QYOluvnLPCMma+gsMsHvNCnz++q9sEZrJlm0BMKT0JY+2MMr6AaaWOufVQxKxLQD4oXwvxEg/g2gGPilRg==",
            "license": "OFL-1.1",
            "funding": {
              "url": "https://github.com/sponsors/ayuhito"
            }
          },
      ```
      Keep the indentation of the neighbouring entries and valid JSON (commas). No other change in this file.
3. `src/app/[locale]/layout.tsx`: replace the three imports `@fontsource/ibm-plex-sans-arabic/400.css`, `500.css`, `600.css` with `@fontsource/cairo/400.css`, `@fontsource/cairo/500.css`, `@fontsource/cairo/600.css`, in the same place.
4. `src/app/globals.css`: in `--font-sans`, replace `"IBM Plex Sans Arabic"` with `"Cairo"` (keep `"IBM Plex Sans"` first, so Latin text stays Plex).
5. Search the product (outside node_modules) for any other mention of `ibm-plex-sans-arabic` or `IBM Plex Sans Arabic` and list it in the report; change it only if it is in one of the four files above.

## Done when
- The standard check (`npm ci`, typecheck, lint, tests) and the build pass.
- No mention of IBM Plex Sans Arabic remains in the four files.

## Out of scope
Any other design change, font sizes, line heights.
