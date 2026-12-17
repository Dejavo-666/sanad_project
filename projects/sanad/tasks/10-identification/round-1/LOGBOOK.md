# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/identification/types.ts | created | Added identification schemas, result types, job/confirm/measurement payloads and views | Shared contracts for task 10 |
| 2 | projects/sanad/product/src/modules/identification/normalize.ts | created | Added label verification, confidence caps, candidate caps, standard needed rules, measurement parsing/attributes, serial masking, search terms and how-to-measure text | Enforce confidence/privacy rules in code |
| 3 | projects/sanad/product/src/modules/identification/prompts.ts | created | Added read and match system/user prompt builders with untrusted-data handling and transcription sanitizing | Two-call identification prompts |
| 4 | projects/sanad/product/src/modules/identification/service.ts | created | Added run/start/confirm/list/get services, measurement CRUD, confirmed product builder and privacy masking | Product identification business logic |
| 5 | projects/sanad/product/src/modules/identification/jobs.ts | changed | Registered `identification.run` job and re-exported run functions | Background identification job |
| 6 | projects/sanad/product/src/modules/identification/http.ts | created | Added API route creators for identify, confirm and measurements | HTTP layer with ownership checks |
| 7 | projects/sanad/product/src/modules/identification/components/AttributeTable.tsx | created | Added attribute table with confidence, basis wording, evidence masking and estimate labels | Screen attributes table |
| 8 | projects/sanad/product/src/modules/identification/components/MeasurementPanel.tsx | created | Added measurements panel and inline measurement form with how-to text and validation | Measurement UI |
| 9 | projects/sanad/product/src/modules/identification/components/IdentificationWorkspace.tsx | created | Added client workspace with best candidate, alternatives, needed evidence, actions, dialogs, photo marking, versions and job polling | Identification section screen |
| 10 | projects/sanad/product/src/modules/projects/components/sections/IdentificationSection.tsx | changed | Replaced null stub with server loader and workspace rendering | Fill project identification slot |
| 11 | projects/sanad/product/src/modules/projects/types.ts | changed | Added identification project event types | Timeline/event typing |
| 12 | projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx | changed | Rendered identification proposed/confirmed timeline events | Show identification history |
| 13 | projects/sanad/product/src/app/api/projects/[id]/identify/route.ts | created | Added GET/POST identify routes | API endpoints |
| 14 | projects/sanad/product/src/app/api/projects/[id]/identifications/[iid]/confirm/route.ts | created | Added confirm POST route | Confirmation endpoint |
| 15 | projects/sanad/product/src/app/api/projects/[id]/measurements/route.ts | created | Added measurements GET/POST/DELETE routes | Measurements endpoint |
| 16 | projects/sanad/product/src/app/api/projects/[id]/measurements/[mid]/route.ts | created | Added measurement DELETE by id route | Convenient REST delete |
| 17 | projects/sanad/product/messages/en/identification.json | created | Added English identification messages | Localized UI |
| 18 | projects/sanad/product/messages/ar/identification.json | created | Added Arabic identification messages | Localized UI |
| 19 | projects/sanad/product/messages/en/projects.json | changed | Added identification timeline messages | Timeline labels |
| 20 | projects/sanad/product/messages/ar/projects.json | changed | Added Arabic identification timeline messages | Timeline labels |
| 21 | projects/sanad/product/tests/fixtures/ai/identify.read.json | created | Added scripted label/visible transcription fixture with second-photo label | Scripted AI/e2e scenario |
| 22 | projects/sanad/product/tests/fixtures/ai/identify.match.json | created | Added scripted match result fixture | Scripted AI/e2e scenario |
| 23 | projects/sanad/product/tests/unit/identification/normalize.test.ts | created | Added tests for correction rules, estimates, standards, measurements, injection and serial privacy | Prove step 3/privacy rules |
| 24 | projects/sanad/product/tests/unit/identification/service.test.ts | created | Added service tests for unclear→confident flow, confirmations, ownership, measurements and versions | Prove service behavior |
| 25 | projects/sanad/product/tests/e2e/identification.spec.ts | created | Added English/Arabic browser flow with two photos and confirmation | Browser coverage |
