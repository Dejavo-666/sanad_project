# Lesson pictures made by Gemini: picture files in the repository, imported into the app

Depends on: 62-lesson-media, 63-lesson-editor

**The owner's decisions (20 December 2026, "Go with those picks"):** 1) a separate picture lane in the Antigravity
runs that would otherwise stop because two lesson pull requests are open, from merged lessons only; 2) 30 pictures
per run, 12 in the first run; 3) no extra night automation for now; 4) the paid image API stays off
(`PAID-FALLBACK.md`, not built). Same day: the agent must stay lean on the owner's Gemini quota, so it reads a short
list of the empty slots it should fill (step 9), not whole lessons, the plan or the repository. Same day ("Add tap to zoom"): learners can tap a lesson
picture to see it full screen and zoom in (step 10).

## Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. A missing or vague answer fails the round before the tester. The items that bite here most: M1 and M26 (the import button and its progress invite fixed waits: wait for the job's state), M2 (two imports at once must not make two uploads for one picture), M4, M7 and M18 (Arabic text and numbers), M12 (no edits to other tasks' files beyond those named here), M19 (Arabic, phone and tablet), M24 (small files, no silent catch), M25 (use the app's own upload service and job runner, not new ones).
- While fixing, rerun only the failing tests; run the FULL checks once at the end (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Before writing a browser test, read the code of every screen and gate the journey passes (sign-in as admin, the "Pictures wanted" page of task 63, the lesson page of task 62) so the test follows the real flow.

## Goal
Lessons hold picture slots (task 62): a brief and alt text, never the picture itself. The owner decided (20 December 2026) that the pictures are made by Gemini in Google Antigravity on the owner's Google AI plan, with no charge per picture, instead of the paid image API this task first planned (that design is kept in `PAID-FALLBACK.md`, not built).

The Antigravity agent works in a fork with no access to Sanad's secrets, database or storage, and the app has no hosted storage yet (a local folder, PLAN.md "Files"). So the pictures travel the way lessons do: **as files in the repository**. The agent commits each picture as a small WebP file with a manifest that names its slot; GitHub checks it; an Opus review approves it; then, wherever the app runs, an administrator presses one button (or runs one script) that imports the pictures through the app's own upload service and shows them in the lessons. This task builds the app side: the file format and its checks, the import, the loader change that shows imported pictures, and a contact-sheet tool for the review. The agent's picture lane and the review steps are **Part B** in `LANE-SETUP.md`, done by an Opus helper after this task merges: **not yours; change nothing outside "Files"**.

Three promises the design keeps:
1. A picture the owner uploaded, replaced or removed in task 63's editor is never overwritten: the loader already keeps any lesson version whose source is not `file`, and the import never touches such a lesson.
2. A picture only shows in the slot it was made for: each manifest entry carries a hash of the slot's English brief. If a later lesson edit changes that brief, the picture stops matching, the checks fail, and the stale picture must be deleted in the same change.
3. Lesson files keep flowing: imported pictures are merged into each file version when the loader writes it, so a later fix to a lesson file still reaches the app with its pictures (no frozen `admin` or `ai_pictures` version is created).

## Files
New: `src/modules/academy/pictures.ts`, `src/modules/academy/picture-import.ts`, `src/app/api/admin/lesson-pictures/import/route.ts`, `scripts/academy/import-pictures.ts`, `scripts/academy/picture-sheets.ts`, `scripts/academy/picture-queue.ts`, `db/migrations/0065_lesson_pictures.sql`, `content/academy/pictures/README.md`, `content/academy/pictures/REDO.json` (content: `[]`), `tests/unit/academy/pictures.test.ts`, `tests/unit/academy/picture-import.test.ts`, `tests/unit/academy/lesson-picture-viewer.test.ts`, `src/modules/academy/lesson-picture-viewer.ts`, `tests/e2e/lesson-pictures-import.spec.ts`.
Changed (only the parts named): `src/modules/academy/loader.ts` (step 4), `playwright.config.ts` (one environment variable for the browser test, step 5), `.gitignore` (the browser test's picture folder), `src/db/schema/learning.ts` (the new table), `tests/unit/db/migrations.test.ts` (the new migration's line only; `tests/unit/db/schema.test.ts` likewise, if it lists tables; task 22 adds lines there too, so whichever merges second keeps both), `scripts/academy/check.ts` (one picture line per field), `src/modules/academy/components/LessonPicture.tsx` (the viewer only, step 10), `messages/{en,ar}/academy.json` (new keys only, if the viewer needs any), `src/modules/lesson-editor/components/PicturesWantedClient.tsx` and `src/app/[locale]/(app)/admin/lesson-pictures/page.tsx` (the import panel only), `messages/{en,ar}/lessonEditor.json` (new keys only).
No other file. No lesson file, no picture file.

## Approach

### 1. The picture files and the manifest (`content/academy/pictures/`)
Layout, one folder per lesson: `content/academy/pictures/<field>/<lesson-slug>/pictures.json` plus its picture files in the same folder. `<field>` is the lesson file's folder under `content/academy/lessons/`.

```json
{
  "lesson": "<lesson-slug>",
  "pictures": [
    {
      "slot": "steps:2:1",
      "file": "steps-2-1.webp",
      "brief": "3f9a0c1d2e4b5a67",
      "credit": "ai_illustration",
      "made": "2026-12-21",
      "maker": "gemini-antigravity"
    }
  ]
}
```
- `slot` is task 63's canonical slot id (`image:<blockIndex>` or `steps:<blockIndex>:<step>`, `pictureSlotForImage` / `pictureSlotForStep` in `src/modules/lesson-editor/types.ts`; `steps:` is used for steps and order blocks alike, as there). `file` is the slot id with `:` replaced by `-`, plus `.webp`.
- `brief` = the first 16 hex characters of SHA-256 of the slot's English brief after trimming and collapsing runs of whitespace to one space (`briefHash(text)` in `pictures.ts`; export it, Part B's agent instructions quote its exact rule).
- `credit` is always `ai_illustration` in this folder. `maker` is free text up to 40 characters. `made` is a date `YYYY-MM-DD`.
- `REDO.json`: a list of `{ "lesson", "slot", "brief", "reason", "rejected": "YYYY-MM-DD", "tries": 1 | 2 }` that the review writes when it rejects a picture (Part B). Its schema is checked here; nothing in the app reads it.
- **File rules** (checked in step 2): WebP; exactly 1024 x 768 pixels (4:3, the frame task 62 shows); at most 220 KB (the agent aims at about 120 KB: WebP quality about 75); no EXIF, XMP or ICC metadata (read with `sharp(...).metadata()`); no alpha channel.
- `README.md`: the format above in plain words, the file rules, and one line pointing to `.agents/REMOTE-AGENT.md` for how pictures are made. Keep it short; Part B adds the making rules there, not here.

