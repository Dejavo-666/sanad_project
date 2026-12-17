# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/manual-search/types.ts | changed | Added Arabic diacritic/tatweel stripping; NFKC/digit-normalized VIN detection; Arabic-aware and dotted-English address detection; digit-token extraction for mixed fallback search terms; simplified masked serial tail rejection; stripped Arabic marks in manufacturer matching. | Fix senior tester findings 2-8 (query safety, masked serial model retention, Arabic manufacturer matching). |
| 2 | projects/sanad/product/src/modules/manual-search/service.ts | changed | Added an in-process async lock keyed by user and job dedupe key around the active-job check, AI check, rate-limit enforcement, and job enqueue in `startManualSearch`. | Fix senior tester finding 1 (concurrent duplicate requests spending two daily searches). |
| 3 | .handoff/REPORT.md | created | Wrote round 2 report with summary, steps, exact wf-check result lines, checks not run, uncertainties, and responses to all eight review problems. | Required hand-off report. |
| 4 | .handoff/LOGBOOK.md | created | Wrote logbook of files changed/created this round. | Required hand-off logbook. |
