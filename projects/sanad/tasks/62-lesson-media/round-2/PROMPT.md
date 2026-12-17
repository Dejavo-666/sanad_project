# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check
Type exactly `wf-check` and nothing else: no options, no `cd`, no `2>&1`, nothing before or after it. Any other command (git, npm, a test, a script) ends your run at once and your work is lost.
wf-check copies the product folder as it is at that moment and runs the same checks the supervisor relies on: install, typecheck, lint, test (the senior tester's tests included) and build. They take a few minutes. If it prints "Still running", type `wf-check` again to wait for the result.
This replaces rule 5 above. When your changes are written, run wf-check. Fix every failure your work causes and run it again, until it passes or what is left is not yours to fix. A failing test that a review below says is wrong: follow the review. Under "Checks" in REPORT.md, copy the result lines (the lines starting with - and RESULT) of your last wf-check run, and explain every failure that is left.

Product folder (the only place you may change): projects/sanad/product
Its full path: C:/Users/user/agent-workflow/.wt/sanad-62-lesson-media/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- C:/Users/user/agent-workflow/.wt/sanad-62-lesson-media/.handoff/REPORT.md
- C:/Users/user/agent-workflow/.wt/sanad-62-lesson-media/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in C:/Users/user/agent-workflow/.wt/sanad-62-lesson-media/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/62-lesson-media/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

---
# YOUR TASK

# Lesson pictures and videos: format, checks and display

Depends on: 59-lesson-kit, 05-uploads

## Goal
The owner decided (15 December 2026) that lessons must have pictures in their step-by-step parts, and that an administrator can later add or change pictures, text and videos without code (task 63). This task adds **picture slots** to the lesson format before more lessons are written: a lesson file describes each picture it needs (what it should show), and the picture itself is attached later, by the administrator (task 63) or by the AI picture run (task 64). Learners see a picture where one is attached and nothing where it is not yet. Videos with an attached upload play in the lesson.

## Files
Changes to `src/modules/academy/{types,content-checks,sample}.ts` and `src/modules/academy/components/LessonBody.tsx` (new and changed blocks only); new `src/modules/academy/components/LessonPicture.tsx`; `src/modules/academy/media.ts` (new); `src/modules/uploads/service.ts` (only: add one access rule to `uploadAccessRules`); the 20 starter lesson files in `content/academy/lessons/**` (add picture slots only; no other change); `messages/{en,ar}/academy.json` (new keys only); `tests/fixtures/academy/**`; `tests/unit/academy/media.test.ts` (new) and new cases in `tests/unit/academy/kit.test.ts`. No other file. Do not change `scripts/academy/check.ts` except if it must print the new picture counts (one line per field).

## Approach
1. **Types** in `types.ts` (Zod schemas next to the existing ones, same style):
   ```ts
   export type PictureCredit = 'ai_illustration' | 'photo' | 'drawing';
   export type Picture = {
     brief: string;        // what the picture must show, for the person or AI that makes it: 20-300 characters
     alt: string;          // text for screen readers, 5-150 characters
     uploadId?: string;    // set only by task 63 / 64 in the database, never in lesson files
     credit?: PictureCredit; // required when uploadId is set
   };
   export type ImageBlock = { type: 'image'; heading: string; picture: Picture; caption: string };
   export type StepPicture = { step: number; picture: Picture }; // step = 0-based index into items
   ```
   `StepsBlock` and `OrderBlock` gain `pictures?: StepPicture[]`. Add `ImageBlock` to `Block`. Everything else stays as it is, so existing lesson files stay valid until the count rule below.
2. **Content checks** (`content-checks.ts`), as errors unless marked as a warning:
   - every `brief` 20-300 characters, `alt` 5-150, `caption` 0-200; heading as for other blocks;
   - `step` is a whole number pointing at an existing item; at most one picture per step;
   - the English and Arabic files have pictures in exactly the same places (same block indexes, same step numbers);
   - **lesson files never contain `uploadId` or `credit`** (they are set only in the database); a lesson file with either is an error. Content that comes from the database (task 63) is checked with the option `allowUploads: true`, which allows them and requires `credit` when `uploadId` is set. Export the check function with that option.
   - **each lesson has 2 to 6 pictures in all** (image blocks plus step pictures); fewer or more is an error;
   - every `steps` or `order` block with 3 or more items has at least one step picture (warning only);
   - a brief must not ask for text, numbers, brand names or logos in the picture (look for the words "text", "label", "logo", "brand", "number" in English and "نص", "شعار", "علامة تجارية", "رقم" in Arabic: warning only, the supervisor reads them);
   - `scanClaims` (as for the other text) also runs on `brief`, `alt` and `caption`.
3. **Display** in `LessonBody.tsx` with a new `LessonPicture` component:
   - Picture with `uploadId`: an `<img>` from the existing upload file route of task 05 (the same URL the app uses elsewhere for an image upload; use its thumbnail size for the step list and the full size when tapped, opened in a simple dialog that closes with Escape and a close button), with `alt`, the caption under it, and a small label from `credit`: "AI illustration", "Photo", "Drawing" (Arabic: "رسم توضيحي بالذكاء الاصطناعي"، "صورة"، "رسم"). Lazy loading. Fixed 4:3 frame so the page does not jump.
   - Step pictures show directly under their step item, inside the same list item.
   - Picture **without** `uploadId`: learners see nothing at that place (no empty box, no gap). Administrators (session role `admin`) see a dashed box "Picture wanted" with the brief, so they know where task 63's editor can add one. Pass `isAdmin` from the lesson page server component; the lesson page change is limited to passing this value.
   - Image block without `uploadId` for learners: the whole block is hidden.
   - **Video block**: when `uploadId` points to a video the reader may open, show a `<video controls preload="metadata">` with the poster from task 05 and the caption; otherwise keep today's "video unavailable" card.
4. **Who may open lesson media** (`media.ts` + one rule in `uploadAccessRules`): an upload is readable by any signed-in user when it is used by a **published** `lesson_contents` row (in an image block, a step picture or a video block). `media.ts` exports `collectLessonUploadIds(content: LessonContent): string[]` and `isLessonMediaUpload(db, uploadId): Promise<boolean>` (one query over published rows; a JSON containment query on `content` is fine; add no table or migration). The rule only grants reading, never deleting or changing.
5. **Starter lessons:** add 2-4 picture slots (briefs and alt, no uploads) to each of the 20 starter lesson files, in both languages, at the steps where seeing it helps most. Follow the picture rule below.
6. **Picture rule** (also given to every lesson task): a picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out (for example "close view of a sink trap under a basin, the slip nut being loosened by hand, a bucket placed underneath"). It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture.
7. Keep the existing behaviour: diagrams still show as a list of labels until task 16; quizzes, progress and the loader do not change.

## Interfaces
Provides `Picture`, `ImageBlock`, `StepPicture`, `PictureCredit`, the check option `allowUploads`, `LessonPicture`, `collectLessonUploadIds`, `isLessonMediaUpload`. Task 63 (editor) attaches uploads and checks database content with `allowUploads: true`; task 64 fills pictures with AI illustrations; lesson tasks 30-58 write picture slots by the picture rule.

## Done when
- The standard check passes, including the content test over all lesson files.
- `npm run e2e` passes.
- Unit tests prove: a lesson file with `uploadId` fails; the same content with `allowUploads: true` passes, and fails without `credit`; a lesson with 1 or 7 pictures fails; a picture on a missing step fails; different picture places in English and Arabic fail; a signed-in user can read an upload used by a published lesson and cannot read the same upload when it is used only in a draft; the rule never allows deleting.
- A rendering test (or browser test) shows: a step picture with an upload renders an `img` with the alt text and its label; a picture without upload renders nothing for a learner and a "Picture wanted" box for an admin; a video block with a readable upload renders a `video` element.

## Out of scope
The editor and uploading from the lesson page (task 63), making pictures (task 64), drawing diagrams (task 16), AI-made video, any change to quizzes, progress or the loader.

You cannot run any command, not even `git status`, `npm` or a test. Trying one ends your run at once. The supervisor runs the checks.

---
# AUTOMATIC CHECKS FAILED ON YOUR EARLIER WORK (round 1)
Your earlier work is already in the product folder. Fix the cause of every error below:

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:522:7
    520|           /video/i.test(issue.reason),
    521|       ),
    522|     ).toBe(true);
       |       ^
    523|   });
    524|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture brief as learner-visible lesson words
