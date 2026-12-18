# Review: 19-irrigation, round 3

## Result in one sentence
The merge of the approved round 2 work (63c7d83) with main (b460401) is honest: it differs from main only in this task's 49 product files, the one overlapping file keeps every change of both sides, the added `ai?: Ai` option type correctly repairs main's own typecheck failure, and every check passes.

## Checks I ran
Merge commit 15b46b8b8975b48973e5f21dad9abec78a56c0e6 (parents 63c7d83 and b460401, merge base a6cea2e), worktree `.wt/sanad-19-irrigation`, product folder `projects/sanad/product`, Node 24.

| Check | Command | Result |
|---|---|---|
| Merge scope | `git diff b460401 15b46b8 --stat` and with `-- . ':(exclude)projects/sanad/product'` | 49 files, exactly the files the task changed since the merge base; nothing outside the product folder differs from main |
| Task files kept | `git diff --name-only 63c7d83 15b46b8 -- <task files>` | only `src/modules/guides/service.ts` differs from the approved work; every other task file is byte-identical to 63c7d83 |
| Main files kept | `git diff --name-only b460401 15b46b8 -- <files main changed, task did not>` | none differ: every change of main (tasks 17 and 29, records) is in the merge unchanged |
| Overlap in `guides/service.ts` | the task's diff (a6cea2e to 63c7d83) against the merge's diff from main (b460401 to 15b46b8) | the merge's diff from main is exactly the task's diff (farmDesigns import, `designAllowedNumbers`/`designGuideText` import, `farmAllowed` parameter and loop, `loadFarmDesignForGuide`, farm design passed to the plan prompt and write parts a-d, `farmAllowed` in both `allowedNumbersForGuide` calls) plus one line, `ai?: Ai`; main's `checklistItems` and `guideProgress` imports are kept; nothing lost or doubled |
| Typecheck | `npm run typecheck` | passed |
| Lint | `npx eslint . -f json` (same as `npm run lint`) | 0 errors, 18 warnings, the same count as main; none in this task's files |
| Unit tests | `npx vitest run` | 187 files, 1,843 tests, all passed (484 s); no failures, known or other |
| Build | `npm run build` | passed |
| Browser tests | GitHub run 50234496056 ("E2E (temporary)"), read with `gh api` | Head b18ad86ec4d952bb57a9139b318faf3246fc7d19 (the branch `cloud/sanad/19-irrigation/r2/e2e` is gone now, so I read the commit through the API): its only parent is 15b46b8 and it only adds `.github/workflows/e2e-temp.yml` (30 lines, runs `wf.sh ci-checks` with `WF_E2E=1`). PRECHECK.md in the job log: typecheck, lint, test, build passed; `npm run e2e` passed except one known failure (Arabic academy flow, listed in KNOWN-FAILURES.md); RESULT: PASSED. The step ends in `|| true`, so I judged the PRECHECK.md text, not the job's success. |
| Guard | merge diff searched for added `.only`, `.skip`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`; deleted files | none added; the only deletion since 63c7d83 is main's own (`tasks/17-live-assistant/github.env`, not a product file) |

### The `ai?: Ai` fix
Correct and needed. In main (b460401) `saveGuideVersionInternal`'s options type has no `ai`, but three calls pass it in an object literal: the reused-fix save in `executeGuideGeneration` (now line 1500), the generated-guide save (line 1925) and `saveGuideVersion` (line 2360). TypeScript rejects an unknown property in an object literal, so main failed `tsc --noEmit`. `saveGuideVersionInternal` passes `options` straight to `saveGuideVersionInternalUnlocked`, whose type already has `ai?: Ai` and which hands `options.ai` to the guide-ready listeners (line 2314, used by the fix library). At runtime the value was already passed; the fix only makes the type say so. `Ai` is already imported in the file.

### Overlap in meaning (main's new code and this task)
- Guide prompts: the only callers of `buildGuidePlanUserPrompt` and `buildGuideWriteUserPrompt` are the five in `executeGuideGeneration`, and all get `farmDesign`. The only callers of `allowedNumbersForGuide` are the two in the same function, and both get `farmAllowed`, including the check of a reused fix from main's fix library (task 29). Nothing in main calls them without the farm design.
- Live assistant (task 17, new in main): see the first suggestion. It does not get the farm design's numbers, though the brief (item 8) says "and the assistant too". This task met that with the expert chat (`expert/service.ts`), the only assistant when it was built. It is not a safety or data problem (the values are masked, not invented), and the fix is in task 17's files, so it is for the final review.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
- `src/modules/assistant/context.ts`, `buildAssistantAllowedNumbers` (called at about line 798): the live assistant on a project page (task 17) builds its claim-check numbers from facts, measurements and user text only. On a farm project, an answer that quotes the saved design (pipe sizes, PN class, pump kW, flow) will have those values masked as unverified, and the brief (item 8) asks that the assistant receive the design values as `calculated` numbers. Add the latest farm design's `designAllowedNumbers` there, as `expert/service.ts` does (about line 1050), with a test.
- Still open from round 2: the `syncSafetyChecklist` race between two saves of the same farm design, a length cap on custom crop names in the guide prompt block, `selectDistributionPipes` reporting `no_main_pipe` when the submain is the blocker, the farm browser test running on phone only, and laterals below 0.6 m/s labelled "warning".

## New mistakes to avoid
- After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]

Run usage: model=claude-opus-5-5 tokens_in=~150000 tokens_out=~8000 paid_by="Duet credit" minutes=~25

VERDICT: APPROVED
