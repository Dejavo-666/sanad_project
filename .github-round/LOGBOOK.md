| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/records/service.ts | Changed | Widened the three AI-refusal regexes: accept typographic apostrophe (U+2019) in English `I'm`/`can't`; allow attached Arabic conjunction prefixes ف/و before refusal words; allow attached Arabic pronoun suffixes (ه، ها، هم، هن، كما، كم، كن) after the verb phrase in "لا أستطيع تقديم…" | Fixes F1, F2, F3: these real refusal phrasings were not detected, so the AI refusal was stored as the record summary instead of the fallback |
| 2 | .handoff/QUICK-TESTS.txt | Created | Lists the test files for the quick check: fix-a3, fix-a2, summary-job.edge and records service tests | Required by the fix-attempt instructions so wf-check runs only the relevant tests |
| 3 | .handoff/REPORT.md | Created | This report | Required hand-off file |
| 4 | .handoff/LOGBOOK.md | Created | This log book | Required hand-off file |
