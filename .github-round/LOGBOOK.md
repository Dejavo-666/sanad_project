| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/fixes/types.ts | changed | Made `fixPrivacyOutputSchema` require `quotes` on object responses (array form still accepted) | F7 / T1: malformed privacy response `{}` must not save a fix |
| 2 | projects/sanad/product/src/modules/fixes/capture.ts | changed | Added full-width digits to phone/fact/measurement digit classes and folding; added decimal-aware number boundaries for measurement and fact masking; made malformed privacy output abort capture; removed the 4-character fact-quote filter and made short quote removal whole-word | F1-F8 / T1-T8: full-width digits, decimal-boundary masking, privacy failure, short fact quotes |
| 3 | projects/sanad/product/src/modules/fixes/find.ts | changed | Added negation-aware clause stripping before concept and word matching in `semanticFixSimilarity` | F9 / T9: a negated leak with a different fault must not reuse the leaking-tap fix |
