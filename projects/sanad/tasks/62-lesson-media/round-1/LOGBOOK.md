# LOGBOOK

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/academy/types.ts | changed | Added picture types, Zod schemas, image block, step pictures on steps/order blocks and included image in Block | Lesson picture slot format and schemas |
| 2 | projects/sanad/product/src/modules/academy/content-checks.ts | changed | Added picture validation, bilingual placement check, allowUploads option, count/size/step checks and warnings | Enforce picture rules for lesson files and DB content |
| 3 | projects/sanad/product/src/modules/academy/media.ts | created | Added collectLessonUploadIds and isLessonMediaUpload | Collect and authorize lesson media uploads |
| 4 | projects/sanad/product/src/modules/academy/components/LessonPicture.tsx | created | Added picture rendering, credit label, admin placeholder and full-size dialog | Show attached lesson pictures and placeholder for admins |
| 5 | projects/sanad/product/src/modules/academy/components/LessonBody.tsx | changed | Rendered step pictures, image blocks, admin visibility and video element with fallback | Display lesson pictures and playable videos |
| 6 | projects/sanad/product/src/modules/academy/components/LessonReader.tsx | changed | Added isAdmin prop and forwarded to LessonBody; labelled image blocks | Bridge admin role from page to lesson display |
| 7 | projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx | changed | Passed isAdmin={user.role === 'admin'} to LessonReader | Let administrators see Picture wanted boxes |
| 8 | projects/sanad/product/src/modules/uploads/service.ts | changed | Added lesson media read access rule to uploadAccessRules | Allow signed-in users to read published lesson media |
| 9 | projects/sanad/product/messages/en/academy.json | changed | Added English picture and dialog message keys | Visible text from messages |
| 10 | projects/sanad/product/messages/ar/academy.json | changed | Added matching Arabic picture and dialog message keys | Visible text from messages, natural Arabic |
| 11 | projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json | changed | Added two step picture slots | Good fixture must satisfy new picture checks |
| 12 | projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json | changed | Added two matching Arabic step picture slots | Good fixture must satisfy new picture checks |
| 13 | projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 14 | projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 15 | projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 16 | projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 17 | projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json | changed | Added two image block picture slots | Starter lesson picture slots in English |
| 18 | projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json | changed | Added two matching image block picture slots | Starter lesson picture slots in Arabic |
| 19 | projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 20 | projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 21 | projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 22 | projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 23 | projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json | changed | Added two image block picture slots | Starter lesson picture slots in English |
| 24 | projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json | changed | Added two matching image block picture slots | Starter lesson picture slots in Arabic |
| 25 | projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json | changed | Added two image block picture slots | Starter lesson picture slots in English |
| 26 | projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json | changed | Added two matching image block picture slots | Starter lesson picture slots in Arabic |
| 27 | projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 28 | projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 29 | projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 30 | projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 31 | projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json | changed | Added three step picture slots | Starter lesson picture slots in English |
| 32 | projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json | changed | Added three matching step picture slots | Starter lesson picture slots in Arabic |
| 33 | projects/sanad/product/tests/unit/academy/media.test.ts | created | Added media collection, access, delete and rendering tests | Prove media behavior and display |
| 34 | projects/sanad/product/tests/unit/academy/kit.test.ts | changed | Added lesson picture check cases | Prove upload/credit, counts, steps, places and warnings |
| 35 | .handoff/REPORT.md | created | Wrote hand-off report | Required hand-off file |
| 36 | .handoff/LOGBOOK.md | created | Wrote file change logbook | Required hand-off file |
