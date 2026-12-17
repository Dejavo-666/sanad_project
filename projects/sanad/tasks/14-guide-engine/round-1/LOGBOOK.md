# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/claims/scan.ts | changed | Added NFKC folding with preserved offsets, RTL/bidi mark stripping, decimal-comma numeric matching/parsing, and kept thousands commas distinct. | Fix senior claim-normalization failures for full-width decimal commas, RTL marks, NFKC units, and base decimal-comma scanning. |
| 2 | projects/sanad/product/src/modules/guides/checks.ts | changed | Added prototype-path rejection, empty fact-token sanitation, NFKC/Arabic-normalized vague detection with longer short-object allowance, stronger `professional_only` hands-on filters and problem filtering, clause-level negation handling, targeted isolation-target detection, and isolation rationale handling. | Fix senior vague-wording, `professional_only`, isolation, empty-token, and repair-prototype regression failures. |
| 3 | .handoff/REPORT.md | created | Wrote the hand-off report with steps, per-problem fixes, checks, and residual notes. | Required hand-off document. |
| 4 | .handoff/LOGBOOK.md | created | Wrote this logbook of changed and created files. | Required hand-off document. |
