# Logbook: 07-projects-home

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/projects/types.ts | created | Kinds, statuses, fixed transition table, zod schemas, ProjectView/ProjectDetailView, suggestion types, page-size and title limits | Shared contracts for the projects module and its routes |
| 2 | projects/sanad/product/src/modules/projects/prompts.ts | created | project.classify system/user prompt builder on top of the shared AI prompt lines | Brief: server suggests the field with the lite model, prompts must include the shared safety lines |
| 3 | projects/sanad/product/src/modules/projects/service.ts | created | createProject, getProject, listProjects (20/page, cursor, normalized Arabic/Latin search), updateProject with the status table, deleteProject, addProjectUploads, logEvent, listEvents, suggestProjectCategory, exportUserProjects | The module's service layer required by the brief |
| 4 | projects/sanad/product/src/modules/projects/http.ts | created | apiRoute factories for list/create/suggest/get/patch/delete/uploads/events with test deps | API routes with auth, validation and user-scoped queries |
| 5 | projects/sanad/product/src/modules/projects/user-data.ts | changed | Replaced the stub with a projects export registration for the account bundle | Brief: fill in user-data.ts |
| 6 | projects/sanad/product/src/modules/projects/components/status-tone.ts | created | Badge tone per project status | Status shown with icon+word+colour, never colour alone |
| 7 | projects/sanad/product/src/modules/projects/components/ProjectCard.tsx | created | Card for project lists: status/kind badges, field, title link, snippet, updated date | Home, history and field pages need a consistent project card |
| 8 | projects/sanad/product/src/modules/projects/components/ProjectFilters.tsx | created | Client search + status + field filters pushing URL params | Searchable, filterable history |
| 9 | projects/sanad/product/src/modules/projects/components/ProjectHeaderActions.tsx | created | Client status-transition buttons, edit dialog, delete confirmation | Project page must be editable: rename, status changes, delete with confirmation |
| 10 | projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx | created | Renders project events as localized sentences through messages | Brief: timeline events become sentences that change with the language |
| 11 | projects/sanad/product/src/modules/projects/components/NewProjectForm.tsx | created | Beginner one-page form: kind chooser with changing examples, description, uploads, field with AI suggestion confirmation and manual fallback | Brief item 2: new project page |
| 12 | projects/sanad/product/src/modules/projects/components/sections/IdentificationSection.tsx | created | Async server slot, returns null, comment names task 10 | Slot contract for the project page |
| 13 | projects/sanad/product/src/modules/projects/components/sections/DocumentsSection.tsx | created | Async server slot, returns null, comment names task 11 | Slot contract for the project page |
| 14 | projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx | created | Async server slot, returns null, comment names task 13 | Slot contract for the project page |
| 15 | projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx | created | Async server slot, returns null, comment names task 15 | Slot contract for the project page |
| 16 | projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx | created | Async server slot, returns null, comment names task 17 | Slot contract for the project page |
| 17 | projects/sanad/product/src/modules/projects/components/sections/RecordSection.tsx | created | Async server slot, returns null, comment names task 18 | Slot contract for the project page |
| 18 | projects/sanad/product/src/modules/projects/components/sections/FarmSection.tsx | created | Async server slot for agriculture projects, returns null, comment names task 19 | Brief: FarmSection only for agriculture |
| 19 | projects/sanad/product/src/modules/categories/service.ts | created | listTopCategories, orderCategoriesByInterests, getCategoryDetail | Brief item 5: explore screens and popular fields need a categories service |
| 20 | projects/sanad/product/src/modules/categories/components/CategoryCard.tsx | created | Category card linking to its field page, "in your interests" highlight | Explore and home show categories as cards |
| 21 | projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx | created | Search/question bar plus large "Upload a photo" and "Start a project" buttons | Brief item 4: home entry points |
| 22 | projects/sanad/product/src/modules/home/components/slots/LessonsSlot.tsx | created | Up to three recommended lessons from listRecommendedLessons(user) | Brief item 4: fill LessonsSlot now |
| 23 | projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx | created | Returns null, comment names task 22 | Slot contract |
| 24 | projects/sanad/product/src/modules/home/components/slots/CommunitySlot.tsx | created | Returns null, comment names task 25 | Slot contract |
| 25 | projects/sanad/product/src/app/[locale]/(app)/home/page.tsx | changed | Replaced the profile-summary placeholder with the real home screen: search bar, continue, popular fields, recent projects, lessons slot, first-time explanation | Brief item 4 |
| 26 | projects/sanad/product/src/app/[locale]/(app)/explore/page.tsx | created | All top categories as cards | Brief item 5: explore |
| 27 | projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx | created | Field page: subcategory chips, user's projects, start-in-field button, academy courses | Brief item 5 |
| 28 | projects/sanad/product/src/app/[locale]/(app)/projects/page.tsx | created | Searchable, filterable, paginated project history | Brief item 1 and the history requirement |
| 29 | projects/sanad/product/src/app/[locale]/(app)/projects/new/page.tsx | created | Loads categories and AI status, renders NewProjectForm with text/category/photo params | Brief item 2 |
| 30 | projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx | created | Project detail: header with actions, what the user wrote, photos/documents, seven slots in order, saved-note while empty, timeline | Brief item 3 |
| 31 | projects/sanad/product/src/app/api/projects/route.ts | created | GET list + POST create exports | Projects API |
| 32 | projects/sanad/product/src/app/api/projects/suggest-category/route.ts | created | POST field suggestion export | Needed for the confirm-a-field flow (see report) |
| 33 | projects/sanad/product/src/app/api/projects/[id]/route.ts | created | GET/PATCH/DELETE exports | Projects API |
| 34 | projects/sanad/product/src/app/api/projects/[id]/uploads/route.ts | created | POST attach uploads export | Projects API |
| 35 | projects/sanad/product/src/app/api/projects/[id]/events/route.ts | created | GET timeline events export | Projects API |
| 36 | projects/sanad/product/messages/en/projects.json | created | English catalogue: statuses, kinds, actions, list, new-project form, detail page, timeline sentences | All visible text from messages |
| 37 | projects/sanad/product/messages/ar/projects.json | created | Arabic counterpart with identical keys and placeholders | Arabic is a full layout, not an afterthought |
| 38 | projects/sanad/product/messages/en/home.json | created | English home screen catalogue | Messages for the new home |
| 39 | projects/sanad/product/messages/ar/home.json | created | Arabic counterpart | Same |
| 40 | projects/sanad/product/messages/en/explore.json | created | English explore catalogue | Messages for explore screens |
| 41 | projects/sanad/product/messages/ar/explore.json | created | Arabic counterpart | Same |
| 42 | projects/sanad/product/src/config/nav.ts | changed | home, explore and projects lines set to enabled: true | Brief: switch on only this task's nav lines |
| 43 | projects/sanad/product/tests/fixtures/ai/project.classify.json | created | Scripted AI fixture suggesting plumbing | Browser test needs a deterministic suggestion in test mode |
| 44 | projects/sanad/product/tests/unit/projects/service.test.ts | created | Ownership, transitions, search, paging, uploads, deletion, events tests | Prove the brief's guarantees at the service level |
| 45 | projects/sanad/product/tests/unit/projects/routes.test.ts | created | Route-level 404/409/201 behaviour, cross-user isolation, suggest route with fixture | Prove the guarantees through the HTTP layer |
| 46 | projects/sanad/product/tests/unit/projects/suggest.test.ts | created | Suggestion accepted/discarded/fallback/AI-unavailable cases and exact AI call shape | Brief: category suggestion outside the list is discarded |
| 47 | projects/sanad/product/tests/e2e/projects.spec.ts | created | English and Arabic phone+desktop browser flow: sign-up, home, photo, create, history search, rename, ready→active→paused, timeline, delete with confirmation, a11y and overflow checks | Brief's browser-test requirement |
