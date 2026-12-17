# Senior tester findings, sanad/63-lesson-editor, round 1

## Summary
The worker's seven round-1 fixes are present and the previous senior tests pass, but the new normalization still silently replaces malformed content and nested fields with old or empty values. Ten tests fail: nine malformed inputs still publish successfully, and one valid diagram reorder with a heading rename is wrongly rejected.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | medium | Fails: a non-object locale content value falls back to the previous published content, so a new version is published unchanged instead of rejecting the malformed input. | Set `content.en = null` in the editor input and call `publishLesson`. | 400 field error naming the malformed English content (`en`), from the brief's rule that publishing runs content checks and reports malformed input at its field. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English content object instead of reusing published content" |
| 2 | medium | Fails: a non-string English title falls back to the published title and publishes unchanged. | Set `title.en = null` and call `publishLesson`. | 400 error at `title.en`, from the brief's requirement that title is edited and saved to the lesson row with normal field validation. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English title instead of reusing the published title" |
| 3 | medium | Fails: a non-string English intro falls back to the published intro and publishes unchanged. | Set `content.en.intro = null` and call `publishLesson`. | 400 error at `en.intro`, from the brief's requirement that intro is an edited content field checked on publish. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English intro instead of reusing the published intro" |
| 4 | medium | Fails: a non-string English recap falls back to the published recap and publishes unchanged. | Set `content.en.recap = null` and call `publishLesson`. | 400 error at `en.recap`, from the brief's requirement that recap is checked by the lesson content checks on publish. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English recap instead of reusing the published recap" |
| 5 | medium | Fails: a non-number minutes value falls back to the published minutes and publishes unchanged. | Set `content.en.minutes = null` and call `publishLesson`. | 400 error at `en.minutes`, from `lessonContentSchema` requiring an integer 1-180 minutes and the brief's publish checks. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English minutes value instead of reusing the published minutes" |
| 6 | medium | Fails: a non-array quiz falls back to the published quiz and publishes unchanged. | Set `content.en.quiz = null` and call `publishLesson`. | 400 error at `en.quiz`, from the brief's rule that the quiz is checked on publish and malformed input must be reported at its field. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English quiz instead of reusing the published quiz" |
| 7 | medium | Fails: a non-array keyPoints value falls back to the published key points and publishes unchanged. | Set `content.en.keyPoints = null` and call `publishLesson`. | 400 error at `en.keyPoints`, from the brief's publish content checks and `lessonContentSchema` requiring a list of key points. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a null English keyPoints list instead of reusing the published key points" |
| 8 | high | Fails: a non-array exercise safety value is silently converted to an empty safety list, dropping the safety instructions and publishing. | Set `content.en.exercise.safety = "Always disconnect power before touching the car."` and call `publishLesson`. | 400 error at `en.exercise.safety` instead of silently discarding the exercise safety list (brief: exercise safety is part of the checked content and safety-related checks cannot be skipped). | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a string exercise safety value instead of dropping the safety list" |
| 9 | medium | Fails: a non-number step-picture `step` value is coerced to `0`, so a malformed picture entry is accepted as if it belonged to step zero. | Set the step-0 picture entry's `step` to the string `"0"` and call `publishLesson`. | 400 error at `en.blocks[blockIndex].pictures[pictureIndex].step` (code `picture_step`), from the brief's publish checks for malformed step-picture entries. | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "refuses a string step number instead of coercing it to step zero" |
| 10 | medium | Fails: reordering two diagram blocks and renaming a diagram heading in the same publish is rejected as `diagram_shape_changed`, even though the shape moved with its block and headings are editable. | Seed a second valid flow diagram, swap the two whole diagram blocks (so each keeps its own shape), change the moved diagram's heading, then call `publishLesson`. | Publishing succeeds with `version` = previous + 1 (brief: blocks can be moved up and down; diagram headings and labels can be edited). | tests/unit/senior/63-lesson-editor/round3.edge.test.ts: "allows reordering a diagram block while renaming its heading" |

## Brief items not covered by the code
- None beyond the validation gaps listed in Problems found.

## Report claims that do not hold
- Report summary: "The product now rejects malformed ... with field-level errors" — incomplete: malformed locale content, title, intro, recap, minutes, quiz, keyPoints, exercise.safety and step-picture step values still publish after silent fallback or coercion (problems 1-9).
- Report step 1: "Moving a diagram block to a new index remains allowed" — incomplete: moving a diagram block past another diagram while also renaming its heading is rejected when the old index still holds a diagram (problem 10).
- Report step 2: "Added guards in validation, picture collection and step-picture keying so null entries produce a field error under `.pictures` instead of crashing or being dropped" — malformed entries are kept, but a malformed `step` field inside a valid entry is still coerced to `0` and accepted (problem 9).
- Report step 6: "Validation reports `en.exercise` / `ar.exercise` and skips dependent exercise checks safely" — a null exercise is now rejected, but a supplied exercise with a non-array `safety` still silently drops its safety text and publishes (problem 8).

## Questions for the supervisor
- Should restoring an old version also re-run `scanClaims` and safety checks? `restoreLessonVersion` still publishes stored rows without validation.
- Should attaching a picture from Pictures wanted merge into existing drafts as well as preserve them? A stale draft published later can overwrite the attached picture; the brief does not say.
- Draft title and objectives are stored in a private key inside the draft `content` JSON; raw draft rows do not satisfy strict `lessonContentSchema`. Is that storage approach acceptable?

## Tests written
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts: 10 tests; 10 expected findings covering malformed locale content, title, intro, recap, minutes, quiz and keyPoints fallback, exercise safety list dropped, step number coerced to zero, and valid diagram reorder plus heading rename rejected.

## Check results
Run 1, product folder as it was at 2026-12-16 05:07:08 UTC:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
- `npm run build`: passed

RESULT: FAILED

Failing tests (all mine, all expected findings):
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English content object instead of reusing published content: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English title instead of reusing the published title: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English intro instead of reusing the published intro: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English recap instead of reusing the published recap: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English minutes value instead of reusing the published minutes: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English quiz instead of reusing the published quiz: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English keyPoints list instead of reusing the published key points: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string exercise safety value instead of dropping the safety list: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string step number instead of coercing it to step zero: AssertionError: expected false to be true // Object.is equality
- tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > allows reordering a diagram block while renaming its heading: AppError: bad_request

No failures outside my tests.
