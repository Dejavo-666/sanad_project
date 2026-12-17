# Arabic font choice for each user

Depends on: 60-arabic-font, 04-accounts

## Goal
The owner wants the Arabic font to be customisable (15 December 2026). Cairo stays the default. Each person can pick another Arabic font on the profile page, with a live preview, and the whole app then uses it on that device. Latin text keeps IBM Plex Sans. Fonts stay bundled with the app; the browser downloads only the font in use.

## The fonts (exactly these five, all OFL-1.1, version 5.3.1)
| id | Name shown | Family name in CSS | Package | Weights to import |
|---|---|---|---|---|
| `cairo` | Cairo (default) | `Cairo` | `@fontsource/cairo` | 400, 500, 600 |
| `plex` | IBM Plex Sans Arabic | `IBM Plex Sans Arabic` | `@fontsource/ibm-plex-sans-arabic` | 400, 500, 600 |
| `noto` | Noto Sans Arabic | `Noto Sans Arabic` | `@fontsource/noto-sans-arabic` | 400, 500, 600 |
| `tajawal` | Tajawal | `Tajawal` | `@fontsource/tajawal` | 400, 500, 700 |
| `almarai` | Almarai | `Almarai` | `@fontsource/almarai` | 400, 700 |

## Files
`package.json`, `package-lock.json`, `src/modules/preferences/fonts.ts` (new), `src/modules/preferences/components/ArabicFontPicker.tsx` (new), `src/app/api/preferences/arabic-font/route.ts` (new), `src/app/[locale]/layout.tsx`, `src/app/globals.css`, `src/modules/accounts/components/ProfileView.tsx` (add the picker as its own section only), `messages/{en,ar}/preferences.json` (new; register the namespace wherever the other message files are registered), `tests/unit/preferences/fonts.test.ts`, `tests/e2e/font-choice.spec.ts`.

## Approach
1. Packages (you cannot run npm; edit by hand). In `package.json` dependencies add, in alphabetical order: `"@fontsource/almarai": "5.3.1"`, `"@fontsource/ibm-plex-sans-arabic": "5.3.1"`, `"@fontsource/noto-sans-arabic": "5.3.1"`, `"@fontsource/tajawal": "5.3.1"`. Make the same change in `package-lock.json` under `"packages" > "" > "dependencies"`, and add one entry each under `"packages"`, in alphabetical order among the other `node_modules/@fontsource/*` entries, in exactly the shape of the existing `node_modules/@fontsource/cairo` entry (version, resolved, integrity, license `OFL-1.1`, funding url `https://github.com/sponsors/ayuhito`):
   - almarai: resolved `https://registry.npmjs.org/@fontsource/almarai/-/almarai-5.3.1.tgz`, integrity `sha512-MuYjH0TFTCk3bNo6No+f5nl9rXVAeMAG9JAnxu4n8TA2EvrbqLRQRKOM8d1L+3wJcd9O0ejzceKrwpoYic02yQ==`
   - ibm-plex-sans-arabic: resolved `https://registry.npmjs.org/@fontsource/ibm-plex-sans-arabic/-/ibm-plex-sans-arabic-5.3.1.tgz`, integrity `sha512-MGCFBnmbHH3AAsJCVVQE6MteuXGHhTub4RiRkgWog/Gqso7U1tGVQfH7Y6QgxKaF5am/b3i4g1wMvA/OpKuafw==`
   - noto-sans-arabic: resolved `https://registry.npmjs.org/@fontsource/noto-sans-arabic/-/noto-sans-arabic-5.3.1.tgz`, integrity `sha512-kQoLozJlnAR0r5FUiY/oeZ1B73CDFvETdtgG4nmmDaZli8R4jWWxoBQbeq2LB/jDmf9k35/NwgnZe4xfwBITcg==`
   - tajawal: resolved `https://registry.npmjs.org/@fontsource/tajawal/-/tajawal-5.3.1.tgz`, integrity `sha512-xsjllR8xOSK9j0mM4XU9+bSwkaPrE6mOWhG/rsdmmsag3npuPfHV+4OLTQDG+5mx6btyg1CkR/dDO0Tpm8zZfA==`
   Keep valid JSON.
2. `fonts.ts` (no `server-only`, it is used on both sides): `ARABIC_FONTS` (the table above: id, label, cssFamily), `type ArabicFontId`, `DEFAULT_ARABIC_FONT = 'cairo'`, `ARABIC_FONT_COOKIE = 'sanad_ar_font'`, `parseArabicFont(value: unknown): ArabicFontId` (returns the id if it is exactly one of the five, otherwise the default; trims nothing, accepts nothing else).
3. `layout.tsx`: import the weight CSS files of all five fonts from the table (the browser fetches a font file only when the font is used). Read the cookie with `cookies()` from `next/headers`, pass it through `parseArabicFont`, and set `data-ar-font={id}` on `<html>` next to `lang` and `dir`.
4. `globals.css`: add `--font-arabic: "Cairo";` next to the typography variables and change `--font-sans` to `"IBM Plex Sans", var(--font-arabic), ui-sans-serif, system-ui, sans-serif`. Add rules `html[data-ar-font="plex"] { --font-arabic: "IBM Plex Sans Arabic"; }` and the same for `noto`, `tajawal`, `almarai` (none needed for `cairo`). If `--font-sans` sits in a Tailwind `@theme` block where `var()` is not resolved at run time, use `@theme inline` or move `--font-arabic` to `:root` so the override works; the e2e test below proves it.
5. API `POST /api/preferences/arabic-font`, body `{ font: string }`, validated with zod against the five ids (400 otherwise). Sets the cookie: path `/`, max age one year, `sameSite: 'lax'`, `httpOnly: false` is not needed (use `httpOnly: true`), `secure` in production. Works for signed-in users only (use the existing auth helper the other API routes use; 401 otherwise). Returns `{ font }`.
6. `ArabicFontPicker`: a radio group (one option per font, each label written in its own font), with a preview sentence in Arabic shown in the selected font: "أهلاً بك في سند. افحص القطعة، ثم شدّ البرغي بعزم ٢٥ نيوتن·متر." On change: call the API, then `router.refresh()`. Uses the existing design components and works right-to-left and at 375 px width. Shown in `ProfileView` as its own section titled "Arabic font" / "خط اللغة العربية", in both locales.
7. Messages in English and Arabic for the section title, the help line ("Used for Arabic text across the app on this device."), the "(default)" mark and an error line.

## Done when
- The standard check and the build pass; `npm run e2e` passes.
- Unit tests: `parseArabicFont` accepts each of the five ids, and gives `cairo` for undefined, empty, `CAIRO`, ` cairo`, `comic`, a number, an object.
- Browser test: a signed-in user opens the profile page, picks Tajawal, and after the refresh `<html>` has `data-ar-font="tajawal"` and the computed `font-family` of an Arabic paragraph starts with the Plex Latin family followed by "Tajawal"; after reloading the page the choice stays. Without the cookie, `data-ar-font="cairo"`.

## Out of scope
An app-wide default chosen by the administrator (later, in task 27), saving the choice to the account, Latin font choice, font sizes.
