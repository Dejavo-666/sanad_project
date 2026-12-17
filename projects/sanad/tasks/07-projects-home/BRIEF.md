# Projects, history, home screen and categories

Depends on: 05-uploads, 09-academy-basics

## Goal
The main screens: a useful home page, browsing every field, starting a project, and a searchable project history.

## Files
`src/modules/projects/{service,types,user-data}.ts`, `src/modules/projects/components/*`, `src/modules/projects/components/sections/{IdentificationSection,DocumentsSection,SafetySection,GuideSection,AssistantSection,RecordSection,FarmSection}.tsx` (slots), `src/modules/home/components/slots/{LessonsSlot,SkillsSlot,CommunitySlot}.tsx`, `src/modules/categories/{service.ts,components/*}`, `src/app/api/projects/**`, pages `(app)/home`, `(app)/explore`, `(app)/explore/[slug]`, `(app)/projects`, `(app)/projects/new`, `(app)/projects/[id]`, `messages/{en,ar}/{projects,home,explore}.json`, lines home, explore and projects in `nav.ts`, `tests/unit/projects/*`, `tests/e2e/projects.spec.ts`.

## Approach
1. Service: `createProject`, `getProject(userId, id)`, `listProjects(userId, {status, category, q, cursor})` (20 per page, newest change first, search in title and goal with `normalizeSearch`), `updateProject` (title, goal, category, kind, status), `deleteProject`, `addProjectUploads`, `logEvent(projectId, type, data)`, `listEvents`. Status changes follow a fixed table: draft -> identifying, ready; identifying -> ready, draft; ready -> active; active -> paused, completed, abandoned; paused -> active, abandoned; completed and abandoned -> active. Anything else is `conflict`.
2. New project, one page, beginner wording: "What do you want to do?" (repair, build, install, maintain, grow, create), a description with two examples that change with the choice, photos or documents (`UploadButton`), and the field. If no field is chosen, the server suggests one with the lite model (`purpose: 'project.classify'`, schema: category slug from the list, kind, short title in the user's language, confidence) and shows it for confirmation. If AI is unavailable, the user picks the field and the title is the first 60 characters of the description.
3. Project page: header (title, field, status, editable), what the user wrote, photos, then the section slots in this order: FarmSection (only agriculture), IdentificationSection, DocumentsSection, SafetySection, GuideSection, AssistantSection, RecordSection, and the timeline of events. Each slot receives `{ project }`, is an async server component, and returns `null` for now with a comment naming its task: Identification 10, Documents 11, Safety 13, Guide 15, Assistant 17, Record 18, Farm 19. While all are empty, show a short true note: "Your project is saved. Ask the AI expert about it." with a link only if the expert menu item is enabled.
4. Home: search and question bar (goes to new project with the text filled in; task 24 extends it), large "Upload a photo" button (same, with the photo attached), "Start a project", "Continue" (the three latest active, ready or paused projects), popular fields (top-level categories, the user's interests first), recent projects, then the slots. Fill `LessonsSlot` now: up to three recommended lessons from `listRecommendedLessons(user)` of the academy module. `SkillsSlot` (task 22) and `CommunitySlot` (task 25) return `null`. First-time users see a three-step explanation instead of empty lists.
5. Explore: all top categories as cards; a category page with its subcategories, the user's projects in it, "Start a project in this field", and its courses from the academy module's `listCourses(categorySlug)`.
6. Timeline events are stored as types and data and turned into sentences through `messages`, so they change with the language.
7. Extend the `conflict` rule for uploads in use through `project_uploads`. Fill in `user-data.ts`.

8. Decisions for the changes asked for in the review of round 2:
   - Home keeps a labelled link to `/profile` with the existing text `accounts.home.manageProfile`, so `tests/e2e/accounts.spec.ts` stays as it is.
   - Deleting a project also deletes each attached upload (row, file and thumbnail) that nothing else uses, with the same checks as `deleteUpload`. An upload used elsewhere stays. The confirmation text says exactly this in both languages. Change the old test that expects the file to survive, and add tests for both cases. `src/modules/uploads/service.ts` may be changed if needed.
   - Subcategories on a category page are plain labels, not links.

## Interfaces
Provides the service functions above, `ProjectView` type, the slot files, and `logEvent`. Event types so far: created, updated, status_changed, photos_added.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: user B gets 404 for reading, changing and deleting user A's project; forbidden status changes are refused; attaching someone else's upload is refused; Arabic search finds a project despite different diacritics; paging neither repeats nor skips; a category suggestion outside the list is discarded.
- Browser test in both languages at phone and desktop size: new user, home, upload a photo, create a project, find it in the history, rename, pause, delete with confirmation.
- No button on these screens leads nowhere.

## Out of scope
Contents of the slots, AI conversation.
