# Report

## Summary
I fixed the four remaining forbidden-word warning problems in the academy content checks. The checks now ignore all Unicode format-control marks (including right-to-left/left-to-right marks and bidi isolates), catch the Arabic brand phrase with attached possessives and the accusative plural of "نص", and no longer falsely warn on the unrelated Arabic word "الرقمية". The standard `wf-check` now passes completely.

## What I did
1. **Invisible format characters** (`src/modules/academy/content-checks.ts`)
   - Why: Words split by invisible characters such as RLM/LRM/bidi isolates were not recognised by the picture-brief warning.
   - Change: Replaced the narrow invisible-character regex with `[\p{Cf}\u00AD]+` so all Unicode format controls are removed before matching.
   - Result: English and Arabic forbidden words split by any format-control character are detected.

2. **Arabic brand phrase with possessive suffix** (`src/modules/academy/content-checks.ts`)
   - Why: `علامتها التجارية` did not match because taa marbuta is written as taa before a pronoun suffix.
   - Change: Taught the Arabic word matcher to accept expected stems ending in normalized haa (`ه`, from `ة`) with a taa (`ت`) before a pronoun suffix.
   - Result: `علامتها التجارية` and similar possessive forms now warn.

3. **Accusative plural and derived adjective false positive** (`src/modules/academy/content-checks.ts`)
   - Why: `نصوصًا` normalizes to `نصوصا` and was missed, while `الرقمية` falsely matched `رقمي` plus a stray `ه` suffix.
   - Change: Added the accusative alif `ا` to the allowed suffixes and removed the redundant derived adjective entries (`نصي`, `شعاري`, `رقمي`), since those are already covered by matching the base word plus possessive `ي`.
   - Result: `نصوصًا` warns, while `الرقمية` does not.

## Senior tester findings (round 2)
1. **RLM/LRM/bidi-isolate split forbidden words** — Fixed by stripping all `\p{Cf}` format controls in both English and Arabic matching.
2. **Arabic brand phrase with attached possessive pronoun (`علامتها`)** — Fixed by handling taa before pronoun suffixes after taa marbuta normalization.
3. **Accusative plural `نصوصًا`** — Fixed by allowing the final accusative alif as a suffix.
4. **False warning on `الرقمية`** — Fixed by removing the redundant `رقمي`/`نصي`/`شعاري` entries so feminine `-ية` forms do not look like a `ه` suffix on an adjective.

## Checks
Command run exactly: `wf-check`

Last result:

```
wf-check run 1: the product folder as it was at 2026-12-15 20:06:40 UTC.
# Automatic checks, round 2
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
RESULT: PASSED
```

## Unfinished or uncertain
Nothing unfinished for this round. All automatic checks pass. The open design questions raised by the tester remain for the supervisor to decide, but they are outside the failing checks and unchanged here.
