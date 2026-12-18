# Follow-up fix: task 10's flaky identification step (18 December 2026)

Asked by the owner ("Add a fix task", 18 Dec 10:37 UTC, main chat). Done by an Opus helper in the owner's main chat on
Duet credit, outside the worker loop, because it clears tests listed in KNOWN-FAILURES.md.

## Cause
`IdentificationSection.tsx` gave `IdentificationWorkspace` a React key built from its server data (task 10 round 2,
to satisfy the lint rule against copying props into state in effects). Every `router.refresh()` after an
identification run or a confirmation changed that key and remounted the workspace, dropping what the person had open.
The browser tests saw the first result (set from the client's own fetch), opened the "Try again with new photos"
panel, and the late refresh then closed it: the second photo never reached the app and the confidence stayed at 60%
(error: expected "97%", received "Likely·60%"), or setInputFiles timed out. The manual-search flows use the same steps.

## Fix (commit 5422e91)
- `IdentificationSection.tsx`: key the workspace on the project id only; pass the data fingerprint as `dataKey`.
- `IdentificationWorkspace.tsx`: when `dataKey` changes, take the new server data in during render (React's
  "adjust state when a prop changes" pattern: no effect, no remount), keeping panels, dialogs and messages open.
No waits, reloads or retries were added to the tests.

## Arabic academy flow (commit bb10664)
Only the test was out of date: lesson task 30 wrote `auto-dashboard-warning-lights`, which the test still expected to be
"not written yet". The test now checks a syllabus lesson that has no lesson file, read from the content files, so later
lesson tasks do not break it. The rest of the flow passed unchanged.

## Results (GitHub, Microsoft Edge, no retries in the repeat runs)
- Before the fix (main, each test 4 times, run 50278166210): identification and manual-search tests failed 23 of 32.
- After the fix (4 times, run 50278185164; 6 times with the academy change, run 50280562860): 80 of 80 passed;
  Arabic academy flow 18 of 18; 102 of 102 tests passed in the 6-times run.
- Full checks (run 50280544026): typecheck, lint, 1,960 unit tests, build and every browser test on phone, tablet and
  desktop passed, with no known failure left. KNOWN-FAILURES.md now lists no browser test.

Run usage: model=claude-opus-5-5 tokens_in=~2500000 tokens_out=~30000 paid_by="Duet credit" minutes=~50