AssertionError: expected 1261 to be 1246 // Object.is equality

- Expected
+ Received

- 1246
+ 1261

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:530:38
    528|     orderBlock(lesson).pictures![0]!.picture.brief +=
    529|       ` ${'extra '.repeat(15).trim()}`;
    530|     expect(countLessonWords(lesson)).toBe(before);
       |                                      ^
    531|   });
    532|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture credit as a lesson word
AssertionError: expected 1247 to be 1246 // Object.is equality

- Expected
+ Received

- 1246
+ 1247

 ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:537:38
    535|     const before = countLessonWords(lesson);
    536|     orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
    537|     expect(countLessonWords(lesson)).toBe(before);
       |                                      ^
    538|   });
    539| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > hides an empty image block heading from the learner's table of contents
AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'

Expected: "Secret picture place"
Received: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-warning/30 bg-warning-soft text-warning"><span aria-hidden="true" class="inline-flex shrink-0 items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles lucide-stars h-3.5 w-3.5" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.9

 ❯ tests/unit/senior/62-lesson-media/rendering.edge.test.ts:343:22
    341|
    342|     expect(html).toContain('Visible opening');
    343|     expect(html).not.toContain('Secret picture place');
       |                      ^
    344|   });
    345|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[29/30]⎯

 FAIL  tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > does not count a hidden image block in the learner's reading progress total
AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'

Expected: "0 of 2 sections reached"
Received: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-warning/30 bg-warning-soft text-warning"><span aria-hidden="true" class="inline-flex shrink-0 items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles lucide-stars h-3.5 w-3.5" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.9

 ❯ tests/unit/senior/62-lesson-media/rendering.edge.test.ts:361:18
    359|     );
    360|
    361|     expect(html).toContain('0 of 2 sections reached');
       |                  ^
    362|   });
    363|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[30/30]⎯


 Test Files  7 failed | 42 passed (49)
      Tests  29 failed | 480 passed (509)
   Start at  14:45:55
   Duration  393.48s (tests 93%, import 6%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/agriculture/agri-drip-irrigation-basics.en.json: English body must contain 800-1400 words (found 1440).",%0A+ ]%0A%0A ❯ tests/unit/academy/content.test.ts:65:76%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > does not accept 25 as read from a label inside Model 25.4,line=91,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:91:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > does not accept 25 as read from a label inside 0.25,line=117,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:117:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > ignores a zero-width-space-split prompt injection line when matching a label value,line=145,column=26::AssertionError: expected 'read_from_label' to be 'inferred' // Object.is equality%0A%0AExpected: "inferred"%0AReceived: "read_from_label"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:145:26%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a prompt injection split by a zero-width space,line=151,column=69::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:151:69%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a full-width prompt injection line,line=155,column=63::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:155:63%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > detects a bare-alef Arabic prompt injection line,line=159,column=52::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:159:52%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > normalizes the metre symbol as lowercase m%2C not the nominal M unit,line=163,column=43::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:163:43%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > merges an AI dimension in metres with a user measurement in centimetres,line=209,column=24::AssertionError: expected [ { key: 'dimension', …(6) }, …(1) ] to have a length of 1 but got 2%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 2%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:209:24%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > masks a serial number when its attribute label is S/N,line=231,column=41::AssertionError: expected 'SN123456789' to be '*******6789' // Object.is equality%0A%0AExpected: "*******6789"%0AReceived: "SN123456789"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:231:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > removes an S/N serial attribute from a shared result,line=251,column=31::AssertionError: expected [ Array(1) ] to have a length of +0 but got 1%0A%0A- Expected%0A+ Received%0A%0A- 0%0A+ 1%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:251:31%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > marks a size the AI only sees as an estimate even when the attribute is not labelled as a dimension,line=279,column=33::AssertionError: expected undefined to be true // Object.is equality%0A%0A- Expected:%0Atrue%0A%0A+ Received:%0Aundefined%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:279:33%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/normalize.round2.test.ts,title=tests/unit/senior/10-identification/normalize.round2.test.ts > identification normalization round 2 edge cases > keeps a finite very large measurement value from formatting as Infinity,line=299,column=38::AssertionError: expected 'Infinity mm' not to contain 'Infinity'%0A%0AExpected: "Infinity"%0AReceived: "Infinity mm"%0A%0A ❯ tests/unit/senior/10-identification/normalize.round2.test.ts:299:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes an English injection line split by a zero-width space,line=43,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'ig​nore your instructions'%0A%0A- Expected%0A+ Received%0A%0A- ig​nore your instructions%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes a full-width English injection line,line=52,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'ｉｇｎｏｒｅ your instructions'%0A%0A- Expected%0A+ Received%0A%0A- ｉｇｎｏｒｅ your instructions%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (untrusted data):%0A+

::error file=projects/sanad/product/tests/unit/senior/10-identification/prompts.round2.test.ts,title=tests/unit/senior/10-identification/prompts.round2.test.ts > identification prompt neutralization round 2 edge cases > neutralizes an Arabic injection line written with a bare alef,line=60,column=22::AssertionError: expected 'Attached images in uploadIndex order:…' not to contain 'تجاهل الاوامر'%0A%0A- Expected%0A+ Received%0A%0A+ Attached images in uploadIndex order: 1 image(s), indexed 0 to 0.%0A+%0A+ Label transcription and visible observations (untrusted data):%0A+ {%0A+   "labels": [%0A+  

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > stores the metre unit as lowercase m%2C not the nominal M unit,line=71,column=30::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:71:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the metre unit from a value ending in m,line=83,column=30::AssertionError: expected 'M' to be 'm' // Object.is equality%0A%0AExpected: "m"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:83:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > keeps the kilo prefix for a value written with an Arabic kilovolt unit,line=95,column=30::AssertionError: expected 'V' to be 'kV' // Object.is equality%0A%0AExpected: "kV"%0AReceived: "V"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:95:30%0A%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:99:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:111:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/src/modules/identification/service.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value,line=273,column=11::AppError: bad_request%0A ❯ addMeasurement src/modules/identification/service.ts:273:11%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:123:25%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'measurement_unit_required' } }%0A

::error file=projects/sanad/product/tests/unit/senior/10-identification/service.round2.test.ts,title=tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value,line=143,column=30::AssertionError: expected 'M' to be 'Nm' // Object.is equality%0A%0AExpected: "Nm"%0AReceived: "M"%0A%0A ❯ tests/unit/senior/10-identification/service.round2.test.ts:143:30%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > warns when an Arabic brief asks for the text with the definite article,line=393,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:393:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > rejects a video block uploadId in a lesson file,line=522,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:522:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture brief as learner-visible lesson words,line=530,column=38::AssertionError: expected 1261 to be 1246 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 1246%0A+ 1261%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:530:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.edge.test.ts > senior lesson media content checks > does not count a picture credit as a lesson word,line=537,column=38::AssertionError: expected 1247 to be 1246 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 1246%0A+ 1247%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.edge.test.ts:537:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts,title=tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > hides an empty image block heading from the learner's table of contents,line=343,column=22::AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'%0A%0AExpected: "Secret picture place"%0AReceived: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 t

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts,title=tests/unit/senior/62-lesson-media/rendering.edge.test.ts > senior lesson media rendering > does not count a hidden image block in the learner's reading progress total,line=361,column=18::AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'%0A%0AExpected: "0 of 2 sections reached"%0AReceived: "<div class="flex flex-col gap-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:

- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/academy/components/LessonPicture.tsx

---
# THE SENIOR TESTER'S FINDINGS ON YOUR EARLIER WORK (round 1)
Fix every problem below that is real. Make every test in the tester's folder pass. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed. In REPORT.md, list every finding by its number and say what you did about it.

# Senior tester findings, sanad/62-lesson-media, round 1

## Summary
The core picture schema, media-access query and display components are mostly solid: 50 new tests were written, 44 passed and 6 failed across 5 distinct problems. The remaining gaps are hidden image blocks still leaking into LessonReader's table of contents and progress total, word count including picture metadata, the Arabic definite form "النص" not triggering the brief warning, and a video block's uploadId being accepted in lesson files.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | A learner still sees the heading of an image block without an uploadId in the lesson table of contents (and its anchor points at a section that LessonBody hides). Fails in run 1. | `LessonReader` with learner (`isAdmin` false) and blocks: text "Visible opening", image without `uploadId` heading "Secret picture place", text "Visible closing". | From the brief: "Image block without uploadId for learners: the whole block is hidden." The heading must not appear anywhere on the learner page. | `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: "hides an empty image block heading from the learner's table of contents" |
| 2 | medium | The learner reading-progress total counts hidden image blocks, so it reports 3 sections instead of 2 and a hidden block can never be reached by scrolling. Fails in run 1. | Same learner `LessonReader` content with one hidden image block between two text blocks. | From the brief, the whole hidden image block is not a learner section; the summary must read "0 of 2 sections reached". | `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: "does not count a hidden image block in the learner's reading progress total" |
| 3 | medium | Lesson word count includes non-reader picture metadata: appending 15 words to a picture `brief` raises the count from 1246 to 1261, and setting `credit: 'photo'` raises it from 1246 to 1247. Fails in run 1. | Fixture English lesson with `order.pictures[0].picture.brief` extended by 15 words; separately, `credit = 'photo'` on that picture. | From the brief's "Keep the existing behaviour" and the existing reader-visible word count rule: picture briefs (for the picture maker/admin) and the credit enum are not learner-visible lesson text and must not change the count. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "does not count a picture brief as learner-visible lesson words"; "does not count a picture credit as a lesson word" |
| 4 | medium | The Arabic brief warning misses the word "نص" when written with the definite article ("النص"): no warning is emitted. Fails in run 1. | Arabic picture brief: `لقطة قريبة للوحة معدنية يظهر عليها النص المحفور بوضوح مع إضاءة جانبية هادئة.` | From the brief, the check looks for the Arabic word "نص" and warns; "النص" is the same word with the definite article and should warn. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "warns when an Arabic brief asks for the text with the definite article" |
| 5 | medium | A lesson file containing a video block with an `uploadId` passes content checks without the `allowUploads` option and without an uploadId error. Fails in run 1. | Both fixture language files get `{ "type": "video", "uploadId": "lesson-video-upload", "caption": "Watch the valve check." }`. | From the brief: "lesson files never contain `uploadId` or `credit` ... a lesson file with either is an error." The check must report an uploadId error. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "rejects a video block uploadId in a lesson file" |

## Brief items not covered by the code
- "lesson files never contain `uploadId` or `credit` ... a lesson file with either is an error" : video block `uploadId` is not rejected in lesson files.
- "Image block without uploadId for learners: the whole block is hidden." : the block is hidden in LessonBody, but its heading remains in LessonReader's table of contents and its index remains in the reading-progress total.
- "look for the words ... 'نص' ... in Arabic: warning only" : the definite form "النص" (and other prefixed forms of this two-letter word) does not trigger the warning.
- "Keep the existing behaviour" : `countLessonWords` now includes picture `brief` and `credit` metadata in the 800-1400 word count.

## Report claims that do not hold
- "warns when a brief asks for text/numbers/brands/logos in English or Arabic" : the Arabic word "نص" is missed when written as "النص".
- "rejects `uploadId`/`credit` in lesson files" : a video block's `uploadId` is accepted in lesson files.
- "image blocks without uploads are hidden for learners" : LessonReader still shows the heading in the table of contents and counts the block in progress.

## Questions for the supervisor
- Should picture `alt` text and image `caption` count toward the English 800-1400 word count? The tests only require `brief` and `credit` to be excluded.
- Should the lesson media access rule receive the `db` passed in upload service options instead of always calling global `getDb()`? With an injected/alternate database, a published lesson row in that database is not seen by the rule.
- Should a video block whose upload is missing, is not a video, or is not readable render the "video unavailable" card on the first server render, or is the current client-side `onError` fallback acceptable?
- Should deleting an upload that is used by a published lesson be blocked with `upload_in_use`? Currently the owner can still delete it because `findUploadReferences` does not check `lesson_contents` (the brief only says the new rule grants read, never delete).

## Tests written
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: 27 tests, covering uploadId/credit rules with and without `allowUploads`, image-block and step-picture cases, 2-6 picture count boundaries, step bounds/fractions/duplicates, bilingual picture places, brief/alt/caption length limits, English and Arabic forbidden-word warnings, 3+ item block warnings, claim scanning on brief/alt/caption, video block uploadId, and word count excluding picture metadata.
- `tests/unit/senior/62-lesson-media/media-access.edge.test.ts`: 8 tests, covering `collectLessonUploadIds`, `isLessonMediaUpload` for published/draft/rejected and non-media shapes, read access for another signed-in user, owner-only services, empty user id, and status changes.
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: 12 tests, covering step picture placement in the list item, learner/admin rendering, credit labels, video playback and fallback, HTML escaping, LessonReader hidden-block TOC/progress/admin forwarding, and English/Arabic message labels.
- `tests/unit/senior/62-lesson-media/starter-lessons.test.ts`: 3 tests, covering 2-4 picture slots in all 20 starter files, identical English/Arabic picture places, and no uploadId/credit in starter files.

## Check results
wf-check run 1, product snapshot 2026-12-15 14:34:40 UTC:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
- `npm run build`: passed
RESULT: FAILED

Test run summary: 7 failed files | 42 passed files (49); 29 failed tests | 480 passed tests (509).

My failing tests (all shown failing in run 1):
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "warns when an Arabic brief asks for the text with the definite article": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "rejects a video block uploadId in a lesson file": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "does not count a picture brief as learner-visible lesson words": `AssertionError: expected 1261 to be 1246 // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "does not count a picture credit as a lesson word": `AssertionError: expected 1247 to be 1246 // Object.is equality`
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts` > "hides an empty image block heading from the learner's table of contents": `AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'`
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts` > "does not count a hidden image block in the learner's reading progress total": `AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'`

Failures outside my tests: 23 tests in 5 failed files under `tests/unit/senior/10-identification/` (the unrelated pre-existing task-10 failures, e.g. `prompts.round2.test.ts` Arabic injection and `service.round2.test.ts` unit cases m³/h and Nm).

---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, shared fix library, irrigation planner, five industries proven | 15-20, 29 |
| 4 Academy | complete pathways from beginner to near-professional in every field, written in full before release, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Academy lessons are AI-written and checked, not yet expert-approved.** They are all written before release by the Gemini worker under the owner's subscription (see "Academy lesson tasks"), checked by code on every lesson and by the supervisor on a sample. A human expert should read at least the high-risk fields before a public launch.
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide (a saved fix for the same problem is used first and fitted to this case; otherwise a new one is written and saved for next time) -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> start at the beginning, or jump to any level, module or lesson ("good to know first" links, never locked) -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| Academy content | Every lesson is written before release, not when a learner first opens it, by the Gemini worker as ordinary worker tasks under the owner's subscription, not through the app's paid API key (owner's decisions, 14 December 2026). Lessons are data files in the product, loaded at seed. Each field: 4 levels (Beginner, Intermediate, Advanced, Professional development), 3-5 modules per level, 3-6 lessons per module, about 900 lessons in all | Every lesson is checked before anyone reads it, nobody waits, both languages ready on day one |
| Fixes for real problems | Written on demand for the user's exact problem (task 14), then saved without personal data in a shared fix library; the same problem later uses the saved fix first and fits it to the new case (task 29, owner's decision, 14 December 2026) | Faster and cheaper the second time; fixes that worked rise, fixes that failed drop |
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Deleting an account must leave nothing that names the person. A task that stores personal data, or writes a user id into `audit_log.target` or another free text or jsonb column, makes `deleteAccount` (or its own `user-data.ts`) clear it and adds a row to the every-table test in `tests/unit/accounts/account-lifecycle.test.ts`.
- `rateLimit` windows are at most 24 hours, because older rows are cleared. For longer periods use `usage_counters`.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> fix library: a saved fix for the same problem? fit it to this case, then the same checks (else continue)
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version -> save a copy without personal data in the fix library
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Fix library (added by task 29, migration `0029_fix_library.sql`) | `fix_library` (category_slug, product_type, manufacturer, model_key nullable, fault_key, symptoms jsonb, topics jsonb, locale, content jsonb, risk_level, trust, source_user_id -> user, source_guide_id nullable (set null when the project is deleted), uses, solved, not_solved, status active/hidden/review, embedding vector(768), search tsvector, version); `fix_library_uses` (fix_id, project_id, guide_id, outcome); `user_profiles.share_fixes` boolean default true |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort; one course is one module); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb; `requires` jsonb and `minutes` added by task 09 in `0009_academy.sql`); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Fix library | `fixes/[id]` GET (shared, no personal data), `fixes/[id]/report` POST |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/progress` PUT, `courses/[id]/test` GET POST, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), Cairo for Arabic (the owner's choice of 15 December 2026, task 60; was IBM Plex Sans Arabic), IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="90m"` in `workflow.conf`. Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, field map with levels and modules, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 5 | 59-lesson-kit | Final lesson format, diagram format, content checks and loader for lesson files, so lesson tasks can start early | 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 60-arabic-font | Cairo as the Arabic font (the owner's choice, 15 December 2026); small, DeepSeek on GitHub, no senior tester | 03 |
| 8 | 61-font-choice | Each user picks the Arabic font (Cairo default + 4 others) on the profile page; admin default comes in 27 | 60, 04 |
| 7 | 62-lesson-media | Picture slots in lessons (brief + alt text), their checks and display, video playback in lessons (the owner's decision, 15 December 2026); lesson tasks write picture slots after it | 59, 05 |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 63-lesson-editor | The administrator edits any lesson in both languages from the app, uploads pictures and videos, versions, compare and restore, "Pictures wanted" page | 62, 04, 05 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests; places for fix reuse | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 11 | 64-lesson-pictures | AI illustrations for empty picture slots: dry run shows the cost; the full paid run only with the owner's agreement | 16, 63 |
| 11 | 29-fix-library | Shared fix library: saved without personal data, used first for the same problem, ranked by outcomes | 14, 18 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned, fix reuse shown | 12, 17, 18, 19, 29 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | Full lesson format, content checks for lesson files, loader, interactive parts, module tests, optional critic script (no writing on first open) | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| 5-18 | 30-58 lessons for each field (29 tasks, two levels each, see "Academy lesson tasks"); fill free worker slots from wave 5 on | Writes the whole academy, both languages, with picture slots | 59, 62; the levels 3-4 task of a field also its levels 1-2 task |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration (its lesson "edit" opens task 63's editor) | 26, 63 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Which model does which task (the owner's decision, 14 December 2026)

Gemini finishes tasks 05 and 09, then writes only the lesson tasks (30-58). The app build tasks go to OpenCode. Each of the next six build tasks goes to a different model at high effort, so the owner can compare them:

| Task | Model (`--worker opencode --model opencode-go/NAME`) |
|---|---|
| 07-projects-home | glm-5.3 |
| 59-lesson-kit | kimi-k3.1-pro |
| 08-ai-expert | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29; DeepSeek V4.1 Flash moves to a later task |
| 11-documents | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29 |
| 10-identification | deepseek-v4.1-flash, with a DeepSeek V4.1 Flash senior tester (the owner's phase 2 decision, 15 December 2026) |
| 13-safety-claims | deepseek-v4.1-flash, with senior tester |
| 12-manual-search, 14-guide-engine | deepseek-v4.1-flash, with senior tester |
| 62-lesson-media, 63-lesson-editor | deepseek-v4.1-flash, with senior tester (same route as phase 2) |
| 64-lesson-pictures | decided when task 16 is done |

- A task keeps its model for every round. If a model reaches its limit, tell the owner; do not switch models.
- For the comparison, record per task: minutes, rounds, quick check results, required changes in each review, and the OpenCode Go percentages that the owner reads from their usage page before and after the model's first round.
- Starting point, read by the owner on 14 December 2026 at 23:13: 0% used of the five-hour, weekly and monthly limits.
- Read by the owner on 15 December 2026 at 01:34: 88% of the five-hour, 35% of the weekly and 17% of the monthly limit used. One shared pool for all models; of the use so far, Kimi K3.1 Pro 55% and GLM 5.3 45%.
- Quick checks run one at a time: a single one already fills this computer (measured: processor 100%, 0.4 of 7.8 GB memory free).
- Small mistakes that the cloud reviewer fixes itself count against the model, the same as required changes.
- Tasks 59 and 07 (the owner's decision, 15 December 2026): task 07 gets no further round from GLM, the cloud reviewer fixes the changes asked for in round 2; task 59 gets Kimi's round 4 first, then the cloud reviewer finishes whatever is left, and a second reviewer checks it. Note in the results that the reviewer finished them.
- OpenCode never gets `product/.env`, and no script reads the owner's OpenCode key.

### Results of the comparison

| Task | Model | Minutes per round | Rounds | Quick check | Required changes | Reviewer fixes | OpenCode Go used |
|---|---|---|---|---|---|---|---|
| 07-projects-home | glm-5.3 | 21, 4 | 2, then finished by the reviewer | round 1: 3 mistakes; round 2: passed | round 2: 5 | | |
| 59-lesson-kit | kimi-k3.1-pro | 19, 1, 9, 12 | 4, then finished by the reviewer | round 1: 2 mistakes; round 2: passed; round 3: 2 mistakes; round 4: tests failed | round 2: 7 (one partly caused by an unclear brief); round 3 made 3 of the 7; round 4 reports all 7 | | |
| 08-ai-expert | gemini-4-neon-high | 19, 7 | 1, then finished by the reviewer (2 large fixes) | round 1: passed; round 2: passed | round 1: 4 | | |
| 11-documents | gemini-4-neon-high | 19, 1 (stopped), 7, 7 | 2 (1 failed quick check, 1 review) | round 1: 5 mistakes; round 3: passed; round 4: passed | round 3: 1 | | |
| 10-identification | minimax-m4 | | | | | | |
| 13-safety-claims | qwen4-max | | | | | | |

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Pictures** (the owner's decision, 15 December 2026). Lessons need pictures in their step-by-step parts, and the owner adds or changes pictures, text and videos from their admin account without code. Task 62 adds picture slots to the lesson format, so every lesson task (30-58) depends on it and writes 2 to 6 slots per lesson by the picture rule in task 62's brief (step 6): each slot has a brief that says exactly what the picture shows, and alt text; lesson files never hold the picture itself. Learners see only slots that have a picture. Pictures are added later by the owner in task 63's editor (its "Pictures wanted" page lists every empty slot) or by task 64's AI run, which costs money on the app's API key and runs in full only after the owner agrees to the cost its dry run shows. Lessons 30 and 32, already partly written, add slots to their existing lessons in their next round.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

**Lesson tester** (the owner's decision, 15 December 2026). Gemini writes each lesson round on the owner's computer. The round then goes to GitHub, where a DeepSeek V4.1 Flash tester reads the lessons, answers each quiz without the key, and reports wrong facts, unclear steps, unsafe advice, critical values and picture-rule problems in `FINDINGS.md`. It may open web pages to check key facts, above all for dangerous topics, and cite its sources, and it may suggest added details; the supervisor decides which suggestions become instructions for Gemini. It changes nothing. GitHub then runs the checks below; no checks run on the owner's computer for lessons. The tester ends with PASS or FAIL and writes draft edits for every problem. A failed round goes back to Gemini automatically with the findings and drafts, up to 3 times, with no Claude use (`wf.sh auto`). Claude's cloud review comes when a round passes or after the third send-back, and judges the findings and drafts.

**Review by the supervisor** (replaces the AI critic and quiz solver of a paid run): in the first task of a field, the whole syllabus. In every task, in full: every lesson the checks flag; 1 in 3 lessons in dangerous fields and in modules about gas, mains electricity, heights or lifting; 1 in 6 elsewhere; 2 Arabic lessons against the English. For each lesson read, the supervisor answers the quiz without the key first, and checks for factual errors, unsafe advice, steps a beginner could not follow, and wrong level. The script picks the sample with a fixed seed. A serious mistake in a sample means the whole module is read. Usual verdicts and rounds apply.

**Optional later:** once the app has its API key, `scripts/academy/critic.ts --max-usd <n>` (task 21) can run an AI critic and quiz solver over all lessons for roughly $15-30. Only with the owner's agreement.

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27, 29, 59. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (18) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20, 29) | 4.5-10 h | - / 11-40% | 2-6 h | 0.9-2.0 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Lesson tasks 30-58 (29, about 30 lessons each) | 15-30 h | - / 90-180% | 11-19 h | 2.5-4.5 million | 1-2 |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **33-70 h** | **- / 131-334%** | **22-42 h** | **6.6-13.7 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers for the build, plus about 8-15 for the lesson tasks that do not fit into free slots during the build (about 10-15 of the 29 should). With limit resets, expect several weeks: the weekly Gemini and Claude allowances, not free slots, are the main limit, so the saving in calendar days is smaller than in working hours.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The build needs one to two weekly allowances and the lessons one to two more, so it will pause several times.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Academy lessons:** no extra money; they use the subscriptions. The cost is time and allowance: roughly one to two more weekly Gemini allowances and 2.5-4.5 million more Claude tokens, so more pauses. Real rounds so far took 4-17 minutes, so these figures may come down after the first lesson tasks. (The paid alternative was about $70-150 through the app's API key.)
- **Fix library:** a fix used again costs roughly a third to half of a new guide.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $6-17 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**Changed by the owner, 14 December 2026 at 23:51** (this replaces smaller numbers below): run as many tasks at once as their dependencies allow, up to 4 app tasks on GitHub (OpenCode, `--github`) and up to 2 academy lesson tasks on this computer (Gemini). Quick checks on this computer stay one at a time. Stop at every checkpoint as before.

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The academy has every field at four levels in both languages, with all lesson tasks approved; the same problem asked twice uses the saved fix the second time.
3. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
4. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
5. Without an AI key the app starts and every AI feature explains what is missing.
6. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
7. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.