### 2. Checks (`pictures.ts` and `tests/unit/academy/pictures.test.ts`)
`readPictureManifests(root)` reads every manifest with Zod (same style as `types.ts`) and `checkPictureManifests(root, lessonsRoot)` returns errors in plain words, each naming the file. Errors:
- a manifest that does not parse, a duplicate slot in one manifest, `lesson` not equal to its folder name, or a folder whose field or lesson does not exist in `content/academy/lessons/`;
- a `slot` that does not exist in the lesson's English file, or whose English brief's `briefHash` differs from `brief`: message "Picture <file> no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.";
- a picture file that breaks the file rules, a manifest entry whose file is missing, and any file in the folder that no manifest names (only `pictures.json`, `README.md`, `REDO.json` and listed `.webp` files may exist);
- `REDO.json` entries that do not parse.
The unit test runs `checkPictureManifests` over the real folder (it passes while the folder is empty) and over fixtures it builds in a temporary folder with sharp at test time (no binary fixtures in git): one valid picture, and one case for every error above.
`scripts/academy/check.ts` prints one line per field: `pictures: <made> of <slots> slots, <stale> stale` (stale is always 0 on a passing run).

### 3. Where imported pictures are recorded (`0065_lesson_pictures.sql`, `learning.ts`)
New table `lesson_picture_files`: `file_sha256 text primary key` (SHA-256 of the committed file's bytes), `upload_id text not null references uploads(id) on delete cascade`, `lesson_slug text not null`, `slot text not null`, `brief_hash text not null`, `imported_by text null references "user"(id) on delete set null`, `created_at timestamptz not null default now()`. Index on `(lesson_slug, brief_hash)`. Drizzle schema next to the other learning tables. No other table or column.

### 4. Showing imported pictures (`applyLessonPictures` in `pictures.ts`, one change in `loader.ts`)
- `applyLessonPictures(enContent, content, entries, imported)` (built in `picture-merge.ts`, as the review allowed; the safety rule is in `picture-safety.ts`, re-exported from `pictures.ts`), pure: for each picture slot of `content` (image block or step picture, at the same places in English and Arabic, as task 62 guarantees), take the English brief at that place, find the manifest entry with the same slot id and brief hash, or else the one entry of that lesson with the same brief hash (a block that moved); if that entry's file is in `imported` (a map from file SHA-256 to upload id), set `uploadId` and `credit: 'ai_illustration'` on the picture. Never change a picture that already has an `uploadId`. Return the new content and the count applied.
- `loader.ts`, in the loop that writes file versions (after the `source !== 'file'` skip, before `contentRecord` is compared and written): load the manifests and the `lesson_picture_files` rows once per run, then `contentRecord = applyLessonPictures(...)` for that lesson and locale. Nothing else in the loader changes. The content checks stay as they are for lesson files; the merged content holds `uploadId`, which task 62's `allowUploads: true` rules accept for database content.
- A lesson whose latest published version is the owner's (`source` not `file`) is skipped by the loader as today, so the owner's pictures always win. A lesson the owner edits later keeps its imported pictures in that version (the editor starts from the latest published content).

### 5. The import (`picture-import.ts`, the job, the route, the script)
`importLessonPictures(db, { actorUserId, limit? })`:
- The actor must have role `admin`; uploads belong to them (as with task 63's uploads, task 62's access rule lets every signed-in user read an upload used by a published lesson).
- For every manifest entry, in field order (`automotive`, `plumbing`, `appliances`, `electrical`, `agriculture`, then the rest alphabetically), lesson order, slot order: skip it if its file SHA-256 is already in `lesson_picture_files`; skip and count `ownerEdited` if the lesson's latest published row in either language has a source other than `file`; skip and count `stale` if its brief no longer matches (step 2's rule, against the database content's English brief); otherwise read the file, check the file rules again (a file can change between check and import), save it with task 05's `saveGeneratedImage(actorUserId, data, 'image/webp', '<lesson-slug>-<file>')` (it cleans and resizes the picture and makes the thumbnail), and insert the row. If the insert hits the primary key (another import got there first), delete the upload you just made through task 05's delete and go on (M2).
- After the last picture, call `loadAcademyContent(db)` once so the merged versions are written.
- Returns `{ imported, alreadyImported, ownerEdited, stale, failed: [{ file, reason }] }`. A failed file never stops the others. `limit` caps the pictures imported in one call (the job uses 200 per run and enqueues itself again while some are left).
- `countReadyPictures(db)`: manifest entries not yet imported and not skipped, for the page.
- The pictures folder is `content/academy/pictures` (resolved like the loader's other content paths), unless the environment variable `ACADEMY_PICTURES_DIR` names another folder; the loader, the import and the check script all use the same `picturesRoot()` from `pictures.ts`. The browser test sets it in `playwright.config.ts`'s web server environment to `.e2e-pictures/` (ignored by git), so tests never write into the real content folder.
- Job `academy.import-pictures` through task 06's `registerJob` / `enqueueJob`, with `dedupeKey: 'academy.import-pictures'` so only one runs at a time; it reports progress (imported so far of the total ready).
- `POST /api/admin/lesson-pictures/import` (`apiRoute` with `auth: 'admin'`): enqueues the job and returns its id; `GET` returns the ready count and the latest job's state. Audit with `audit()`, action `lesson.pictures_import`, with the counts.
- `scripts/academy/import-pictures.ts --admin <email> [--limit <n>]`: runs `importLessonPictures` directly for a local or hosted database (same database setup as the other scripts in `scripts/academy/`), prints the counts, and refuses with a plain message if the email is not an admin.

### 6. The import panel on "Pictures wanted" (`PicturesWantedClient.tsx`, `page.tsx`)
Above the list, only when the ready count is above 0 or a job is running: "<n> AI pictures are ready to add from the lesson files." and a button "Add them to the lessons". While the job runs: a progress bar with "<done> of <total> added" (poll the GET route every 2 seconds while it runs, stop when it ends; tests wait for the state, M26). When it ends: "Added <imported>. Kept your own pictures in <ownerEdited> lessons. <stale> no longer matched their slot and were left out." (zero parts left out), and the list and counts at the top refresh. Errors in plain words, with the file names. Arabic in natural words (for example "<n> صورة جاهزة من ملفات الدروس لإضافتها." / "أضفها إلى الدروس" / "أُضيفت <n>. احتفظنا بصورك في <n> درس."), numbers formatted for the locale as the rest of the page does. No other change to the page.

### 7. Contact sheets for the review (`scripts/academy/picture-sheets.ts`)
`npx tsx scripts/academy/picture-sheets.ts --out <folder> [--files <list of pictures.json paths> | --all]`: makes WebP sheets of 12 pictures (4 x 3 tiles of 384 x 288, each with a caption strip under it: lesson slug, slot id, and the English brief wrapped to at most 3 lines, drawn as SVG text with sharp), sheet size at most 1568 pixels wide, plus `index.md` listing each sheet with its pictures and briefs, and `safety.md` listing the pictures to see at full size: every slot inside a `warning` block, every slot whose English brief mentions protective equipment, electricity, gas, fire, chemicals, lifting, jacks, ladders, roofs or blades and every slot in a lesson whose topic is listed in `content/academy/dangerous-topics.json`. That rule is one exported function in `pictures.ts`, `pictureSafety(lesson, slot)`, which returns `'warning'`, `'danger'` (a word of the fixed list, whole words in English and Arabic, or a dangerous topic) or `'normal'`; the sheets and the queue (step 9) both use it, so the review and the agent agree on which pictures are safety pictures. The captions are a review aid only; they never go into the app.

### 9. The agent's short list of slots to fill (`scripts/academy/picture-queue.ts`)
The Antigravity agent works on the owner's Gemini quota, and every file it reads costs some of it. So it never reads whole lessons to find work: it runs this script and reads only its output.
`npx tsx scripts/academy/picture-queue.ts --limit <n> [--out <file>]` prints JSON (or writes it to `--out`): `{ "made": <n>, "slots": <n>, "queue": [ ... ] }`, where each entry has: `field`, `lesson` (slug), `level`, `slot` (task 63's id), `file` (the name to save, step 1), `brief` (English brief, trimmed), `briefHash`, `alt` (English alt text), `safety` (`pictureSafety`), `context` (the text the picture sits on, in English, at most 300 characters: for a step picture the step's text, for an image block its heading and caption), and, for a redo, `redo: { reason, tries }`.
- Order: first `REDO.json` entries with `tries: 1` (a redo whose brief hash no longer matches its slot is dropped), then slots with no manifest entry, in field order `automotive`, `plumbing`, `appliances`, `electrical`, `agriculture`, then the rest alphabetically; level 1 before 2, 3, 4; lessons in the order the academy itself lists them (reuse the function the academy pages use for the order of `content/academy/courses.json`'s levels and modules; do not write a second one, and name it in REPORT.md), slots in lesson order. Entries with `tries: 2` never appear (they are left for the owner's editor).
- Whole lessons only: the list stops before a lesson whose slots would pass `--limit`, unless it is the first lesson in the list (then that lesson alone, even if longer).
- Slots that already have a picture in the database are not known here (the script reads files only); the owner's own pictures are protected by the import and the loader (promise 1), so making a picture for such a slot only wastes one picture, never overwrites.
- `made` and `slots` count over all lessons, for the run log.
- Unit tests (in `pictures.test.ts`, temporary folder fixtures): the order above, redo first, `tries: 2` and stale redos left out, whole-lesson stop, `context` cut at 300 characters, `safety` for a warning block, a list word in Arabic and English, and a dangerous topic.

### 8. What learners see
Nothing new to build: task 62 already shows a picture with its "AI illustration" label ("رسم توضيحي بالذكاء الاصطناعي") from `credit`, and hides empty slots. Check in the browser test that an imported picture shows with that label.

### 10. Tap to zoom for learners (`LessonPicture.tsx`, `lesson-picture-viewer.ts`)
Today a tapped lesson picture opens a plain dialog with the picture at a fixed size and no zoom. Replace that dialog, and only that, with the app's own viewer `PhotoViewer` (`src/modules/uploads/components/PhotoViewer.tsx`, already used for uploads and chats: pinch and wheel zoom up to 4x, drag to pan, zoom buttons, reset, keyboard, focus trap). Do not copy or change `PhotoViewer` (M25); if it truly lacks something below, list it in REPORT.md and solve it in `LessonPicture.tsx`.
- Applies everywhere `LessonPicture` shows a picture: image blocks and step pictures (also inside order practice, which uses the same component). Empty slots and the admin's "picture wanted" box stay as they are.
- `lesson-picture-viewer.ts` exports a pure `lessonPictureViewerImage(picture, caption, creditLabel)` that returns the one `PhotoViewerImage` (id = upload id, `src` = the full-size upload URL, `alt` = the picture's alt text, `caption` = the caption, followed by the credit label such as "AI illustration" on its own line when there is one), and `null` for a picture with no `uploadId`. `LessonPicture` passes it as the viewer's only image (no swiping between pictures).
- The thumbnail button keeps its label ("open picture" in the learner's language) and gets a small zoom icon in a corner so learners see it can be opened; the icon is decorative (`aria-hidden`).
- Closing: the viewer's close button, Escape, a tap on the dark background, and on phones the browser's Back button: opening pushes one history entry (`history.pushState` with a marker), Back closes the viewer and stays on the lesson; closing any other way removes that entry (`history.back()` only if the marker is still the current entry), so Back never skips the lesson and a reload never reopens the viewer. Focus returns to the thumbnail.
- Arabic: the viewer and its buttons follow the page's direction (`PhotoViewer` already reads the locale); the caption and credit show in Arabic in Arabic lessons. Phone (375 px), tablet and desktop: the picture fills the screen at zoom 1 with nothing cut off.
- Unit test `tests/unit/academy/lesson-picture-viewer.test.ts`: the image it returns for a picture with and without caption and credit, and `null` for an empty slot.
- Browser test, in `lesson-pictures-import.spec.ts` after the learner sees an imported picture, in every device project and in English and Arabic: tap the picture, the viewer opens with the picture and its alt text, the zoom-in button makes it larger (read the zoom state the viewer shows, M26: no fixed waits), Escape closes it (desktop), the browser's Back closes it and the lesson is still shown (phone), focus is back on the thumbnail. Read `PhotoViewer.tsx` and the existing upload viewer test in `tests/e2e/uploads.spec.ts` first, so the test uses the viewer's real labels and states.

## Interfaces
Provides `briefHash`, `pictureSafety`, `readPictureManifests`, `checkPictureManifests`, `applyLessonPictures`, `importLessonPictures`, `countReadyPictures`, job `academy.import-pictures`. Uses task 05's `saveGeneratedImage` and delete, task 06's jobs, task 62's slot types and checks, task 63's slot ids, `listMissingPictures` (its counts drop by themselves once pictures are merged), and the loader.

## Done when
- The full checks pass (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Unit tests prove: a valid fixture passes; each error in step 2 is reported with its file name; `briefHash` ignores leading, trailing and repeated spaces and changes when a word changes; `applyLessonPictures` fills the same place in English and Arabic, finds a moved block by its brief hash, and never replaces an existing `uploadId`; importing twice makes no second upload; two imports at once make one upload per file; a lesson the owner edited in task 63's editor is not changed and is counted as `ownerEdited`; a stale entry is counted and not imported; after an import, loading the lesson files again keeps the pictures, and a later change to the lesson's text (same briefs) still reaches the database with its pictures; a non-admin gets 403 from the route.
- Browser test (`tests/e2e/lesson-pictures-import.spec.ts`): before it signs in, the test writes into `.e2e-pictures/` a manifest and two pictures (made with sharp) for two real slots of one starter lesson that no other browser test edits (compute `brief` with `briefHash` from the lesson's English file; name the lesson in REPORT.md). Writing them is idempotent (same bytes every time, written only if missing), so the device projects running side by side never break each other; the folder is ignored by git and never cleaned mid-run. Then the admin opens "Pictures wanted", sees the ready count, presses "Add them to the lessons", waits for the job to finish, sees the counts fall; a normal user opens the lesson and sees the picture with "AI illustration", in English and in Arabic, on phone, tablet and desktop. The device projects share one database, so the button journey runs once (desktop project; `test.skip` in the others), and the learner check in every project first makes sure the pictures are imported through the API (idempotent, waits for the job's state) before it looks.
- The supervisor runs `picture-sheets.ts` on the fixtures and looks at one sheet: tiles, captions in order, readable.
- Tap to zoom works as step 10 says, proven by its unit and browser tests.
- `picture-queue.ts --limit 30` runs on the real lessons and prints a list in the order of step 9 (name in REPORT.md how many slots it found and the first three entries).

## Out of scope
Making pictures (the agent, Part B), the agent's lane, quick check, change-log check, PR opener and review steps (Part B, `LANE-SETUP.md`), the paid API (`PAID-FALLBACK.md`), videos, diagrams, any lesson or picture file, hosting and cloud storage.

## Rules again (before you hand back)
- Every item of MISTAKES-TO-AVOID.md is answered in MISTAKES-CHECK.md with proof; M1, M2, M12, M19, M24, M25 and M26 above all.
- Rerun only failing tests while fixing; the FULL checks once at the end, all browser tests included.
- Change nothing outside "Files"; any file you had to touch beyond them is listed in REPORT.md with the reason.
- User-facing text: the reviewer checks it for accuracy, clarity and faithful, natural Arabic, so write it that way.
