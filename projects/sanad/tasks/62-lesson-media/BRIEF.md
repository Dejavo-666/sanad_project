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
