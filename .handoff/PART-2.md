# Your role: builder 2, everything around the app

You make Sanad start with a double-click, keep its data safe, install on the home screen, and be documented for whoever runs or extends it. Builder 1 works inside the app at the same time: security, limits, accessibility and speed.

## What you build, in this order
1. **Starting:** builder note 5: `start-sanad.cmd`, `scripts/start.ts`, `scripts/lib/start-steps.ts`, the health answer, listening on 127.0.0.1 only.
2. **Backup, restore and doctor:** builder note 6, with all its tests.
3. **Home screen:** builder note 9: `src/app/manifest.ts`, the icons, `npm run icons`. For Apple use Next's file convention (`src/app/apple-icon.png`), so that `layout.tsx` does not change.
4. **Documents:** builder note 10 without `SECURITY.md`: `docs/ARCHITECTURE.md`, `docs/GOING-ONLINE.md`, `README.md`, the two guide placeholders with the headings of `CONTENT-BRIEF.md`'s outline (listed at the end of this file), and the test of the documents.

If time runs short, a finished earlier point is worth more than a started later one. Say in REPORT.md exactly what is not done.

## Your files
- `start-sanad.cmd`, `.gitattributes`, `.gitignore`, `.env.example`, `README.md`
- `package.json`: only `scripts`, all five lines of builder note 0 (`start`, `backup`, `restore`, `doctor`, `icons`), also for the others
- `playwright.config.ts`: only the server's start command (`-H 127.0.0.1`)
- `scripts/{start,backup,restore,doctor}.ts`, `scripts/lib/**`, the icon script; the existing `scripts/` files if they need the shared loading of `.env`
- `src/app/manifest.ts`, icon files in `src/app/` and `public/`, `src/app/api/health/route.ts`, `src/db/lock.ts`
- `docs/ARCHITECTURE.md`, `docs/GOING-ONLINE.md`, and the placeholders `docs/GUIDE.en.md`, `docs/GUIDE.ar.md`
- new tests in `tests/unit/scripts/`, `tests/unit/docs/` and `tests/unit/manifest.test.ts`, and existing tests of the health answer and of the start command

## Not yours
- **Builder 1:** everything else under `src/` (also `next.config.ts`, `src/proxy.ts`, `src/instrumentation.ts`, `src/server/**`, `layout.tsx`), `messages/**`, migrations, `docs/SECURITY.md`, the security, accessibility, authorization and speed tests.
- **Joining builder:** `tests/e2e/full.spec.ts`, `tests/e2e/journeys.spec.ts`, `tests/e2e/helpers.ts`, removing unused things (builder note 12).
- **Gemini:** the text of the two guides. Your placeholders hold only the headings and one line that says the text follows.

## What the others rely on
- Names and commands are fixed by the brief: `start-sanad.cmd`, `npm run backup`, `npm run restore -- <folder>`, `npm run doctor`, the folder `backups/`. Gemini writes the user guide from them at the same time.
- When the server ends at once, `start.ts` shows the line the server printed and stops with it; it does not wait 90 seconds. Builder 1 makes the app print one plain line for a wrong setting. In your copy that line does not exist yet: test your side with a small stand-in server in the test (never in the product), and put "start with a broken `.env`, for real" under "For the joining builder".
- The test of the documents builds its list from the files in `docs/` and `README.md`. `docs/SECURITY.md` is not in your copy: `README.md` links to it, so that one test case fails for you until the parts are joined. Leave it failing and say so in REPORT.md; never skip or loosen it.

## Your part is done when
- `start.ts` was run for real by a test, in a folder named `Sanad test (1) & co`: first start, second start, port in use.
- The backup and restore tests of builder note 6 pass, each refusal included.
- The last wf-check passed except the one link to `docs/SECURITY.md` named above.
- REPORT.md has "Not tested here" (the double-click on Windows) and "To try on the owner's computer" (builder note 13) for your part.

## The headings of the guide (English; the Arabic placeholder has the same ones, translated)
```
# Sanad: user guide
## Before you begin
### What Sanad does and what it does not do
### What you need
## Start and stop Sanad
### The first start
### Every day
### If it does not start
## Your account
### Create an account
### Language, country and Arabic font
### If you forgot your password
## Repair something
### Describe the problem or take a photo
### Confirm the product
### Find or add the manual
### Read the guide and start
### Work step by step
### Ask for help while you work
### Finish and save the record
## Build or water something
### Plan irrigation for a garden or field
## Learn
### Choose a field and a lesson
### Practical tasks and your skills
## Danger
### When Sanad stops you
### Emergency help
## Share with others
### Share a finished project
### Report something
## Plans and groups
### See your limits
### Invite people to a group
## Your data
### Make a backup
### Restore a backup
### Download or delete your data
## If you run Sanad for others
### Make somebody an administrator or reviewer
### Review posts and content
### AI cost
## Problems and answers
```
